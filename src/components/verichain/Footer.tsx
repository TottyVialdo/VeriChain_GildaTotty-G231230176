import { ShieldCheck } from "lucide-react";

export const Footer = () => (
  <footer className="border-t border-white/10 py-10 mt-20 bg-brand-deep text-white/70">
    <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-brand-mint" />
        <span className="font-display font-bold text-white">VeriChain</span>
        <span>· Verifikasi Ijazah Berbasis Blockchain</span>
      </div>
      <div>© {new Date().getFullYear()} VeriChain. Built on-chain.</div>
    </div>
  </footer>
);