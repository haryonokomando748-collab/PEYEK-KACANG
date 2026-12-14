import { Check, Copy, EyeOff, MessageCircle } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  buyerMode: boolean;
  isPreviewingBuyer: boolean;
  whatsappDigits: string;
  copied: boolean;
  onCopyShareLink: () => void;
  onExitPreview: () => void;
}

export function Header({
  brandName,
  buyerMode,
  isPreviewingBuyer,
  whatsappDigits,
  copied,
  onCopyShareLink,
  onExitPreview,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-stone-200/90">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-stone-900 truncate max-w-[200px] sm:max-w-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md"
        >
          {brandName}
        </a>

        {buyerMode ? (
          <nav
            aria-label="Navigasi pembeli"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            <a
              href="#produk"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Produk
            </a>
            <a
              href="#pesan-cepat"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pesan WA
            </a>
            <a
              href="#pembayaran"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pembayaran
            </a>
          </nav>
        ) : (
          <nav
            aria-label="Navigasi pemilik toko"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            <a
              href="#produk"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Produk
            </a>
            <a
              href="#pembayaran"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pembayaran
            </a>
            <a
              href="#atur-pembayaran"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Atur Bayar
            </a>
            <a
              href="#kelola-link"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Atur Link
            </a>
            <a
              href="#cara-pasang"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cara Pasang
            </a>
          </nav>
        )}

        {buyerMode ? (
          isPreviewingBuyer ? (
            <button
              type="button"
              onClick={onExitPreview}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
            >
              <EyeOff className="w-4 h-4" aria-hidden="true" />
              <span>Mode Pemilik</span>
            </button>
          ) : (
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat WhatsApp</span>
            </a>
          )
        ) : (
          <button
            type="button"
            onClick={onCopyShareLink}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Link Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Salin Link Pembeli</span>
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
