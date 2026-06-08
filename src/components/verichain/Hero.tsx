import { ArrowRight, Sparkles } from "lucide-react";

export const Hero = () => (
  <section id="top" className="relative overflow-hidden bg-brand-deep text-primary-foreground">
    <div className="absolute inset-0 grid-bg opacity-10 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
    <div
      className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full blur-3xl opacity-40"
      style={{ background: "hsl(var(--brand-sky))" }}
    />
    <div
      className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full blur-3xl opacity-30"
      style={{ background: "hsl(var(--brand-mint))" }}
    />
    <div className="container relative py-24 md:py-36">
      <div className="max-w-3xl mx-auto text-center animate-fade-up">
        <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs mb-6 border border-white/20 bg-white/5 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-brand-mint" />
          Powered by Blockchain · Anti-Pemalsuan
        </div>
        <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.05] mb-6">
          Verifikasi Ijazah,<br />
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: "linear-gradient(135deg, hsl(184 53% 64%), hsl(165 91% 67%))" }}
          >
            Tanpa Ragu.
          </span>
        </h1>
        <p className="text-lg text-white/75 max-w-2xl mx-auto mb-10">
          Cek keaslian ijazah dalam hitungan detik. Pindai QR Code atau masukkan
          nomor ijazah — data terverifikasi langsung dari jaringan blockchain
          yang tidak dapat dipalsukan.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#verify"
            className="group inline-flex items-center gap-2 rounded-full bg-accent-gradient text-brand-deep px-6 py-3 font-semibold glow hover:scale-[1.02] transition"
          >
            Mulai Verifikasi
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
          </a>
          <a
            href="#how"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold border border-white/25 bg-white/5 hover:bg-white/10 transition"
          >
            Cara Kerja
          </a>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-6 max-w-2xl mx-auto">
          {[
            { v: "12.4K+", l: "Ijazah Tercatat" },
            { v: "98", l: "Universitas" },
            { v: "<2s", l: "Verifikasi" },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl p-4 border border-white/15 bg-white/5 backdrop-blur">
              <div className="font-display text-2xl font-bold text-brand-mint">{s.v}</div>
              <div className="text-xs text-white/70 mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);