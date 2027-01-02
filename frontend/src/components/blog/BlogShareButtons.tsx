'use client';

import { useState } from 'react';
import {
  blogShareCaption,
  blogShareLinks,
  type BlogShareLocale,
} from '@/lib/blog-share';

export interface BlogShareLabels {
  group: string;
  threads: string;
  facebook: string;
  whatsapp: string;
  instagram: string;
  instagramCopied: string;
  instagramFailed: string;
  facebookCopied: string;
  facebookFailed: string;
}

interface BlogShareButtonsProps {
  title: string;
  url: string;
  excerpt?: string | null;
  summary?: string | null;
  locale?: BlogShareLocale;
  labels: BlogShareLabels;
  tone?: 'public' | 'admin';
}

export function BlogShareButtons({
  title,
  url,
  excerpt,
  summary,
  locale,
  labels,
  tone = 'public',
}: BlogShareButtonsProps) {
  const [note, setNote] = useState('');
  const [preview, setPreview] = useState('');
  const caption = blogShareCaption({ title, url, excerpt, summary, locale });
  const links = blogShareLinks(title, url, caption);
  const linkClass = tone === 'admin'
    ? 'text-sm font-semibold text-blue-900 hover:underline'
    : 'dn-share__link';

  async function copyText(text: string, copied: string, failed: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNote(copied);
      setPreview(text);
    } catch {
      setNote(failed);
      setPreview(text);
    }
  }

  async function copyForInstagram() {
    await copyText(url, labels.instagramCopied, labels.instagramFailed);
  }

  function shareToFacebook() {
    // Open first so the browser still treats this as a click, then copy the caption.
    window.open(links.facebook, '_blank', 'noopener,noreferrer');
    void copyText(caption, labels.facebookCopied, labels.facebookFailed);
  }

  return (
    <div className={tone === 'admin' ? 'flex flex-col items-end gap-1' : 'dn-share'}>
      <p className={tone === 'admin' ? 'sr-only' : 'dn-share__label'}>{labels.group}</p>
      <div className={tone === 'admin' ? 'flex flex-wrap justify-end gap-x-3 gap-y-1' : 'dn-share__links'}>
        <a className={linkClass} href={links.threads} target="_blank" rel="noopener noreferrer">
          {labels.threads}
        </a>
        <button type="button" className={linkClass} onClick={shareToFacebook}>
          {labels.facebook}
        </button>
        <a className={linkClass} href={links.whatsapp} target="_blank" rel="noopener noreferrer">
          {labels.whatsapp}
        </a>
        <button type="button" className={linkClass} onClick={() => { void copyForInstagram(); }}>
          {labels.instagram}
        </button>
      </div>
      {note && (
        <p className={tone === 'admin' ? 'max-w-xs text-right text-xs text-gray-600' : 'dn-share__note'} role="status">
          {note}
        </p>
      )}
      {(tone !== 'admin' || preview) && (
        <p className={tone === 'admin' ? 'max-w-xs whitespace-pre-wrap text-right text-xs text-gray-500' : 'dn-share__caption'}>
          {preview || caption}
        </p>
      )}
    </div>
  );
}

export const ADMIN_SHARE_LABELS: BlogShareLabels = {
  group: 'Bagikan artikel',
  threads: 'Threads',
  facebook: 'Facebook',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  instagramCopied: 'Tautan disalin. Tempel di Instagram.',
  instagramFailed: 'Tautan belum tersalin. Salin alamat artikel secara manual.',
  facebookCopied: 'Caption disalin. Tempel di kotak status Facebook.',
  facebookFailed: 'Caption belum tersalin. Salin teks di bawah secara manual.',
};
