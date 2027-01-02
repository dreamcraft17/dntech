import Image from 'next/image';
import { Languages } from 'lucide-react';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { estimateReadTime } from '@/lib/read-time';
import { JsonLd, breadcrumbSchema, articleSchema } from '@/components/seo/JsonLd';
import { buildMetadata, localePath, SITE_URL } from '@/lib/seo';
import { getPillarForCategory, getRelatedServiceLinks } from '@/lib/content-pillars';
import { blogAlternates, getUploadUrl, withLocale } from '@/lib/api';
import type { LocalizedContentMeta } from '@/lib/api';
import { fetchPublicApiList, fetchPublicApiSafe } from '@/lib/server-api';
import { sanitizeHtml } from '@/lib/sanitize-html';
import type { BlogPost, Service } from '@/types';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { BlogShareButtons } from '@/components/blog/BlogShareButtons';

type RouteParams = Promise<{ locale: string; slug: string }>;

type LocalizedBlogPost = BlogPost & LocalizedContentMeta;

async function getPost(slug: string, locale: string) {
  return fetchPublicApiSafe<LocalizedBlogPost>(
    withLocale(`/blog/${encodeURIComponent(slug)}`, locale),
    60,
  );
}

/**
 * Replaces the generic same-path hreflang set with one built from the post's
 * per-language slugs (`slugs`), dropping languages the post does not exist in.
 * The logic lives in `blogAlternates` so it stays unit-testable — a page module
 * cannot export extra names.
 */
function pruneAlternates(
  post: LocalizedBlogPost,
  locale: string,
  servedSlug: string,
): Metadata['alternates'] {
  const { canonical, languages } = blogAlternates({
    locale,
    servedSlug,
    availableLocales: post.availableLocales,
    slugs: post.slugs,
  });
  return { canonical, languages };
}

async function getServices() {
  return fetchPublicApiList<Service>('/services', 60);
}

function headingText(value: string) {
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function headingSlug(value: string, index: number, used: Set<string>) {
  const base = headingText(value).toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  const root = base || `bagian-${index + 1}`;
  let id = root;
  let suffix = 2;
  while (used.has(id)) id = `${root}-${suffix++}`;
  used.add(id);
  return id;
}

function prepareArticleContent(content: string | undefined) {
  const sanitized = sanitizeHtml(content);
  const headings: Array<{ id: string; label: string }> = [];
  const used = new Set<string>();
  const headingMatches = [...sanitized.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];
  headingMatches.forEach((match, index) => {
    const label = headingText(match[1]);
    if (label) headings.push({ id: headingSlug(label, index, used), label });
  });

  let headingIndex = 0;
  const html = sanitized.replace(/<h2\b([^>]*)>/gi, (tag, attributes: string) => {
    const heading = headings[headingIndex++];
    if (!heading) return tag;
    const withoutId = attributes.replace(/\s+id\s*=\s*(["']).*?\1/gi, '');
    return `<h2${withoutId} id="${heading.id}">`;
  });
  return { html, headings };
}

export async function generateMetadata({ params }: { params: RouteParams }): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: 'catalog' });
  const post = await getPost(slug, locale);
  if (!post) return { title: t('blog.metadataFallback') };
  // The payload carries the slug for the language actually served, which is what
  // the canonical URL must point at even when the request used the other one.
  const servedSlug = post.slug || slug;
  const metadata = buildMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || '',
    path: `/blog/${servedSlug}`,
    keywords: [...(post.tags || []), post.category || ''].filter(Boolean) as string[],
    type: 'article',
    publishedTime: post.publishedAt,
    author: post.author?.name,
    image: post.featuredImage?.url ? getUploadUrl(post.featuredImage.url) : undefined,
    locale,
  });
  return { ...metadata, alternates: pruneAlternates(post, locale, servedSlug) };
}

