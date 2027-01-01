import 'dotenv/config';
import { UserRole } from '@prisma/client';
import prisma from '../config/database';
import logger from '../config/logger';
import { BLOG_MIN_WORDS, generateBlogDraft, translateBlogPost } from '../services/GeminiContentService';
import { getBlogAutomationSetting } from '../services/BlogAutomationSettings';
import { cacheService } from '../services/CacheService';
import { uniqueTranslationSlug } from '../utils/blog-locale';
import { slugify } from '../utils/helpers';
import { nextTeamAuthorName } from '../utils/blog-author';

type GeneratedDraft = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category?: string;
  tags?: string[];
  seoTitle: string;
  seoDescription: string;
  featuredImageId?: string;
  imageProvider?: 'openai' | 'gemini' | null;
};

type WorkerResult = {
  created: boolean;
  published: boolean;
  reason?: string;
  postId?: string;
  title?: string;
  /** Whether the English BlogPostTranslation row was written in this run. */
  translated?: boolean;
};

type ExistingBlogSummary = {
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
  tags: unknown;
};

const DEFAULT_SLOTS = ['09:00', '12:00', '15:00', '18:00'];
const DEFAULT_TIMEZONE = 'Asia/Jakarta';
const AUTOMATION_TAG = 'dntech-automation';
const DEFAULT_GENERATION_ATTEMPTS = 3;
const DEFAULT_POSTS_PER_DAY = 4;
const DEFAULT_GENERATION_QUEUE_TARGET = 12;
/**
 * The marketing site serves /id and /en, so automation always writes the base
 * row in Indonesian and mirrors it into an English BlogPostTranslation in the
 * same run. (Automation used to pick a language at random, Mandarin included;
 * older rows in other languages are left untouched.)
 */
export const BASE_LANGUAGE = { code: 'id', prompt: 'Bahasa Indonesia' } as const;
export const TRANSLATION_LANGUAGE = { code: 'en', prompt: 'English' } as const;

// These words are too broad to identify an editorial theme by themselves.
// Keeping the list here also makes the duplicate check deterministic and cheap.
const THEME_STOP_WORDS = new Set([
  'agar', 'akan', 'apa', 'cara', 'dan', 'dari', 'dengan', 'di', 'dalam', 'ini',
  'jadi', 'juga', 'lebih', 'mana', 'memilih', 'menjadi', 'mengapa', 'sebelum',
  'untuk', 'yang', 'bisnis', 'indonesia', 'software', 'sistem', 'aplikasi',
  'digital', 'tim', 'bagi', 'bukan', 'bisa', 'perlu', 'mulai', 'saat',
]);

const TOPIC_POOL = [
  {
    pillar: 'Product engineering',
    topic: 'Cara menentukan scope MVP agar fitur penting selesai lebih cepat tanpa mengorbankan fondasi teknis',
    keywords: 'scope MVP, product engineering, aplikasi custom Indonesia',
  },
  {
    pillar: 'Workflow bisnis',
    topic: 'Tanda workflow bisnis mulai membutuhkan software dan bukan sekadar spreadsheet tambahan',
    keywords: 'workflow bisnis, software operasional, digitalisasi bisnis Indonesia',
  },
  {
    pillar: 'Produk DN Tech',
    topic: 'Apa yang perlu disiapkan bisnis multi-cabang sebelum memilih software HRIS dan payroll',
    keywords: 'software HRIS Indonesia, payroll multi-cabang, dnPeople',
  },
  {
    pillar: 'Integrasi sistem',
    topic: 'Checklist kesiapan integrasi API untuk bisnis yang masih memakai beberapa sistem terpisah',
    keywords: 'integrasi API, integrasi sistem bisnis, modernisasi sistem legacy',
  },
  {
    pillar: 'Engineering practice',
    topic: 'Mengapa proyek aplikasi terlambat: cara memeriksa scope, dependency, dan definisi selesai sejak awal',
    keywords: 'proyek aplikasi, software development Indonesia, manajemen scope',
  },
  {
    pillar: 'Produk DN Tech',
    topic: 'HRIS untuk bisnis retail dan F&B multi-outlet: data apa yang perlu konsisten antar-cabang',
    keywords: 'HRIS retail, HRIS F&B, software multi-cabang, dnPeople',
  },
  {
    pillar: 'Workflow bisnis',
    topic: 'Cara memetakan approval manual sebelum membangun sistem internal',
    keywords: 'approval workflow, sistem internal, otomasi proses bisnis',
  },
  {
    pillar: 'Product engineering',
    topic: 'Build vs buy untuk workflow bisnis: lima pertanyaan sebelum memutuskan',
    keywords: 'build vs buy, software bisnis, aplikasi custom',
  },
  {
    pillar: 'Engineering practice',
    topic: 'Apa yang seharusnya ada dalam proposal software development yang bisa dipertanggungjawabkan',
    keywords: 'proposal software development, scope project, timeline aplikasi',
  },
  {
    pillar: 'Integrasi sistem',
    topic: 'Kapan modernisasi sistem legacy perlu dilakukan bertahap dan bukan sekaligus',
    keywords: 'modernisasi legacy, integrasi sistem, migrasi software',
  },
  {
    pillar: 'Produk DN Tech',
    topic: 'ERP untuk SME Indonesia: modul mana yang perlu diprioritaskan lebih dulu',
    keywords: 'ERP Indonesia, ERP SME, software operasional, dnCore',
  },
  {
    pillar: 'Engineering practice',
    topic: 'QA aplikasi bukan hanya mencari bug: checklist sebelum software dipakai tim sehari-hari',
    keywords: 'QA aplikasi, testing software, quality assurance Indonesia',
  },
];

