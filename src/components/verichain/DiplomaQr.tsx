import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { buildQrPayload, buildVerifyUrl } from "@/lib/qr";
import { Copy } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type Props = {
  diplomaId: string;
  title?: string;
};

export const DiplomaQr = ({ diplomaId, title = "QR Verifikasi Ijazah" }: Props) => {
  const [dataUrl, setDataUrl] = useState("");
  const verifyUrl = buildVerifyUrl(diplomaId);

  useEffect(() => {
    let cancelled = false;
    const payload = buildQrPayload(diplomaId);
    QRCode.toDataURL(payload, { width: 220, margin: 2 })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [diplomaId]);

  const copyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    toast({ title: "Link verifikasi disalin" });
  };

  if (!dataUrl) return null;

  return (
    <div className="rounded-2xl border border-border bg-secondary/30 p-5 text-center">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </p>
      <img
        src={dataUrl}
        alt={`QR verifikasi ${diplomaId}`}
        className="mx-auto h-[220px] w-[220px] rounded-lg bg-white p-2"
      />
      <p className="mt-3 font-mono text-xs text-muted-foreground">{diplomaId}</p>
      <button
        type="button"
        onClick={copyLink}
        className="mt-3 inline-flex items-center gap-2 text-sm text-brand-steel hover:underline"
      >
        <Copy className="h-4 w-4" />
        Salin link verifikasi
      </button>
    </div>
  );
};
