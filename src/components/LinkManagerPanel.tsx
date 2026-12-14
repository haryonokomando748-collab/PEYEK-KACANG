import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import { PLATFORM_PRESETS } from '../data/defaultStore';
import {
  LinkItem,
  LinkPlatform,
  normalizeClickableUrl,
  OrderUnit,
  ProductImage,
  sanitizePhoneDigits,
  StoreProfile,
} from '../types/links';
import { getPlatformSurfaceClass, PlatformIcon } from './PlatformIcon';

interface LinkManagerPanelProps {
  profile: StoreProfile;
  links: LinkItem[];
  images: ProductImage[];
  isUploadingImages: boolean;
  shareUrl: string;
  onUpdateProfile: (next: StoreProfile) => void;
  onAddLink: (link: Omit<LinkItem, 'id'>) => void;
  onUpdateLink: (id: string, patch: Partial<LinkItem>) => void;
  onDeleteLink: (id: string) => void;
  onMoveLink: (id: string, direction: 'up' | 'down') => void;
  onUploadImages: (files: FileList) => void;
  onUpdateImageCaption: (id: string, caption: string) => void;
  onUpdateImageUnit: (id: string, unit: OrderUnit) => void;
  onSetCoverImage: (id: string) => void;
  onRemoveImage: (id: string) => void;
  onResetDefaults: () => void;
  onCopyText: (text: string, feedbackLabel: string) => void;
}

