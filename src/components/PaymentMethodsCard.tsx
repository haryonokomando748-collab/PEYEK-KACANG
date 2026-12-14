import { useState } from 'react';
import {
  Banknote,
  Check,
  Copy,
  Landmark,
  Plus,
  QrCode,
  Smartphone,
  X,
} from 'lucide-react';
import { PaymentMethod, PaymentType } from '../types/links';

interface PaymentMethodsCardProps {
  paymentMethods: PaymentMethod[];
  readOnly?: boolean;
  onCopyAccount: (value: string, label: string) => void;
}

function getPaymentIcon(type: PaymentType) {
  switch (type) {
    case 'bank':
      return Landmark;
    case 'ewallet':
      return Smartphone;
    case 'qris':
      return QrCode;
    default:
      return Banknote;
  }
}

function getPaymentTypeLabel(type: PaymentType): string {
  switch (type) {
    case 'bank':
      return 'Transfer Bank';
    case 'ewallet':
      return 'E-Wallet';
    case 'qris':
      return 'QRIS';
    default:
      return 'Tunai / COD';
  }
}

export function PaymentMethodsCard({
  paymentMethods,
  readOnly = false,
  onCopyAccount,
}: PaymentMethodsCardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zoomedQris, setZoomedQris] = useState<PaymentMethod | null>(null);

  const activeMethods = paymentMethods.filter((m) => m.active);

  const handleCopy = (method: PaymentMethod) => {
    if (!method.accountNumber) return;
    onCopyAccount(method.accountNumber, `Nomor ${method.providerName} disalin.`);
    setCopiedId(method.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === method.id ? null : prev));
    }, 1800);
  };

  return (
    <section
      id="pembayaran"
      aria-labelledby="pembayaran-heading"
      className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <p className="text-xs font-medium text-stone-500">Rekening &amp; Metode Bayar Pemilik</p>
          <h2
            id="pembayaran-heading"
            className="font-display text-xl sm:text-2xl font-bold text-stone-900 mt-0.5"
          >
            Cara Pembayaran
          </h2>
        </div>
        {!readOnly && (
          <a
            href="#atur-pembayaran"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Atur Pembayaran</span>
          </a>
        )}
      </div>

      {activeMethods.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-6 text-center">
          <p className="text-sm font-medium text-stone-700">
            {readOnly
              ? 'Info pembayaran akan dikonfirmasi langsung melalui WhatsApp.'
              : 'Belum ada metode pembayaran pemilik yang diaktifkan.'}
          </p>
          {!readOnly && (
            <>
              <p className="text-xs text-stone-500 mt-1">
                Tambahkan nomor rekening bank, DANA/GoPay/OVO, QRIS, atau COD di bagian pengaturan.
              </p>
              <a
                href="#atur-pembayaran"
                className="inline-flex items-center justify-center mt-4 min-h-[40px] px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors"
              >
                Tambah Cara Pembayaran
              </a>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {activeMethods.map((method) => {
            const Icon = getPaymentIcon(method.type);
            const hasCopyableNumber = method.accountNumber.trim().length > 0;
            return (
              <div
                key={method.id}
                className="rounded-xl border border-stone-200/90 bg-[#FAF9F6] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-lg bg-white border border-stone-200 text-emerald-700 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-stone-500">
                      {getPaymentTypeLabel(method.type)}
                    </p>
                    <h3 className="font-display text-base font-bold text-stone-900 truncate">
                      {method.providerName}
                    </h3>

                    {hasCopyableNumber && (
                      <p className="mt-1 text-sm font-semibold text-stone-900 tabular-nums tracking-tight break-all">
                        {method.accountNumber}
                      </p>
                    )}

                    {method.accountHolder.trim() && (
                      <p className="text-xs text-stone-600 mt-0.5">
                        a.n. <span className="font-medium text-stone-800">{method.accountHolder}</span>
                      </p>
                    )}

                    {method.note?.trim() && (
                      <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                        {method.note}
                      </p>
                    )}
                  </div>
                </div>

                {method.type === 'qris' && method.qrisImageUrl && (
                  <div className="pt-2 border-t border-stone-200/70 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setZoomedQris(method)}
                      className="w-16 h-16 rounded-lg overflow-hidden border border-stone-200 bg-white shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                      aria-label={`Perbesar gambar QRIS ${method.providerName}`}
                    >
                      <img
                        src={method.qrisImageUrl}
                        alt={`Kode QRIS ${method.providerName}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-stone-700">
                        Scan kode QRIS untuk membayar
                      </p>
                      <button
                        type="button"
                        onClick={() => setZoomedQris(method)}
                        className="mt-1 text-xs font-semibold text-emerald-700 hover:underline underline-offset-4 cursor-pointer"
                      >
                        Perbesar QRIS
                      </button>
                    </div>
                  </div>
                )}

                {hasCopyableNumber && (
                  <button
                    type="button"
                    onClick={() => handleCopy(method)}
                    className="w-full min-h-[40px] px-3.5 py-2 rounded-lg bg-white border border-stone-200 hover:border-emerald-700 hover:text-emerald-700 text-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedId === method.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Nomor Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Salin Nomor {method.type === 'bank' ? 'Rekening' : 'Tujuan'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {zoomedQris && zoomedQris.qrisImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qris-modal-title"
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomedQris(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 id="qris-modal-title" className="font-display text-base font-bold text-stone-900">
                  {zoomedQris.providerName}
                </h3>
                {zoomedQris.accountHolder && (
                  <p className="text-xs text-stone-500">a.n. {zoomedQris.accountHolder}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setZoomedQris(null)}
                aria-label="Tutup tampilan QRIS"
                className="w-10 h-10 rounded-lg border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-50">
              <img
                src={zoomedQris.qrisImageUrl}
                alt={`Kode QRIS ${zoomedQris.providerName}`}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain max-h-[65vh]"
              />
            </div>
            {zoomedQris.note && (
              <p className="text-xs text-stone-600 text-center">{zoomedQris.note}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
