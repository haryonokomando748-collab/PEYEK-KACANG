import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  Banknote,
  Eye,
  EyeOff,
  ImagePlus,
  Landmark,
  Pencil,
  Plus,
  QrCode,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { PaymentMethod, PaymentType } from '../types/links';
import { readAndCompressImage } from '../utils/imageUpload';

interface PaymentManagerSectionProps {
  paymentMethods: PaymentMethod[];
  onAddPayment: (method: Omit<PaymentMethod, 'id'>) => void;
  onUpdatePayment: (id: string, patch: Partial<PaymentMethod>) => void;
  onDeletePayment: (id: string) => void;
}

const PAYMENT_TYPES: { type: PaymentType; label: string }[] = [
  { type: 'bank', label: 'Transfer Bank' },
  { type: 'ewallet', label: 'E-Wallet' },
  { type: 'qris', label: 'QRIS' },
  { type: 'cod', label: 'COD / Tunai' },
];

const BANK_SUGGESTIONS = ['Bank BRI', 'Bank BCA', 'Bank Mandiri', 'Bank BNI', 'Bank BSI'];
const EWALLET_SUGGESTIONS = ['DANA', 'GoPay', 'OVO', 'ShopeePay'];

function renderPaymentIcon(type: PaymentType) {
  switch (type) {
    case 'bank':
      return <Landmark className="w-4 h-4" aria-hidden="true" />;
    case 'ewallet':
      return <Smartphone className="w-4 h-4" aria-hidden="true" />;
    case 'qris':
      return <QrCode className="w-4 h-4" aria-hidden="true" />;
    default:
      return <Banknote className="w-4 h-4" aria-hidden="true" />;
  }
}