function getSlots() {
  const slots = (process.env.BLOG_AUTOMATION_SLOTS || DEFAULT_SLOTS.join(','))
    .split(',')
    .map((slot) => slot.trim())
    .filter((slot) => /^([01]\d|2[0-3]):[0-5]\d$/.test(slot))
    .sort((left, right) => slotMinutes(left) - slotMinutes(right));
  return slots.length > 0 ? slots : DEFAULT_SLOTS;
}

function timezoneParts(date: Date, timeZone = process.env.BLOG_AUTOMATION_TIMEZONE || DEFAULT_TIMEZONE) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    dateKey: `${values.year}-${values.month}-${values.day}`,
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

function slotMinutes(slot: string) {
  const [hour, minute] = slot.split(':').map(Number);
  return hour * 60 + minute;
}

function slotDate(dateKey: string, slot: string, timeZone = process.env.BLOG_AUTOMATION_TIMEZONE || DEFAULT_TIMEZONE) {
  // DN Tech's default timezone is UTC+7. For another timezone, scheduling still
  // remains safe because the publish pass checks the real current timestamp.
  if (timeZone === 'Asia/Jakarta') {
    const [year, month, day] = dateKey.split('-').map(Number);
    const [hour, minute] = slot.split(':').map(Number);
    return new Date(Date.UTC(year, month - 1, day, hour - 7, minute));
  }
  return new Date(`${dateKey}T${slot}:00Z`);
}

function localDateBounds(dateKey: string, timeZone = process.env.BLOG_AUTOMATION_TIMEZONE || DEFAULT_TIMEZONE) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1));
  const nextDateKey = nextDate.toISOString().slice(0, 10);
  return {
    start: slotDate(dateKey, '00:00', timeZone),
    end: slotDate(nextDateKey, '00:00', timeZone),
  };
}

function addDaysToDateKey(dateKey: string, days: number) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function localDayIndex(dateKey: string) {
  return Number(dateKey.replace(/-/g, '')) % TOPIC_POOL.length;
}

export function dailyAutomationTarget(slotCount: number, configuredValue = process.env.BLOG_AUTOMATION_POSTS_PER_DAY) {
  const configured = Number(configuredValue || DEFAULT_POSTS_PER_DAY);
  const target = Number.isFinite(configured) && configured > 0 ? Math.floor(configured) : DEFAULT_POSTS_PER_DAY;
  return Math.min(target, slotCount);
}

export function topicForSlot(dateKey: string, slotIndex: number) {
  return TOPIC_POOL[(localDayIndex(dateKey) + slotIndex) % TOPIC_POOL.length];
}

function themeTokens(value: string) {
  return new Set(
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase()
      .match(/[\p{L}\p{N}]+/gu)
      ?.filter((token) => token.length > 2 && !THEME_STOP_WORDS.has(token)) || [],
  );
}