export function LinkManagerPanel({
  profile,
  links,
  images,
  isUploadingImages,
  shareUrl,
  onUpdateProfile,
  onAddLink,
  onUpdateLink,
  onDeleteLink,
  onMoveLink,
  onUploadImages,
  onUpdateImageCaption,
  onUpdateImageUnit,
  onSetCoverImage,
  onRemoveImage,
  onResetDefaults,
  onCopyText,
}: LinkManagerPanelProps) {
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<LinkPlatform>('shopee');
  const [label, setLabel] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [rawUrl, setRawUrl] = useState('');
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const [copiedKey, setCopiedKey] = useState<'url' | 'caption' | null>(null);

  const activePreset = useMemo(
    () => PLATFORM_PRESETS.find((p) => p.platform === selectedPlatform) ?? PLATFORM_PRESETS[0],
    [selectedPlatform]
  );

  const normalizedPreview = useMemo(
    () => normalizeClickableUrl(rawUrl, selectedPlatform),
    [rawUrl, selectedPlatform]
  );

  const statusCaption = useMemo(() => {
    const intro = profile.brandName.trim()
      ? `${profile.productTitle} dari ${profile.brandName.trim()} ready hari ini!`
      : `${profile.productTitle} ready hari ini!`;
    return `${intro}\nRenyah, gurih, bikin nagih — ${profile.footerNote}\n\nLangsung klik link di bawah untuk pesan:\n${shareUrl}`;
  }, [profile.brandName, profile.footerNote, profile.productTitle, shareUrl]);

  const handleSelectPlatform = (platform: LinkPlatform) => {
    setSelectedPlatform(platform);
    setFormError('');
  };

  const handleSubmitNewLink = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeClickableUrl(rawUrl, selectedPlatform);
    if (!normalized) {
      setFormError('Masukkan URL atau nomor WhatsApp yang valid terlebih dahulu.');
      return;
    }

    onAddLink({
      label: label.trim() || activePreset.defaultLabel,
      subtitle: subtitle.trim() || activePreset.defaultSubtitle,
      url: normalized,
      platform: selectedPlatform,
      active: true,
      isPrimary: false,
    });

    setLabel('');
    setSubtitle('');
    setRawUrl('');
    setFormError('');
  };

  const startEdit = (item: LinkItem) => {
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditSubtitle(item.subtitle);
    setEditUrl(item.url);
  };

  const saveEdit = (item: LinkItem) => {
    const normalized = normalizeClickableUrl(editUrl, item.platform);
    if (!normalized) return;
    onUpdateLink(item.id, {
      label: editLabel.trim() || item.label,
      subtitle: editSubtitle.trim(),
      url: normalized,
    });
    setEditingId(null);
  };

  const handleCopy = (key: 'url' | 'caption', text: string, feedback: string) => {
    onCopyText(text, feedback);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const handleGalleryFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadImages(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <section
      id="kelola-link"
      aria-labelledby="kelola-link-heading"
      className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200/80">
        <div>
          <p className="text-xs font-medium text-stone-500">Pengelola Tautan &amp; Status WA</p>
          <h2
            id="kelola-link-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-stone-900 mt-1 text-balance"
          >
            Tempat Taruh &amp; Atur Link
          </h2>
          <p className="text-sm text-stone-600 mt-1.5 max-w-2xl">
            Tambahkan link WhatsApp, Shopee, TikTok Shop, Instagram, atau tautan lainnya di sini,
            lalu salin link halaman ini untuk dipasang di Status WhatsApp agar bisa langsung diklik.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-stone-200 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Awal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left 7 cols: Add link + manage links */}
        <div className="lg:col-span-7 space-y-8">
          <form
            onSubmit={handleSubmitNewLink}
            className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-stone-900">
                Taruh Link Baru
              </h3>
              <span className="text-xs text-stone-500">Otomatis jadi tombol klik</span>
            </div>

            <div>
              <span className="block text-xs font-medium text-stone-600 mb-2">
                Pilih Jenis Link
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PLATFORM_PRESETS.map((preset) => {
                  const active = preset.platform === selectedPlatform;
                  return (
                    <button
                      key={preset.platform}
                      type="button"
                      onClick={() => handleSelectPlatform(preset.platform)}
                      className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <PlatformIcon platform={preset.platform} className="w-3.5 h-3.5" />
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-link-label" className="block text-xs font-medium text-stone-600 mb-1">
                  Judul Tombol Link
                </label>
                <input
                  id="new-link-label"
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder={activePreset.defaultLabel}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
              <div>
                <label htmlFor="new-link-sub" className="block text-xs font-medium text-stone-600 mb-1">
                  Keterangan Singkat (opsional)
                </label>
                <input
                  id="new-link-sub"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder={activePreset.defaultSubtitle}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="new-link-url" className="block text-xs font-medium text-stone-600 mb-1">
                Tempel Link atau Nomor WhatsApp
              </label>
              <input
                id="new-link-url"
                type="text"
                value={rawUrl}
                onChange={(e) => {
                  setRawUrl(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={activePreset.placeholderUrl}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              {normalizedPreview && (
                <p className="mt-1.5 text-xs text-emerald-700 break-all">
                  Link aktif: <span className="font-medium underline">{normalizedPreview}</span>
                </p>
              )}
              {formError && <p className="mt-1.5 text-xs font-medium text-rose-700">{formError}</p>}
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambahkan ke Daftar Link</span>
            </button>
          </form>

          {/* Current Links List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-bold text-stone-900">
                Daftar Link Terpasang ({links.length})
              </h3>
              <span className="text-xs text-stone-500">Urutkan atau edit kapan saja</span>
            </div>

            <div className="divide-y divide-stone-200/80 border border-stone-200/90 rounded-xl overflow-hidden bg-white">
              {links.map((item, idx) => {
                const isEditing = editingId === item.id;
                return (
                  <div key={item.id} className="p-3.5 sm:p-4">
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={editLabel}
                            onChange={(e) => setEditLabel(e.target.value)}
                            aria-label="Edit judul link"
                            placeholder="Judul link"
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                          />
                          <input
                            type="text"
                            value={editSubtitle}
                            onChange={(e) => setEditSubtitle(e.target.value)}
                            aria-label="Edit keterangan link"
                            placeholder="Keterangan singkat"
                            className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                          />
                        </div>
                        <input
                          type="text"
                          value={editUrl}
                          onChange={(e) => setEditUrl(e.target.value)}
                          aria-label="Edit URL tujuan"
                          placeholder="https://..."
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => saveEdit(item)}
                            className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                          >
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${getPlatformSurfaceClass(
                              item.platform,
                              item.isPrimary
                            )}`}
                          >
                            <PlatformIcon platform={item.platform} className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold truncate ${
                                item.active ? 'text-stone-900' : 'text-stone-400 line-through'
                              }`}
                            >
                              {item.label}
                            </p>
                            <p className="text-xs text-stone-500 truncate">{item.url}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateLink(item.id, { isPrimary: !item.isPrimary })}
                            title={item.isPrimary ? 'Hapus sorotan utama' : 'Jadikan tombol utama'}
                            aria-label="Jadikan tombol utama"
                            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                              item.isPrimary
                                ? 'bg-amber-50 text-amber-700'
                                : 'text-stone-400 hover:bg-stone-100 hover:text-stone-700'
                            }`}
                          >
                            <Star className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveLink(item.id, 'up')}
                            disabled={idx === 0}
                            title="Geser ke atas"
                            aria-label="Geser link ke atas"
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveLink(item.id, 'down')}
                            disabled={idx === links.length - 1}
                            title="Geser ke bawah"
                            aria-label="Geser link ke bawah"
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateLink(item.id, { active: !item.active })}
                            title={item.active ? 'Sembunyikan link' : 'Tampilkan link'}
                            aria-label={item.active ? 'Sembunyikan link' : 'Tampilkan link'}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                          >
                            {item.active ? (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            title="Edit link"
                            aria-label="Edit link"
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLink(item.id)}
                            title="Hapus link"
                            aria-label="Hapus link"
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Store info + Ready-to-post WhatsApp Status box */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Link2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-stone-900">
                Link Siap Taruh di Status WA
              </h3>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Setiap perubahan link di samping otomatis masuk ke URL di bawah. Salin lalu tempel ke
              Status WhatsApp agar pembeli bisa langsung klik.
            </p>

            <div className="rounded-lg border border-stone-200 bg-white p-3">
              <p className="text-[11px] font-medium text-stone-500 mb-1">URL Halaman Klik Anda</p>
              <p className="text-xs font-mono text-sky-700 underline break-all line-clamp-3">
                {shareUrl}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => handleCopy('url', shareUrl, 'Link Status WA berhasil disalin!')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedKey === 'url' ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Link Status Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Salin Link Status WA</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  handleCopy('caption', statusCaption, 'Teks & Link Status WA berhasil disalin!')
                }
                className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedKey === 'caption' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span>Teks Status Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Salin Teks + Link Status</span>
                  </>
                )}
              </button>
            </div>

            {/* Realistic WhatsApp Status Preview */}
            <div className="rounded-xl bg-stone-900 text-white p-4 space-y-2.5">
              <p className="text-[11px] font-medium text-stone-400">
                Pratinjau Tampilan di Status WhatsApp
              </p>
              <div className="rounded-lg bg-stone-800/90 p-3 text-xs leading-relaxed whitespace-pre-line">
                <span className="text-stone-100">
                  {profile.brandName.trim()
                    ? `${profile.productTitle} dari ${profile.brandName.trim()} ready hari ini!`
                    : `${profile.productTitle} ready hari ini!`}
                  {'\n'}
                  Renyah, gurih, bikin nagih — {profile.footerNote}
                  {'\n\n'}
                  Langsung klik link di bawah untuk pesan:{'\n'}
                </span>
                <span className="text-sky-400 underline break-all">
                  {shareUrl.length > 76 ? `${shareUrl.slice(0, 76)}...` : shareUrl}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                Di WhatsApp, teks yang diawali https:// otomatis berwarna biru dan bisa diklik
                penonton status.
              </p>
            </div>
          </div>

          {/* Product Gallery Upload & Manager */}
          <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-sm font-bold text-stone-900">
                  Foto Produk dari Galeri
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Tambahkan foto asli produk dari galeri HP atau komputer Anda.
                </p>
              </div>
              <button
                type="button"
                disabled={isUploadingImages}
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUploadingImages ? 'Mengunggah...' : 'Pilih dari Galeri'}</span>
              </button>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryFileChange}
                className="hidden"
                aria-label="Unggah foto produk dari galeri"
              />
            </div>

            <div className="space-y-2.5">
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-stone-200 bg-white"
                >
                  <img
                    src={img.url}
                    alt={img.caption || `Foto produk ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-md object-cover shrink-0 border border-stone-100"
                  />
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      value={img.caption}
                      onChange={(e) => onUpdateImageCaption(img.id, e.target.value)}
                      placeholder="Keterangan foto (opsional)"
                      aria-label={`Keterangan foto ${idx + 1}`}
                      className="w-full min-h-[34px] px-2.5 py-1 rounded-md border border-stone-200 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5">
                      <p className="text-[11px] text-stone-500">
                        {idx === 0 ? 'Foto utama' : `Foto ke-${idx + 1}`}
                      </p>
                      <div
                        role="group"
                        aria-label={`Satuan foto ${idx + 1}`}
                        className="inline-flex items-center p-0.5 rounded-md bg-stone-100 border border-stone-200"
                      >
                        {(['Bungkus', 'Pcs'] as OrderUnit[]).map((u) => {
                          const currentUnit = img.unit ?? 'Bungkus';
                          const active = currentUnit === u;
                          return (
                            <button
                              key={u}
                              type="button"
                              onClick={() => onUpdateImageUnit(img.id, u)}
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-white text-stone-900 shadow-sm'
                                  : 'text-stone-500 hover:text-stone-800'
                              }`}
                            >
                              {u}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => onSetCoverImage(img.id)}
                        title="Jadikan foto pertama"
                        aria-label="Jadikan foto pertama"
                        className="w-8 h-8 rounded-md flex items-center justify-center text-stone-400 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveImage(img.id)}
                        title="Hapus foto"
                        aria-label="Hapus foto"
                        className="w-8 h-8 rounded-md flex items-center justify-center text-stone-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Store Identity Adjustment */}
          <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-stone-900">Info Toko &amp; Nomor WA</h3>
            <div>
              <label htmlFor="store-brand" className="block text-xs font-medium text-stone-600 mb-1">
                Nama Usaha (opsional)
              </label>
              <input
                id="store-brand"
                type="text"
                value={profile.brandName}
                onChange={(e) => onUpdateProfile({ ...profile, brandName: e.target.value })}
                placeholder="Kosongkan jika tidak perlu"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="store-product" className="block text-xs font-medium text-stone-600 mb-1">
                Nama Produk Utama
              </label>
              <input
                id="store-product"
                type="text"
                value={profile.productTitle}
                onChange={(e) => onUpdateProfile({ ...profile, productTitle: e.target.value })}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="store-wa" className="block text-xs font-medium text-stone-600 mb-1">
                Nomor WhatsApp Order
              </label>
              <input
                id="store-wa"
                type="text"
                value={profile.whatsappDisplay}
                onChange={(e) => {
                  const display = e.target.value;
                  const digits = sanitizePhoneDigits(display) || profile.whatsappDigits;
                  onUpdateProfile({
                    ...profile,
                    whatsappDisplay: display,
                    whatsappDigits: digits,
                  });
                }}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
