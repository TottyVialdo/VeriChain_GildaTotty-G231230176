import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Settings, Moon, Sun, Loader2, Plus, X } from "lucide-react";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import { useTheme } from "@/hooks/useTheme";
import { upsertIssuer } from "@/lib/issuerRepository";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export const Navbar = () => {
  const { isAdmin, checking, walletAddress } = useAdminAccess();
  const { theme, toggleTheme } = useTheme();
  const [openPopover, setOpenPopover] = useState(false);
  const [quickForm, setQuickForm] = useState({ wallet: "", university: "" });
  const [saving, setSaving] = useState(false);

  const handleQuickAdd = async () => {
    if (!quickForm.wallet.trim() || !quickForm.university.trim()) {
      toast({
        title: "Wallet & universitas wajib diisi",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const { error } = await upsertIssuer({
      walletAddress: quickForm.wallet.trim(),
      universityName: quickForm.university.trim(),
      label: "Publisher",
      active: true,
      isAdmin: false,
    });
    setSaving(false);

    if (error) {
      toast({
        title: "Gagal menambah issuer",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "✅ Issuer ditambahkan",
      description: `${quickForm.wallet.slice(0, 8)}... siap terbitkan ijazah`,
    });
    setQuickForm({ wallet: "", university: "" });
    setOpenPopover(false);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="relative">
            <ShieldCheck className="h-7 w-7 text-brand-deep animate-pulse-glow" />
          </div>
          <span className="font-display text-xl font-bold text-brand-deep">
            Veri<span className="text-brand-steel">Chain</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="/#verify" className="hover:text-foreground transition">
            Verifikasi
          </a>
          <a href="/#features" className="hover:text-foreground transition">
            Fitur
          </a>
          <a href="/#how" className="hover:text-foreground transition">
            Cara Kerja
          </a>
          <a href="/#about" className="hover:text-foreground transition">
            Tentang
          </a>
          <Link
            to="/register-admin"
            className="hover:text-foreground transition text-xs font-semibold text-brand-sky"
          >
            Daftar Admin
          </Link>
          {checking ? (
            <div className="inline-flex items-center gap-1 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking...
            </div>
          ) : isAdmin ? (
            <div className="inline-flex items-center gap-4">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 hover:text-foreground transition text-brand-mint font-semibold"
              >
                <Settings className="h-4 w-4" />
                Admin
              </Link>
              <Popover open={openPopover} onOpenChange={setOpenPopover}>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Issuer
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm">Tambah Issuer Baru</h3>
                      <button
                        onClick={() => setOpenPopover(false)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quick-wallet" className="text-xs">
                        Wallet Address
                      </Label>
                      <Input
                        id="quick-wallet"
                        placeholder="Paste wallet Phantom..."
                        value={quickForm.wallet}
                        onChange={(e) =>
                          setQuickForm({ ...quickForm, wallet: e.target.value })
                        }
                        className="font-mono text-xs"
                        disabled={saving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quick-univ" className="text-xs">
                        Universitas
                      </Label>
                      <Input
                        id="quick-univ"
                        placeholder="Nama universitas..."
                        value={quickForm.university}
                        onChange={(e) =>
                          setQuickForm({ ...quickForm, university: e.target.value })
                        }
                        className="text-xs"
                        disabled={saving}
                      />
                    </div>
                    <Button
                      onClick={handleQuickAdd}
                      disabled={saving}
                      className="w-full"
                      size="sm"
                    >
                      {saving ? (
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      ) : (
                        <Plus className="mr-1 h-3 w-3" />
                      )}
                      {saving ? "Menambah..." : "Tambah Issuer"}
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          ) : null}
        </nav>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="rounded-full border border-border px-3 py-2 text-sm hover:bg-secondary transition"
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>
          {checking ? (
            <div className="md:hidden rounded-full border border-border px-3 py-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : isAdmin ? (
            <div className="md:hidden flex items-center gap-2">
              <Link
                to="/admin"
                className="rounded-full bg-brand-mint text-brand-deep px-3 py-2 text-sm font-semibold"
                aria-label="Admin"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <Popover open={openPopover} onOpenChange={setOpenPopover}>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm">Tambah Issuer Baru</h3>
                      <button
                        onClick={() => setOpenPopover(false)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quick-wallet-mobile" className="text-xs">
                        Wallet Address
                      </Label>
                      <Input
                        id="quick-wallet-mobile"
                        placeholder="Paste wallet Phantom..."
                        value={quickForm.wallet}
                        onChange={(e) =>
                          setQuickForm({ ...quickForm, wallet: e.target.value })
                        }
                        className="font-mono text-xs"
                        disabled={saving}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quick-univ-mobile" className="text-xs">
                        Universitas
                      </Label>
                      <Input
                        id="quick-univ-mobile"
                        placeholder="Nama universitas..."
                        value={quickForm.university}
                        onChange={(e) =>
                          setQuickForm({ ...quickForm, university: e.target.value })
                        }
                        className="text-xs"
                        disabled={saving}
                      />
                    </div>
                    <Button
                      onClick={handleQuickAdd}
                      disabled={saving}
                      className="w-full"
                      size="sm"
                    >
                      {saving ? (
                        <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                      ) : (
                        <Plus className="mr-1 h-3 w-3" />
                      )}
                      {saving ? "Menambah..." : "Tambah"}
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          ) : null}
          <a
            href="/#verify"
            className="rounded-full bg-brand-gradient text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-90 transition shadow-sm"
          >
            Cek Ijazah
          </a>
        </div>
      </div>
    </header>
  );
};