function postTags(post: Pick<ExistingBlogSummary, 'tags'>) {
  return Array.isArray(post.tags) ? post.tags.filter((tag): tag is string => typeof tag === 'string') : [];
}

function themeOverlap(left: string, right: string) {
  const leftTokens = themeTokens(left);
  const rightTokens = themeTokens(right);
  if (leftTokens.size < 2 || rightTokens.size < 2) return false;
  const shared = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const smaller = Math.min(leftTokens.size, rightTokens.size);
  return shared >= 2 && shared / smaller >= 0.6;
}

export function isTopicAlreadyCovered(topic: string, post: ExistingBlogSummary) {
  const topicTag = `automation-topic:${slugify(topic)}`;
  if (postTags(post).includes(topicTag)) return true;

  const metadata = [post.title, post.excerpt || '', post.category || '', ...postTags(post)].join(' ');
  return themeOverlap(topic, post.title) || themeOverlap(topic, metadata);
}

export function isDuplicateGeneratedDraft(
  draft: Pick<GeneratedDraft, 'title' | 'slug'>,
  topic: string,
  posts: ExistingBlogSummary[],
) {
  const draftSlug = slugify(draft.slug || draft.title);
  const normalizedTitle = draft.title.trim().toLocaleLowerCase();
  return posts.some((post) => {
    if (slugify(post.slug) === draftSlug || post.title.trim().toLocaleLowerCase() === normalizedTitle) return true;
    return themeOverlap(draft.title, post.title) || isTopicAlreadyCovered(topic, post);
  });
}

function plainText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateGeneratedDraft(draft: GeneratedDraft) {
  const text = plainText(draft.content);
  const words = text.split(/\s+/).filter(Boolean).length;
  const forbidden = /\b(as an ai|sebagai model bahasa|saya (adalah|merupakan) ai|lorem ipsum|undefined|null)\b/i.test(text);
  const hasStructure = /<h2\b/i.test(draft.content) && /<p\b/i.test(draft.content);

  return {
    valid: Boolean(
      draft.title.trim() &&
      draft.slug.trim() &&
      draft.excerpt.trim() &&
      draft.seoTitle.trim() &&
      draft.seoDescription.trim() &&
      words >= BLOG_MIN_WORDS &&
      words <= 1800 &&
      hasStructure &&
      !forbidden,
    ),
    words,
    reason: forbidden
      ? 'draft_contains_forbidden_ai_or_placeholder_phrase'
      : !hasStructure
        ? 'draft_missing_html_structure'
        : words < BLOG_MIN_WORDS
          ? 'draft_too_short'
          : words > 1800
            ? 'draft_too_long'
            : undefined,
  };
}

async function findAuthorId() {
  const preferredEmail = process.env.BLOG_AUTOMATION_AUTHOR_EMAIL?.trim() || process.env.ADMIN_EMAIL?.trim();
  const preferred = preferredEmail
    ? await prisma.user.findFirst({ where: { email: preferredEmail, isActive: true, deletedAt: null }, select: { id: true } })
    : null;
  if (preferred) return preferred.id;

  const fallback = await prisma.user.findFirst({
    where: { isActive: true, deletedAt: null, role: { in: [UserRole.SuperAdmin, UserRole.ContentManager] } },
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });
  return fallback?.id || null;
}

async function publishedAutomationToday(dateKey: string) {
  const { start, end } = localDateBounds(dateKey);
  const posts = await prisma.blogPost.findMany({
    where: { status: 'published', publishedAt: { gte: start, lt: end }, deletedAt: null },
    select: { tags: true },
  });
  return posts.filter((post) => Array.isArray(post.tags) && post.tags.includes(AUTOMATION_TAG)).length;
}

async function queuedAutomationPosts() {
  const posts = await prisma.blogPost.findMany({
    where: { status: 'scheduled', deletedAt: null },
    select: { tags: true },
  });
  return posts.filter((post) => Array.isArray(post.tags) && post.tags.includes(AUTOMATION_TAG)).length;
}

