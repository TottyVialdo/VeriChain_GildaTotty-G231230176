import {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";

const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

export const connection = new Connection(
  clusterApiUrl("devnet"),
  {
    commitment: "confirmed",
  }
);

export async function getBalanceSol(
  pubkey: PublicKey
): Promise<number> {

  const balance =
    await connection.getBalance(pubkey);

  return balance / LAMPORTS_PER_SOL;
}

export async function requestAirdrop(
  pubkey: PublicKey,
  sol = 1
): Promise<string> {

  const signature =
    await connection.requestAirdrop(
      pubkey,
      sol * LAMPORTS_PER_SOL
    );

  const latest =
    await connection.getLatestBlockhash();

  await connection.confirmTransaction({
    signature,
    blockhash: latest.blockhash,
    lastValidBlockHeight:
      latest.lastValidBlockHeight,
  });

  return signature;
}

export async function sha256Hex(
  input: string
): Promise<string> {

  const bytes =
    new TextEncoder().encode(input);

  const hashBuffer =
    await crypto.subtle.digest(
      "SHA-256",
      bytes
    );

  const hashArray =
    Array.from(
      new Uint8Array(hashBuffer)
    );

  const hashHex =
    hashArray
      .map((b) =>
        b.toString(16).padStart(2, "0")
      )
      .join("");

  return `0x${hashHex}`;
}

export type DiplomaMemoPayload = {
  id: string;
  hash: string;
  university: string;
  faculty: string;
  major: string;
  gpa: number;
  graduationDate: string;
};

/** Compact JSON memo for Solana (university, faculty, major, GPA, graduation date). */
export function buildDiplomaMemo(payload: DiplomaMemoPayload): string {
  const compact = {
    v: 1,
    id: payload.id,
    h: payload.hash,
    u: payload.university,
    f: payload.faculty,
    m: payload.major,
    g: payload.gpa,
    d: payload.graduationDate,
  };
  const memo = `VERICHAIN:${JSON.stringify(compact)}`;
  if (memo.length > 900) {
    throw new Error(
      "Data ijazah terlalu panjang untuk disimpan di blockchain. Singkatkan nama universitas/fakultas.",
    );
  }
  return memo;
}

export function parseDiplomaMemo(
  memo: string,
): DiplomaMemoPayload | null {
  if (!memo.startsWith("VERICHAIN:")) return null;
  const body = memo.slice("VERICHAIN:".length);
  if (body.startsWith("REVOKE:")) return null;
  try {
    const c = JSON.parse(body) as Record<string, unknown>;
    if (c.v !== 1 || typeof c.id !== "string" || typeof c.h !== "string") {
      return null;
    }
    return {
      id: c.id,
      hash: c.h,
      university: String(c.u ?? ""),
      faculty: String(c.f ?? ""),
      major: String(c.m ?? ""),
      gpa: Number(c.g ?? 0),
      graduationDate: String(c.d ?? ""),
    };
  } catch {
    return null;
  }
}

export function buildRevokeMemo(diplomaId: string): string {
  return `VERICHAIN:REVOKE:${diplomaId.trim()}`;
}

export async function getMemoFromTransaction(
  signature: string,
): Promise<string | null> {
  const tx = await connection.getTransaction(signature, {
    commitment: "confirmed",
    maxSupportedTransactionVersion: 0,
  });

  if (!tx?.transaction?.message) return null;

  const message = tx.transaction.message;
  const accountKeys = message.getAccountKeys({
    accountKeysFromLookups: tx.meta?.loadedAddresses,
  });

  for (const ix of message.compiledInstructions) {
    const programId = accountKeys.get(ix.programIdIndex);
    if (programId?.equals(MEMO_PROGRAM_ID)) {
      return Buffer.from(ix.data).toString("utf8");
    }
  }

  return null;
}

export type ChainVerification = {
  ok: boolean;
  memo: string | null;
  reason?: string;
};

export async function verifyDiplomaOnChain(
  txHash: string,
  expectedId: string,
  expectedHash: string,
): Promise<ChainVerification> {
  const memo = await getMemoFromTransaction(txHash);
  if (!memo) {
    return { ok: false, memo: null, reason: "Memo transaksi tidak ditemukan" };
  }

  const parsed = parseDiplomaMemo(memo);
  if (!parsed) {
    return { ok: false, memo, reason: "Format memo tidak valid" };
  }

  const norm = (h: string) => h.toLowerCase().replace(/^0x/, "");
  if (parsed.id !== expectedId.trim()) {
    return { ok: false, memo, reason: "Nomor ijazah tidak cocok dengan blockchain" };
  }
  if (norm(parsed.hash) !== norm(expectedHash)) {
    return { ok: false, memo, reason: "Hash dokumen tidak cocok dengan blockchain" };
  }

  return { ok: true, memo };
}

export async function sendMemo(
  wallet: any,
  payload: string
): Promise<{
  signature: string;
  slot: number;
}> {

  if (!wallet) {
    throw new Error(
      "Phantom wallet tidak ditemukan"
    );
  }

  // CONNECT WALLET
  await wallet.connect();

  if (!wallet.publicKey) {
    throw new Error(
      "Wallet belum connect"
    );
  }

  // CREATE MEMO INSTRUCTION
  const instruction =
    new TransactionInstruction({
      keys: [],

      programId:
        MEMO_PROGRAM_ID,

      data: Buffer.from(
        payload,
        "utf8"
      ),
    });

  // GET BLOCKHASH
  const latest =
    await connection.getLatestBlockhash(
      "confirmed"
    );

  // CREATE TRANSACTION
  const transaction =
    new Transaction({
      feePayer:
        wallet.publicKey,

      recentBlockhash:
        latest.blockhash,
    });

  transaction.add(
    instruction
  );

  // IMPORTANT
  // DO NOT USE tx.sign()
  const signedTransaction =
    await wallet.signTransaction(
      transaction
    );

  // SEND TRANSACTION
  const signature =
    await connection.sendRawTransaction(
      signedTransaction.serialize(),
      {
        skipPreflight: false,
        preflightCommitment:
          "confirmed",
      }
    );

  // CONFIRM
  await connection.confirmTransaction(
    {
      signature,
      blockhash:
        latest.blockhash,
      lastValidBlockHeight:
        latest.lastValidBlockHeight,
    },
    "confirmed"
  );

  // GET TX INFO
  const txInfo =
    await connection.getTransaction(
      signature,
      {
        commitment:
          "confirmed",
        maxSupportedTransactionVersion: 0,
      }
    );

  return {
    signature,
    slot: txInfo?.slot ?? 0,
  };
}

export function explorerTxUrl(
  signature: string
): string {

  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}

export function explorerAddressUrl(
  address: string
): string {

  return `https://explorer.solana.com/address/${address}?cluster=devnet`;
}

export function explorerBlockUrl(
  slot: number
): string {

  return `https://explorer.solana.com/block/${slot}?cluster=devnet`;
}