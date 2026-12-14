import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Plus } from 'lucide-react';
import { LinkItem } from '../types/links';
import { getPlatformSurfaceClass, PlatformIcon } from './PlatformIcon';

interface ClickableLinksHubProps {
  links: LinkItem[];
  readOnly?: boolean;
  onCopySingleUrl: (url: string) => void;
}

export function ClickableLinksHub({
  links,
  readOnly = false,
  onCopySingleUrl,
}: ClickableLinksHubProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const activeLinks = links.filter((item) => item.active && item.url.trim().length > 0);

  const handleCopy = (item: LinkItem) => {
    onCopySingleUrl(item.url);
    setCopiedId(item.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === item.id ? null : prev));
    }, 1800);
  };

  return (
    <section
      id="link-toko"
      aria-labelledby="link-toko-heading"
      className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <p className="text-xs font-medium text-stone-500">Tautan Pemesanan Resmi</p>
          <h1
            id="link-toko-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mt-1 text-balance"
          >
            Pilih Cara Pesan
          </h1>
        </div>
        {!readOnly && (
          <a
            href="#kelola-link"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Taruh Link</span>
          </a>
        )}
      </div>

      {activeLinks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-6 text-center">
          <p className="text-sm font-medium text-stone-700">Belum ada link aktif yang ditampilkan.</p>
          {!readOnly && (
            <>
              <p className="text-xs text-stone-500 mt-1">
                Tambahkan link WhatsApp, Shopee, atau toko online Anda di bagian Atur Link di bawah.
              </p>
              <a
                href="#kelola-link"
                className="inline-flex items-center justify-center mt-4 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors"
              >
                Tambah Link Sekarang
              </a>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {activeLinks.map((item) => {
            const isPrimary = Boolean(item.isPrimary);
            return (
              <div
                key={item.id}
                className={`group flex items-stretch rounded-xl border transition-all duration-150 ${
                  isPrimary
                    ? 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-800 hover:-translate-y-0.5'
                    : 'bg-[#FAF9F6] border-stone-200/90 text-stone-900 hover:bg-white hover:border-stone-300 hover:-translate-y-0.5'
                }`}
              >
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-0 min-h-[64px] px-4 py-3.5 flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-l-xl"
                >
                  <span
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isPrimary
                        ? 'bg-white/15 text-white'
                        : getPlatformSurfaceClass(item.platform)
                    }`}
                  >
                    <PlatformIcon platform={item.platform} className="w-5 h-5" />
                  </span>

                  <span className="flex-1 min-w-0">
                    <span className="block text-sm sm:text-base font-semibold truncate">
                      {item.label}
                    </span>
                    {item.subtitle && (
                      <span
                        className={`block text-xs mt-0.5 truncate ${
                          isPrimary ? 'text-emerald-100' : 'text-stone-500'
                        }`}
                      >
                        {item.subtitle}
                      </span>
                    )}
                  </span>

                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      isPrimary ? 'text-emerald-100' : 'text-stone-400 group-hover:text-stone-700'
                    }`}
                    aria-hidden="true"
                  />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  aria-label={`Salin link ${item.label}`}
                  title={`Salin URL ${item.label}`}
                  className={`w-12 flex items-center justify-center border-l shrink-0 rounded-r-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                    isPrimary
                      ? 'border-white/20 text-emerald-100 hover:bg-white/10 hover:text-white'
                      : 'border-stone-200/80 text-stone-400 hover:bg-stone-100 hover:text-stone-800'
                  }`}
                >
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