async function publishDueScheduledPosts(now: Date, dateKey: string, dailyTarget: number) {
  const alreadyPublished = await publishedAutomationToday(dateKey);
  const remaining = Math.max(0, dailyTarget - alreadyPublished);
  if (remaining === 0) return 0;

  const due = await prisma.blogPost.findMany({
    where: { status: 'scheduled', scheduledAt: { lte: now }, deletedAt: null },
    select: { id: true, title: true, tags: true },
    orderBy: { scheduledAt: 'asc' },
  });
  const automationDue = due
    .filter((post) => Array.isArray(post.tags) && post.tags.includes(AUTOMATION_TAG))
    .slice(0, remaining);
  if (automationDue.length === 0) return 0;

  await prisma.blogPost.updateMany({
    where: { id: { in: automationDue.map((post) => post.id) }, status: 'scheduled' },
    data: { status: 'published', publishedAt: now },
  });
  cacheService.clear();
  logger.info({ count: automationDue.length }, '[blog-worker] scheduled posts published');
  return automationDue.length;
}

async function generatedToday(dateKey: string) {
  const { start, end } = localDateBounds(dateKey);
  const recent = await prisma.blogPost.findMany({
    where: { createdAt: { gte: start, lt: end }, deletedAt: null },
    select: { id: true, title: true, slug: true, tags: true },
  });
  return recent.filter((post) => Array.isArray(post.tags) && post.tags.includes(AUTOMATION_TAG));
}

async function existingBlogSummaries(): Promise<ExistingBlogSummary[]> {
  return prisma.blogPost.findMany({
    where: { deletedAt: null },
    select: { title: true, slug: true, excerpt: true, category: true, tags: true },
  });
}

async function skippedTopicsForDay(dateKey: string) {
  const state = await prisma.blogAutomationState.findUnique({
    where: { dateKey },
    select: { skippedTopics: true },
  });
  return Array.isArray(state?.skippedTopics)
    ? state.skippedTopics.filter((topic): topic is string => typeof topic === 'string')
    : [];
}

async function skipTopicForDay(dateKey: string, topic: string) {
  const skippedTopics = await skippedTopicsForDay(dateKey);
  if (skippedTopics.includes(topic)) return;

  await prisma.blogAutomationState.upsert({
    where: { dateKey },
    update: { skippedTopics: [...skippedTopics, topic] },
    create: { dateKey, skippedTopics: [...skippedTopics, topic] },
  });
}

/**
 * Mirrors a freshly created Indonesian post into an English translation row.
 * Scheduling and publishing stay on the base row, so the translation is saved
 * even while the post is still `scheduled`. A failed translation is logged and
 * swallowed on purpose: a post with one language beats no post at all.
 */
export async function createEnglishTranslation(
  postId: string,
  draft: GeneratedDraft,
  machineTags: string[],
): Promise<boolean> {
  try {
    const translated = await translateBlogPost({
      title: draft.title,
      excerpt: draft.excerpt,
      content: draft.content,
      category: draft.category || null,
      tags: draft.tags || [],
      seoTitle: draft.seoTitle,
      seoDescription: draft.seoDescription,
      sourceLocale: BASE_LANGUAGE.code,
      targetLocale: TRANSLATION_LANGUAGE.code,
    });

    const slug = await uniqueTranslationSlug(
      slugify(translated.slug || translated.title),
      async (candidate) => {
        const [basePost, translation] = await Promise.all([
          prisma.blogPost.findFirst({ where: { slug: candidate }, select: { id: true } }),
          prisma.blogPostTranslation.findFirst({ where: { slug: candidate }, select: { id: true } }),
        ]);
        return Boolean(basePost || translation);
      },
    );

    await prisma.blogPostTranslation.create({
      data: {
        postId,
        locale: TRANSLATION_LANGUAGE.code,
        title: translated.title,
        slug,
        content: translated.content,
        excerpt: translated.excerpt || null,
        category: translated.category,
        tags: [...translated.tags, ...machineTags],
        seoTitle: translated.seoTitle || null,
        seoDescription: translated.seoDescription || null,
        isMachine: true,
      },
    });

    logger.info({ postId, locale: TRANSLATION_LANGUAGE.code, slug }, '[blog-worker] translation saved');
    return true;
  } catch (error) {
    logger.error(
      { err: error, postId, locale: TRANSLATION_LANGUAGE.code },
      '[blog-worker] translation failed; post kept in Indonesian only',
    );
    return false;
  }
}

