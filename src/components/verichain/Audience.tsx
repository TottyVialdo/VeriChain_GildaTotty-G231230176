import { GraduationCap, Building, Briefcase, Landmark } from "lucide-react";

const ITEMS = [
  { icon: GraduationCap, title: "Lulusan", desc: "Dapatkan ijazah digital yang aman, mudah dibagikan, & tidak dapat dipalsukan." },
  { icon: Building, title: "Perguruan Tinggi", desc: "Permudah pengelolaan ijazah, tingkatkan reputasi, kurangi beban verifikasi." },
  { icon: Briefcase, title: "Pemberi Kerja", desc: "Verifikasi calon karyawan dalam hitungan detik tanpa proses manual." },
  { icon: Landmark, title: "Pemerintah", desc: "Pantau data ijazah nasional & berantas peredaran ijazah palsu." },
];

export const Audience = () => (
  <section id="about" className="container py-24">
    <div className="grid md:grid-cols-2 gap-12 items-center">
      <div>
        <div className="text-xs uppercase tracking-widest text-brand-steel font-semibold mb-3">Untuk Siapa</div>
        <h2 className="font-display text-3xl md:text-5xl font-bold mb-5">
          Satu platform,<br /><span className="text-gradient">empat manfaat.</span>
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          VeriChain dirancang sebagai ekosistem terbuka — menjembatani lulusan,
          institusi pendidikan, industri, dan pemerintah dalam satu standar
          verifikasi ijazah yang transparan dan tepercaya.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {ITEMS.map((i) => {
          const Icon = i.icon;
          return (
            <div key={i.title} className="glass rounded-2xl p-5 hover:border-brand-steel/50 transition">
              <div className="h-10 w-10 rounded-lg bg-accent-gradient flex items-center justify-center mb-3">
                <Icon className="h-5 w-5 text-brand-deep" />
              </div>
              <div className="font-display font-bold mb-1">{i.title}</div>
              <p className="text-xs text-muted-foreground">{i.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);