export default async function BlogDetailPage({ params }: { params: RouteParams }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [t, format] = await Promise.all([getTranslations('catalog'), getFormatter()]);
  const [post, services] = await Promise.all([getPost(slug, locale), getServices()]);
  if (!post) notFound();

  const servedSlug = post.slug || slug;
  const servedLocale = post.locale === 'en' ? 'en' : 'id';

  const pillar = getPillarForCategory(post.category);
  const relatedServices = getRelatedServiceLinks(post.category, services);
  const internalLinks = [...(pillar?.links ?? []), ...relatedServices];
  const readMin = estimateReadTime(post.content || post.excerpt);
  const isPeopleArticle = /hr|people|karyawan|absen|cuti|payroll/i.test(`${post.category || ''} ${post.title}`);
  const articleContent = prepareArticleContent(post.content);
  const blogUrl = `${SITE_URL}${localePath('/blog', locale)}`;
  const articleUrl = `${blogUrl}/${servedSlug}`;
  const shareLabels = {
    group: t('blog.detail.share'),
    threads: t('blog.detail.shareThreads'),
    facebook: t('blog.detail.shareFacebook'),
    whatsapp: t('blog.detail.shareWhatsapp'),
    instagram: t('blog.detail.shareInstagram'),
    instagramCopied: t('blog.detail.shareInstagramCopied'),
    instagramFailed: t('blog.detail.shareInstagramFailed'),
    facebookCopied: t('blog.detail.shareFacebookCopied'),
    facebookFailed: t('blog.detail.shareFacebookFailed'),
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema([
        { name: t('breadcrumb.home'), url: `${SITE_URL}${localePath('/', locale)}` },
        { name: t('breadcrumb.blog'), url: blogUrl },
        { name: post.title, url: `${blogUrl}/${servedSlug}` },
      ])} />
      <JsonLd data={articleSchema({
        title: post.title,
        description: post.excerpt,
        slug: servedSlug,
        publishedAt: post.publishedAt,
        author: post.author?.name,
        image: post.featuredImage?.url ? getUploadUrl(post.featuredImage.url) : undefined,
        category: post.category,
      })} />

      <article className="dn-article" itemScope itemType="https://schema.org/Article" lang={post.isFallback ? servedLocale : undefined}>
        <header className="dn-article__intro">
          <nav className="dn-crumb" aria-label={t('breadcrumb.aria')}>
            <Link href="/">{t('breadcrumb.home')}</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/blog">{t('breadcrumb.blog')}</Link>
            {post.category && (
              <>
                <span aria-hidden="true"> / </span>
                <Link href={`/blog?category=${encodeURIComponent(post.category)}`}>{post.category}</Link>
              </>
            )}
          </nav>

          {post.isFallback && (
            <p className="dn-article__note" role="note">
              <Languages aria-hidden="true" />
              <span>
                <strong>{t('blog.fallback.title')}</strong>{' '}
                {t('blog.fallback.body', { language: t(`blog.fallback.language.${servedLocale}`) })}
              </span>
            </p>
          )}

          <div className={post.featuredImage?.url ? 'dn-article__head dn-article__head--media' : 'dn-article__head'}>
            <div>
              <p className="dn-article__meta">
                {post.category && (
                  <Link href={`/blog?category=${encodeURIComponent(post.category)}`}>{post.category}</Link>
                )}
                <span>{t('common.readTime', { minutes: readMin })}</span>
              </p>
              <h1 className="dn-display" itemProp="headline">{post.title}</h1>
              {post.excerpt && <p className="dn-lead" itemProp="description">{post.excerpt}</p>}
              <p className="dn-article__byline">
                {post.publishedAt && (
                  <time itemProp="datePublished" dateTime={post.publishedAt}>
                    {format.dateTime(new Date(post.publishedAt), { year: 'numeric', month: 'long', day: 'numeric' })}
                  </time>
                )}
                {post.author && <span itemProp="author">{t('blog.detail.byAuthor', { name: post.author.name })}</span>}
              </p>
              <BlogShareButtons
                title={post.title}
                url={articleUrl}
                excerpt={post.excerpt}
                summary={post.seoDescription}
                locale={locale === 'en' ? 'en' : 'id'}
                labels={shareLabels}
              />
            </div>

            {post.featuredImage?.url && (
              <figure className="dn-article__media">
                <Image
                  src={getUploadUrl(post.featuredImage.url)}
                  alt={post.featuredImage.altText || post.title}
                  width={1536}
                  height={1024}
                  quality={85}
                  priority
                  sizes="(min-width: 900px) 40vw, 100vw"
                  itemProp="image"
                />
              </figure>
            )}
          </div>
        </header>

        <div className="dn-article__read">
          <div className="dn-article__main">
            <div
              className="dn-article__body"
              itemProp="articleBody"
              dangerouslySetInnerHTML={{ __html: articleContent.html }}
            />
          </div>

          {(articleContent.headings.length >= 2 || internalLinks.length > 0 || (post.relatedPosts && post.relatedPosts.length > 0)) && (
            <div className="dn-article__side">
              {articleContent.headings.length >= 2 && (
                <aside className="dn-article__toc" aria-label={t('blog.detail.tocAria')}>
                  <p>{t('blog.detail.tocTitle')}</p>
                  <nav>
                    {articleContent.headings.map((heading) => (
                      <a key={heading.id} href={`#${heading.id}`}>{heading.label}</a>
                    ))}
                  </nav>
                </aside>
              )}

              {(internalLinks.length > 0 || (post.relatedPosts && post.relatedPosts.length > 0)) && (
                <aside className="dn-article__rail">
                  {post.relatedPosts && post.relatedPosts.length > 0 && (
                    <section aria-labelledby="related-articles">
                      <h2 id="related-articles">{t('common.relatedArticles')}</h2>
                      <ul>
                        {post.relatedPosts.map((related) => (
                          <li key={related.id}>
                            <Link href={`/blog/${related.slug}`}>
                              {related.category && <span>{related.category}</span>}
                              <strong>{related.title}</strong>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {internalLinks.length > 0 && (
                    <nav aria-label={t('blog.detail.exploreTitle')}>
                      <h2>{t('blog.detail.exploreTitle')}</h2>
                      <ul>
                        {internalLinks.map((link) => (
                          <li key={link.href}>
                            <Link href={link.href}>{link.label}</Link>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  )}
                </aside>
              )}
            </div>
          )}
        </div>

        <section className="dn-convert-band" aria-labelledby="article-cta-title">
          <div className="dn-convert-band__inner">
            <h2 id="article-cta-title">
              {isPeopleArticle ? t('blog.detail.ctaPeopleTitle') : t('blog.detail.ctaGenericTitle')}
            </h2>
            <p>{isPeopleArticle ? t('blog.detail.ctaPeopleBody') : t('blog.detail.ctaGenericBody')}</p>
            <div className="dn-convert-band__actions">
              <Link
                href={isPeopleArticle ? '/products/dnpeople' : '/contact'}
                className="dn-btn-primary"
              >
                {isPeopleArticle ? t('blog.detail.ctaPeopleAction') : t('blog.detail.ctaGenericAction')}
              </Link>
            </div>
          </div>
        </section>
      </article>
    </>
  );
}
