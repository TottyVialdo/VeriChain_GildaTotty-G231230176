import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Copy,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Ban,
  Loader2,
} from "lucide-react";
import type { Diploma } from "@/data/diplomas";
import {
  explorerTxUrl,
  explorerBlockUrl,
  explorerAddressUrl,
} from "@/lib/solana";
import { DiplomaQr } from "./DiplomaQr";

export type VerifyState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "valid"; diploma: Diploma }
  | { kind: "revoked"; diploma: Diploma }
  | { kind: "notfound"; query: string };

type ChainStatus = "idle" | "checking" | "ok" | "fail";

type Props = {
  state: VerifyState;
  chainStatus?: ChainStatus;
  chainMessage?: string;
  canRevoke?: boolean;
  revoking?: boolean;
  onRevoke?: () => void;
};

const Row = ({ k, v, mono }: { k: string; v: string | number; mono?: boolean }) => (
  <div className="flex justify-between gap-4 py-2 border-b border-border last:border-0">
    <span className="text-xs uppercase tracking-wider text-muted-foreground">{k}</span>
    <span className={`text-sm text-right ${mono ? "font-mono" : ""}`}>{v}</span>
  </div>
);

const Hash = ({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) => (
  <div className="rounded-xl bg-muted/60 p-3">
    <div className="flex items-center justify-between mb-1">
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-primary transition"
            aria-label="Open in Solana Explorer"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(value)}
          className="text-muted-foreground hover:text-primary transition"
          aria-label="Copy"
        >
          <Copy className="h-3 w-3" />
        </button>
      </div>
    </div>
    <code className="font-mono text-[11px] break-all text-foreground/80">{value}</code>
  </div>
);

const ChainBadge = ({
  status,
  message,
}: {
  status: ChainStatus;
  message?: string;
}) => {
  if (status === "idle") return null;
  if (status === "checking") {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Memverifikasi catatan Solana…
      </div>
    );
  }
  if (status === "ok") {
    return (
      <div className="mb-4 flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
        <ShieldCheck className="h-5 w-5 flex-shrink-0" />
        <span>Hash & nomor ijazah cocok dengan transaksi Solana Devnet.</span>
      </div>
    );
  }
  return (
    <div className="mb-4 flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-warning">
      <ShieldAlert className="h-5 w-5 flex-shrink-0" />
      <span>{message ?? "Verifikasi blockchain gagal."}</span>
    </div>
  );
};

export const ResultCard = ({
  state,
  chainStatus = "idle",
  chainMessage,
  canRevoke = false,
  revoking = false,
  onRevoke,
}: Props) => {
  if (state.kind === "idle") return null;

  if (state.kind === "loading")
    return (
      <div className="glass rounded-3xl p-8 text-center animate-fade-up">
        <div className="inline-flex items-center gap-3 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          Mengakses database & blockchain…
        </div>
      </div>
    );

  if (state.kind === "notfound")
    return (
      <div className="glass rounded-3xl p-8 animate-fade-up border-warning/30">
        <div className="flex items-start gap-4">
          <AlertTriangle className="h-8 w-8 text-warning flex-shrink-0" />
          <div>
            <h3 className="font-display text-xl font-bold mb-1">Tidak Ditemukan</h3>
            <p className="text-muted-foreground text-sm">
              Tidak ada catatan untuk{" "}
              <code className="font-mono text-foreground">{state.query}</code> di database.
              Periksa kembali nomor ijazah atau QR Code.
            </p>
          </div>
        </div>
      </div>
    );

  const d = state.diploma;
  const revoked = state.kind === "revoked";
  const gradDate = d.graduationDate
    ? new Date(d.graduationDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";

  return (
    <div
      className={`glass rounded-3xl p-6 md:p-8 animate-fade-up shadow-card border ${
        revoked ? "border-destructive/40" : "border-success/30"
      }`}
    >
      <ChainBadge status={chainStatus} message={chainMessage} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex-1">
          <div className="flex items-start gap-4 mb-6">
            {revoked ? (
              <XCircle className="h-12 w-12 text-destructive flex-shrink-0" />
            ) : (
              <CheckCircle2 className="h-12 w-12 text-success flex-shrink-0 animate-pulse-glow" />
            )}
            <div className="flex-1">
              <div
                className={`text-xs font-bold uppercase tracking-widest ${
                  revoked ? "text-destructive" : "text-success"
                }`}
              >
                {revoked ? "Ijazah Dicabut" : "Ijazah Asli & Terverifikasi"}
              </div>
              <h3 className="font-display text-2xl md:text-3xl font-bold">{d.name}</h3>
              {d.degree ? (
                <p className="text-muted-foreground text-sm">{d.degree}</p>
              ) : null}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Row k="Nomor Ijazah" v={d.id} mono />
              <Row k="Universitas" v={d.university || "—"} />
              <Row k="Fakultas" v={d.faculty || "—"} />
              <Row k="Program Studi" v={d.major || "—"} />
              <Row k="IPK" v={d.gpa > 0 ? d.gpa.toFixed(2) : "—"} />
              <Row k="Tanggal Lulus" v={gradDate} />
            </div>
            <div className="space-y-3">
              <Hash label="Document Hash (SHA-256)" value={d.hash} />
              <Hash
                label="Transaction Signature (Solana Devnet)"
                value={d.txHash}
                href={explorerTxUrl(d.txHash)}
              />
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={d.blockNumber ? explorerBlockUrl(d.blockNumber) : "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-muted/60 p-3 hover:bg-muted transition group"
                >
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                    Slot
                    <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition" />
                  </div>
                  <div className="font-mono text-sm">#{d.blockNumber.toLocaleString()}</div>
                </a>
                <a
                  href={explorerAddressUrl(d.issuer)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-muted/60 p-3 hover:bg-muted transition group"
                >
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                    Issuer
                    <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition" />
                  </div>
                  <div className="font-mono text-sm truncate">{d.issuer}</div>
                </a>
              </div>
              <div className="rounded-xl bg-muted/60 p-3">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Diterbitkan
                </div>
                <div className="font-mono text-sm">
                  {new Date(d.issuedAt).toLocaleString("id-ID")}
                </div>
              </div>
            </div>
          </div>

          {canRevoke && !revoked && onRevoke ? (
            <button
              type="button"
              onClick={onRevoke}
              disabled={revoking}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-destructive/50 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
            >
              {revoking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Ban className="h-4 w-4" />
              )}
              Cabut Ijazah (Kampus Terotorisasi)
            </button>
          ) : null}
        </div>

        <div className="lg:w-[260px] flex-shrink-0">
          <DiplomaQr diplomaId={d.id} />
        </div>
      </div>
    </div>
  );
};
