export type WorkspaceStyle = 'fluent' | 'touch' | 'bento';
export type ThemeMode = 'light' | 'dark';
export type UserRole = 'admin' | 'cashier';
export type ItemCategory =
  | 'الأدوات المدرسية'
  | 'الأدوات المكتبية'
  | 'الخردوات'
  | 'لعب الأطفال'
  | 'باكدجات وعروض';

export type PaymentMethod =
  | 'نقدي'
  | 'تقسيط'
  | 'محفظة إلكترونية'
  | 'بطاقة بنكية'
  | 'تحويل بنكي'
  | 'شيك'
  | 'قسيمة شراء';

export type PriceTier = 'قطاعي' | 'جملة';
export type UnitType = 'قطعة' | 'دستة';

export type ButtonAnimation =
  | 'soft-lift'
  | 'smooth-scale'
  | 'elastic-bounce'
  | 'light-shine'
  | 'glow'
  | 'pulse'
  | 'tactile'
  | 'none';

export type InvoiceTemplateId =
  | 'thermal80'
  | 'a5-classic'
  | 'a5-modern'
  | 'a4-full'
  | 'compact';

export interface Product {
  id: string;
  code: string;
  name: string;
  barcode: string;
  category: ItemCategory;
  purchasePrice: number;
  retailPrice: number;
  wholesalePrice: number;
  dozenPrice: number;
  piecesPerDozen: number;
  stock: number; // stored in pieces
  reorderLevel: number;
  isQuickItem: boolean;
  isBundle?: boolean;
  bundleItems?: { productId: string; quantity: number }[];
  notes?: string;
}

export interface Partner {
  id: string;
  code: string;
  name: string;
  type: 'customer' | 'supplier';
  phone: string;
  address: string;
  balance: number; // positive = customer owes us (debit), negative = credit balance in customer favor
  totalInvoices: number;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  productId: string;
  barcode: string;
  name: string;
  unit: UnitType;
  piecesPerDozen: number;
  quantity: number;
  unitPrice: number;
  purchasePrice: number;
  discount: number;
  total: number;
  isBundle?: boolean;
  bundleItems?: { productId: string; quantity: number }[];
}

export interface Invoice {
  id: string;
  invoiceNumber: number;
  type: 'sale' | 'return' | 'purchase';
  date: string;
  time: string;
  partnerId: string;
  partnerName: string;
  previousBalance: number;
  saleMode: 'نقدي' | 'آجل';
  paymentMethod: PaymentMethod;
  priceTier: PriceTier;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  addition: number;
  vatAmount: number;
  netTotal: number;
  paidAmount: number;
  remainingAmount: number;
  changeAmount: number;
  changeAction?: 'cash' | 'deduct_debt' | 'credit_balance' | 'voucher';
  voucherCode?: string;
  originalInvoiceNumber?: number;
  cashierName: string;
  shiftId?: string;
  notes?: string;
  isDeleted?: boolean;
  deleteReason?: string;
  deletedBy?: string;
  deletedAt?: string;
}

export interface SuspendedInvoice {
  id: string;
  label: string;
  savedAt: string;
  isAutoDraft?: boolean;
  data: {
    partnerId: string;
    saleMode: 'نقدي' | 'آجل';
    paymentMethod: PaymentMethod;
    priceTier: PriceTier;
    items: InvoiceItem[];
    discount: number;
    addition: number;
    paidAmount: number;
    notes: string;
  };
}

export interface StoreVoucher {
  id: string;
  code: string;
  amount: number;
  remaining: number;
  issuedAt: string;
  partnerName: string;
  invoiceNumber: number;
  redeemed: boolean;
}

export interface InstallmentPayment {
  id: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  paidAt?: string;
  status: 'paid' | 'pending' | 'overdue';
  receiptNumber?: string;
}

export interface InstallmentPlan {
  id: string;
  planNumber: string;
  invoiceNumber: number;
  partnerId: string;
  partnerName: string;
  partnerPhone: string;
  totalAmount: number;
  downPayment: number;
  interestPercent: number;
  financedTotal: number;
  months: number;
  monthlyAmount: number;
  firstDueDate: string;
  guarantorName: string;
  guarantorPhone: string;
  guarantorIdNumber: string;
  schedule: InstallmentPayment[];
  createdAt: string;
}

export interface VoucherRecord {
  id: string;
  number: string;
  type: 'receipt' | 'payment'; // قبض / صرف
  date: string;
  partnerId?: string;
  partnerName: string;
  amount: number;
  method: PaymentMethod;
  note: string;
  user: string;
  shiftId?: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: string;
  amount: number;
  description: string;
  user: string;
  shiftId?: string;
}

