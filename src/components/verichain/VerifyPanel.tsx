import { useCallback, useEffect, useState } from "react";
import { generateFileHash } from "@/blockchain/hash";
import {
  findDiplomaByQuery,
  insertDiploma,
  revokeDiploma,
  uploadDiplomaFile,
} from "@/lib/diplomaRepository";
import { isAuthorizedIssuer } from "@/lib/issuerRepository";
import { parseQrPayload } from "@/lib/qr";

import {
  Search,
  QrCode,
  Loader2,
  Upload,
  Wallet,
  ExternalLink,
} from "lucide-react";

import { findDiploma, DIPLOMAS, type Diploma } from "@/data/diplomas";
import { ResultCard, type VerifyState } from "./ResultCard";
import { QrScanner } from "./QrScanner";
import { DiplomaQr } from "./DiplomaQr";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { toast } from "@/hooks/use-toast";

import {
  sendMemo,
  buildDiplomaMemo,
  buildRevokeMemo,
  verifyDiplomaOnChain,
} from "@/lib/solana";

type State = VerifyState;

type Props = {
  initialQuery?: string;
};

export const VerifyPanel = ({ initialQuery = "" }: Props) => {
  const [tab, setTab] = useState<"id" | "qr">("id");
  const [query, setQuery] = useState(initialQuery);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [scanning, setScanning] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
  const [txSignature, setTxSignature] = useState("");
  const [documentHash, setDocumentHash] = useState("");
  const [chainStatus, setChainStatus] = useState<
    "idle" | "checking" | "ok" | "fail"
  >("idle");
  const [chainMessage, setChainMessage] = useState("");
  const [canRevoke, setCanRevoke] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [issuerLabel, setIssuerLabel] = useState<string | null>(null);
  const [lastUploadedId, setLastUploadedId] = useState<string | null>(null);

  const wallet = (window as typeof window & { phantom?: { solana?: unknown } })
    .phantom?.solana as
    | {
        connect: () => Promise<void>;
        publicKey: { toBase58: () => string };
        signTransaction: (tx: unknown) => Promise<unknown>;
      }
    | undefined;

  const [form, setForm] = useState({
    id: "",
    name: "",
    university: "",
    faculty: "",
    major: "",
    degree: "",
    gpa: "",
    graduationDate: "",
    file: null as File | null,
  });

  const checkRevokePermission = useCallback(
    async (diploma: Diploma) => {
      if (!wallet?.publicKey || diploma.status !== "valid") {
        setCanRevoke(false);
        return;
      }
      const walletAddr = wallet.publicKey.toBase58();
      if (walletAddr !== diploma.issuer) {
        setCanRevoke(false);
        return;
      }
      const { authorized } = await isAuthorizedIssuer(walletAddr);
      setCanRevoke(authorized);
    },
    [wallet],
  );

  const verifyChain = useCallback(async (diploma: Diploma) => {
    if (!diploma.txHash) {
      setChainStatus("fail");
      setChainMessage("Transaksi blockchain tidak tersedia.");
      return;
    }
    setChainStatus("checking");
    try {
      const result = await verifyDiplomaOnChain(
        diploma.txHash,
        diploma.id,
        diploma.hash,
      );
      if (result.ok) {
        setChainStatus("ok");
        setChainMessage("");
      } else {
        setChainStatus("fail");
        setChainMessage(result.reason ?? "Verifikasi blockchain gagal.");
      }
    } catch (err) {
      setChainStatus("fail");
      setChainMessage(
        err instanceof Error ? err.message : "Gagal membaca transaksi Solana.",
      );
    }
  }, []);

  const applyDiplomaResult = useCallback(
    async (diploma: Diploma) => {
      setChainStatus("idle");
      setChainMessage("");
      if (diploma.status === "revoked") {
        setState({ kind: "revoked", diploma });
      } else {
        setState({ kind: "valid", diploma });
      }
      await Promise.all([verifyChain(diploma), checkRevokePermission(diploma)]);
    },
    [verifyChain, checkRevokePermission],
  );

  const runVerify = useCallback(
    async (rawQuery: string) => {
      const q = rawQuery.trim();
      if (!q) {
        toast({ title: "Masukkan nomor ijazah atau scan QR" });
        return;
      }

      setQuery(q);
      setState({ kind: "loading" });
      setScanning(false);

      try {
        const { data: fromDb, error } = await findDiplomaByQuery(q);

        if (error) {
          toast({
            title: "Database Error",
            description: error.message,
            variant: "destructive",
          });
          setState({ kind: "idle" });
          return;
        }

        const diploma = fromDb ?? findDiploma(q);

        if (!diploma) {
          setState({ kind: "notfound", query: q });
          setChainStatus("idle");
          setCanRevoke(false);
          return;
        }

        await applyDiplomaResult(diploma);
      } catch (err) {
        console.error(err);
        toast({
          title: "Verifikasi gagal",
          variant: "destructive",
        });
        setState({ kind: "idle" });
      }
    },
    [applyDiplomaResult],
  );

  useEffect(() => {
    const q = initialQuery.trim();
    if (!q) return;
    runVerify(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat buka link ?v=
  }, [initialQuery]);

  useEffect(() => {
    if (!uploadOpen || !wallet) return;
    (async () => {
      try {
        await wallet.connect();
        const addr = wallet.publicKey.toBase58();
        const { authorized, issuer } = await isAuthorizedIssuer(addr);
        if (authorized && issuer) {
          setIssuerLabel(`${issuer.label} — ${issuer.universityName}`);
          setForm((f) =>
            f.university ? f : { ...f, university: issuer.universityName },
          );
        } else {
          setIssuerLabel(null);
        }
      } catch {
        setIssuerLabel(null);
      }
    })();
  }, [uploadOpen, wallet]);

  const resetForm = () => {
    setForm({
      id: "",
      name: "",
      university: "",
      faculty: "",
      major: "",
      degree: "",
      gpa: "",
      graduationDate: "",
      file: null,
    });
  };

  const handleQrScan = (decoded: string) => {
    const id = parseQrPayload(decoded);
    if (!id) {
      toast({
        title: "QR tidak dikenali",
        description: "Pastikan QR dari sistem VeriChain.",
        variant: "destructive",
      });
      return;
    }
    setTab("id");
    runVerify(id);
  };

  const handleRevoke = async () => {
    if (state.kind !== "valid" || !wallet) return;

    const diploma = state.diploma;
    try {
      setRevoking(true);
      await wallet.connect();
      const walletAddr = wallet.publicKey.toBase58();

      const { authorized } = await isAuthorizedIssuer(walletAddr);
      if (!authorized) {
        toast({
          title: "Wallet tidak terotorisasi",
          description:
            "Hanya wallet kampus terdaftar yang boleh mencabut ijazah. Daftarkan wallet di Supabase (authorized_issuers).",
          variant: "destructive",
        });
        return;
      }

      if (walletAddr !== diploma.issuer) {
        toast({
          title: "Bukan penerbit asli",
          description: "Hanya wallet yang menerbitkan ijazah ini yang dapat mencabutnya.",
          variant: "destructive",
        });
        return;
      }

      const memo = buildRevokeMemo(diploma.id);
      await sendMemo(wallet, memo);

      const { data: revoked, error } = await revokeDiploma(diploma.id, walletAddr);
      if (error || !revoked) {
        toast({
          title: "Pencabutan gagal di database",
          description: error?.message,
          variant: "destructive",
        });
        return;
      }

      const idx = DIPLOMAS.findIndex((d) => d.id === revoked.id);
      if (idx >= 0) DIPLOMAS[idx] = revoked;
      else DIPLOMAS.unshift(revoked);

      await applyDiplomaResult(revoked);
      toast({ title: "Ijazah berhasil dicabut" });
    } catch (err) {
      console.error(err);
      toast({
        title: "Gagal mencabut",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setRevoking(false);
    }
  };

  const handleSubmitUpload = async () => {
    try {
      const gpaValue = Number(form.gpa);
      const missing =
        !form.id.trim() ||
        !form.name.trim() ||
        !form.university.trim() ||
        !form.faculty.trim() ||
        !form.major.trim() ||
        !form.gpa.trim() ||
        !form.graduationDate ||
        !form.file;

      if (missing) {
        toast({
          title: "Lengkapi semua data",
          description:
            "Nomor ijazah, nama, universitas, fakultas, program studi, IPK, tanggal lulus, dan file wajib diisi.",
        });
        return;
      }

      if (Number.isNaN(gpaValue) || gpaValue < 0 || gpaValue > 4) {
        toast({
          title: "IPK tidak valid",
          description: "IPK harus berupa angka antara 0.00 dan 4.00.",
          variant: "destructive",
        });
        return;
      }

      if (!wallet) {
        toast({
          title: "Phantom Wallet belum terinstall",
          variant: "destructive",
        });
        return;
      }

      setSubmitting(true);
      await wallet.connect();
      const walletAddr = wallet.publicKey.toBase58();

      const { authorized, issuer, error: issuerErr } =
        await isAuthorizedIssuer(walletAddr);
      if (issuerErr) {
        toast({
          title: "Cek otorisasi gagal",
          description: issuerErr.message,
          variant: "destructive",
        });
        return;
      }
      if (!authorized) {
        toast({
          title: "Wallet belum terdaftar",
          description:
            "Hanya wallet kampus di tabel authorized_issuers (Supabase) yang boleh menerbitkan ijazah. Jalankan supabase/authorized-issuers.sql dan masukkan alamat Phantom kamu.",
          variant: "destructive",
        });
        return;
      }

      setProgressMsg("Generate SHA-256 document...");
      const rawHash = await generateFileHash(form.file);
      const hash = rawHash.startsWith("0x") ? rawHash : `0x${rawHash}`;
      setDocumentHash(hash);

      setProgressMsg("Mengunggah file ke Supabase Storage...");
      const { path: filePath, error: storageError } = await uploadDiplomaFile(
        form.file,
        form.id.trim(),
      );

      if (storageError || !filePath) {
        toast({
          title: "Upload Storage gagal",
          description: storageError?.message ?? "Path file tidak valid",
          variant: "destructive",
        });
        return;
      }

      setProgressMsg("Mengirim data ke Solana Devnet...");
      const memo = buildDiplomaMemo({
        id: form.id.trim(),
        hash,
        university: form.university.trim(),
        faculty: form.faculty.trim(),
        major: form.major.trim(),
        gpa: gpaValue,
        graduationDate: form.graduationDate,
      });

      const { signature, slot } = await sendMemo(wallet, memo);
      setTxSignature(signature);

      const diploma: Diploma = {
        id: form.id.trim(),
        name: form.name.trim(),
        university: form.university.trim(),
        faculty: form.faculty.trim(),
        major: form.major.trim(),
        degree: form.degree.trim(),
        gpa: gpaValue,
        graduationDate: form.graduationDate,
        issuedAt: new Date().toISOString(),
        hash,
        txHash: signature,
        blockNumber: Number(slot),
        issuer: walletAddr,
        status: "valid",
      };

      setProgressMsg("Menyimpan ke database...");
      const { data: saved, error: dbError } = await insertDiploma(diploma, filePath);

      if (dbError || !saved) {
        toast({
          title: "Tx berhasil, database gagal",
          description:
            dbError?.message ??
            "Data tidak tersimpan. Cek RLS & authorized_issuers di Supabase.",
          variant: "destructive",
        });
        window.open(
          `https://explorer.solana.com/tx/${signature}?cluster=devnet`,
          "_blank",
        );
        return;
      }

      DIPLOMAS.unshift(saved);
      setLastUploadedId(saved.id);
      await applyDiplomaResult(saved);

      toast({
        title: "Berhasil upload",
        description: issuer
          ? `Diterbitkan sebagai ${issuer.universityName}. QR verifikasi siap digunakan.`
          : "File, database, dan Solana Devnet tersimpan.",
      });

      window.open(
        `https://explorer.solana.com/tx/${signature}?cluster=devnet`,
        "_blank",
      );

      resetForm();
      setUploadOpen(false);
    } catch (err) {
      console.error(err);
      toast({
        title: "Upload Error",
        description:
          err instanceof Error ? err.message : "Gagal menyelesaikan upload",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      setProgressMsg("");
    }
  };

  return (
    <section id="verify" className="py-20 scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-xl">
          <div className="mb-4 flex gap-2 rounded-xl bg-muted/50 p-1">
            <button
              type="button"
              onClick={() => setTab("id")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === "id" ? "bg-background shadow" : "text-muted-foreground"
              }`}
            >
              <Search className="mr-2 inline h-4 w-4" />
              Nomor Ijazah
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("qr");
                setScanning(true);
              }}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === "qr" ? "bg-background shadow" : "text-muted-foreground"
              }`}
            >
              <QrCode className="mr-2 inline h-4 w-4" />
              Scan QR
            </button>
          </div>

          {tab === "id" ? (
            <div className="flex flex-col gap-4 md:flex-row">
              <input
                type="text"
                placeholder="Masukkan nomor ijazah..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runVerify(query)}
                className="flex-1 rounded-xl border border-border bg-background px-4 py-3"
              />
              <button
                type="button"
                onClick={() => runVerify(query)}
                className="rounded-xl bg-primary px-6 py-3 text-white"
              >
                <Search className="mr-2 inline h-4 w-4" />
                Verify
              </button>
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="rounded-xl border border-border px-6 py-3"
              >
                <Upload className="mr-2 inline h-4 w-4" />
                Upload Ijazah
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <QrScanner
                active={scanning}
                onScan={handleQrScan}
                onClose={() => setScanning(false)}
              />
              <p className="text-center text-sm text-muted-foreground">
                Atau masukkan nomor manual lalu Verify
              </p>
              <div className="flex flex-col gap-4 md:flex-row">
                <input
                  type="text"
                  placeholder="Nomor ijazah dari QR..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 rounded-xl border border-border bg-background px-4 py-3"
                />
                <button
                  type="button"
                  onClick={() => runVerify(query)}
                  className="rounded-xl bg-primary px-6 py-3 text-white"
                >
                  Verify
                </button>
              </div>
            </div>
          )}

          <div className="mt-10">
            <ResultCard
              state={state}
              chainStatus={chainStatus}
              chainMessage={chainMessage}
              canRevoke={canRevoke}
              revoking={revoking}
              onRevoke={handleRevoke}
            />
          </div>

          {lastUploadedId && state.kind === "valid" && state.diploma.id === lastUploadedId ? (
            <div className="mt-6 max-w-xs">
              <DiplomaQr diplomaId={lastUploadedId} title="QR baru diterbitkan" />
            </div>
          ) : null}

          {documentHash ? (
            <div className="mt-6 rounded-2xl border border-border bg-secondary/40 p-5">
              <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Document Hash (SHA-256)
              </p>
              <p className="break-all font-mono text-xs text-brand-deep">{documentHash}</p>
            </div>
          ) : null}

          {txSignature ? (
            <div className="mt-4 rounded-2xl border border-border bg-secondary/40 p-5">
              <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Transaction Signature (Solana Devnet)
              </p>
              <p className="break-all font-mono text-xs text-brand-deep">{txSignature}</p>
              <a
                href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm text-brand-steel hover:underline"
              >
                <ExternalLink className="h-4 w-4" />
                View on Solana Explorer
              </a>
            </div>
          ) : null}
        </div>
      </div>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload Ijazah Baru</DialogTitle>
            <DialogDescription>
              Hanya wallet kampus terdaftar (authorized_issuers) yang dapat menerbitkan.
              Data disimpan di Supabase + dicatat di Solana Devnet.
            </DialogDescription>
          </DialogHeader>

          {issuerLabel ? (
            <p className="rounded-xl border border-success/30 bg-success/10 px-4 py-2 text-sm text-success">
              Terotorisasi: {issuerLabel}
            </p>
          ) : (
            <p className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-2 text-sm text-warning">
              Hubungkan Phantom dan pastikan wallet terdaftar di Supabase sebelum upload.
            </p>
          )}

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Nomor Ijazah</label>
              <input
                type="text"
                placeholder="Contoh: IJZ-2024-001"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-3"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Nama Lengkap</label>
              <input
                type="text"
                placeholder="Nama mahasiswa"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-3"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Universitas</label>
              <input
                type="text"
                placeholder="Contoh: Universitas Indonesia"
                value={form.university}
                onChange={(e) => setForm({ ...form, university: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-3"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Fakultas</label>
              <input
                type="text"
                placeholder="Contoh: Fakultas Ilmu Komputer"
                value={form.faculty}
                onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-3"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Program Studi</label>
              <input
                type="text"
                placeholder="Contoh: Teknik Informatika"
                value={form.major}
                onChange={(e) => setForm({ ...form, major: e.target.value })}
                className="w-full rounded-xl border border-border px-4 py-3"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">IPK</label>
                <input
                  type="number"
                  min="0"
                  max="4"
                  step="0.01"
                  placeholder="3.75"
                  value={form.gpa}
                  onChange={(e) => setForm({ ...form, gpa: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-3"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Tanggal Lulus</label>
                <input
                  type="date"
                  value={form.graduationDate}
                  onChange={(e) =>
                    setForm({ ...form, graduationDate: e.target.value })
                  }
                  className="w-full rounded-xl border border-border px-4 py-3"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                File Ijazah (PDF / gambar)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) =>
                  setForm({
                    ...form,
                    file: e.target.files?.[0] ?? null,
                  })
                }
                className="w-full"
              />
            </div>

            <button
              type="button"
              onClick={handleSubmitUpload}
              disabled={submitting}
              className="w-full rounded-xl bg-primary px-6 py-3 text-white disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                  {progressMsg}
                </>
              ) : (
                <>
                  <Wallet className="mr-2 inline h-4 w-4" />
                  Terbitkan ke Database & Solana
                </>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};
