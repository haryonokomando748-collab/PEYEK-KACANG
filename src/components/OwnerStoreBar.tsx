import { Check, Copy, DoorClosed, DoorOpen, Eye } from 'lucide-react';

interface OwnerStoreBarProps {
  isOpen: boolean;
  isSyncing: boolean;
  shareUrl: string;
  copied: boolean;
  onToggleStoreOpen: () => void;
  onPreviewBuyer: () => void;
  onCopyShareLink: () => void;
}

export function OwnerStoreBar({
  isOpen,
  isSyncing,
  shareUrl,
  copied,
  onToggleStoreOpen,
  onPreviewBuyer,
  onCopyShareLink,
}: OwnerStoreBarProps) {
  return (
    <section
      aria-label="Kontrol toko pemilik"
      className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-stone-500">
            Mode Pemilik / Owner {isSyncing ? '· Menyimpan perubahan...' : ''}
          </p>
          <h2 className="font-display text-lg font-bold text-stone-900">
            {isOpen ? 'Toko Sedang Buka untuk Pembeli' : 'Toko Sedang Tutup Sementara'}
          </h2>
          <p className="text-xs text-stone-600 max-w-xl">
            Pembeli yang mengklik link yang Anda bagikan hanya dapat melihat produk, form pesan WA,
            dan cara pembayaran tanpa bisa mengubah isi toko.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleStoreOpen}
            className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
              isOpen
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
          >
            {isOpen ? (
              <>
                <DoorOpen className="w-4 h-4" aria-hidden="true" />
                <span>Status: Toko Buka (Tutup Toko)</span>
              </>
            ) : (
              <>
                <DoorClosed className="w-4 h-4" aria-hidden="true" />
                <span>Status: Toko Tutup (Buka Toko)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPreviewBuyer}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-stone-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Lihat Tampilan Pembeli</span>
          </button>

          <button
            type="button"
            onClick={onCopyShareLink}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Link Pembeli Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Salin Link Pembeli</span>
              </>
            )}
          </button>
        </div>
      </div>

      {shareUrl && (
        <div className="mt-4 pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="text-stone-500 font-medium shrink-0">Link untuk dikirim ke pembeli:</span>
          <span className="font-mono text-sky-700 underline break-all">{shareUrl}</span>
        </div>
      )}
    </section>
  );
}
