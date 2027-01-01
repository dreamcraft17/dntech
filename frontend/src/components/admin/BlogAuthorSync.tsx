'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/Button';

type SyncResult = {
  updated: number;
  total: number;
  authors: string[];
};

export function BlogAuthorSync() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function syncAuthors() {
    const confirmed = window.confirm(
      'Semua penulis artikel akan diganti dengan nama anggota tim yang aktif. Jika belum ada anggota tim, penulis menjadi Tim DN Tech. Lanjut?',
    );
    if (!confirmed) return;

    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await apiFetch<SyncResult>('/admin/blog/authors/from-team', { method: 'POST' });
      try {
        await apiFetch('/admin/revalidate', {
          method: 'POST',
          body: JSON.stringify({ paths: ['/blog', '/'] }),
        });
      } catch {
        // The names are saved even if the public cache refresh fails.
      }
      const authors = result.authors.join(', ');
      setMessage(`${result.updated} dari ${result.total} artikel diperbarui. Penulis: ${authors}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui penulis blog.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" variant="outline" onClick={() => { void syncAuthors(); }} loading={busy}>
        Perbarui penulis dari tim
      </Button>
      {message && <p className="max-w-xs text-right text-xs text-gray-600">{message}</p>}
      {error && <p className="max-w-xs text-right text-xs text-red-600">{error}</p>}
    </div>
  );
}
