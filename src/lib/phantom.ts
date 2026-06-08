export type PhantomWallet = {
  connect: () => Promise<{ publicKey: { toBase58: () => string } }>;
  publicKey: { toBase58: () => string } | null;
  signTransaction: (tx: unknown) => Promise<unknown>;
};

export function getPhantomWallet(): PhantomWallet | undefined {
  return (
    window as typeof window & { phantom?: { solana?: PhantomWallet } }
  ).phantom?.solana;
}
