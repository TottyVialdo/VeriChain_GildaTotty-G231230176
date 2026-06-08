import {
  clusterApiUrl,
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";

const connection = new Connection(
  clusterApiUrl("devnet"),
  "confirmed"
);

export async function sendHashToBlockchain(
  wallet: any,
  hash: string
) {
  if (!wallet?.publicKey) {
    throw new Error("Wallet not connected");
  }

  const transaction = new Transaction();

  const instruction = SystemProgram.transfer({
    fromPubkey: wallet.publicKey,
    toPubkey: wallet.publicKey,
    lamports: 0,
  });

  transaction.add(instruction);

  transaction.add({
    keys: [],
    programId: new PublicKey(
      "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
    ),
    data: Buffer.from(hash),
  });

  transaction.feePayer = wallet.publicKey;

  const latestBlockhash =
    await connection.getLatestBlockhash();

  transaction.recentBlockhash =
    latestBlockhash.blockhash;

  const signed =
    await wallet.signTransaction(transaction);

  const signature =
    await connection.sendRawTransaction(
      signed.serialize()
    );

  await connection.confirmTransaction(signature);

  return signature;
}