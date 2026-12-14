import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Minus, Plus } from 'lucide-react';
import { OrderUnit, PaymentMethod, ProductImage, StoreProfile } from '../types/links';

interface QuickOrderWAProps {
  profile: StoreProfile;
  images: ProductImage[];
  paymentMethods: PaymentMethod[];
  activeImageIndex: number;
  storeOpen?: boolean;
  onSelectImageIndex: (index: number) => void;
}

const PRESET_COUNTS = [1, 3, 5, 10];
const UNITS: OrderUnit[] = ['Bungkus', 'Pcs'];
const VARIANTS = ['Original Gurih', 'Pedas Daun Jeruk', 'Campur'];

export function QuickOrderWA({
  profile,
  images,
  paymentMethods,
  activeImageIndex,
  storeOpen = true,
  onSelectImageIndex,
}: QuickOrderWAProps) {
  const selectedImage = images[activeImageIndex] ?? images[0];
  const activePayments = useMemo(
    () => paymentMethods.filter((m) => m.active),
    [paymentMethods]
  );

  const [unit, setUnit] = useState<OrderUnit>(selectedImage?.unit ?? 'Bungkus');
  const [count, setCount] = useState<number>(3);
  const [variant, setVariant] = useState(VARIANTS[0]);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>(
    activePayments[0]?.id ?? ''
  );
  const [buyerName, setBuyerName] = useState('');

  useEffect(() => {
    if (selectedImage?.unit) {
      setUnit(selectedImage.unit);
    }
  }, [selectedImage?.id, selectedImage?.unit]);

  useEffect(() => {
    if (activePayments.length === 0) {
      setSelectedPaymentId('');
      return;
    }
    const exists = activePayments.some((m) => m.id === selectedPaymentId);
    if (!exists) {
      setSelectedPaymentId(activePayments[0].id);
    }
  }, [activePayments, selectedPaymentId]);

  const handleCountChange = (next: number) => {
    if (Number.isNaN(next)) return;
    setCount(Math.max(1, Math.min(999, Math.floor(next))));
  };

  const selectedPayment = activePayments.find((m) => m.id === selectedPaymentId);

  const whatsappHref = useMemo(() => {
    const namePart = buyerName.trim() ? `\nNama/Alamat: ${buyerName.trim()}` : '';
    const greeting = profile.brandName.trim() ? `Halo ${profile.brandName.trim()}` : 'Halo';
    const selectedLabel = selectedImage?.caption?.trim();
    const productLine =
      selectedLabel && selectedLabel.toLowerCase() !== profile.productTitle.toLowerCase()
        ? `\n- Produk (Foto ${activeImageIndex + 1}): ${selectedLabel}`
        : '';
    const paymentLine = selectedPayment
      ? `\n- Pembayaran: ${selectedPayment.providerName}`
      : '';

    const message = `${greeting}, saya mau pesan ${profile.productTitle}:${productLine}\n- Jumlah: ${count} ${unit}\n- Varian: ${variant}${paymentLine}${namePart}\n\nMohon info total & pengiriman ya.`;
    return `https://wa.me/${profile.whatsappDigits}?text=${encodeURIComponent(message)}`;
  }, [
    activeImageIndex,
    buyerName,
    count,
    profile.brandName,
    profile.productTitle,
    profile.whatsappDigits,
    selectedImage?.caption,
    selectedPayment,
    unit,
    variant,
  ]);

  return (
    <section
      id="pesan-cepat"
      aria-labelledby="pesan-cepat-heading"
      className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6"
    >
      <div className="mb-4">
        <p className="text-xs font-medium text-stone-500">Format Order Otomatis</p>
        <h2
          id="pesan-cepat-heading"
          className="font-display text-lg sm:text-xl font-bold text-stone-900 mt-0.5"
        >
          Pesan Cepat via WhatsApp
        </h2>
      </div>

      <div className="space-y-4">
        {/* Product Image Picker synced with Showcase */}
        {images.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-stone-600">
                Pilih Gambar Produk
              </span>
              {selectedImage && (
                <span className="text-xs text-stone-500 truncate max-w-[200px]">
                  {selectedImage.caption || `Foto ${activeImageIndex + 1}`}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {images.map((img, idx) => {
                const isSelected = idx === activeImageIndex;
                const imgUnit = img.unit ?? 'Bungkus';
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => onSelectImageIndex(idx)}
                    className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-xl border text-left transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-[#FAF9F6] text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.caption || `Produk ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold truncate max-w-[120px]">
                        {img.caption || `Produk ${idx + 1}`}
                      </span>
                      <span
                        className={`block text-[11px] ${
                          isSelected ? 'text-stone-300' : 'text-stone-500'
                        }`}
                      >
                        Satuan: {imgUnit}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quantity + Unit (Bungkus / Pcs) */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-xs font-medium text-stone-600">Jumlah Pesanan</span>
            <div
              role="group"
              aria-label="Pilih satuan pesanan"
              className="inline-flex items-center p-0.5 rounded-lg bg-stone-100 border border-stone-200"
            >
              {UNITS.map((u) => {
                const active = unit === u;
                return (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`min-h-[30px] px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {u}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2.5">
            {PRESET_COUNTS.map((preset) => {
              const active = count === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCount(preset)}
                  className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                    active
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-[#FAF9F6] text-stone-700 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  {preset} {unit}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCountChange(count - 1)}
              aria-label="Kurangi jumlah pesanan"
              className="w-11 h-11 rounded-xl border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-stone-800 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="flex-1 flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl border border-stone-200 bg-[#FAF9F6] focus-within:ring-2 focus-within:ring-emerald-700 focus-within:bg-white">
              <input
                type="number"
                min={1}
                max={999}
                value={count}
                onChange={(e) => handleCountChange(Number(e.target.value))}
                aria-label="Jumlah pesanan manual"
                className="w-full bg-transparent text-sm font-semibold text-stone-900 tabular-nums focus:outline-none"
              />
              <span className="text-xs font-semibold text-stone-500 whitespace-nowrap shrink-0">
                {unit}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCountChange(count + 1)}
              aria-label="Tambah jumlah pesanan"
              className="w-11 h-11 rounded-xl border border-stone-200 bg-[#FAF9F6] hover:bg-stone-100 text-stone-800 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-stone-600 mb-2">Pilihan Rasa</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {VARIANTS.map((item) => {
              const active = variant === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setVariant(item)}
                  className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-[#FAF9F6] text-stone-700 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {activePayments.length > 0 && (
          <div>
            <span className="block text-xs font-medium text-stone-600 mb-2">
              Metode Pembayaran
            </span>
            <div className="flex flex-wrap gap-2">
              {activePayments.map((method) => {
                const active = selectedPaymentId === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedPaymentId(method.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-[#FAF9F6] text-stone-700 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {method.providerName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <label htmlFor="buyer-note" className="block text-xs font-medium text-stone-600 mb-1.5">
            Nama atau Alamat Singkat (opsional)
          </label>
          <input
            id="buyer-note"
            type="text"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            placeholder="Contoh: Ibu Sari, Jl. Melati No. 12"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF9F6] text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-colors"
          />
        </div>

        {!storeOpen && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Toko sedang tutup sementara oleh pemilik. Anda masih bisa melihat produk &amp; cara
            pembayaran, atau kirim pesan tanya jadwal buka lewat WhatsApp.
          </div>
        )}

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
            storeOpen
              ? 'bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99]'
              : 'bg-stone-700 hover:bg-stone-800 active:scale-[0.99]'
          }`}
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {storeOpen
              ? `Pesan ${count} ${unit} ke WA (${profile.whatsappDisplay})`
              : `Tanya Jadwal Buka via WA (${profile.whatsappDisplay})`}
          </span>
        </a>
      </div>
    </section>
  );
}
