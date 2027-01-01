'use client';

import { useState } from 'react';
import { blogShareLinks } from '@/lib/blog-share';

export interface BlogShareLabels {
  group: string;
  threads: string;
  facebook: string;
  whatsapp: string;
  instagram: string;
  instagramCopied: string;
  instagramFailed: string;
}

interface BlogShareButtonsProps {
  title: string;
  url: string;
  labels: BlogShareLabels;
  tone?: 'public' | 'admin';
}

export function BlogShareButtons({ title, url, labels, tone = 'public' }: BlogShareButtonsProps) {
  const [instagramNote, setInstagramNote] = useState('');
  const links = blogShareLinks(title, url);
  const linkClass = tone === 'admin'
    ? 'text-sm font-semibold text-blue-900 hover:underline'
    : 'dn-share__link';

  async function copyForInstagram() {
    try {
      await navigator.clipboard.writeText(url);
      setInstagramNote(labels.instagramCopied);
    } catch {
      setInstagramNote(labels.instagramFailed);
    }
  }

  return (
    <div className={tone === 'admin' ? 'flex flex-col items-end gap-1' : 'dn-share'}>
      <p className={tone === 'admin' ? 'sr-only' : 'dn-share__label'}>{labels.group}</p>
      <div className={tone === 'admin' ? 'flex flex-wrap justify-end gap-x-3 gap-y-1' : 'dn-share__links'}>
        <a className={linkClass} href={links.threads} target="_blank" rel="noopener noreferrer">
          {labels.threads}
        </a>
        <a className={linkClass} href={links.facebook} target="_blank" rel="noopener noreferrer">
          {labels.facebook}
        </a>
        <a className={linkClass} href={links.whatsapp} target="_blank" rel="noopener noreferrer">
          {labels.whatsapp}
        </a>
        <button type="button" className={linkClass} onClick={() => { void copyForInstagram(); }}>
          {labels.instagram}
        </button>
      </div>
      {instagramNote && (
        <p className={tone === 'admin' ? 'text-xs text-gray-600' : 'dn-share__note'} role="status">
          {instagramNote}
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
};
