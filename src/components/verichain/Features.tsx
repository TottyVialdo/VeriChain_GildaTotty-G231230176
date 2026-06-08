import {
  Fingerprint,
  QrCode,
  FileCheck2,
  Database,
  ShieldCheck,
  Layers,
} from "lucide-react";

const FEATURES = [
  {
    icon: Fingerprint,
    title: "Hash di Blockchain",
    desc: "SHA-256 dokumen ijazah + metadata akademik dicatat permanen di Solana Devnet (memo transaksi).",
  },
  {
    icon: QrCode,
    title: "Verifikasi QR Code",
    desc: "Setiap ijazah mendapat QR unik. Pemberi kerja memindai QR atau membuka link verifikasi langsung.",
  },
  {
    icon: FileCheck2,
    title: "Otorisasi Penerbit",
    desc: "Hanya wallet kampus terdaftar di database yang boleh menerbitkan atau mencabut ijazah.",
  },
  {
    icon: Database,
    title: "Database Terpusat",
    desc: "Metadata lengkap (universitas, fakultas, prodi, IPK, tanggal lulus) tersimpan aman di Supabase.",
  },
  {
    icon: Layers,
    title: "Penyimpanan Ganda",
    desc: "File ijazah di Supabase Storage, bukti hash di blockchain — verifikasi silang saat pengecekan.",
  },
  {
    icon: ShieldCheck,
    title: "Anti Manipulasi",
    desc: "Saat verifikasi, sistem membandingkan data database dengan memo Solana agar konsisten.",
  },
];

export const Features = () => (
  <section id="features" className="container py-24">
    <div className="text-center max-w-2xl mx-auto mb-16">
      <div className="inline-block text-xs uppercase tracking-widest text-brand-steel font-semibold mb-3">Fitur</div>
      <h2 className="font-display text-3xl md:text-5xl font-bold">
        Dibangun untuk <span className="text-gradient">Kepercayaan</span>
      </h2>
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
      {FEATURES.map((f, i) => {
        const Icon = f.icon;
        return (
          <div
            key={f.title}
            className="glass rounded-2xl p-6 hover:border-brand-steel/50 hover:-translate-y-1 transition group"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="h-12 w-12 rounded-xl bg-accent-gradient flex items-center justify-center mb-4 shadow-sm">
              <Icon className="h-6 w-6 text-brand-deep" />
            </div>
            <h3 className="font-display text-lg font-bold mb-2">{f.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </div>
        );
      })}
    </div>
  </section>
);
