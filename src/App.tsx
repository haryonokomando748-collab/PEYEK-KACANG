import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, DoorClosed } from 'lucide-react';
import { ClickableLinksHub } from './components/ClickableLinksHub';
import { Header } from './components/Header';
import { LinkManagerPanel } from './components/LinkManagerPanel';
import { OwnerStoreBar } from './components/OwnerStoreBar';
import { PaymentManagerSection } from './components/PaymentManagerSection';
import { PaymentMethodsCard } from './components/PaymentMethodsCard';
import { PosterShowcase } from './components/PosterShowcase';
import { QuickOrderWA } from './components/QuickOrderWA';
import { StatusGuideSection } from './components/StatusGuideSection';
import {
  DEFAULT_LINKS,
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_PRODUCT_IMAGES,
  DEFAULT_PROFILE,
} from './data/defaultStore';
import {
  decodeSharePayload,
  encodeSharePayload,
  LinkItem,
  OrderUnit,
  PaymentMethod,
  ProductImage,
  StoreProfile,
} from './types/links';
import { readAndCompressImage } from './utils/imageUpload';

const STORAGE_KEY = 'peyek_status_links_v2';
const STORE_ID_KEY = 'peyek_owner_store_id_v1';

interface StoreApiPayload {
  id: string;
  isOpen: boolean;
  profile: StoreProfile;
  links: LinkItem[];
  images: ProductImage[];
  paymentMethods: PaymentMethod[];
}

function getUrlMode(): {
  tokoId: string | null;
  legacyEncoded: string | null;
  forceBuyerParam: boolean;
} {
  if (typeof window === 'undefined') {
    return { tokoId: null, legacyEncoded: null, forceBuyerParam: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    tokoId: params.get('toko'),
    legacyEncoded: params.get('s'),
    forceBuyerParam: params.get('pembeli') === '1',
  };
}

function loadInitialOwnerState(): {
  storeId: string | null;
  isOpen: boolean;
  profile: StoreProfile;
  links: LinkItem[];
  images: ProductImage[];
  paymentMethods: PaymentMethod[];
} {
  if (typeof window !== 'undefined') {
    const { legacyEncoded } = getUrlMode();
    if (legacyEncoded) {
      const decoded = decodeSharePayload(legacyEncoded);
      if (decoded) {
        return {
          storeId: null,
          isOpen: true,
          profile: { ...DEFAULT_PROFILE, ...decoded.profile },
          links: decoded.links,
          images: DEFAULT_PRODUCT_IMAGES,
          paymentMethods:
            Array.isArray(decoded.paymentMethods) && decoded.paymentMethods.length > 0
              ? decoded.paymentMethods
              : DEFAULT_PAYMENT_METHODS,
        };
      }
    }

    try {
      const savedId = window.localStorage.getItem(STORE_ID_KEY);
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          isOpen?: boolean;
          profile?: StoreProfile;
          links?: LinkItem[];
          images?: ProductImage[];
          paymentMethods?: PaymentMethod[];
        };
        if (parsed.profile && Array.isArray(parsed.links)) {
          return {
            storeId: savedId,
            isOpen: typeof parsed.isOpen === 'boolean' ? parsed.isOpen : true,
            profile: { ...DEFAULT_PROFILE, ...parsed.profile },
            links: parsed.links,
            images:
              Array.isArray(parsed.images) && parsed.images.length > 0
                ? parsed.images
                : DEFAULT_PRODUCT_IMAGES,
            paymentMethods: Array.isArray(parsed.paymentMethods)
              ? parsed.paymentMethods
              : DEFAULT_PAYMENT_METHODS,
          };
        }
      }
      return {
        storeId: savedId,
        isOpen: true,
        profile: DEFAULT_PROFILE,
        links: DEFAULT_LINKS,
        images: DEFAULT_PRODUCT_IMAGES,
        paymentMethods: DEFAULT_PAYMENT_METHODS,
      };
    } catch {
      // Ignore storage errors
    }
  }

  return {
    storeId: null,
    isOpen: true,
    profile: DEFAULT_PROFILE,
    links: DEFAULT_LINKS,
    images: DEFAULT_PRODUCT_IMAGES,
    paymentMethods: DEFAULT_PAYMENT_METHODS,
  };
}

