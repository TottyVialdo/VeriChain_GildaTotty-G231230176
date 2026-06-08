import SHA256 from "crypto-js/sha256";
import CryptoJS from "crypto-js";

export async function generateFileHash(file: File) {
  const buffer = await file.arrayBuffer();

  const wordArray =
    CryptoJS.lib.WordArray.create(buffer as any);

  return SHA256(wordArray).toString();
}