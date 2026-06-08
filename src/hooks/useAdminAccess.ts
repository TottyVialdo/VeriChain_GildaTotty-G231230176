import { useCallback, useEffect, useRef, useState } from "react";
import { getPhantomWallet } from "@/lib/phantom";
import { isAdminWallet } from "@/lib/issuerRepository";

export function useAdminAccess() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(false);
  const lastAddrRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  const refresh = useCallback(async () => {
    const wallet = getPhantomWallet() as any;
    if (!wallet?.publicKey) {
      setWalletAddress(null);
      setIsAdmin(false);
      lastAddrRef.current = null;
      return;
    }
    const addr = wallet.publicKey.toBase58();
    
    // Always check admin status, but optimize re-renders
    if (lastAddrRef.current !== addr) {
      lastAddrRef.current = addr;
      setWalletAddress(addr);
    }
    
    setChecking(true);
    try {
      const admin = await isAdminWallet(addr);
      setIsAdmin(admin);
    } finally {
      setChecking(false);
    }
  }, []);

  const connect = useCallback(async () => {
    const wallet = getPhantomWallet() as any;
    if (!wallet) {
      throw new Error("Phantom Wallet tidak ditemukan");
    }
    await wallet.connect();
    lastAddrRef.current = null;
    initializedRef.current = false;
    await refresh();
    return wallet.publicKey.toBase58();
  }, [refresh]);

  useEffect(() => {
    // Always check on mount
    if (!initializedRef.current) {
      initializedRef.current = true;
      refresh();
    }
    
    // Then poll every 20 seconds
    const interval = setInterval(refresh, 20000);
    return () => clearInterval(interval);
  }, [refresh]);

  return { walletAddress, isAdmin, checking, connect, refresh };
}
