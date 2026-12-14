import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Phone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ProductImage, StoreProfile } from '../types/links';

interface PosterShowcaseProps {
  profile: StoreProfile;
  images: ProductImage[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  isUploading: boolean;
  readOnly?: boolean;
  onUploadImages: (files: FileList) => void;
  onRemoveImage: (id: string) => void;
}

export function PosterShowcase({
  profile,
  images,
  activeIndex,
  onSelectIndex,
  isUploading,
  readOnly = false,
  onUploadImages,
  onRemoveImage,
}: PosterShowcaseProps) {
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeIndex >= images.length) {
      onSelectIndex(Math.max(0, images.length - 1));
    }
  }, [activeIndex, images.length, onSelectIndex]);

  const currentImage = images[activeIndex];
  const isBroken = currentImage ? Boolean(brokenIds[currentImage.id]) : true;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadImages(e.target.files);
      e.target.value = '';
    }
  };

  const handlePrev = () => {
    onSelectIndex(activeIndex === 0 ? images.length - 1 : activeIndex - 1);
  };

  const handleNext = () => {
    onSelectIndex(activeIndex === images.length - 1 ? 0 : activeIndex + 1);
  };

  return (
    <div
      id="produk"
      className="flex flex-col h-full bg-white rounded-2xl border border-stone-200/90 overflow-hidden"
    >
      <div className="relative bg-stone-100 aspect-[4/5] w-full overflow-hidden">
        {currentImage && !isBroken ? (
          <img
            src={currentImage.url}
            alt={
              currentImage.caption ||
              (profile.brandName.trim()
                ? `Foto ${profile.productTitle} oleh ${profile.brandName}`
                : `Foto ${profile.productTitle}`)
            }
            referrerPolicy="no-referrer"
            onError={() =>
              setBrokenIds((prev) => ({
                ...prev,
                [currentImage.id]: true,
              }))
            }
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-amber-50 via-stone-100 to-emerald-50">
            <Sparkles className="w-10 h-10 text-amber-700 mb-3" aria-hidden="true" />
            {profile.brandName.trim() && (
              <p className="font-display text-2xl font-bold text-stone-900">{profile.brandName}</p>
            )}
            <p className="text-base font-medium text-stone-700 mt-1">{profile.productTitle}</p>
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-stone-900/70 hover:bg-stone-900/90 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-stone-900/70 hover:bg-stone-900/90 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}

        {!readOnly && currentImage && images.length > 1 && (
          <button
            type="button"
            onClick={() => onRemoveImage(currentImage.id)}
            aria-label="Hapus foto ini"
            title="Hapus foto ini"
            className="absolute top-3 right-3 w-10 h-10 rounded-lg bg-stone-900/70 hover:bg-rose-700 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Thumbnail strip (hidden in readOnly when only 1 photo) */}
      {(!readOnly || images.length > 1) && (
        <div className="px-4 py-3 bg-[#FAF9F6] border-t border-stone-200/80">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-medium text-stone-600 tabular-nums">
              {readOnly ? `Foto Produk (${activeIndex + 1} / ${images.length})` : `Galeri Produk (${images.length})`}
            </span>
            {!readOnly && (
              <>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-white border border-stone-200 hover:border-emerald-700 hover:text-emerald-700 text-xs font-semibold text-stone-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isUploading ? 'Memproses...' : 'Ambil dari Galeri'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Pilih foto produk dari galeri"
                />
              </>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {images.map((img, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`Lihat foto ${idx + 1}: ${img.caption || 'Produk'}`}
                  className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-700 ring-2 ring-emerald-700/20'
                      : 'border-stone-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.caption || `Foto produk ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}

            {!readOnly && (
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Tambah foto produk dari galeri"
                className="w-14 h-14 rounded-lg border border-dashed border-stone-300 hover:border-emerald-700 bg-white text-stone-500 hover:text-emerald-700 flex flex-col items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
              >
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span className="text-[10px] font-medium mt-0.5">Tambah</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="p-5 sm:p-6 flex flex-col gap-3 border-t border-stone-200/80">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-stone-500">
          <span>Home Made</span>
          <span aria-hidden="true">·</span>
          <span>Renyah &amp; Gurih</span>
          <span aria-hidden="true">·</span>
          <span>{profile.footerNote}</span>
        </div>

        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
            {profile.productTitle}
          </h2>
          <p className="text-sm text-stone-600 mt-1 leading-relaxed">{profile.tagline}</p>
        </div>

        <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 text-stone-700 font-medium tabular-nums">
            <Phone className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>WA: {profile.whatsappDisplay}</span>
          </div>
          <a
            href={`https://wa.me/${profile.whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 hover:text-emerald-800 font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Buka Chat
          </a>
        </div>
      </div>
    </div>
  );
}
