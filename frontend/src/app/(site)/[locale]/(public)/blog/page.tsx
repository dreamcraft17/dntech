import Image from 'next/image';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { PageIntro } from '@/components/layout/PageIntro';
import { JsonLd, breadcrumbSchema, itemListSchema } from '@/components/seo/JsonLd';
import { estimateReadTime } from '@/lib/read-time';
import { buildMetadata, getPageSeo, localePath, SITE_URL } from '@/lib/seo';
import { fetchPublicApiList, fetchPublicApiPaginated } from '@/lib/server-api';
import { getUploadUrl, withLocale } from '@/lib/api';
import type { LocalizedContentMeta } from '@/lib/api';
import type { BlogPost } from '@/types';
import type { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { BlogShareButtons } from '@/components/blog/BlogShareButtons';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import { PageEndCta } from '@/components/layout/PageEndCta';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getPageSeo('blog', locale);
  return buildMetadata({
    title: seo.title,
    description: seo.description,
    path: '/blog',
    keywords: seo.keywords,
    locale,
  });
}

type LocalizedBlogPost = BlogPost & LocalizedContentMeta;

async function getPosts(locale: string, page = 1, category?: string) {
  const params = new URLSearchParams({ page: String(page), pageSize: '9' });
  if (category) params.set('category', category);
  const { data, pagination } = await fetchPublicApiPaginated<LocalizedBlogPost>(
    withLocale(`/blog?${params}`, locale),
    60,
  );
  return { posts: data, pages: pagination?.pages || 1 };
}

async function getCategories(locale: string) {
  return fetchPublicApiList<string>(withLocale('/blog/categories', locale), 60);
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, format] = await Promise.all([getTranslations('catalog'), getFormatter()]);
  const query = await searchParams;
  const page = parseInt(query.page || '1', 10);
  const [{ posts, pages }, categories] = await Promise.all([
    getPosts(locale, page, query.category),
    getCategories(locale),
  ]);
  // Old links carry a stored category; the API answers with its group, so highlight that.
  const activeCategory = query.category && !categories.includes(query.category)
    ? posts[0]?.category
    : query.category;
  const base = `${SITE_URL}${localePath('/blog', locale)}`;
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
        { name: t('breadcrumb.blog'), url: base },
      ])} />
      {posts.length > 0 && (
        <JsonLd data={itemListSchema(posts.map((p) => ({
          name: p.title,
          url: `${base}/${p.slug}`,
        })))} />
      )}

      <PublicPageShell>
          <PageIntro
            kicker={t('blog.kicker')}
            title={t('blog.title')}
            description={t('blog.description')}
          />

          <nav className="dn-filter" aria-label={t('blog.filterAria')}>
            <Link href="/blog" aria-current={!query.category ? 'page' : undefined}>
              {t('common.all')}
            </Link>
            {categories.map((category) => (
              <Link
                key={category}
                href={`/blog?category=${encodeURIComponent(category)}`}
                aria-current={activeCategory === category ? 'page' : undefined}
              >
                {category}
              </Link>
            ))}
          </nav>

          {posts.length > 0 ? (
            <ul className="dn-posts">
              {posts.map((post) => {
                const readMin = estimateReadTime(post.content || post.excerpt);
                return (
                  <li key={post.id}>
                    <Link href={`/blog/${post.slug}`} className="dn-posts__row">
                      <div className="dn-posts__media">
                        {post.featuredImage?.url ? (
                          <Image
                            src={getUploadUrl(post.featuredImage.url)}
                            alt={post.featuredImage.altText || post.title}
                            fill
                            sizes="(min-width: 640px) 12rem, 6rem"
                          />
                        ) : (
                          <Image src="/apple-icon.png" alt="" width={32} height={32} aria-hidden="true" className="dn-posts__mark" />
                        )}
                      </div>
                      <div>
                        <p className="dn-posts__meta">
                          {post.category && <strong>{post.category}</strong>}
                          {post.publishedAt && (
                            <span>{format.dateTime(new Date(post.publishedAt), { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          )}
                          <span>{t('common.readTime', { minutes: readMin })}</span>
                          {post.author && <span>{post.author.name}</span>}
                          {post.isFallback && post.locale && (
                            <span>
                              {t('blog.fallback.badge', { language: t(`blog.fallback.language.${post.locale === 'en' ? 'en' : 'id'}`) })}
                            </span>
                          )}
                        </p>
                        <h2>{post.title}</h2>
                        {post.excerpt && <p className="dn-posts__excerpt">{post.excerpt}</p>}
                      </div>
                    </Link>
                    <BlogShareButtons
                      title={post.title}
                      url={`${base}/${post.slug}`}
                      excerpt={post.excerpt}
                      summary={post.seoDescription}
                      locale={locale === 'en' ? 'en' : 'id'}
                      labels={shareLabels}
                    />
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="dn-empty">
              {query.category
                ? t('blog.emptyForCategory', { category: activeCategory || query.category })
                : t('blog.empty')}
            </p>
          )}

          {pages > 1 && (
            <nav className="flex justify-center gap-2 mt-10" aria-label={t('blog.paginationAria')}>
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/blog?page=${p}${query.category ? `&category=${encodeURIComponent(query.category)}` : ''}`}
                  aria-label={t('blog.pageAria', { page: p })}
                  aria-current={p === page ? 'page' : undefined}
                  className={`border px-4 py-2 text-sm font-medium ${
                    p === page ? 'border-blue-900 bg-blue-900 text-white' : 'border-gray-300 text-gray-600'
                  }`}
                >
                  {format.number(p)}
                </Link>
              ))}
            </nav>
          )}

          <PageEndCta />
      </PublicPageShell>
    </>
  );
}
