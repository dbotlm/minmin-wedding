export interface BankItem {
  id: string;
  code: string;
  name: string;
  shortName: string;
}

export const VIETNAM_BANKS: BankItem[] = [
  { id: "MB", code: "MBBank", name: "Ngân hàng Quân Đội (MBBank)", shortName: "MBBank" },
  { id: "VCB", code: "Vietcombank", name: "Ngân hàng Ngoại thương (Vietcombank)", shortName: "Vietcombank" },
  { id: "TCB", code: "Techcombank", name: "Ngân hàng Kỹ thương (Techcombank)", shortName: "Techcombank" },
  { id: "ACB", code: "ACB", name: "Ngân hàng Á Châu (ACB)", shortName: "ACB" },
  { id: "BIDV", code: "BIDV", name: "Ngân hàng Đầu tư & Phát triển (BIDV)", shortName: "BIDV" },
  { id: "CTG", code: "VietinBank", name: "Ngân hàng Công thương (VietinBank)", shortName: "VietinBank" },
  { id: "VPB", code: "VPBank", name: "Ngân hàng Việt Nam Thịnh Vượng (VPBank)", shortName: "VPBank" },
  { id: "TPB", code: "TPBank", name: "Ngân hàng Tiên Phong (TPBank)", shortName: "TPBank" },
  { id: "VIB", code: "VIB", name: "Ngân hàng Quốc tế (VIB)", shortName: "VIB" },
  { id: "STB", code: "Sacombank", name: "Ngân hàng Sài Gòn Thương Tín (Sacombank)", shortName: "Sacombank" },
  { id: "MSB", code: "MSB", name: "Ngân hàng Hàng Hải (MSB)", shortName: "MSB" },
  { id: "SHB", code: "SHB", name: "Ngân hàng Sài Gòn - Hà Nội (SHB)", shortName: "SHB" },
];

export function generateVietQrUrl(params: {
  bankId: string;
  accountNumber: string;
  accountName?: string;
  amount?: number;
  addInfo?: string;
  template?: "compact2" | "compact" | "qr_only" | "print";
}) {
  const {
    bankId,
    accountNumber,
    accountName = "",
    amount = 0,
    addInfo = "",
    template = "compact2",
  } = params;

  if (!bankId || !accountNumber) return "";

  const cleanAcc = accountNumber.replace(/\s+/g, "");
  const base = `https://img.vietqr.io/image/${bankId}-${cleanAcc}-${template}.png`;
  const query = new URLSearchParams();

  if (amount && amount > 0) {
    query.set("amount", String(Math.round(amount)));
  }
  if (addInfo) {
    query.set("addInfo", addInfo);
  }
  if (accountName) {
    query.set("accountName", accountName);
  }

  const qs = query.toString();
  return qs ? `${base}?${qs}` : base;
}