export interface CashierShift {
  id: string;
  shiftNumber: number;
  userName: string;
  openedAt: string;
  closedAt?: string;
  openingCash: number;
  expectedCash: number;
  actualCash?: number;
  difference?: number;
  totalSales: number;
  totalCashSales: number;
  totalReturns: number;
  totalExpenses: number;
  totalReceipts: number;
  invoicesCount: number;
  status: 'open' | 'closed';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: 'تعديل سعر' | 'تعديل خصم' | 'حذف فاتورة' | 'إغلاق وردية' | 'تعديل صنف' | 'إعدادات' | 'ترخيص' | 'جرد مخزن';
  details: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface BackupRecord {
  id: string;
  fileName: string;
  createdAt: string;
  sizeLabel: string;
  location: string;
  reason: 'خروج تلقائي' | 'نسخة يدوية' | 'قبل استعادة';
  snapshotJson: string;
}

export interface UserAccount {
  id: string;
  name: string;
  username: string;
  pin: string;
  role: UserRole;
}

export interface ButtonColors {
  bg: string;
  hover: string;
  text: string;
}

export interface AppSettings {
  // Tab 1: Appearance & Layout Style
  workspaceStyle: WorkspaceStyle;
  themeMode: ThemeMode;
  colorThemeId: string;
  fontFamily: string;
  fontSizePx: number;
  fontWeight: number;
  tableHeaderBg: string;
  tableHeaderText: string;
  tableRowHover: string;

  // Tab 2: Buttons Customization
  buttonPresetId: string;
  buttonAnimation: ButtonAnimation;
  buttonRadius: number;
  buttonBorderWidth: number;
  buttonShadow: boolean;
  buttonFontWeight: number;
  buttonsUnified: boolean;
  buttonColors: {
    save: ButtonColors;
    print: ButtonColors;
    delete: ButtonColors;
    hold: ButtonColors;
    secondary: ButtonColors;
  };

  // Tab 3: Menu & Home Layout
  homeCardStyle: 'filled' | 'glass';
  showTopBanner: boolean;
  menuAnimation: 'fade' | 'slide' | 'scale' | 'bounce' | 'none';
  menuPresetId: string;
  menuBg: string;
  menuGlassOpacity: number;
  menuBtnBg: string;
  menuBtnHover: string;
  menuBtnActive: string;

  // Tab 4: Store Info & Backup Path
  storeName: string;
  ownerName: string;
  phonePrimary: string;
  phoneSecondary: string;
  address: string;
  taxNumber: string;
  commercialRegister: string;
  cashierDefaultName: string;
  branchName: string;
  fiscalYear: string;
  vatPercent: number;
  currency: string;
  backupFolderPath: string;

  // Tab 5: Invoice Templates
  invoiceTemplate: InvoiceTemplateId;
  templatePrimaryColor: string;
  templateFontFamily: string;
  templateMarginMm: number;
  templateShowWatermark: boolean;
  templateWatermarkText: string;
  templateShowQr: boolean;

  // Tab 6: Logo & Wallpapers
  logoUrl: string;
  homeWallpaperUrl: string;
  loginWallpaperUrl: string;
  lockWallpaperUrl: string;

  // Tab 7: POS Screen Customization
  posBoxColors: {
    subtotalBg: string;
    subtotalText: string;
    netBg: string;
    netText: string;
    paidBg: string;
    paidText: string;
    changeBg: string;
    changeText: string;
    prevBalanceBg: string;
    prevBalanceText: string;
  };
  posVisibility: {
    showBarcodeCol: boolean;
    showStockCol: boolean;
    showDiscountCol: boolean;
    showQuickPanel: boolean;
    showPreviousBalance: boolean;
    showUnitPopup: boolean;
    showTopTools: boolean;
    showNotes: boolean;
  };

  // Tab 8: Customer Welcome Message
  welcomeEnabled: boolean;
  welcomeMessage: string;
  welcomePromoCode: string;
}

export interface LicenseState {
  machineId: string;
  trialStartDate: string;
  isActivated: boolean;
  licenseType?: 'LIFE' | 'YEAR';
  licenseKey?: string;
  activatedAt?: string;
  expiresAt?: string;
}

export type ViewRoute =
  | 'dashboard'
  | 'pos'
  | 'purchases'
  | 'inventory'
  | 'bundles'
  | 'barcodes'
  | 'shortages'
  | 'stocktake'
  | 'installments'
  | 'customers'
  | 'suppliers'
  | 'vouchers'
  | 'expenses'
  | 'shifts'
  | 'reports'
  | 'audit'
  | 'settings';

export interface WorkspaceTab {
  id: string;
  route: ViewRoute;
  title: string;
  instanceNum?: number;
}
