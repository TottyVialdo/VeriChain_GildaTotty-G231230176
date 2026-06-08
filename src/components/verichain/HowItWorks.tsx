const STEPS = [
  {
    n: "01",
    title: "Kampus Terotorisasi",
    desc: "Wallet kampus terdaftar di Supabase menghubungkan Phantom, lalu mengisi data ijazah lengkap.",
  },
  {
    n: "02",
    title: "Tercatat di Blockchain",
    desc: "Hash SHA-256 dan metadata dikirim ke Solana Devnet; file asli disimpan di Supabase Storage.",
  },
  {
    n: "03",
    title: "QR Code Diterbitkan",
    desc: "Sistem membuat QR berisi nomor ijazah — bisa dicetak di ijazah fisik atau dibagikan digital.",
  },
  {
    n: "04",
    title: "Verifikasi Instan",
    desc: "Scan QR atau masukkan nomor ijazah → data database dicek silang dengan transaksi Solana.",
  },
];

export const HowItWorks = () => (
  <section id="how" className="relative py-24 bg-secondary/40">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <div className="inline-block text-xs uppercase tracking-widest text-brand-steel font-semibold mb-3">Cara Kerja</div>
        <h2 className="font-display text-3xl md:text-5xl font-bold">
          Empat langkah, <span className="text-gradient">selesai.</span>
        </h2>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 relative">
        {STEPS.map((s) => (
          <div key={s.n} className="glass rounded-2xl p-6 relative overflow-hidden border-t-4 border-t-brand-steel">
            <div className="font-display text-6xl font-bold text-brand-sky opacity-50 absolute -top-4 -right-2">
              {s.n}
            </div>
            <h3 className="font-display text-lg font-bold mb-2 mt-8">{s.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
