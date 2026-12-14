export function StatusGuideSection() {
  const steps = [
    {
      num: '01.',
      title: 'Salin Link atau Teks Status',
      desc: 'Klik tombol Salin Link Status WA atau Salin Teks + Link Status di atas setelah semua tautan toko Anda sudah sesuai.',
    },
    {
      num: '02.',
      title: 'Tempel di Status WhatsApp',
      desc: 'Saat mengunggah poster Peyek Kacang di Status WA, tempel link di bagian Keterangan (Caption) atau buat Status Teks baru.',
    },
    {
      num: '03.',
      title: 'Otomatis Bisa Diklik Pembeli',
      desc: 'Pastikan awalan https:// tidak terhapus. Pembeli yang melihat status Anda tinggal mengetuk link biru untuk langsung order.',
    },
  ];

  return (
    <section
      id="cara-pasang"
      aria-labelledby="cara-pasang-heading"
      className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-8"
    >
      <div className="mb-6">
        <p className="text-xs font-medium text-stone-500">Panduan Singkat</p>
        <h2
          id="cara-pasang-heading"
          className="font-display text-xl sm:text-2xl font-bold text-stone-900 mt-1"
        >
          Cara Pasang Agar Link Bisa Diklik di Status WA
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((step) => (
          <div key={step.num} className="pt-4 border-t border-stone-200/80">
            <p className="font-display text-sm font-bold text-emerald-700 tabular-nums">
              {step.num}
            </p>
            <h3 className="font-display text-base font-bold text-stone-900 mt-1.5">{step.title}</h3>
            <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
