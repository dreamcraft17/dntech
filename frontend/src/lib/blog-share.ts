/** Public share targets for a published blog article. */
export function blogShareLinks(title: string, url: string) {
  const text = `${title}\n${url}`;
  return {
    threads: `https://www.threads.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}
