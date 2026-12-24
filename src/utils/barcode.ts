/**
 * EAN-13 Barcode generator, validator, check-digit calculator,
 * and electronic weight/price scale barcode parser.
 */

export function calculateEan13CheckDigit(first12: string): string {
  const digits = first12.replace(/\D/g, '').padStart(12, '0').slice(0, 12);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const n = parseInt(digits[i], 10);
    sum += i % 2 === 0 ? n : n * 3;
  }
  const mod = sum % 10;
  return String((10 - mod) % 10);
}

export function generateEan13Barcode(existingBarcodes: Set<string>, seed?: number): string {
  let attempt = seed ?? Math.floor(100000000 + Math.random() * 899999999);
  for (let i = 0; i < 500; i++) {
    const body = String((attempt + i) % 1000000000).padStart(9, '0');
    const first12 = `200${body}`;
    const candidate = `${first12}${calculateEan13CheckDigit(first12)}`;
    if (!existingBarcodes.has(candidate)) {
      return candidate;
    }
  }
  const fallback = `200${String(Date.now()).slice(-9)}`;
  return `${fallback}${calculateEan13CheckDigit(fallback)}`;
}

/**
 * Electronic Scale barcode parser (EAN-13 starting with 21 or 22):
 * Format: 21 IIIII WWWWW C (item code 5 digits, weight in grams 5 digits)
 *         22 IIIII PPPPP C (item code 5 digits, price in piasters 5 digits)
 */
export interface ParsedScaleBarcode {
  isScale: boolean;
  mode?: 'weight' | 'price';
  itemCode?: string;
  value?: number;
}

export function parseScaleBarcode(raw: string): ParsedScaleBarcode {
  const clean = raw.replace(/\D/g, '');
  if (clean.length === 13 && (clean.startsWith('21') || clean.startsWith('22'))) {
    const itemCode = clean.slice(2, 7);
    const valRaw = parseInt(clean.slice(7, 12), 10);
    if (clean.startsWith('21')) {
      return {
        isScale: true,
        mode: 'weight',
        itemCode,
        value: Number((valRaw / 1000).toFixed(3)),
      };
    }
    return {
      isScale: true,
      mode: 'price',
      itemCode,
      value: Number((valRaw / 100).toFixed(2)),
    };
  }
  return { isScale: false };
}

// Standard EAN-13 bit patterns
const L_CODES = [
  '0001101', '0011001', '0010011', '0111101', '0100011',
  '0110001', '0101111', '0111011', '0110111', '0001011',
];
const G_CODES = [
  '0100111', '0110011', '0011011', '0100001', '0011101',
  '0111001', '0000101', '0010001', '0001001', '0010111',
];
const R_CODES = [
  '1110010', '1100110', '1101100', '1000010', '1011100',
  '1001110', '1010000', '1000100', '1001000', '1110100',
];
const PARITY_MAP = [
  'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
  'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
];

export function encodeBarcodeBits(rawCode: string): string {
  const digitsOnly = rawCode.replace(/\D/g, '');
  if (digitsOnly.length === 13) {
    const first = parseInt(digitsOnly[0], 10);
    const parity = PARITY_MAP[first];
    let bits = '101';
    for (let i = 1; i <= 6; i++) {
      const d = parseInt(digitsOnly[i], 10);
      bits += parity[i - 1] === 'L' ? L_CODES[d] : G_CODES[d];
    }
    bits += '01010';
    for (let i = 7; i <= 12; i++) {
      const d = parseInt(digitsOnly[i], 10);
      bits += R_CODES[d];
    }
    bits += '101';
    return bits;
  }
  // Fallback pseudo-Code128 visual bars for non-EAN strings (e.g., voucher codes)
  let bits = '11010010000';
  for (let i = 0; i < rawCode.length; i++) {
    const ch = rawCode.charCodeAt(i);
    bits += (ch & 1 ? '110' : '100');
    bits += (ch & 2 ? '11' : '01');
    bits += (ch & 4 ? '10' : '011');
    bits += (ch & 8 ? '1' : '01');
  }
  bits += '1100011101011';
  return bits;
}
