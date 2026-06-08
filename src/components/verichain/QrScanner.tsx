import { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, X } from "lucide-react";

const SCANNER_ID = "verichain-qr-reader";

type Props = {
  active: boolean;
  onScan: (decoded: string) => void;
  onClose: () => void;
};

export const QrScanner = ({ active, onScan, onClose }: Props) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    if (!active) return;

    handledRef.current = false;
    const scanner = new Html5Qrcode(SCANNER_ID);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (handledRef.current) return;
          handledRef.current = true;
          onScan(decoded);
        },
        () => {},
      )
      .catch((err) => {
        console.error(err);
      });

    return () => {
      const s = scannerRef.current;
      scannerRef.current = null;
      if (s?.isScanning) {
        s.stop().catch(() => {});
      }
    };
  }, [active, onScan]);

  if (!active) return null;

  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-medium">
          <Camera className="h-4 w-4" />
          Arahkan kamera ke QR Code
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border p-2 hover:bg-muted"
          aria-label="Tutup scanner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div id={SCANNER_ID} className="overflow-hidden rounded-xl" />
    </div>
  );
};
