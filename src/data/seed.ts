import {
  AppSettings,
  CashierShift,
  ExpenseRecord,
  InstallmentPlan,
  Invoice,
  Partner,
  Product,
  UserAccount,
  VoucherRecord,
} from '../types';
import { calculateEan13CheckDigit } from '../utils/barcode';

export const APP_LOGO_URL = './src/assets/images/alg_cash_logo_1798066046842.jpg';
export const HERO_BACKDROP_URL = './src/assets/images/erp_hero_backdrop_1798066047387.jpg';

export const FONT_OPTIONS = [
  { id: 'Cairo', label: 'Cairo (القاهرة - الافتراضي)', css: "'Cairo', sans-serif" },
  { id: 'Tajawal', label: 'Tajawal (تجوّل)', css: "'Tajawal', sans-serif" },
  { id: 'Almarai', label: 'Almarai (المراعي)', css: "'Almarai', sans-serif" },
  { id: 'IBM Plex Sans Arabic', label: 'IBM Plex Sans Arabic', css: "'IBM Plex Sans Arabic', sans-serif" },
  { id: 'Changa', label: 'Changa (تشانجا)', css: "'Changa', sans-serif" },
  { id: 'Amiri', label: 'Amiri (أميري كلاسيك)', css: "'Amiri', serif" },
  { id: 'Rubik', label: 'Rubik (روبيك)', css: "'Rubik', sans-serif" },
  { id: 'Noto Kufi Arabic', label: 'Noto Kufi Arabic (كوفي)', css: "'Noto Kufi Arabic', sans-serif" },
  { id: 'Readex Pro', label: 'Readex Pro', css: "'Readex Pro', sans-serif" },
  { id: 'Alexandria', label: 'Alexandria (الإسكندرية)', css: "'Alexandria', sans-serif" },
  { id: 'El Messiri', label: 'El Messiri (المسيري)', css: "'El Messiri', sans-serif" },
];

export const COLOR_THEMES = [
  { id: 'indigo-teal', name: 'النيلي والفيروزي', primary: '#1E3A8A', secondary: '#0D9488' },
  { id: 'executive-gold', name: 'الذهبي التنفيذي', primary: '#B45309', secondary: '#F59E0B' },
  { id: 'emerald-pro', name: 'الزمردي التجاري', primary: '#065F46', secondary: '#10B981' },
  { id: 'royal-blue', name: 'الأزرق الملكي', primary: '#1D4ED8', secondary: '#3B82F6' },
  { id: 'slate-steel', name: 'الرمادي الفولاذي', primary: '#334155', secondary: '#0EA5E9' },
  { id: 'crimson-retail', name: 'القرمزي السريع', primary: '#9F1239', secondary: '#E11D48' },
  { id: 'deep-teal', name: 'البترولي الهادئ', primary: '#115E59', secondary: '#14B8A6' },
  { id: 'bronze-classic', name: 'البرونزي الدافئ', primary: '#78350F', secondary: '#D97706' },
  { id: 'navy-cyan', name: 'الكحلي والسماوي', primary: '#0F172A', secondary: '#06B6D4' },
];

export const BUTTON_PRESETS = [
  {
    id: 'fluent',
    name: 'الاحترافي الهادئ',
    colors: {
      save: { bg: '#0D9488', hover: '#0F766E', text: '#FFFFFF' },
      print: { bg: '#1E3A8A', hover: '#1E40AF', text: '#FFFFFF' },
      delete: { bg: '#DC2626', hover: '#B91C1C', text: '#FFFFFF' },
      hold: { bg: '#D97706', hover: '#B45309', text: '#FFFFFF' },
      secondary: { bg: '#475569', hover: '#334155', text: '#FFFFFF' },
    },
  },
  {
    id: 'cashier-bold',
    name: 'كاشير عالي التباين',
    colors: {
      save: { bg: '#15803D', hover: '#166534', text: '#FFFFFF' },
      print: { bg: '#1D4ED8', hover: '#1E40AF', text: '#FFFFFF' },
      delete: { bg: '#B91C1C', hover: '#991B1B', text: '#FFFFFF' },
      hold: { bg: '#CA8A04', hover: '#A16207', text: '#FFFFFF' },
      secondary: { bg: '#1E293B', hover: '#0F172A', text: '#FFFFFF' },
    },
  },
  {
    id: 'executive-gold',
    name: 'الذهبي والفحمي',
    colors: {
      save: { bg: '#D97706', hover: '#B45309', text: '#FFFFFF' },
      print: { bg: '#0F172A', hover: '#1E293B', text: '#F59E0B' },
      delete: { bg: '#991B1B', hover: '#7F1D1D', text: '#FFFFFF' },
      hold: { bg: '#334155', hover: '#1E293B', text: '#F8FAFC' },
      secondary: { bg: '#475569', hover: '#334155', text: '#FFFFFF' },
    },
  },
  {
    id: 'emerald-clean',
    name: 'الزمردي الحديث',
    colors: {
      save: { bg: '#059669', hover: '#047857', text: '#FFFFFF' },
      print: { bg: '#0284C7', hover: '#0369A1', text: '#FFFFFF' },
      delete: { bg: '#E11D48', hover: '#BE123C', text: '#FFFFFF' },
      hold: { bg: '#EA580C', hover: '#C2410C', text: '#FFFFFF' },
      secondary: { bg: '#334155', hover: '#1E293B', text: '#FFFFFF' },
    },
  },
  {
    id: 'minimal-dark',
    name: 'أحادي أنيق',
    colors: {
      save: { bg: '#0F172A', hover: '#1E293B', text: '#FFFFFF' },
      print: { bg: '#334155', hover: '#1E293B', text: '#FFFFFF' },
      delete: { bg: '#7F1D1D', hover: '#991B1B', text: '#FFFFFF' },
      hold: { bg: '#475569', hover: '#334155', text: '#FFFFFF' },
      secondary: { bg: '#64748B', hover: '#475569', text: '#FFFFFF' },
    },
  },
];

