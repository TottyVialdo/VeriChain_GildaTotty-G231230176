import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Wallet,
  Plus,
  Trash2,
  Loader2,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import {
  listIssuers,
  upsertIssuer,
  setIssuerActive,
  deleteIssuer,
  type AuthorizedIssuer,
} from "@/lib/issuerRepository";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const emptyForm = {
  walletAddress: "",
  universityName: "",
  label: "",
  active: true,
  isAdmin: false,
};

const Admin = () => {
  const { walletAddress, isAdmin, checking, connect, refresh: refreshAdmin } =
    useAdminAccess();
  const [issuers, setIssuers] = useState<AuthorizedIssuer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingWallet, setEditingWallet] = useState<string | null>(null);

  const loadIssuers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await listIssuers();
    if (error) {
      console.warn("Failed to load issuers:", error.message);
      // Only show toast jika tabel sudah ada tapi ada error lain
      // toast({
      //   title: "Gagal memuat data",
      //   description: error.message,
      //   variant: "destructive",
      // });
    } else {
      setIssuers(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAdmin) loadIssuers();
  }, [isAdmin, loadIssuers]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingWallet(null);
  };

  const startEdit = (issuer: AuthorizedIssuer) => {
    setEditingWallet(issuer.walletAddress);
    setForm({
      walletAddress: issuer.walletAddress,
      universityName: issuer.universityName,
      label: issuer.label,
      active: issuer.active,
      isAdmin: issuer.isAdmin,
    });
  };

  const handleSave = async () => {
    if (!form.walletAddress.trim() || !form.universityName.trim()) {
      toast({
        title: "Wallet & universitas wajib diisi",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const { error } = await upsertIssuer({
      walletAddress: form.walletAddress,
      universityName: form.universityName,
      label: form.label,
      active: form.active,
      isAdmin: form.isAdmin,
    });
    setSaving(false);

    if (error) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: editingWallet ? "Issuer diperbarui" : "Issuer ditambahkan",
    });
    resetForm();
    loadIssuers();
  };

  const handleToggleActive = async (issuer: AuthorizedIssuer) => {
    const { error } = await setIssuerActive(issuer.walletAddress, !issuer.active);
    if (error) {
      toast({
        title: "Gagal mengubah status",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    loadIssuers();
  };

  const handleDelete = async (wallet: string) => {
    if (wallet === walletAddress) {
      toast({
        title: "Tidak bisa hapus wallet sendiri",
        variant: "destructive",
      });
      return;
    }
    if (!confirm(`Hapus issuer ${wallet}?`)) return;

    const { error } = await deleteIssuer(wallet);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    toast({ title: "Issuer dihapus" });
    if (editingWallet === wallet) resetForm();
    loadIssuers();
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
                Admin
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
        {!walletAddress ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-xl">
            <Wallet className="mx-auto mb-4 h-12 w-12 text-brand-steel" />
            <h1 className="font-display text-2xl font-bold mb-2">Admin Kampus</h1>
            <p className="text-muted-foreground text-sm mb-6">
              Hubungkan Phantom wallet admin untuk mengelola daftar penerbit ijazah.
            </p>
            <Button
              onClick={() =>
                connect().catch((e) =>
                  toast({
                    title: "Gagal connect",
                    description: e instanceof Error ? e.message : undefined,
                    variant: "destructive",
                  }),
                )
              }
            >
              <Wallet className="mr-2 h-4 w-4" />
              Connect Phantom
            </Button>
          </div>
        ) : checking ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-destructive/30 bg-card p-8 text-center">
            <h1 className="font-display text-2xl font-bold mb-2 text-destructive">
              Akses ditolak
            </h1>
            <p className="text-muted-foreground text-sm mb-4">
              Wallet <code className="font-mono text-xs">{walletAddress}</code> bukan
              admin. Set <code className="text-xs">is_admin = true</code> di Supabase
              atau tambahkan ke <code className="text-xs">VITE_ADMIN_WALLETS</code> di
              .env
            </p>
            <Button variant="outline" onClick={() => refreshAdmin()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Cek ulang
            </Button>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-display text-3xl font-bold">Kelola Penerbit</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Wallet admin:{" "}
                  <code className="font-mono text-xs">{walletAddress}</code>
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={loadIssuers}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-lg">
              <h2 className="font-display text-lg font-bold mb-4">
                {editingWallet ? "Edit Issuer" : "Tambah Issuer Baru"}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="wallet">Alamat Wallet (Phantom)</Label>
                  <Input
                    id="wallet"
                    placeholder="Contoh: 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuZosgAsU"
                    value={form.walletAddress}
                    disabled={Boolean(editingWallet)}
                    onChange={(e) =>
                      setForm({ ...form, walletAddress: e.target.value })
                    }
                    className="font-mono text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="univ">Universitas</Label>
                  <Input
                    id="univ"
                    value={form.universityName}
                    onChange={(e) =>
                      setForm({ ...form, universityName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="label">Label / Jabatan</Label>
                  <Input
                    id="label"
                    placeholder="Admin Penerbitan Ijazah"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="active"
                    checked={form.active}
                    onCheckedChange={(active) => setForm({ ...form, active })}
                  />
                  <Label htmlFor="active">Aktif (boleh terbitkan ijazah)</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch
                    id="isAdmin"
                    checked={form.isAdmin}
                    onCheckedChange={(isAdmin) => setForm({ ...form, isAdmin })}
                  />
                  <Label htmlFor="isAdmin">Admin (akses halaman ini)</Label>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  {editingWallet ? "Simpan Perubahan" : "Tambah Issuer"}
                </Button>
                {editingWallet ? (
                  <Button variant="outline" onClick={resetForm}>
                    Batal
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
              <div className="border-b border-border px-6 py-4">
                <h2 className="font-display text-lg font-bold">
                  Daftar Issuer ({issuers.length})
                </h2>
              </div>
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : issuers.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">
                  Belum ada issuer. Tambahkan wallet kampus di form atas.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Wallet</TableHead>
                      <TableHead>Universitas</TableHead>
                      <TableHead>Label</TableHead>
                      <TableHead>Aktif</TableHead>
                      <TableHead>Admin</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {issuers.map((issuer) => (
                      <TableRow key={issuer.walletAddress}>
                        <TableCell className="font-mono text-xs max-w-[140px] truncate">
                          {issuer.walletAddress}
                        </TableCell>
                        <TableCell>{issuer.universityName}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {issuer.label || "—"}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={issuer.active}
                            onCheckedChange={() => handleToggleActive(issuer)}
                          />
                        </TableCell>
                        <TableCell>
                          {issuer.isAdmin ? (
                            <span className="text-xs font-semibold text-success">
                              Ya
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Tidak</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => startEdit(issuer)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDelete(issuer.walletAddress)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