export function PaymentManagerSection({
  paymentMethods,
  onAddPayment,
  onUpdatePayment,
  onDeletePayment,
}: PaymentManagerSectionProps) {
  const [type, setType] = useState<PaymentType>('bank');
  const [providerName, setProviderName] = useState('Bank BRI');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [note, setNote] = useState('');
  const [qrisImageUrl, setQrisImageUrl] = useState('');
  const [isUploadingQris, setIsUploadingQris] = useState(false);
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editProvider, setEditProvider] = useState('');
  const [editNumber, setEditNumber] = useState('');
  const [editHolder, setEditHolder] = useState('');
  const [editNote, setEditNote] = useState('');

  const qrisInputRef = useRef<HTMLInputElement | null>(null);

  const handleTypeChange = (nextType: PaymentType) => {
    setType(nextType);
    setFormError('');
    if (nextType === 'bank') {
      setProviderName('Bank BRI');
    } else if (nextType === 'ewallet') {
      setProviderName('DANA');
    } else if (nextType === 'qris') {
      setProviderName('QRIS Toko');
    } else {
      setProviderName('COD / Bayar di Tempat');
    }
  };

  const handleQrisFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setIsUploadingQris(true);
    try {
      const compressed = await readAndCompressImage(file, 960, 0.85);
      setQrisImageUrl(compressed);
      setFormError('');
    } catch {
      setFormError('Gagal memuat gambar QRIS dari galeri.');
    } finally {
      setIsUploadingQris(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanProvider = providerName.trim();
    if (!cleanProvider) {
      setFormError('Masukkan nama bank, e-wallet, atau metode pembayaran.');
      return;
    }

    if ((type === 'bank' || type === 'ewallet') && !accountNumber.trim()) {
      setFormError(
        type === 'bank'
          ? 'Masukkan nomor rekening bank pemilik.'
          : 'Masukkan nomor HP / akun e-wallet pemilik.'
      );
      return;
    }

    if (type === 'qris' && !qrisImageUrl) {
      setFormError('Pilih gambar QRIS dari galeri terlebih dahulu.');
      return;
    }

    onAddPayment({
      type,
      providerName: cleanProvider,
      accountNumber: type === 'bank' || type === 'ewallet' ? accountNumber.trim() : '',
      accountHolder: accountHolder.trim(),
      note: note.trim(),
      qrisImageUrl: type === 'qris' ? qrisImageUrl : undefined,
      active: true,
    });

    setAccountNumber('');
    setAccountHolder('');
    setNote('');
    setQrisImageUrl('');
    setFormError('');
  };

  const startEdit = (item: PaymentMethod) => {
    setEditingId(item.id);
    setEditProvider(item.providerName);
    setEditNumber(item.accountNumber);
    setEditHolder(item.accountHolder);
    setEditNote(item.note ?? '');
  };

  const saveEdit = (item: PaymentMethod) => {
    if (!editProvider.trim()) return;
    onUpdatePayment(item.id, {
      providerName: editProvider.trim(),
      accountNumber: editNumber.trim(),
      accountHolder: editHolder.trim(),
      note: editNote.trim(),
    });
    setEditingId(null);
  };

  return (
    <section
      id="atur-pembayaran"
      aria-labelledby="atur-pembayaran-heading"
      className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-8"
    >
      <div className="pb-6 border-b border-stone-200/80">
        <p className="text-xs font-medium text-stone-500">Pengaturan Pemilik / Owner</p>
        <h2
          id="atur-pembayaran-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-stone-900 mt-1 text-balance"
        >
          Atur Cara Pembayaran Pemilik
        </h2>
        <p className="text-sm text-stone-600 mt-1.5 max-w-2xl">
          Tambahkan nomor rekening bank, e-wallet (DANA, GoPay, OVO, ShopeePay), gambar QRIS dari
          galeri, atau pembayaran COD agar pembeli tahu harus transfer ke mana.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Form Add Payment */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5 space-y-4"
        >
          <h3 className="font-display text-base font-bold text-stone-900">
            Tambah Rekening / Metode Bayar
          </h3>

          <div>
            <span className="block text-xs font-medium text-stone-600 mb-2">
              Jenis Pembayaran
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {PAYMENT_TYPES.map((item) => {
                const active = type === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => handleTypeChange(item.type)}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {renderPaymentIcon(item.type)}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {(type === 'bank' || type === 'ewallet') && (
            <div>
              <span className="block text-xs font-medium text-stone-600 mb-1.5">Pilihan Cepat</span>
              <div className="flex flex-wrap gap-1.5">
                {(type === 'bank' ? BANK_SUGGESTIONS : EWALLET_SUGGESTIONS).map((name) => {
                  const active = providerName === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setProviderName(name)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="pay-provider" className="block text-xs font-medium text-stone-600 mb-1">
                {type === 'bank'
                  ? 'Nama Bank'
                  : type === 'ewallet'
                  ? 'Nama E-Wallet'
                  : 'Label Pembayaran'}
              </label>
              <input
                id="pay-provider"
                type="text"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                placeholder="Contoh: Bank BRI / DANA"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label htmlFor="pay-holder" className="block text-xs font-medium text-stone-600 mb-1">
                Atas Nama Pemilik (opsional)
              </label>
              <input
                id="pay-holder"
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                placeholder="Nama pemilik rekening"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>

          {(type === 'bank' || type === 'ewallet') && (
            <div>
              <label htmlFor="pay-number" className="block text-xs font-medium text-stone-600 mb-1">
                {type === 'bank' ? 'Nomor Rekening' : 'Nomor HP / Akun E-Wallet'}
              </label>
              <input
                id="pay-number"
                type="text"
                inputMode="numeric"
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={type === 'bank' ? 'Contoh: 1234 5678 9012 345' : 'Contoh: 0812 2672 8789'}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          )}

          {type === 'qris' && (
            <div>
              <span className="block text-xs font-medium text-stone-600 mb-1.5">
                Gambar Kode QRIS dari Galeri
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isUploadingQris}
                  onClick={() => qrisInputRef.current?.click()}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-stone-300 bg-white hover:border-emerald-700 hover:text-emerald-700 text-xs font-semibold text-stone-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="w-4 h-4" aria-hidden="true" />
                  <span>{isUploadingQris ? 'Memuat...' : qrisImageUrl ? 'Ganti Gambar QRIS' : 'Pilih QRIS dari Galeri'}</span>
                </button>
                <input
                  ref={qrisInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleQrisFile}
                  className="hidden"
                  aria-label="Pilih gambar QRIS dari galeri"
                />
                {qrisImageUrl && (
                  <img
                    src={qrisImageUrl}
                    alt="Pratinjau QRIS"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-stone-200 bg-white"
                  />
                )}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="pay-note" className="block text-xs font-medium text-stone-600 mb-1">
              Catatan untuk Pembeli (opsional)
            </label>
            <input
              id="pay-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Kirim bukti transfer ke WhatsApp ya"
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          {formError && <p className="text-xs font-medium text-rose-700">{formError}</p>}

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Simpan Cara Pembayaran</span>
          </button>
        </form>

        {/* List of Owner Payment Methods */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-stone-900">
              Daftar Pembayaran Pemilik ({paymentMethods.length})
            </h3>
            <span className="text-xs text-stone-500">Tampil di kartu Cara Pembayaran</span>
          </div>

          <div className="divide-y divide-stone-200/80 border border-stone-200/90 rounded-xl overflow-hidden bg-white">
            {paymentMethods.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <div key={item.id} className="p-3.5 sm:p-4">
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={editProvider}
                          onChange={(e) => setEditProvider(e.target.value)}
                          aria-label="Edit nama bank atau metode"
                          placeholder="Nama bank / metode"
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                        />
                        <input
                          type="text"
                          value={editHolder}
                          onChange={(e) => setEditHolder(e.target.value)}
                          aria-label="Edit atas nama pemilik"
                          placeholder="Atas nama pemilik"
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>
                      {(item.type === 'bank' || item.type === 'ewallet') && (
                        <input
                          type="text"
                          value={editNumber}
                          onChange={(e) => setEditNumber(e.target.value)}
                          aria-label="Edit nomor rekening atau akun"
                          placeholder="Nomor rekening / nomor HP"
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-stone-300 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
                        />
                      )}
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        aria-label="Edit catatan pembayaran"
                        placeholder="Catatan tambahan"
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
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-lg bg-stone-100 border border-stone-200 text-emerald-700 flex items-center justify-center shrink-0">
                          {renderPaymentIcon(item.type)}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold truncate ${
                              item.active ? 'text-stone-900' : 'text-stone-400 line-through'
                            }`}
                          >
                            {item.providerName}
                          </p>
                          {item.accountNumber && (
                            <p className="text-xs font-medium text-stone-700 tabular-nums truncate">
                              {item.accountNumber}
                              {item.accountHolder ? ` · a.n. ${item.accountHolder}` : ''}
                            </p>
                          )}
                          {!item.accountNumber && item.accountHolder && (
                            <p className="text-xs text-stone-600 truncate">a.n. {item.accountHolder}</p>
                          )}
                          {item.note && (
                            <p className="text-xs text-stone-500 truncate mt-0.5">{item.note}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdatePayment(item.id, { active: !item.active })}
                          title={item.active ? 'Sembunyikan' : 'Tampilkan'}
                          aria-label={item.active ? 'Sembunyikan metode pembayaran' : 'Tampilkan metode pembayaran'}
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
                          title="Edit metode pembayaran"
                          aria-label="Edit metode pembayaran"
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePayment(item.id)}
                          title="Hapus metode pembayaran"
                          aria-label="Hapus metode pembayaran"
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

            {paymentMethods.length === 0 && (
              <div className="p-6 text-center text-xs text-stone-500">
                Belum ada cara pembayaran. Tambahkan rekening bank, e-wallet, QRIS, atau COD di
                formulir samping.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