export const MENU_PRESETS = [
  { id: 'crisp-white', name: 'أبيض نقي', bg: '#FFFFFF', btnBg: '#F1F5F9', btnHover: '#E2E8F0', btnActive: '#1E3A8A' },
  { id: 'navy-exec', name: 'كحلي تنفيذي', bg: '#0F172A', btnBg: '#1E293B', btnHover: '#334155', btnActive: '#F59E0B' },
  { id: 'indigo-rail', name: 'نيلي كلاسيك', bg: '#1E3A8A', btnBg: '#1E40AF', btnHover: '#2563EB', btnActive: '#0D9488' },
  { id: 'teal-soft', name: 'فيروزي هادئ', bg: '#F0FDFA', btnBg: '#CCFBF1', btnHover: '#99F6E4', btnActive: '#0F766E' },
  { id: 'slate-pro', name: 'رمادي عملي', bg: '#1E293B', btnBg: '#334155', btnHover: '#475569', btnActive: '#0D9488' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  workspaceStyle: 'bento',
  themeMode: 'dark',
  colorThemeId: 'executive-gold',
  fontFamily: 'Cairo',
  fontSizePx: 14,
  fontWeight: 600,
  tableHeaderBg: '#1F2937',
  tableHeaderText: '#F59E0B',
  tableRowHover: '#1E293B',

  buttonPresetId: 'executive-gold',
  buttonAnimation: 'soft-lift',
  buttonRadius: 10,
  buttonBorderWidth: 1,
  buttonShadow: true,
  buttonFontWeight: 700,
  buttonsUnified: false,
  buttonColors: BUTTON_PRESETS[2].colors,

  homeCardStyle: 'filled',
  showTopBanner: true,
  menuAnimation: 'fade',
  menuPresetId: 'navy-exec',
  menuBg: '#111827',
  menuGlassOpacity: 0.85,
  menuBtnBg: '#1F2937',
  menuBtnHover: 'rgba(245, 158, 11, 0.12)',
  menuBtnActive: '#F59E0B',

  storeName: 'الجمال للتجارة والأدوات المكتبية',
  ownerName: 'م/ وائل الجمال',
  phonePrimary: '01222355769',
  phoneSecondary: '',
  address: 'القاهرة — جمهورية مصر العربية',
  taxNumber: '310-482-915',
  commercialRegister: '104829',
  cashierDefaultName: 'مدير النظام',
  branchName: 'الفرع الرئيسي',
  fiscalYear: '2026',
  vatPercent: 0,
  currency: 'ج.م',
  backupFolderPath: 'Backups/ (متزامن مع OneDrive / Google Drive)',

  invoiceTemplate: 'thermal80',
  templatePrimaryColor: '#1E3A8A',
  templateFontFamily: 'Cairo',
  templateMarginMm: 6,
  templateShowWatermark: true,
  templateWatermarkText: 'ALG-CASH PRO',
  templateShowQr: true,

  logoUrl: APP_LOGO_URL,
  homeWallpaperUrl: '',
  loginWallpaperUrl: HERO_BACKDROP_URL,
  lockWallpaperUrl: HERO_BACKDROP_URL,

  posBoxColors: {
    subtotalBg: '#1F2937',
    subtotalText: '#F3F4F6',
    netBg: '#F59E0B',
    netText: '#090D16',
    paidBg: '#111827',
    paidText: '#10B981',
    changeBg: '#064E3B',
    changeText: '#6EE7B7',
    prevBalanceBg: '#450A0A',
    prevBalanceText: '#FCA5A5',
  },
  posVisibility: {
    showBarcodeCol: true,
    showStockCol: true,
    showDiscountCol: true,
    showQuickPanel: true,
    showPreviousBalance: true,
    showUnitPopup: true,
    showTopTools: true,
    showNotes: true,
  },

  welcomeEnabled: true,
  welcomeMessage: 'شكراً لتعاملكم معنا! نسعد بخدمتكم دائماً ونتمنى لكم يوماً سعيداً.',
  welcomePromoCode: 'WELCOME10',
};

export const DEFAULT_USERS: UserAccount[] = [
  { id: 'u-admin', name: 'م/ وائل الجمال', username: 'admin', pin: '1234', role: 'admin' },
  { id: 'u-cashier', name: 'كاشير الصالة 1', username: 'cashier', pin: '0000', role: 'cashier' },
];

function ean(num: number): string {
  const first12 = `200${String(num).padStart(9, '0')}`;
  return `${first12}${calculateEan13CheckDigit(first12)}`;
}

// 50 Realistic Arabic Commercial Seed Products across 4 categories
export const SEED_PRODUCTS: Product[] = [
  // 1) الأدوات المدرسية (16 items)
  { id: 'p-01', code: '1001', name: 'كراسة مسطرة 28 ورقة', barcode: ean(100001), category: 'الأدوات المدرسية', purchasePrice: 4, retailPrice: 6, wholesalePrice: 5, dozenPrice: 55, piecesPerDozen: 12, stock: 240, reorderLevel: 40, isQuickItem: false },
  { id: 'p-02', code: '1002', name: 'كراسة مسطرة 40 ورقة', barcode: ean(100002), category: 'الأدوات المدرسية', purchasePrice: 5.5, retailPrice: 8, wholesalePrice: 6.75, dozenPrice: 76, piecesPerDozen: 12, stock: 180, reorderLevel: 36, isQuickItem: false },
  { id: 'p-03', code: '1003', name: 'كراسة مسطرة 60 ورقة', barcode: ean(100003), category: 'الأدوات المدرسية', purchasePrice: 8, retailPrice: 12, wholesalePrice: 10, dozenPrice: 112, piecesPerDozen: 12, stock: 150, reorderLevel: 30, isQuickItem: false },
  { id: 'p-04', code: '1004', name: 'كشكول مسطر 80 ورقة', barcode: ean(100004), category: 'الأدوات المدرسية', purchasePrice: 11, retailPrice: 16, wholesalePrice: 13.5, dozenPrice: 155, piecesPerDozen: 12, stock: 120, reorderLevel: 24, isQuickItem: false },
  { id: 'p-05', code: '1005', name: 'كشكول سلك 100 ورقة A4', barcode: ean(100005), category: 'الأدوات المدرسية', purchasePrice: 28, retailPrice: 40, wholesalePrice: 34, dozenPrice: 390, piecesPerDozen: 12, stock: 85, reorderLevel: 15, isQuickItem: false },
  { id: 'p-06', code: '1006', name: 'قلم جاف أزرق برافو', barcode: ean(100006), category: 'الأدوات المدرسية', purchasePrice: 3.5, retailPrice: 5, wholesalePrice: 4.2, dozenPrice: 48, piecesPerDozen: 12, stock: 360, reorderLevel: 60, isQuickItem: true },
  { id: 'p-07', code: '1007', name: 'قلم جاف أسود برافو', barcode: ean(100007), category: 'الأدوات المدرسية', purchasePrice: 3.5, retailPrice: 5, wholesalePrice: 4.2, dozenPrice: 48, piecesPerDozen: 12, stock: 220, reorderLevel: 48, isQuickItem: true },
  { id: 'p-08', code: '1008', name: 'قلم جاف أحمر برافو', barcode: ean(100008), category: 'الأدوات المدرسية', purchasePrice: 3.5, retailPrice: 5, wholesalePrice: 4.2, dozenPrice: 48, piecesPerDozen: 12, stock: 190, reorderLevel: 36, isQuickItem: true },
  { id: 'p-09', code: '1009', name: 'قلم رصاص HB ممحاة', barcode: ean(100009), category: 'الأدوات المدرسية', purchasePrice: 2.5, retailPrice: 4, wholesalePrice: 3.2, dozenPrice: 36, piecesPerDozen: 12, stock: 300, reorderLevel: 50, isQuickItem: true },
  { id: 'p-10', code: '1010', name: 'براية معدنية عين واحدة', barcode: ean(100010), category: 'الأدوات المدرسية', purchasePrice: 2, retailPrice: 3.5, wholesalePrice: 2.8, dozenPrice: 30, piecesPerDozen: 12, stock: 18, reorderLevel: 25, isQuickItem: true },
  { id: 'p-11', code: '1011', name: 'ممحاة (أستيكة) بيضاء ناعمة', barcode: ean(100011), category: 'الأدوات المدرسية', purchasePrice: 2.5, retailPrice: 4, wholesalePrice: 3, dozenPrice: 34, piecesPerDozen: 12, stock: 210, reorderLevel: 40, isQuickItem: true },
  { id: 'p-12', code: '1012', name: 'مسطرة بلاستيك شفافة 30 سم', barcode: ean(100012), category: 'الأدوات المدرسية', purchasePrice: 5, retailPrice: 8, wholesalePrice: 6.5, dozenPrice: 72, piecesPerDozen: 12, stock: 95, reorderLevel: 20, isQuickItem: false },
  { id: 'p-13', code: '1013', name: 'علبة ألوان خشب 12 لون', barcode: ean(100013), category: 'الأدوات المدرسية', purchasePrice: 24, retailPrice: 35, wholesalePrice: 29, dozenPrice: 335, piecesPerDozen: 12, stock: 64, reorderLevel: 12, isQuickItem: false },
  { id: 'p-14', code: '1014', name: 'لانش بوكس صحي مقسم', barcode: ean(100014), category: 'الأدوات المدرسية', purchasePrice: 48, retailPrice: 70, wholesalePrice: 58, dozenPrice: 660, piecesPerDozen: 12, stock: 11, reorderLevel: 12, isQuickItem: false },
  { id: 'p-15', code: '1015', name: 'زمزمية مياه مدرسية 600 مل', barcode: ean(100015), category: 'الأدوات المدرسية', purchasePrice: 55, retailPrice: 80, wholesalePrice: 67, dozenPrice: 780, piecesPerDozen: 12, stock: 42, reorderLevel: 10, isQuickItem: false },
  { id: 'p-16', code: '1016', name: 'شنطة مدرسة مبطنة 3 سوستة', barcode: ean(100016), category: 'الأدوات المدرسية', purchasePrice: 220, retailPrice: 320, wholesalePrice: 270, dozenPrice: 3100, piecesPerDozen: 12, stock: 16, reorderLevel: 5, isQuickItem: false },

  // 2) الأدوات المكتبية (12 items)
  { id: 'p-17', code: '2001', name: 'رزمة ورق تصوير A4 (500 ورقة)', barcode: ean(200001), category: 'الأدوات المكتبية', purchasePrice: 165, retailPrice: 210, wholesalePrice: 190, dozenPrice: 2200, piecesPerDozen: 12, stock: 48, reorderLevel: 10, isQuickItem: false },
  { id: 'p-18', code: '2002', name: 'دباسة مكتب معدنية وسط', barcode: ean(200002), category: 'الأدوات المكتبية', purchasePrice: 42, retailPrice: 65, wholesalePrice: 54, dozenPrice: 610, piecesPerDozen: 12, stock: 34, reorderLevel: 8, isQuickItem: false },
  { id: 'p-19', code: '2003', name: 'علبة دبابيس دباسة 24/6', barcode: ean(200003), category: 'الأدوات المكتبية', purchasePrice: 12, retailPrice: 18, wholesalePrice: 15, dozenPrice: 170, piecesPerDozen: 12, stock: 90, reorderLevel: 20, isQuickItem: true },
  { id: 'p-20', code: '2004', name: 'خرامة ورق معدنية 2 عين', barcode: ean(200004), category: 'الأدوات المكتبية', purchasePrice: 52, retailPrice: 75, wholesalePrice: 64, dozenPrice: 730, piecesPerDozen: 12, stock: 22, reorderLevel: 6, isQuickItem: false },
  { id: 'p-21', code: '2005', name: 'ملف بلاستيك كبسولة شفاف', barcode: ean(200005), category: 'الأدوات المكتبية', purchasePrice: 4.5, retailPrice: 7, wholesalePrice: 5.5, dozenPrice: 62, piecesPerDozen: 12, stock: 160, reorderLevel: 30, isQuickItem: true },
  { id: 'p-22', code: '2006', name: 'حافظة مستندات بكعب 8 سم', barcode: ean(200006), category: 'الأدوات المكتبية', purchasePrice: 38, retailPrice: 55, wholesalePrice: 46, dozenPrice: 525, piecesPerDozen: 12, stock: 55, reorderLevel: 12, isQuickItem: false },
  { id: 'p-23', code: '2007', name: 'قلم فوسفوري تحديد ألوان', barcode: ean(200007), category: 'الأدوات المكتبية', purchasePrice: 10, retailPrice: 15, wholesalePrice: 12.5, dozenPrice: 142, piecesPerDozen: 12, stock: 130, reorderLevel: 24, isQuickItem: false },
  { id: 'p-24', code: '2008', name: 'ورق ملاحظات لاصقة Sticky Notes', barcode: ean(200008), category: 'الأدوات المكتبية', purchasePrice: 14, retailPrice: 22, wholesalePrice: 18, dozenPrice: 205, piecesPerDozen: 12, stock: 75, reorderLevel: 15, isQuickItem: false },
  { id: 'p-25', code: '2009', name: 'صمغ ستيك أصلي 21 جرام', barcode: ean(200009), category: 'الأدوات المكتبية', purchasePrice: 12, retailPrice: 18, wholesalePrice: 15, dozenPrice: 168, piecesPerDozen: 12, stock: 9, reorderLevel: 15, isQuickItem: true },
  { id: 'p-26', code: '2010', name: 'شريط لاصق سوليتيب عريض شفاف', barcode: ean(200010), category: 'الأدوات المكتبية', purchasePrice: 18, retailPrice: 28, wholesalePrice: 23, dozenPrice: 260, piecesPerDozen: 12, stock: 68, reorderLevel: 12, isQuickItem: false },
  { id: 'p-27', code: '2011', name: 'حبر ختامة أزرق 30 مل', barcode: ean(200011), category: 'الأدوات المكتبية', purchasePrice: 22, retailPrice: 35, wholesalePrice: 28, dozenPrice: 320, piecesPerDozen: 12, stock: 28, reorderLevel: 6, isQuickItem: false },
  { id: 'p-28', code: '2012', name: 'تجليد كتب شفاف رول مترين', barcode: ean(200012), category: 'الأدوات المكتبية', purchasePrice: 11, retailPrice: 17, wholesalePrice: 14, dozenPrice: 160, piecesPerDozen: 12, stock: 105, reorderLevel: 20, isQuickItem: false },

  // 3) الخردوات (11 items)
  { id: 'p-29', code: '3001', name: 'بكرة خيط ألوان متنوعة', barcode: ean(300001), category: 'الخردوات', purchasePrice: 3, retailPrice: 5, wholesalePrice: 4, dozenPrice: 45, piecesPerDozen: 12, stock: 280, reorderLevel: 50, isQuickItem: true },
  { id: 'p-30', code: '3002', name: 'علبة إبر خياطة مقاسات', barcode: ean(300002), category: 'الخردوات', purchasePrice: 6, retailPrice: 10, wholesalePrice: 8, dozenPrice: 90, piecesPerDozen: 12, stock: 140, reorderLevel: 24, isQuickItem: true },
  { id: 'p-31', code: '3003', name: 'كيس أزرار قميص أبيض/أسود', barcode: ean(300003), category: 'الخردوات', purchasePrice: 5, retailPrice: 10, wholesalePrice: 7.5, dozenPrice: 82, piecesPerDozen: 12, stock: 95, reorderLevel: 20, isQuickItem: true },
  { id: 'p-32', code: '3004', name: 'سوستة ملابس 20 سم', barcode: ean(300004), category: 'الخردوات', purchasePrice: 4.5, retailPrice: 8, wholesalePrice: 6.2, dozenPrice: 70, piecesPerDozen: 12, stock: 110, reorderLevel: 20, isQuickItem: false },
  { id: 'p-33', code: '3005', name: 'دبابيس طرحة لؤلؤ (قرص)', barcode: ean(300005), category: 'الخردوات', purchasePrice: 7, retailPrice: 12, wholesalePrice: 9.5, dozenPrice: 105, piecesPerDozen: 12, stock: 185, reorderLevel: 30, isQuickItem: true },
  { id: 'p-34', code: '3006', name: 'مشابك شعر صغيرة ألوان', barcode: ean(300006), category: 'الخردوات', purchasePrice: 8, retailPrice: 15, wholesalePrice: 11, dozenPrice: 125, piecesPerDozen: 12, stock: 80, reorderLevel: 15, isQuickItem: true },
  { id: 'p-35', code: '3007', name: 'مقص قماش ستانلس وسط', barcode: ean(300007), category: 'الخردوات', purchasePrice: 32, retailPrice: 48, wholesalePrice: 40, dozenPrice: 455, piecesPerDozen: 12, stock: 30, reorderLevel: 8, isQuickItem: false },
  { id: 'p-36', code: '3008', name: 'شريط ساتان عريض 2 سم (بكرة)', barcode: ean(300008), category: 'الخردوات', purchasePrice: 14, retailPrice: 22, wholesalePrice: 18, dozenPrice: 205, piecesPerDozen: 12, stock: 46, reorderLevel: 10, isQuickItem: false },
  { id: 'p-37', code: '3009', name: 'علبة خرز تزيين ألوان', barcode: ean(300009), category: 'الخردوات', purchasePrice: 16, retailPrice: 25, wholesalePrice: 20, dozenPrice: 230, piecesPerDozen: 12, stock: 62, reorderLevel: 12, isQuickItem: false },
  { id: 'p-38', code: '3010', name: 'توكة شعر ساتان ناعمة', barcode: ean(300010), category: 'الخردوات', purchasePrice: 6, retailPrice: 10, wholesalePrice: 8, dozenPrice: 88, piecesPerDozen: 12, stock: 125, reorderLevel: 24, isQuickItem: true },
  { id: 'p-39', code: '3011', name: 'تيب تيكت أسماء مدرسية (باكت)', barcode: ean(300011), category: 'الخردوات', purchasePrice: 7, retailPrice: 12, wholesalePrice: 9.5, dozenPrice: 108, piecesPerDozen: 12, stock: 14, reorderLevel: 20, isQuickItem: true },

  // 4) لعب الأطفال (11 items)
  { id: 'p-40', code: '4001', name: 'سيارة سباق بلاستيك وسط', barcode: ean(400001), category: 'لعب الأطفال', purchasePrice: 28, retailPrice: 45, wholesalePrice: 36, dozenPrice: 410, piecesPerDozen: 12, stock: 45, reorderLevel: 10, isQuickItem: false },
  { id: 'p-41', code: '4002', name: 'عروسة لعبة بفستان', barcode: ean(400002), category: 'لعب الأطفال', purchasePrice: 65, retailPrice: 95, wholesalePrice: 80, dozenPrice: 910, piecesPerDozen: 12, stock: 26, reorderLevel: 6, isQuickItem: false },
  { id: 'p-42', code: '4003', name: 'مكعبات تركيب 60 قطعة', barcode: ean(400003), category: 'لعب الأطفال', purchasePrice: 72, retailPrice: 110, wholesalePrice: 90, dozenPrice: 1030, piecesPerDozen: 12, stock: 31, reorderLevel: 6, isQuickItem: false },
  { id: 'p-43', code: '4004', name: 'كرة قدم خياطة مقاس 5', barcode: ean(400004), category: 'لعب الأطفال', purchasePrice: 85, retailPrice: 130, wholesalePrice: 108, dozenPrice: 1240, piecesPerDozen: 12, stock: 19, reorderLevel: 5, isQuickItem: false },
  { id: 'p-44', code: '4005', name: 'بازل تعليمي حروف وأرقام', barcode: ean(400005), category: 'لعب الأطفال', purchasePrice: 34, retailPrice: 55, wholesalePrice: 44, dozenPrice: 495, piecesPerDozen: 12, stock: 38, reorderLevel: 8, isQuickItem: false },
  { id: 'p-45', code: '4006', name: 'علبة صلصال 6 ألوان آمن', barcode: ean(400006), category: 'لعب الأطفال', purchasePrice: 18, retailPrice: 28, wholesalePrice: 23, dozenPrice: 260, piecesPerDozen: 12, stock: 66, reorderLevel: 12, isQuickItem: false },
  { id: 'p-46', code: '4007', name: 'مسدس مياه صيفي وسط', barcode: ean(400007), category: 'لعب الأطفال', purchasePrice: 24, retailPrice: 38, wholesalePrice: 31, dozenPrice: 355, piecesPerDozen: 12, stock: 29, reorderLevel: 8, isQuickItem: false },
  { id: 'p-47', code: '4008', name: 'طائرة ورقية ملونة كبيرة', barcode: ean(400008), category: 'لعب الأطفال', purchasePrice: 22, retailPrice: 35, wholesalePrice: 28, dozenPrice: 320, piecesPerDozen: 12, stock: 8, reorderLevel: 10, isQuickItem: false },
  { id: 'p-48', code: '4009', name: 'بالونات هيليوم ألوان (كيس 10)', barcode: ean(400009), category: 'لعب الأطفال', purchasePrice: 9, retailPrice: 15, wholesalePrice: 12, dozenPrice: 135, piecesPerDozen: 12, stock: 120, reorderLevel: 25, isQuickItem: true },
  { id: 'p-49', code: '4010', name: 'دبدوب قطيفة ناعم 25 سم', barcode: ean(400010), category: 'لعب الأطفال', purchasePrice: 75, retailPrice: 120, wholesalePrice: 98, dozenPrice: 1120, piecesPerDozen: 12, stock: 17, reorderLevel: 5, isQuickItem: false },
  { id: 'p-50', code: '4011', name: 'لعبة صيد السمك الدوارة', barcode: ean(400011), category: 'لعب الأطفال', purchasePrice: 55, retailPrice: 85, wholesalePrice: 70, dozenPrice: 800, piecesPerDozen: 12, stock: 23, reorderLevel: 5, isQuickItem: false },

  // Pre-configured Combo Bundle Example
  {
    id: 'bundle-01',
    code: 'B-100',
    name: 'باكدج بداية العام الدراسي',
    barcode: ean(900001),
    category: 'باكدجات وعروض',
    purchasePrice: 37.5,
    retailPrice: 52,
    wholesalePrice: 48,
    dozenPrice: 576,
    piecesPerDozen: 12,
    stock: 25,
    reorderLevel: 5,
    isQuickItem: true,
    isBundle: true,
    bundleItems: [
      { productId: 'p-01', quantity: 5 }, // 5 كراسات 28 ورقة
      { productId: 'p-06', quantity: 3 }, // 3 أقلام زرقاء
      { productId: 'p-10', quantity: 1 }, // 1 براية
      { productId: 'p-11', quantity: 1 }, // 1 ممحاة
    ],
    notes: 'يشمل: 5 كراسات 28 ورقة + 3 أقلام جاف أزرق + 1 براية + 1 ممحاة',
  },
];

export const SEED_PARTNERS: Partner[] = [
  { id: 'c-walk', code: 'C-000', name: 'عميل نقدي عام', type: 'customer', phone: '', address: '', balance: 0, totalInvoices: 14, createdAt: '2026-01-01' },
  { id: 'c-01', code: 'C-001', name: 'أحمد محمود حسن', type: 'customer', phone: '01012345678', address: 'مدينة نصر', balance: 450, totalInvoices: 6, createdAt: '2026-02-12' },
  { id: 'c-02', code: 'C-002', name: 'مكتبة النور الحديثة', type: 'customer', phone: '01198765432', address: 'وسط البلد', balance: -120, totalInvoices: 9, createdAt: '2026-03-04' },
  { id: 'c-03', code: 'C-003', name: 'منى عبد الرحمن', type: 'customer', phone: '01244556677', address: 'مصر الجديدة', balance: 1200, totalInvoices: 4, createdAt: '2026-04-18' },
  { id: 's-01', code: 'S-001', name: 'شركة الفجر لتوريد الورقيات', type: 'supplier', phone: '01055667788', address: 'العاشر من رمضان', balance: -4500, totalInvoices: 8, createdAt: '2026-01-10' },
  { id: 's-02', code: 'S-002', name: 'مؤسسة الأهرام للأدوات المدرسية', type: 'supplier', phone: '01299887766', address: 'شبرا مصر', balance: -1800, totalInvoices: 5, createdAt: '2026-02-01' },
];

const todayIso = new Date().toISOString().slice(0, 10);
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export const SEED_INVOICES: Invoice[] = [
  {
    id: 'inv-1001',
    invoiceNumber: 1001,
    type: 'sale',
    date: daysAgo(5),
    time: '11:20',
    partnerId: 'c-walk',
    partnerName: 'عميل نقدي عام',
    previousBalance: 0,
    saleMode: 'نقدي',
    paymentMethod: 'نقدي',
    priceTier: 'قطاعي',
    items: [
      { id: 'it-1', productId: 'p-16', barcode: ean(100016), name: 'شنطة مدرسة مبطنة 3 سوستة', unit: 'قطعة', piecesPerDozen: 12, quantity: 2, unitPrice: 320, purchasePrice: 220, discount: 0, total: 640 },
      { id: 'it-2', productId: 'p-05', barcode: ean(100005), name: 'كشكول سلك 100 ورقة A4', unit: 'قطعة', piecesPerDozen: 12, quantity: 5, unitPrice: 40, purchasePrice: 28, discount: 0, total: 200 },
    ],
    subtotal: 840, discount: 0, addition: 0, vatAmount: 0, netTotal: 840, paidAmount: 840, remainingAmount: 0, changeAmount: 0,
    cashierName: 'م/ وائل الجمال', shiftId: 'shift-1',
  },
  {
    id: 'inv-1002',
    invoiceNumber: 1002,
    type: 'sale',
    date: daysAgo(4),
    time: '14:15',
    partnerId: 'c-02',
    partnerName: 'مكتبة النور الحديثة',
    previousBalance: 0,
    saleMode: 'نقدي',
    paymentMethod: 'تحويل بنكي',
    priceTier: 'جملة',
    items: [
      { id: 'it-3', productId: 'p-17', barcode: ean(200001), name: 'رزمة ورق تصوير A4 (500 ورقة)', unit: 'قطعة', piecesPerDozen: 12, quantity: 10, unitPrice: 190, purchasePrice: 165, discount: 0, total: 1900 },
    ],
    subtotal: 1900, discount: 0, addition: 0, vatAmount: 0, netTotal: 1900, paidAmount: 1900, remainingAmount: 0, changeAmount: 0,
    cashierName: 'م/ وائل الجمال', shiftId: 'shift-1',
  },
  {
    id: 'inv-1003',
    invoiceNumber: 1003,
    type: 'sale',
    date: daysAgo(3),
    time: '17:45',
    partnerId: 'c-01',
    partnerName: 'أحمد محمود حسن',
    previousBalance: 0,
    saleMode: 'آجل',
    paymentMethod: 'نقدي',
    priceTier: 'قطاعي',
    items: [
      { id: 'it-4', productId: 'p-42', barcode: ean(400003), name: 'مكعبات تركيب 60 قطعة', unit: 'قطعة', piecesPerDozen: 12, quantity: 3, unitPrice: 110, purchasePrice: 72, discount: 0, total: 330 },
      { id: 'it-5', productId: 'p-43', barcode: ean(400004), name: 'كرة قدم خياطة مقاس 5', unit: 'قطعة', piecesPerDozen: 12, quantity: 4, unitPrice: 130, purchasePrice: 85, discount: 0, total: 520 },
    ],
    subtotal: 850, discount: 0, addition: 0, vatAmount: 0, netTotal: 850, paidAmount: 400, remainingAmount: 450, changeAmount: 0,
    cashierName: 'م/ وائل الجمال', shiftId: 'shift-1',
  },
  {
    id: 'inv-1004',
    invoiceNumber: 1004,
    type: 'sale',
    date: daysAgo(2),
    time: '12:10',
    partnerId: 'c-walk',
    partnerName: 'عميل نقدي عام',
    previousBalance: 0,
    saleMode: 'نقدي',
    paymentMethod: 'بطاقة بنكية',
    priceTier: 'قطاعي',
    items: [
      { id: 'it-6', productId: 'p-17', barcode: ean(200001), name: 'رزمة ورق تصوير A4 (500 ورقة)', unit: 'قطعة', piecesPerDozen: 12, quantity: 5, unitPrice: 210, purchasePrice: 165, discount: 0, total: 1050 },
      { id: 'it-7', productId: 'p-13', barcode: ean(100013), name: 'علبة ألوان خشب 12 لون', unit: 'دستة', piecesPerDozen: 12, quantity: 1, unitPrice: 335, purchasePrice: 24, discount: 0, total: 335 },
    ],
    subtotal: 1385, discount: 0, addition: 0, vatAmount: 0, netTotal: 1385, paidAmount: 1385, remainingAmount: 0, changeAmount: 0,
    cashierName: 'م/ وائل الجمال', shiftId: 'shift-1',
  },
  {
    id: 'inv-1005',
    invoiceNumber: 1005,
    type: 'sale',
    date: daysAgo(1),
    time: '19:05',
    partnerId: 'c-walk',
    partnerName: 'عميل نقدي عام',
    previousBalance: 0,
    saleMode: 'نقدي',
    paymentMethod: 'نقدي',
    priceTier: 'قطاعي',
    items: [
      { id: 'it-8', productId: 'bundle-01', barcode: ean(900001), name: 'باكدج بداية العام الدراسي', unit: 'قطعة', piecesPerDozen: 12, quantity: 6, unitPrice: 52, purchasePrice: 37.5, discount: 0, total: 312, isBundle: true },
      { id: 'it-9', productId: 'p-49', barcode: ean(400010), name: 'دبدوب قطيفة ناعم 25 سم', unit: 'قطعة', piecesPerDozen: 12, quantity: 4, unitPrice: 120, purchasePrice: 75, discount: 0, total: 480 },
    ],
    subtotal: 792, discount: 12, addition: 0, vatAmount: 0, netTotal: 780, paidAmount: 800, remainingAmount: 0, changeAmount: 20, changeAction: 'cash',
    cashierName: 'كاشير الصالة 1', shiftId: 'shift-1',
  },
  {
    id: 'inv-1006',
    invoiceNumber: 1006,
    type: 'sale',
    date: todayIso,
    time: '10:30',
    partnerId: 'c-walk',
    partnerName: 'عميل نقدي عام',
    previousBalance: 0,
    saleMode: 'نقدي',
    paymentMethod: 'نقدي',
    priceTier: 'قطاعي',
    items: [
      { id: 'it-10', productId: 'p-14', barcode: ean(100014), name: 'لانش بوكس صحي مقسم', unit: 'قطعة', piecesPerDozen: 12, quantity: 3, unitPrice: 70, purchasePrice: 48, discount: 0, total: 210 },
      { id: 'it-11', productId: 'p-15', barcode: ean(100015), name: 'زمزمية مياه مدرسية 600 مل', unit: 'قطعة', piecesPerDozen: 12, quantity: 3, unitPrice: 80, purchasePrice: 55, discount: 0, total: 240 },
    ],
    subtotal: 450, discount: 0, addition: 0, vatAmount: 0, netTotal: 450, paidAmount: 450, remainingAmount: 0, changeAmount: 0,
    cashierName: 'م/ وائل الجمال', shiftId: 'shift-1',
  },
];

export const SEED_INSTALLMENTS: InstallmentPlan[] = [
  {
    id: 'inst-01',
    planNumber: 'INS-2026-01',
    invoiceNumber: 1003,
    partnerId: 'c-03',
    partnerName: 'منى عبد الرحمن',
    partnerPhone: '01244556677',
    totalAmount: 1800,
    downPayment: 600,
    interestPercent: 10,
    financedTotal: 1320,
    months: 4,
    monthlyAmount: 330,
    firstDueDate: daysAgo(15),
    guarantorName: 'خالد عبد الرحمن',
    guarantorPhone: '01033445566',
    guarantorIdNumber: '28805120102341',
    createdAt: daysAgo(45),
    schedule: [
      { id: 'ip-1', dueDate: daysAgo(15), amount: 330, paidAmount: 330, paidAt: daysAgo(14), status: 'paid', receiptNumber: 'RC-901' },
      { id: 'ip-2', dueDate: daysAgo(2), amount: 330, paidAmount: 0, status: 'overdue' },
      { id: 'ip-3', dueDate: daysAgo(-28), amount: 330, paidAmount: 0, status: 'pending' },
      { id: 'ip-4', dueDate: daysAgo(-58), amount: 330, paidAmount: 0, status: 'pending' },
    ],
  },
];

export const SEED_VOUCHERS: VoucherRecord[] = [
  {
    id: 'v-01',
    number: 'V-101',
    type: 'receipt',
    date: todayIso,
    partnerId: 'c-01',
    partnerName: 'أحمد محمود حسن',
    amount: 200,
    method: 'نقدي',
    note: 'دفعة تحت الحساب',
    user: 'م/ وائل الجمال',
    shiftId: 'shift-1',
  },
];

export const SEED_EXPENSES: ExpenseRecord[] = [
  {
    id: 'e-01',
    date: todayIso,
    category: 'كهرباء ومرافق',
    amount: 120,
    description: 'شحن كارت كهرباء المحل',
    user: 'م/ وائل الجمال',
    shiftId: 'shift-1',
  },
];

export const SEED_SHIFT: CashierShift = {
  id: 'shift-1',
  shiftNumber: 1,
  userName: 'م/ وائل الجمال',
  openedAt: `${todayIso} 09:00`,
  openingCash: 1000,
  expectedCash: 1530,
  totalSales: 450,
  totalCashSales: 450,
  totalReturns: 0,
  totalExpenses: 120,
  totalReceipts: 200,
  invoicesCount: 1,
  status: 'open',
};
