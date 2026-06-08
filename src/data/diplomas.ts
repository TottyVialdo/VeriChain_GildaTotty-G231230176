export type Diploma = {
  id: string; // nomor ijazah
  name: string;
  university: string;
  faculty: string;
  major: string;
  degree: string;
  gpa: number;
  graduationDate: string;
  issuedAt: string;
  hash: string; // sha-256-like fake
  txHash: string; // blockchain tx
  blockNumber: number;
  issuer: string; // wallet
  status: "valid" | "revoked";
};

export const DIPLOMAS: Diploma[] = [
  {
    id: "USM-2024-0001",
    name: "Gilda Totty Vialdo",
    university: "Universitas Semarang",
    faculty: "Fakultas Teknologi Informasi & Komunikasi",
    major: "Teknik Informatika",
    degree: "Sarjana Komputer (S.Kom)",
    gpa: 3.86,
    graduationDate: "2024-08-21",
    issuedAt: "2024-09-02T10:24:11Z",
    hash: "0x9af1e8b3c7d24a1f5e6b0c9d8e2f4a7b1c3d5e7f9a0b2c4d6e8f0a1b3c5d7e9f",
    txHash: "0x4b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c",
    blockNumber: 19284733,
    issuer: "0xUSM...A1c4",
    status: "valid",
  },
  {
    id: "ITB-2023-1187",
    name: "Adityo Pratama Wibowo",
    university: "Institut Teknologi Bandung",
    faculty: "Sekolah Teknik Elektro & Informatika",
    major: "Teknik Informatika",
    degree: "Sarjana Teknik (S.T.)",
    gpa: 3.74,
    graduationDate: "2023-07-15",
    issuedAt: "2023-07-30T08:00:00Z",
    hash: "0x12ab34cd56ef7890abcdef1234567890abcdef1234567890abcdef1234567890",
    txHash: "0xa1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90",
    blockNumber: 18772910,
    issuer: "0xITB...9F2a",
    status: "valid",
  },
  {
    id: "UI-2022-2451",
    name: "Maharani Salsabila Putri",
    university: "Universitas Indonesia",
    faculty: "Fakultas Ilmu Komputer",
    major: "Sistem Informasi",
    degree: "Sarjana Komputer (S.Kom)",
    gpa: 3.91,
    graduationDate: "2022-06-12",
    issuedAt: "2022-07-01T09:30:00Z",
    hash: "0xdeadbeef1234cafe5678babe9012face3456c0de7890b105d1234567890abcd",
    txHash: "0xfacefeed00112233445566778899aabbccddeeff00112233445566778899aabb",
    blockNumber: 16221904,
    issuer: "0xUI....77B1",
    status: "valid",
  },
  {
    id: "UGM-2021-0099",
    name: "Bagas Rahmadhani",
    university: "Universitas Gadjah Mada",
    faculty: "Fakultas Teknik",
    major: "Teknik Elektro",
    degree: "Sarjana Teknik (S.T.)",
    gpa: 3.55,
    graduationDate: "2021-09-04",
    issuedAt: "2021-09-22T11:11:11Z",
    hash: "0xabc0000def1111ee2222dd3333cc4444bb5555aa6666990077770088880099aa",
    txHash: "0x99887766554433221100ffeeddccbbaa99887766554433221100ffeeddccbbaa",
    blockNumber: 13445782,
    issuer: "0xUGM...3E7d",
    status: "revoked",
  },
];

export function findDiploma(query: string): Diploma | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    DIPLOMAS.find(
      (d) =>
        d.id.toLowerCase() === q ||
        d.hash.toLowerCase() === q ||
        d.txHash.toLowerCase() === q,
    ) ?? null
  );
}