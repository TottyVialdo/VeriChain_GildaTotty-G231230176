import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowLeft, Plus, Loader2 } from "lucide-react";
import { registerAdmin } from "@/lib/issuerRepository";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const emptyForm = {
  walletAddress: "",
  universityName: "",
  label: "",
  active: true,
};

export const RegisterAdmin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const handleRegister = async () => {
    if (!form.walletAddress.trim() || !form.universityName.trim()) {
      toast({
        title: "Wallet & universitas wajib diisi",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const { data, error } = await registerAdmin(
      form.walletAddress,
      form.universityName,
      form.label,
      form.active,
    );
    setSaving(false);

    if (error) {
      toast({
        title: "Gagal mendaftar admin",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "✅ Admin berhasil terdaftar!",
      description: `Wallet ${form.walletAddress.slice(0, 8)}... sekarang admin untuk ${form.universityName}`,
    });

    // Reset & redirect
    setForm(emptyForm);
    setTimeout(() => navigate("/admin"), 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-brand-deep" />
            <span className="font-display text-xl font-bold text-brand-deep">
              Veri<span className="text-brand-steel">Chain</span>
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                Daftar Admin
              </span>
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
        </div>
      </header>

      <main className="container py-10">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-3xl border border-border bg-card p-8 shadow-lg">
            <div className="mb-8">
              <h1 className="font-display text-3xl font-bold mb-2">
                Daftar Admin Kampus
              </h1>
              <p className="text-muted-foreground text-sm">
                Daftarkan universitas baru sebagai admin penerbit ijazah. Admin akan mendapatkan akses penuh untuk mengelola publisher dan verifikasi ijazah.
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="wallet" className="text-sm font-semibold">
                  Alamat Wallet Phantom <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="wallet"
                  placeholder="Contoh: 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuZosgAsU"
                  value={form.walletAddress}
                  onChange={(e) =>
                    setForm({ ...form, walletAddress: e.target.value })
                  }
                  disabled={saving}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Paste wallet yang akan menjadi admin universitas
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="univ" className="text-sm font-semibold">
                  Nama Universitas <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="univ"
                  placeholder="Contoh: Universitas Indonesia"
                  value={form.universityName}
                  onChange={(e) =>
                    setForm({ ...form, universityName: e.target.value })
                  }
                  disabled={saving}
                />
                <p className="text-xs text-muted-foreground">
                  Nama resmi universitas
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="label" className="text-sm font-semibold">
                  Label / Jabatan (Opsional)
                </Label>
                <Input
                  id="label"
                  placeholder="Contoh: Admin Penerbitan Ijazah"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  disabled={saving}
                />
                <p className="text-xs text-muted-foreground">
                  Deskripsi peran admin di universitas
                </p>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 border border-border">
                <Switch
                  id="active"
                  checked={form.active}
                  onCheckedChange={(active) => setForm({ ...form, active })}
                  disabled={saving}
                />
                <Label
                  htmlFor="active"
                  className="text-sm font-medium flex-1 cursor-pointer"
                >
                  Aktif (Admin dapat segera menggunakan sistem)
                </Label>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground mb-4">
                  ℹ️ Setelah mendaftar, admin akan memiliki akses penuh ke panel admin untuk mengelola publisher ijazah universitas.
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={handleRegister}
                    disabled={saving}
                    className="flex-1"
                    size="lg"
                  >
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="mr-2 h-4 w-4" />
                    )}
                    {saving ? "Mendaftar..." : "Daftar Admin"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setForm(emptyForm)}
                    disabled={saving}
                    size="lg"
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 p-6 rounded-lg bg-secondary/30 border border-border">
            <h3 className="font-semibold text-sm mb-3">❓ Pertanyaan?</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• <strong>Wallet:</strong> Gunakan wallet Phantom yang akan mengelola universitas</li>
              <li>• <strong>Universitas:</strong> Nama resmi universitas tempat admin bekerja</li>
              <li>• <strong>Label:</strong> Deskripsi peran admin (opsional)</li>
              <li>• <strong>Aktif:</strong> Toggle untuk langsung mengaktifkan akun admin</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RegisterAdmin;
