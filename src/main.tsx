import { Buffer } from "buffer";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";
import "./index.css";

import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";

import {
  WalletModalProvider,
} from "@solana/wallet-adapter-react-ui";

import {
  PhantomWalletAdapter,
} from "@solana/wallet-adapter-phantom";

import "@solana/wallet-adapter-react-ui/styles.css";

// Polyfill Buffer
(globalThis as unknown as {
  Buffer: typeof Buffer;
}).Buffer = Buffer;

const wallets = [
  new PhantomWalletAdapter(),
];

createRoot(
  document.getElementById("root")!
).render(
  <ConnectionProvider endpoint="https://api.devnet.solana.com">
    <WalletProvider
      wallets={wallets}
      autoConnect
    >
      <WalletModalProvider>
        <App />
      </WalletModalProvider>
    </WalletProvider>
  </ConnectionProvider>
);