export default function App() {
  const urlMode = useMemo(() => getUrlMode(), []);
  const isUrlBuyerMode = Boolean(
    urlMode.tokoId || urlMode.legacyEncoded || urlMode.forceBuyerParam
  );

  const initial = useMemo(() => loadInitialOwnerState(), []);

  const [storeId, setStoreId] = useState<string | null>(initial.storeId);
  const [isOpen, setIsOpen] = useState<boolean>(initial.isOpen);
  const [profile, setProfile] = useState<StoreProfile>(initial.profile);
  const [links, setLinks] = useState<LinkItem[]>(initial.links);
  const [images, setImages] = useState<ProductImage[]>(initial.images);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(initial.paymentMethods);

  const [isPreviewingBuyer, setIsPreviewingBuyer] = useState(false);
  const [isLoadingBuyerStore, setIsLoadingBuyerStore] = useState(Boolean(urlMode.tokoId));
  const [buyerStoreError, setBuyerStoreError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [headerCopied, setHeaderCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const syncTimerRef = useRef<number | null>(null);

  const isBuyerView = isUrlBuyerMode || isPreviewingBuyer;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  // Load published store when buyer clicks ?toko=<id> link
  useEffect(() => {
    if (!urlMode.tokoId) return;

    let cancelled = false;
    setIsLoadingBuyerStore(true);
    setBuyerStoreError(null);

    fetch(`/api/store/${encodeURIComponent(urlMode.tokoId)}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Link toko tidak ditemukan atau sudah tidak berlaku.');
        }
        return (await res.json()) as { store: StoreApiPayload };
      })
      .then((data) => {
        if (cancelled || !data.store) return;
        setStoreId(data.store.id);
        setIsOpen(typeof data.store.isOpen === 'boolean' ? data.store.isOpen : true);
        setProfile({ ...DEFAULT_PROFILE, ...data.store.profile });
        setLinks(Array.isArray(data.store.links) ? data.store.links : DEFAULT_LINKS);
        setImages(
          Array.isArray(data.store.images) && data.store.images.length > 0
            ? data.store.images
            : DEFAULT_PRODUCT_IMAGES
        );
        setPaymentMethods(
          Array.isArray(data.store.paymentMethods)
            ? data.store.paymentMethods
            : DEFAULT_PAYMENT_METHODS
        );
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setBuyerStoreError(err.message || 'Gagal memuat halaman toko.');
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingBuyerStore(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [urlMode.tokoId]);

  // Persist owner state locally
  useEffect(() => {
    if (isUrlBuyerMode) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ isOpen, profile, links, images, paymentMethods })
      );
      if (storeId) {
        window.localStorage.setItem(STORE_ID_KEY, storeId);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [isUrlBuyerMode, storeId, isOpen, profile, links, images, paymentMethods]);

  const syncStoreToServer = useCallback(async (): Promise<string | null> => {
    setIsSyncing(true);
    try {
      const response = await fetch('/api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: storeId ?? undefined,
          isOpen,
          profile,
          links,
          images,
          paymentMethods,
        }),
      });
      if (!response.ok) return null;
      const data = (await response.json()) as { id?: string };
      if (data.id) {
        setStoreId(data.id);
        try {
          window.localStorage.setItem(STORE_ID_KEY, data.id);
        } catch {
          // Ignore
        }
        return data.id;
      }
      return null;
    } catch {
      return null;
    } finally {
      setIsSyncing(false);
    }
  }, [storeId, isOpen, profile, links, images, paymentMethods]);

  // Auto-sync owner changes to backend so the shared buyer link stays up to date
  useEffect(() => {
    if (isUrlBuyerMode) return;

    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      void syncStoreToServer();
    }, 500);

    return () => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [isUrlBuyerMode, syncStoreToServer]);

  const buildShareUrl = useCallback(
    (resolvedId: string | null) => {
      if (typeof window === 'undefined') return '';
      const base = `${window.location.origin}${window.location.pathname}`;
      if (resolvedId) {
        return `${base}?toko=${encodeURIComponent(resolvedId)}`;
      }
      // Fallback compact payload (always opens buyer mode)
      const shareablePayments = paymentMethods.map(({ qrisImageUrl, ...rest }) =>
        qrisImageUrl && !qrisImageUrl.startsWith('data:')
          ? { ...rest, qrisImageUrl }
          : rest
      );
      const encoded = encodeSharePayload({
        profile,
        links,
        paymentMethods: shareablePayments,
      });
      return `${base}?s=${encoded}`;
    },
    [links, paymentMethods, profile]
  );

  const shareUrl = useMemo(() => buildShareUrl(storeId), [buildShareUrl, storeId]);

  const copyToClipboard = useCallback(
    async (text: string, feedbackLabel: string) => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        showToast(feedbackLabel);
      } catch {
        showToast('Gagal menyalin otomatis. Salin link secara manual dari kotak URL.');
      }
    },
    [showToast]
  );

  const handleCopyShareLink = useCallback(async () => {
    let targetId = storeId;
    if (!targetId) {
      targetId = await syncStoreToServer();
    }
    const urlToCopy = buildShareUrl(targetId);
    await copyToClipboard(
      urlToCopy,
      'Link pembeli disalin! Pembeli hanya melihat produk & pembayaran.'
    );
    setHeaderCopied(true);
    window.setTimeout(() => setHeaderCopied(false), 2000);
  }, [buildShareUrl, copyToClipboard, storeId, syncStoreToServer]);

  const handleToggleStoreOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      showToast(
        next
          ? 'Toko dibuka. Pembeli bisa langsung memesan.'
          : 'Toko ditutup sementara untuk pembeli.'
      );
      return next;
    });
  };

  const handleAddLink = (newLink: Omit<LinkItem, 'id'>) => {
    const id = `link-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setLinks((prev) => [...prev, { ...newLink, id }]);
    showToast(`Link "${newLink.label}" ditambahkan ke daftar.`);
  };

  const handleUpdateLink = (id: string, patch: Partial<LinkItem>) => {
    setLinks((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleDeleteLink = (id: string) => {
    setLinks((prev) => prev.filter((item) => item.id !== id));
    showToast('Link dihapus dari daftar.');
  };

  const handleMoveLink = (id: string, direction: 'up' | 'down') => {
    setLinks((prev) => {
      const index = prev.findIndex((item) => item.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const handleUploadImages = async (fileList: FileList) => {
    const imageFiles = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      showToast('Pilih file gambar dari galeri (JPG, PNG, atau WebP).');
      return;
    }

    setIsUploadingImages(true);
    try {
      const uploaded: ProductImage[] = [];
      for (const file of imageFiles) {
        const compressedUrl = await readAndCompressImage(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
        uploaded.push({
          id: `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          url: compressedUrl,
          caption: cleanName || profile.productTitle,
          unit: 'Bungkus',
        });
      }

      const nextIndex = images.length;
      setImages((prev) => [...prev, ...uploaded]);
      setActiveImageIndex(nextIndex);
      showToast(
        uploaded.length === 1
          ? '1 foto produk dari galeri ditambahkan.'
          : `${uploaded.length} foto produk dari galeri ditambahkan.`
      );
    } catch {
      showToast('Gagal memuat foto dari galeri.');
    } finally {
      setIsUploadingImages(false);
    }
  };

  const handleUpdateImageCaption = (id: string, caption: string) => {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, caption } : img)));
  };

  const handleUpdateImageUnit = (id: string, unit: OrderUnit) => {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, unit } : img)));
  };

  const handleSetCoverImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (!target) return prev;
      return [target, ...prev.filter((img) => img.id !== id)];
    });
    setActiveImageIndex(0);
    showToast('Foto utama produk diperbarui.');
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((img) => img.id !== id);
    });
    showToast('Foto produk dihapus.');
  };

  const handleAddPayment = (method: Omit<PaymentMethod, 'id'>) => {
    const id = `pay-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setPaymentMethods((prev) => [...prev, { ...method, id }]);
    showToast(`Pembayaran "${method.providerName}" ditambahkan.`);
  };

  const handleUpdatePayment = (id: string, patch: Partial<PaymentMethod>) => {
    setPaymentMethods((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleDeletePayment = (id: string) => {
    setPaymentMethods((prev) => prev.filter((item) => item.id !== id));
    showToast('Metode pembayaran dihapus.');
  };

  const handleResetDefaults = () => {
    setIsOpen(true);
    setProfile(DEFAULT_PROFILE);
    setLinks(DEFAULT_LINKS);
    setImages(DEFAULT_PRODUCT_IMAGES);
    setPaymentMethods(DEFAULT_PAYMENT_METHODS);
    showToast('Dikembalikan ke pengaturan awal.');
  };

  const displayBrand = profile.brandName.trim() || profile.productTitle;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <Header
        brandName={displayBrand}
        buyerMode={isBuyerView}
        isPreviewingBuyer={isPreviewingBuyer}
        whatsappDigits={profile.whatsappDigits}
        copied={headerCopied}
        onCopyShareLink={handleCopyShareLink}
        onExitPreview={() => setIsPreviewingBuyer(false)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {isLoadingBuyerStore ? (
          <div className="bg-white rounded-2xl border border-stone-200/90 p-8 text-center space-y-2">
            <p className="font-display text-lg font-bold text-stone-900">Memuat Toko...</p>
            <p className="text-sm text-stone-500">
              Sedang mengambil daftar produk dan cara pembayaran terbaru.
            </p>
          </div>
        ) : buyerStoreError ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
            <p className="font-display text-lg font-bold text-stone-900">Link Tidak Ditemukan</p>
            <p className="text-sm text-stone-600">{buyerStoreError}</p>
            <a
              href={`https://wa.me/${DEFAULT_PROFILE.whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
            >
              Hubungi Penjual via WhatsApp
            </a>
          </div>
        ) : (
          <>
            {!isBuyerView ? (
              <OwnerStoreBar
                isOpen={isOpen}
                isSyncing={isSyncing}
                shareUrl={shareUrl}
                copied={headerCopied}
                onToggleStoreOpen={handleToggleStoreOpen}
                onPreviewBuyer={() => setIsPreviewingBuyer(true)}
                onCopyShareLink={handleCopyShareLink}
              />
            ) : !isOpen ? (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                <DoorClosed className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-amber-950">Toko Sedang Tutup Sementara</p>
                  <p className="text-xs sm:text-sm text-amber-900 mt-0.5">
                    Anda tetap dapat melihat katalog produk dan informasi pembayaran di bawah, atau
                    menghubungi WhatsApp penjual untuk menanyakan jadwal buka.
                  </p>
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              <div className="lg:col-span-5">
                <PosterShowcase
                  profile={profile}
                  images={images}
                  activeIndex={activeImageIndex}
                  onSelectIndex={setActiveImageIndex}
                  isUploading={isUploadingImages}
                  readOnly={isBuyerView}
                  onUploadImages={handleUploadImages}
                  onRemoveImage={handleRemoveImage}
                />
              </div>

              <div className="lg:col-span-7 flex flex-col gap-6">
                <ClickableLinksHub
                  links={links}
                  readOnly={isBuyerView}
                  onCopySingleUrl={(url) => copyToClipboard(url, 'URL tautan disalin.')}
                />
                <QuickOrderWA
                  profile={profile}
                  images={images}
                  paymentMethods={paymentMethods}
                  activeImageIndex={activeImageIndex}
                  storeOpen={isOpen}
                  onSelectImageIndex={setActiveImageIndex}
                />
              </div>
            </div>

            <PaymentMethodsCard
              paymentMethods={paymentMethods}
              readOnly={isBuyerView}
              onCopyAccount={copyToClipboard}
            />

            {!isBuyerView && (
              <>
                <PaymentManagerSection
                  paymentMethods={paymentMethods}
                  onAddPayment={handleAddPayment}
                  onUpdatePayment={handleUpdatePayment}
                  onDeletePayment={handleDeletePayment}
                />

                <LinkManagerPanel
                  profile={profile}
                  links={links}
                  images={images}
                  isUploadingImages={isUploadingImages}
                  shareUrl={shareUrl}
                  onUpdateProfile={setProfile}
                  onAddLink={handleAddLink}
                  onUpdateLink={handleUpdateLink}
                  onDeleteLink={handleDeleteLink}
                  onMoveLink={handleMoveLink}
                  onUploadImages={handleUploadImages}
                  onUpdateImageCaption={handleUpdateImageCaption}
                  onUpdateImageUnit={handleUpdateImageUnit}
                  onSetCoverImage={handleSetCoverImage}
                  onRemoveImage={handleRemoveImage}
                  onResetDefaults={handleResetDefaults}
                  onCopyText={copyToClipboard}
                />

                <StatusGuideSection />
              </>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-stone-200/90 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p className="font-medium text-stone-700">
            {profile.brandName.trim()
              ? `${profile.brandName.trim()} · ${profile.productTitle}`
              : profile.productTitle}
          </p>
          <p className="tabular-nums">
            WhatsApp Order: {profile.whatsappDisplay} · {profile.footerNote}
          </p>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-xs sm:max-w-sm px-4 py-3 rounded-xl bg-stone-900 text-white text-xs sm:text-sm font-medium shadow-lg flex items-center gap-2.5"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
