/**
 * Comprehensive VAT calculation utility for IDEAL construction management system.
 * Adheres strictly to project.isVatIncluded setting:
 * - If isVatIncluded is true: all user amounts are GROSS (כולל מע״מ).
 *   Net = Amount / (1 + vatRate / 100)
 *   VAT = Gross - Net
 * - If isVatIncluded is false: all user amounts are NET (לפני מע״מ).
 *   Net = Amount
 *   VAT = Amount * (vatRate / 100)
 *   Gross = Net + VAT
 */

export interface VatBreakdown {
  net: number;    // סכום לפני מע"מ (נטו)
  vat: number;    // סכום מע"מ
  gross: number;  // סכום כולל מע"מ (ברוטו)
}

export function calculateVat(
  amount: number,
  isVatIncluded: boolean = false,
  vatRate: number = 18
): VatBreakdown {
  const num = Number(amount) || 0;
  const rate = Number(vatRate) || 0;
  const factor = 1 + rate / 100;

  if (isVatIncluded) {
    const gross = num;
    const net = rate > 0 ? num / factor : num;
    const vat = gross - net;
    return { net, vat, gross };
  } else {
    const net = num;
    const vat = num * (rate / 100);
    const gross = net + vat;
    return { net, vat, gross };
  }
}
