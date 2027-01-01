'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface SettingsRepeatListProps<T> {
  title: string;
  hint?: string;
  items: T[];
  emptyItem: T;
  addLabel: string;
  onChange: (items: T[]) => void;
  renderItem: (item: T, index: number, update: (patch: Partial<T>) => void) => React.ReactNode;
}

export function SettingsRepeatList<T extends object>({
  title,
  hint,
  items,
  emptyItem,
  addLabel,
  onChange,
  renderItem,
}: SettingsRepeatListProps<T>) {
  function updateItem(index: number, patch: Partial<T>) {
    onChange(items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {hint && <p className="mt-1 text-sm text-gray-600">{hint}</p>}
      </div>

      {items.length === 0 && (
        <p className="text-sm text-gray-600">Daftar kosong. Situs memakai teks bawaan.</p>
      )}

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4">
            {renderItem(item, index, (patch) => updateItem(index, patch))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Hapus
            </Button>
          </li>
        ))}
      </ul>

      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, { ...emptyItem }])}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        {addLabel}
      </Button>
    </div>
  );
}
