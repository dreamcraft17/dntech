'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import {
  emptySettingsForm,
  settingsFormFromPayload,
  settingsPayloadFromForm,
  type SettingsForm,
} from '@/lib/site-settings-form';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { SettingsRepeatList } from '@/components/admin/SettingsRepeatList';

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SettingsForm>(emptySettingsForm);
  const [preservedHomeContent, setPreservedHomeContent] = useState<Record<string, unknown>>({});
  const [preservedSocialLinks, setPreservedSocialLinks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ open: boolean; message: string; variant: 'success' | 'error' }>({
    open: false,
    message: '',
    variant: 'success',
  });

  function showToast(message: string, variant: 'success' | 'error') {
    setToast({ open: true, message, variant });
  }

  function patchForm(patch: Partial<SettingsForm>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  useEffect(() => {
    apiFetch<Record<string, unknown>>('/admin/settings')
      .then((data) => {
        const loaded = settingsFormFromPayload(data);
        setForm(loaded.form);
        setPreservedHomeContent(loaded.preservedHomeContent);
        setPreservedSocialLinks(loaded.preservedSocialLinks);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Gagal memuat pengaturan');
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = settingsPayloadFromForm(form, { preservedHomeContent, preservedSocialLinks });
      const saved = await apiFetch<Record<string, unknown>>('/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const loaded = settingsFormFromPayload({ ...payload, ...saved });
      setForm(loaded.form);
      setPreservedHomeContent(loaded.preservedHomeContent);
      setPreservedSocialLinks(loaded.preservedSocialLinks);

      try {
        await apiFetch('/admin/revalidate', {
          method: 'POST',
          body: JSON.stringify({
            paths: ['/', '/about', '/contact', '/resources', '/privacy', '/terms', '/services'],
          }),
        });
        showToast('Pengaturan tersimpan dan situs publik sudah diperbarui.', 'success');
      } catch {
        showToast('Pengaturan tersimpan, tetapi cache situs gagal diperbarui. Muat ulang halaman publik.', 'error');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Pengaturan Situs</h1>
      <p className="mt-1 max-w-3xl text-sm text-gray-600">
        Setiap field di sini tampil di situs publik. Field yang dikosongkan memakai teks bawaan halaman.
        Teks beranda yang Anda isi dipakai apa adanya di versi Indonesia dan Inggris.
      </p>

      {error && (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        <Card title="Identitas" description="Nama dan tagline tampil di footer. Deskripsi hero dipakai jika teks pendukung beranda dikosongkan.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input label="Nama Perusahaan" value={form.companyName} onChange={(e) => patchForm({ companyName: e.target.value })} />
            <Input
              label="Tagline"
              helperText="Tampil di footer. Judul hero memakai tagline ini hanya jika judul hero kosong."
              value={form.tagline}
              onChange={(e) => patchForm({ tagline: e.target.value })}
            />
            <div className="md:col-span-2">
              <Textarea
                label="Deskripsi Hero"
                rows={3}
                value={form.heroDescription}
                onChange={(e) => patchForm({ heroDescription: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <Card title="Kontak" description="Email, WhatsApp, alamat, dan jam kerja tampil di footer, halaman kontak, dan pita kontak beranda.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input label="Email" type="email" value={form.companyEmail} onChange={(e) => patchForm({ companyEmail: e.target.value })} />
            <Input label="Telepon / WhatsApp" value={form.companyPhone} onChange={(e) => patchForm({ companyPhone: e.target.value })} />
            <Input label="Jam Operasional" value={form.businessHours} onChange={(e) => patchForm({ businessHours: e.target.value })} />
            <Input label="URL Calendly" value={form.calendlyUrl} onChange={(e) => patchForm({ calendlyUrl: e.target.value })} />
            <Input
              label="LinkedIn"
              helperText="Tampil di pita kontak beranda dan data terstruktur situs."
              value={form.linkedinUrl}
              onChange={(e) => patchForm({ linkedinUrl: e.target.value })}
            />
            <div className="md:col-span-2">
              <Textarea label="Alamat" rows={2} value={form.companyAddress} onChange={(e) => patchForm({ companyAddress: e.target.value })} />
            </div>
          </div>
        </Card>

        <Card title="Beranda" description="Judul, tombol, langkah kerja, keunggulan, dan paket harga di halaman utama.">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Judul hero" value={form.heroTitle} onChange={(e) => patchForm({ heroTitle: e.target.value })} />
              <Input label="Subjudul hero" value={form.heroSubtitle} onChange={(e) => patchForm({ heroSubtitle: e.target.value })} />
              <div className="md:col-span-2">
                <Textarea
                  label="Teks pendukung hero"
                  rows={3}
                  value={form.heroSupporting}
                  onChange={(e) => patchForm({ heroSupporting: e.target.value })}
                />
              </div>
              <Input label="Tombol utama — teks" value={form.heroPrimaryLabel} onChange={(e) => patchForm({ heroPrimaryLabel: e.target.value })} />
              <Input label="Tombol utama — tautan" value={form.heroPrimaryHref} onChange={(e) => patchForm({ heroPrimaryHref: e.target.value })} />
              <Input label="Tombol kedua — teks" value={form.heroSecondaryLabel} onChange={(e) => patchForm({ heroSecondaryLabel: e.target.value })} />
              <Input label="Tombol kedua — tautan" value={form.heroSecondaryHref} onChange={(e) => patchForm({ heroSecondaryHref: e.target.value })} />
              <Input label="Judul bagian produk" value={form.productsTitle} onChange={(e) => patchForm({ productsTitle: e.target.value })} />
              <Input label="Subjudul bagian produk" value={form.productsSubtitle} onChange={(e) => patchForm({ productsSubtitle: e.target.value })} />
            </div>

            <SettingsRepeatList
              title="Label di atas judul hero"
              items={form.heroBadges.map((label) => ({ label }))}
              emptyItem={{ label: '' }}
              addLabel="Tambah label"
              onChange={(items) => patchForm({ heroBadges: items.map((item) => item.label) })}
              renderItem={(item, _index, update) => (
                <Input label="Label" value={item.label} onChange={(e) => update({ label: e.target.value })} />
              )}
            />

            <SettingsRepeatList
              title="Langkah kerja"
              hint="Nomor langkah diisi otomatis sesuai urutan."
              items={form.processSteps}
              emptyItem={{ title: '', description: '' }}
              addLabel="Tambah langkah"
              onChange={(processSteps) => patchForm({ processSteps })}
              renderItem={(item, _index, update) => (
                <>
                  <Input label="Judul" value={item.title} onChange={(e) => update({ title: e.target.value })} />
                  <Textarea label="Deskripsi" rows={2} value={item.description} onChange={(e) => update({ description: e.target.value })} />
                </>
              )}
            />

            <SettingsRepeatList
              title="Keunggulan"
              items={form.advantages}
              emptyItem={{ title: '', description: '' }}
              addLabel="Tambah keunggulan"
              onChange={(advantages) => patchForm({ advantages })}
              renderItem={(item, _index, update) => (
                <>
                  <Input label="Judul" value={item.title} onChange={(e) => update({ title: e.target.value })} />
                  <Textarea label="Deskripsi" rows={2} value={item.description} onChange={(e) => update({ description: e.target.value })} />
                </>
              )}
            />

            <SettingsRepeatList
              title="Paket harga"
              hint="Satu baris di kotak isi paket menjadi satu poin."
              items={form.pricing}
              emptyItem={{ name: '', price: '', timeline: '', included: '' }}
              addLabel="Tambah paket"
              onChange={(pricing) => patchForm({ pricing })}
              renderItem={(item, _index, update) => (
                <>
                  <Input label="Nama paket" value={item.name} onChange={(e) => update({ name: e.target.value })} />
                  <Input label="Harga" value={item.price} onChange={(e) => update({ price: e.target.value })} />
                  <Input label="Timeline" value={item.timeline} onChange={(e) => update({ timeline: e.target.value })} />
                  <Textarea label="Isi paket" rows={3} value={item.included} onChange={(e) => update({ included: e.target.value })} />
                </>
              )}
            />

            <SettingsRepeatList
              title="Layanan cadangan"
              hint="Hanya tampil jika daftar layanan di database kosong."
              items={form.defaultServices}
              emptyItem={{ name: '', category: '', description: '' }}
              addLabel="Tambah layanan"
              onChange={(defaultServices) => patchForm({ defaultServices })}
              renderItem={(item, _index, update) => (
                <>
                  <Input label="Nama" value={item.name} onChange={(e) => update({ name: e.target.value })} />
                  <Input label="Kategori" value={item.category} onChange={(e) => update({ category: e.target.value })} />
                  <Textarea label="Deskripsi" rows={2} value={item.description} onChange={(e) => update({ description: e.target.value })} />
                </>
              )}
            />
          </div>
        </Card>

        <Card title="Halaman About" description="Cerita, misi, visi, pendiri, nilai, dan pencapaian di /about. Field kosong memakai teks branding atau bawaan.">
          <div className="space-y-4">
            <Textarea label="Cerita" rows={4} value={form.aboutStory} onChange={(e) => patchForm({ aboutStory: e.target.value })} />
            <Textarea label="Misi" rows={3} value={form.aboutMission} onChange={(e) => patchForm({ aboutMission: e.target.value })} />
            <Textarea label="Visi" rows={3} value={form.aboutVision} onChange={(e) => patchForm({ aboutVision: e.target.value })} />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Nama pendiri" value={form.founderName} onChange={(e) => patchForm({ founderName: e.target.value })} />
              <Input label="Peran pendiri" value={form.founderRole} onChange={(e) => patchForm({ founderRole: e.target.value })} />
            </div>
            <Textarea label="Bio pendiri" rows={4} value={form.founderBio} onChange={(e) => patchForm({ founderBio: e.target.value })} />

            <SettingsRepeatList
              title="Nilai"
              items={form.aboutValues}
              emptyItem={{ title: '', description: '' }}
              addLabel="Tambah nilai"
              onChange={(aboutValues) => patchForm({ aboutValues })}
              renderItem={(item, _index, update) => (
                <>
                  <Input label="Judul" value={item.title} onChange={(e) => update({ title: e.target.value })} />
                  <Textarea label="Deskripsi" rows={2} value={item.description} onChange={(e) => update({ description: e.target.value })} />
                </>
              )}
            />

            <SettingsRepeatList
              title="Pencapaian"
              items={form.achievements.map((text) => ({ text }))}
              emptyItem={{ text: '' }}
              addLabel="Tambah pencapaian"
              onChange={(items) => patchForm({ achievements: items.map((item) => item.text) })}
              renderItem={(item, _index, update) => (
                <Input label="Pencapaian" value={item.text} onChange={(e) => update({ text: e.target.value })} />
              )}
            />
          </div>
        </Card>

        <Card title="Sumber daya" description="Daftar unduhan di halaman /resources.">
          <SettingsRepeatList
            title="Materi"
            items={form.resources}
            emptyItem={{ title: '', description: '', type: '', downloadUrl: '' }}
            addLabel="Tambah materi"
            onChange={(resources) => patchForm({ resources })}
            renderItem={(item, _index, update) => (
              <>
                <Input label="Judul" value={item.title} onChange={(e) => update({ title: e.target.value })} />
                <Input label="Jenis" value={item.type} onChange={(e) => update({ type: e.target.value })} />
                <Input label="URL unduhan" value={item.downloadUrl} onChange={(e) => update({ downloadUrl: e.target.value })} />
                <Textarea label="Deskripsi" rows={2} value={item.description} onChange={(e) => update({ description: e.target.value })} />
              </>
            )}
          />
        </Card>

        <Card title="SEO, analitik, dan chat">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Template Judul SEO"
              helperText="Gunakan %s sebagai placeholder judul halaman."
              value={form.seoTitleTemplate}
              onChange={(e) => patchForm({ seoTitleTemplate: e.target.value })}
            />
            <Input
              label="ID Google Analytics"
              helperText="Format G-XXXXXXXX. Kosongkan untuk memakai ID bawaan situs."
              value={form.googleAnalyticsId}
              onChange={(e) => patchForm({ googleAnalyticsId: e.target.value })}
            />
            <div className="md:col-span-2">
              <Textarea
                label="Template Deskripsi SEO"
                rows={2}
                value={form.seoDescriptionTemplate}
                onChange={(e) => patchForm({ seoDescriptionTemplate: e.target.value })}
              />
            </div>
            <Input
              label="Crisp Website ID"
              value={form.crispWebsiteId}
              onChange={(e) => patchForm({ crispWebsiteId: e.target.value })}
            />
          </div>
        </Card>

        <Card title="Halaman legal" description="HTML yang tampil di /terms dan /privacy. Kosongkan untuk memakai teks bawaan.">
          <div className="space-y-4">
            <Textarea label="Konten Syarat & Ketentuan" rows={8} value={form.termsContent} onChange={(e) => patchForm({ termsContent: e.target.value })} />
            <Textarea label="Konten Kebijakan Privasi" rows={8} value={form.privacyContent} onChange={(e) => patchForm({ privacyContent: e.target.value })} />
          </div>
        </Card>

        <Button type="submit" loading={loading}>
          Simpan Pengaturan
        </Button>
      </form>

      <Toast
        open={toast.open}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((current) => ({ ...current, open: false }))}
      />
    </div>
  );
}