export async function runBlogAutomationOnce(now = new Date()): Promise<WorkerResult> {
  const automation = await getBlogAutomationSetting();
  if (!automation.enabled) {
    return { created: false, published: false, reason: 'disabled' };
  }

  const slots = getSlots();
  const local = timezoneParts(now);
  const target = dailyAutomationTarget(slots.length);
  await publishDueScheduledPosts(now, local.dateKey, target);
  const currentMinutes = local.hour * 60 + local.minute;
  const dueSlotIndex = slots.findIndex((slot) => slotMinutes(slot) <= currentMinutes);
  if (dueSlotIndex < 0) return { created: false, published: false, reason: 'before_first_slot' };

  const postsToday = await generatedToday(local.dateKey);
  const queuedPosts = await queuedAutomationPosts();
  const queueTargetValue = Number(process.env.BLOG_AUTOMATION_QUEUE_TARGET || DEFAULT_GENERATION_QUEUE_TARGET);
  const queueTarget = Math.max(target, Number.isFinite(queueTargetValue) ? Math.floor(queueTargetValue) : DEFAULT_GENERATION_QUEUE_TARGET);
  if (queuedPosts >= queueTarget) return { created: false, published: false, reason: 'generation_queue_target_reached' };
  const skippedTopics = process.env.BLOG_AUTOMATION_DRY_RUN === 'true'
    ? []
    : await skippedTopicsForDay(local.dateKey);
  const existingPosts = await existingBlogSummaries();
  const topicStartIndex = postsToday.length + skippedTopics.length;
  let topic: (typeof TOPIC_POOL)[number] | null = null;
  for (let offset = 0; offset < TOPIC_POOL.length; offset += 1) {
    const candidate = topicForSlot(local.dateKey, topicStartIndex + offset);
    if (skippedTopics.includes(candidate.topic)) continue;
    if (existingPosts.some((post) => isTopicAlreadyCovered(candidate.topic, post))) continue;
    topic = candidate;
    break;
  }
  if (!topic) {
    return { created: false, published: false, reason: 'no_unique_topic_available' };
  }
  const authorId = await findAuthorId();
  if (!authorId) throw new Error('No active admin author found for blog automation');

  const maxAttempts = Math.max(1, Number(process.env.BLOG_AUTOMATION_MAX_GENERATION_ATTEMPTS || DEFAULT_GENERATION_ATTEMPTS));
  let draft: GeneratedDraft | null = null;
  let quality: ReturnType<typeof validateGeneratedDraft> | null = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    draft = await generateBlogDraft({
      topic: topic.topic,
      audience: 'pemilik bisnis, founder startup, HR manager, dan tim operasional di Indonesia',
      tone: 'jelas, hangat, praktis, jujur, tidak terasa seperti copy AI; target 700-1000 kata',
      keywords: topic.keywords,
      language: BASE_LANGUAGE.prompt,
      generateImage: process.env.BLOG_AUTOMATION_DRY_RUN !== 'true',
      imageProvider: 'openai',
    }, authorId);
    quality = validateGeneratedDraft(draft);
    if (quality.valid && process.env.BLOG_AUTOMATION_DRY_RUN !== 'true' && !draft.featuredImageId) {
      quality = { ...quality, valid: false, reason: 'openai_cover_image_generation_failed' };
      logger.warn({ attempt, maxAttempts, title: draft.title, imageProvider: draft.imageProvider }, '[blog-worker] OpenAI cover image missing; retrying draft');
    }
    if (quality.valid) break;

    logger.warn({ attempt, maxAttempts, title: draft.title, words: quality.words, reason: quality.reason }, '[blog-worker] draft rejected by quality guard');
  }
  if (!draft || !quality || !quality.valid) {
    if (process.env.BLOG_AUTOMATION_DRY_RUN !== 'true') {
      await skipTopicForDay(local.dateKey, topic.topic);
      logger.warn({ topic: topic.topic, dateKey: local.dateKey }, '[blog-worker] topic skipped after max generation attempts');
    }
    return { created: false, published: false, reason: 'topic_skipped_after_max_attempts' };
  }

  const dayTag = `automation:${local.dateKey}`;
  const slotTag = `automation-slot:${postsToday.length}`;
  const topicTag = `automation-topic:${slugify(topic.topic)}`;
  const languageTag = `language:${BASE_LANGUAGE.code}`;
  const pillarTag = topic.pillar.toLowerCase().replace(/\s+/g, '-');
  const cleanSlug = slugify(draft.slug || draft.title);
  if (isDuplicateGeneratedDraft({ title: draft.title, slug: cleanSlug }, topic.topic, existingPosts)) {
    if (process.env.BLOG_AUTOMATION_DRY_RUN !== 'true') {
      await skipTopicForDay(local.dateKey, topic.topic);
    }
    logger.warn({ title: draft.title, topic: topic.topic }, '[blog-worker] duplicate theme rejected');
    return { created: false, published: false, reason: 'duplicate_title_or_theme' };
  }
  // Keep the database-level exact check immediately before insert as a last
  // line of defense when another worker/request created the same post after
  // the summary query above.
  const exactDuplicate = await prisma.blogPost.findFirst({
    where: { OR: [{ slug: cleanSlug }, { title: draft.title }], deletedAt: null },
    select: { id: true },
  });
  if (exactDuplicate) return { created: false, published: false, reason: 'duplicate_title_or_slug' };

  if (process.env.BLOG_AUTOMATION_DRY_RUN === 'true') {
    logger.info({ title: draft.title, words: quality.words, slot: slots[postsToday.length] }, '[blog-worker] dry run draft accepted');
    return { created: false, published: false, reason: 'dry_run', title: draft.title };
  }

  const publishMode = process.env.BLOG_AUTOMATION_PUBLISH_MODE || 'scheduled';
  const queueSlotIndex = dueSlotIndex + queuedPosts;
  const scheduledDateKey = addDaysToDateKey(local.dateKey, Math.floor(queueSlotIndex / slots.length));
  const scheduledAt = slotDate(scheduledDateKey, slots[queueSlotIndex % slots.length]);
  const publishedToday = await publishedAutomationToday(local.dateKey);
  // If the worker was briefly offline and catches up after a slot, publish the
  // missed slot immediately instead of creating a scheduled post in the past.
  const isPublished = (publishMode === 'published' || scheduledAt <= now) && publishedToday < target;
  const post = await prisma.blogPost.create({
    data: {
      title: draft.title,
      slug: cleanSlug,
      content: draft.content,
      excerpt: draft.excerpt,
      featuredImageId: draft.featuredImageId || undefined,
      category: draft.category || topic.pillar,
      tags: [...(draft.tags || []), AUTOMATION_TAG, dayTag, slotTag, topicTag, languageTag, pillarTag],
      locale: BASE_LANGUAGE.code,
      authorId,
      authorName: await nextTeamAuthorName(),
      status: isPublished ? 'published' : 'scheduled',
      publishedAt: isPublished ? now : undefined,
      scheduledAt: isPublished ? undefined : scheduledAt,
      seoTitle: draft.seoTitle,
      seoDescription: draft.seoDescription,
    },
    select: { id: true, title: true },
  });

  // Every automated post must exist in both site locales, so the English
  // version is written in the same run — regardless of whether the base row is
  // published now or still waiting for its slot.
  const translated = await createEnglishTranslation(post.id, draft, [
    AUTOMATION_TAG,
    dayTag,
    slotTag,
    topicTag,
    `language:${TRANSLATION_LANGUAGE.code}`,
    pillarTag,
  ]);

  cacheService.clear();
  logger.info({ postId: post.id, title: post.title, locale: BASE_LANGUAGE.code, translated, status: isPublished ? 'published' : 'scheduled', imageProvider: draft.imageProvider }, '[blog-worker] blog post created');
  return { created: true, published: isPublished, postId: post.id, title: post.title, translated };
}

export function startBlogContentWorker() {
  const intervalMs = Math.max(60_000, Number(process.env.BLOG_AUTOMATION_INTERVAL_MS || 900_000));
  logger.info({ intervalMs }, '[blog-worker] started');
  let running = false;
  const tick = () => runBlogAutomationOnce().catch((error) => logger.error({ err: error }, '[blog-worker] run failed'));
  const guardedTick = () => {
    if (running) return;
    running = true;
    void tick().finally(() => { running = false; });
  };
  guardedTick();
  return setInterval(guardedTick, intervalMs);
}

if (require.main === module) {
  startBlogContentWorker();
}
