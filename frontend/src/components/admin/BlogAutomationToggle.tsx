'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/Button';

type AutomationState = {
  enabled: boolean;
  source: 'admin' | 'env';
};

export function BlogAutomationToggle() {
  const [state, setState] = useState<AutomationState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<AutomationState>('/admin/blog/automation')
      .then(setState)
      .catch((err) => setError(err instanceof Error ? err.message : 'Status blog otomatis gagal dimuat.'));
  }, []);

  async function toggle() {
    if (!state) return;
    setBusy(true);
    setError('');
    try {
      const next = await apiFetch<AutomationState>('/admin/blog/automation', {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !state.enabled }),
      });
      setState(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah blog otomatis.');
    } finally {
      setBusy(false);
    }
  }

  const enabled = state?.enabled === true;

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        variant={enabled ? 'outline' : 'primary'}
        onClick={toggle}
        disabled={!state || busy}
        loading={busy}
        aria-pressed={enabled}
      >
        {enabled ? 'Matikan blog otomatis' : 'Aktifkan blog otomatis'}
      </Button>
      <p className="text-xs text-gray-500">
        {state
          ? enabled
            ? 'Blog otomatis sedang aktif.'
            : 'Blog otomatis sedang nonaktif.'
          : 'Memuat status blog otomatis...'}
      </p>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
