import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Undo2,
  Search,
  RotateCcw,
  Trash2,
  Smartphone,
  Printer,
  FileDown,
  MessageCircle,
  Plus,
  Minus,
  PauseCircle,
  FolderClock,
  Save,
  FilePlus2,
  History,
  XCircle,
  Edit3,
  X,
  ScanBarcode,
  Ticket,
  CalendarClock,
} from 'lucide-react';
import {
  AppSettings,
  CashierShift,
  InstallmentPlan,
  Invoice,
  InvoiceItem,
  ItemCategory,
  Partner,
  PaymentMethod,
  PriceTier,
  Product,
  StoreVoucher,
  SuspendedInvoice,
  UnitType,
  UserAccount,
} from '../types';
import { parseScaleBarcode } from '../utils/barcode';
import { PrintPayload } from './PrintPreviewModal';

interface PosViewProps {
  mode?: 'sale' | 'purchase';
  settings: AppSettings;
  products: Product[];
  partners: Partner[];
  invoices: Invoice[];
  suspendedInvoices: SuspendedInvoice[];
  storeVouchers: StoreVoucher[];
  nextInvoiceNumber: number;
  currentUser: UserAccount;
  activeShift: CashierShift | null;
  pendingProductToAdd?: Product | null;
  onClearPendingProduct?: () => void;
  onCommitInvoice: (inv: Invoice) => void;
  onSoftDeleteInvoice: (id: string, reason: string) => void;
  onSuspendInvoice: (sus: SuspendedInvoice) => void;
  onRemoveSuspended: (id: string) => void;
  onSaveAutoDraft: (draft: SuspendedInvoice | null) => void;
  onSavePartner: (partner: Partner) => void;
  onSaveProduct: (product: Product) => boolean;
  onCreateInstallment: (plan: InstallmentPlan) => void;
  onRedeemVoucher: (code: string) => StoreVoucher | null;
  onPrint: (payload: PrintPayload) => void;
  onAddAudit: (action: 'تعديل سعر' | 'تعديل خصم', details: string) => void;
  notify: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'نقدي',
  'تقسيط',
  'محفظة إلكترونية',
  'بطاقة بنكية',
  'تحويل بنكي',
  'شيك',
  'قسيمة شراء',
];

const TOUCH_CATEGORIES: { id: 'الكل' | ItemCategory; color: string }[] = [
  { id: 'الكل', color: '#0F172A' },
  { id: 'الأدوات المدرسية', color: '#1E3A8A' },
  { id: 'الأدوات المكتبية', color: '#0D9488' },
  { id: 'الخردوات', color: '#B45309' },
  { id: 'لعب الأطفال', color: '#BE123C' },
  { id: 'باكدجات وعروض', color: '#6D28D9' },
];

export function PosView({
  mode = 'sale',
  settings,
  products,
  partners,
  invoices,
  suspendedInvoices,
  nextInvoiceNumber,
  currentUser,
  activeShift,
  pendingProductToAdd,
  onClearPendingProduct,
  onCommitInvoice,
  onSoftDeleteInvoice,
  onSuspendInvoice,
  onRemoveSuspended,
  onSaveAutoDraft,
  onSavePartner,
  onSaveProduct,
  onCreateInstallment,
  onRedeemVoucher,
  onPrint,
  onAddAudit,
  notify,
}: PosViewProps) {
  const isPurchase = mode === 'purchase';
  const defaultPartner = partners.find((p) =>
    isPurchase ? p.type === 'supplier' : p.id === 'c-walk'
  ) || partners[0];

  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [invoiceNum, setInvoiceNum] = useState<number>(nextInvoiceNumber);
  const [invoiceType, setInvoiceType] = useState<'sale' | 'return' | 'purchase'>(
    isPurchase ? 'purchase' : 'sale'
  );
  const [partnerId, setPartnerId] = useState<string>(defaultPartner?.id || '');
  const [saleMode, setSaleMode] = useState<'نقدي' | 'آجل'>('نقدي');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('نقدي');
  const [priceTier, setPriceTier] = useState<PriceTier>('قطاعي');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [discount, setDiscount] = useState<number>(0);
  const [addition, setAddition] = useState<number>(0);
  const [paidAmount, setPaidAmount] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [invDate, setInvDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [clock, setClock] = useState<string>(new Date().toLocaleTimeString('ar-EG'));
  const [searchInvInput, setSearchInvInput] = useState<string>('');
  const [originalInvNum, setOriginalInvNum] = useState<number | undefined>(undefined);
  const [undoStack, setUndoStack] = useState<InvoiceItem[][]>([]);

  // Item search / autocomplete
  const [itemSearch, setItemSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [touchCat, setTouchCat] = useState<'الكل' | ItemCategory>('الكل');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Modals state
  const [unitModalProduct, setUnitModalProduct] = useState<Product | null>(null);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  const [editingQuickProd, setEditingQuickProd] = useState<Product | null>(null);
  const [suspendedOpen, setSuspendedOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [deleteReasonOpen, setDeleteReasonOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [newPartnerOpen, setNewPartnerOpen] = useState(false);
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerPhone, setNewPartnerPhone] = useState('');
  const [changeModalOpen, setChangeModalOpen] = useState(false);
  const [mobileCamOpen, setMobileCamOpen] = useState(false);
  const [mobileScanCode, setMobileScanCode] = useState('');
  const [voucherCodeInput, setVoucherCodeInput] = useState('');

  // Installment quick modal
  const [installmentOpen, setInstallmentOpen] = useState(false);
  const [instDown, setInstDown] = useState<number>(0);
  const [instInterest, setInstInterest] = useState<number>(10);
  const [instMonths, setInstMonths] = useState<number>(6);
  const [instFirstDate, setInstFirstDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [instGuarantor, setInstGuarantor] = useState('');
  const [instGuarantorPhone, setInstGuarantorPhone] = useState('');
  const [instGuarantorId, setInstGuarantorId] = useState('');

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setClock(new Date().toLocaleTimeString('ar-EG')), 1000);
    return () => clearInterval(t);
  }, []);

  // Crash-safe auto-draft every 20 seconds
  useEffect(() => {
    if (isPurchase) return;
    const t = setInterval(() => {
      if (items.length > 0) {
        onSaveAutoDraft({
          id: `draft-${invoiceNum}`,
          label: `مسودة فاتورة ${invoiceNum}`,
          savedAt: new Date().toLocaleTimeString('ar-EG'),
          isAutoDraft: true,
          data: {
            partnerId,
            saleMode,
            paymentMethod,
            priceTier,
            items,
            discount,
            addition,
            paidAmount: Number(paidAmount) || 0,
            notes,
          },
        });
      }
    }, 20000);
    return () => clearInterval(t);
  }, [items, partnerId, saleMode, paymentMethod, priceTier, discount, addition, paidAmount, notes, invoiceNum, isPurchase, onSaveAutoDraft]);

  // Add item requested from Command Palette
  useEffect(() => {
    if (pendingProductToAdd) {
      addProductDirect(pendingProductToAdd, 'قطعة');
      onClearPendingProduct?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingProductToAdd]);

  const partnerList = useMemo(
    () => partners.filter((p) => (isPurchase ? p.type === 'supplier' : p.type === 'customer')),
    [partners, isPurchase]
  );
  const selectedPartner = partners.find((p) => p.id === partnerId) || partnerList[0];

  const subtotal = useMemo(() => items.reduce((acc, it) => acc + it.total, 0), [items]);
  const vatAmount = useMemo(
    () => Number(((Math.max(0, subtotal - discount + addition) * settings.vatPercent) / 100).toFixed(2)),
    [subtotal, discount, addition, settings.vatPercent]
  );
  const netTotal = useMemo(
    () => Number(Math.max(0, subtotal - discount + addition + vatAmount).toFixed(2)),
    [subtotal, discount, addition, vatAmount]
  );
  const paidNum = paidAmount === '' ? (saleMode === 'نقدي' ? netTotal : 0) : Number(paidAmount) || 0;
  const remainingAmount = Math.max(0, Number((netTotal - paidNum).toFixed(2)));
  const changeAmount = Math.max(0, Number((paidNum - netTotal).toFixed(2)));

  const pushUndo = () => {
    setUndoStack((prev) => [items.map((x) => ({ ...x })), ...prev].slice(0, 15));
  };

  const getPriceForUnit = (product: Product, unit: UnitType, tier: PriceTier): number => {
    if (isPurchase) {
      return unit === 'دستة'
        ? Number((product.purchasePrice * (product.piecesPerDozen || 12)).toFixed(2))
        : product.purchasePrice;
    }
    if (unit === 'دستة') return product.dozenPrice;
    return tier === 'جملة' ? product.wholesalePrice : product.retailPrice;
  };

  const addProductDirect = (product: Product, unit: UnitType, qty = 1, customPrice?: number) => {
    pushUndo();
    const unitPrice = customPrice ?? getPriceForUnit(product, unit, priceTier);
    setItems((prev) => {
      const existing = prev.find((it) => it.productId === product.id && it.unit === unit);
      if (existing) {
        return prev.map((it) =>
          it.id === existing.id
            ? {
                ...it,
                quantity: Number((it.quantity + qty).toFixed(3)),
                total: Number(((it.quantity + qty) * it.unitPrice - it.discount).toFixed(2)),
              }
            : it
        );
      }
      return [
        ...prev,
        {
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          barcode: product.barcode,
          name: product.name,
          unit,
          piecesPerDozen: product.piecesPerDozen || 12,
          quantity: qty,
          unitPrice,
          purchasePrice: product.purchasePrice,
          discount: 0,
          total: Number((qty * unitPrice).toFixed(2)),
          isBundle: product.isBundle,
          bundleItems: product.bundleItems,
        },
      ];
    });
    setItemSearch('');
    setShowDropdown(false);
    setUnitModalProduct(null);
  };

  const handleSelectProduct = (product: Product) => {
    if (settings.posVisibility.showUnitPopup && !isPurchase) {
      setUnitModalProduct(product);
    } else {
      addProductDirect(product, 'قطعة');
    }
  };

  const handleBarcodeSubmit = (codeInput: string) => {
    const clean = codeInput.trim();
    if (!clean) return;
    // Scale barcode support
    const scale = parseScaleBarcode(clean);
    if (scale.isScale && scale.itemCode) {
      const found = products.find((p) => p.code.padStart(5, '0').endsWith(scale.itemCode!));
      if (found) {
        const qty = scale.mode === 'weight' ? scale.value || 1 : Number(((scale.value || found.retailPrice) / found.retailPrice).toFixed(3));
        addProductDirect(found, 'قطعة', qty);
        notify(`تمت إضافة ${found.name} (باركود ميزان)`);
        return;
      }
    }
    const exact = products.find((p) => p.barcode === clean || p.code === clean);
    if (exact) {
      handleSelectProduct(exact);
      return;
    }
    notify(`لم يتم العثور على صنف بالباركود: ${clean}`, 'error');
  };

  const updateRowQty = (rowId: string, delta: number, absolute?: number) => {
    pushUndo();
    setItems((prev) =>
      prev
        .map((it) => {
          if (it.id !== rowId) return it;
          const nextQty = absolute !== undefined ? Math.max(0, absolute) : Math.max(0, Number((it.quantity + delta).toFixed(3)));
          return {
            ...it,
            quantity: nextQty,
            total: Number(Math.max(0, nextQty * it.unitPrice - it.discount).toFixed(2)),
          };
        })
        .filter((it) => it.quantity > 0)
    );
  };

  const toggleRowUnit = (rowId: string) => {
    pushUndo();
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== rowId) return it;
        const prod = products.find((p) => p.id === it.productId);
        if (!prod) return it;
        const nextUnit: UnitType = it.unit === 'قطعة' ? 'دستة' : 'قطعة';
        const nextPrice = getPriceForUnit(prod, nextUnit, priceTier);
        return {
          ...it,
          unit: nextUnit,
          unitPrice: nextPrice,
          total: Number(Math.max(0, it.quantity * nextPrice - it.discount).toFixed(2)),
        };
      })
    );
  };

  const updateRowPrice = (rowId: string, newPrice: number) => {
    if (currentUser.role !== 'admin') {
      notify('تعديل السعر اليدوي مخصص للمدير فقط', 'warning');
      return;
    }
    const target = items.find((i) => i.id === rowId);
    pushUndo();
    setItems((prev) =>
      prev.map((it) =>
        it.id === rowId
          ? {
              ...it,
              unitPrice: newPrice,
              total: Number(Math.max(0, it.quantity * newPrice - it.discount).toFixed(2)),
            }
          : it
      )
    );
    if (target) {
      onAddAudit('تعديل سعر', `تعديل سعر "${target.name}" من ${target.unitPrice} إلى ${newPrice}`);
    }
  };

  const resetInvoice = () => {
    setInvoiceId(null);
    setInvoiceNum(nextInvoiceNumber);
    setInvoiceType(isPurchase ? 'purchase' : 'sale');
    setItems([]);
    setDiscount(0);
    setAddition(0);
    setPaidAmount('');
    setNotes('');
    setOriginalInvNum(undefined);
    setUndoStack([]);
    setPaymentMethod('نقدي');
    setSaleMode('نقدي');
    onSaveAutoDraft(null);
  };

  const finalizeAndSave = (
    changeAction?: 'cash' | 'deduct_debt' | 'credit_balance' | 'voucher',
    voucherCode?: string
  ) => {
    if (items.length === 0) {
      notify('أضف صنفاً واحداً على الأقل قبل الحفظ', 'error');
      return;
    }
    const inv: Invoice = {
      id: invoiceId || `inv-${Date.now()}`,
      invoiceNumber: invoiceNum,
      type: invoiceType,
      date: invDate,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      partnerId: selectedPartner?.id || 'c-walk',
      partnerName: selectedPartner?.name || 'عميل نقدي عام',
      previousBalance: selectedPartner?.balance || 0,
      saleMode,
      paymentMethod,
      priceTier,
      items,
      subtotal,
      discount,
      addition,
      vatAmount,
      netTotal,
      paidAmount: paidNum,
      remainingAmount,
      changeAmount,
      changeAction: changeAmount > 0 ? changeAction || 'cash' : undefined,
      voucherCode,
      originalInvoiceNumber: originalInvNum,
      cashierName: currentUser.name,
      shiftId: activeShift?.id,
      notes,
    };

    onCommitInvoice(inv);
    setChangeModalOpen(false);

    if (changeAction === 'voucher' && voucherCode) {
      onPrint({
        kind: 'voucher',
        data: {
          id: `v-${Date.now()}`,
          code: voucherCode,
          amount: changeAmount,
          remaining: changeAmount,
          issuedAt: new Date().toLocaleString('ar-EG'),
          partnerName: inv.partnerName,
          invoiceNumber: inv.invoiceNumber,
          redeemed: false,
        },
      });
    } else if (paymentMethod === 'تقسيط' && !isPurchase) {
      setInstDown(paidNum);
      setInstallmentOpen(true);
    }

    resetInvoice();
  };

  const handleSaveClick = () => {
    if (items.length === 0) {
      notify('لا توجد أصناف في الفاتورة الحالية', 'error');
      return;
    }
    if (!isPurchase && paymentMethod === 'نقدي' && paidNum > netTotal && changeAmount > 0) {
      setChangeModalOpen(true);
      return;
    }
    finalizeAndSave();
  };

  const handleSuspend = () => {
    if (items.length === 0) {
      notify('لا توجد أصناف لتعليق الفاتورة', 'warning');
      return;
    }
    onSuspendInvoice({
      id: `sus-${Date.now()}`,
      label: `فاتورة ${invoiceNum} (${selectedPartner?.name || 'نقدي'})`,
      savedAt: new Date().toLocaleTimeString('ar-EG'),
      data: {
        partnerId,
        saleMode,
        paymentMethod,
        priceTier,
        items,
        discount,
        addition,
        paidAmount: Number(paidAmount) || 0,
        notes,
      },
    });
    resetInvoice();
  };

  const handleLoadInvoiceByNumber = (numStr: string) => {
    const n = parseInt(numStr.trim(), 10);
    if (!n) return;
    const found = invoices.find((i) => i.invoiceNumber === n && !i.isDeleted);
    if (!found) {
      notify(`لم يتم العثور على فاتورة رقم ${n}`, 'error');
      return;
    }
    if (invoiceType === 'return') {
      setOriginalInvNum(found.invoiceNumber);
      setPartnerId(found.partnerId);
      setItems(found.items.map((it) => ({ ...it })));
      notify(`تم تحميل أصناف الفاتورة الأصلية رقم ${n} لعمل المرتجع`);
      return;
    }
    if (currentUser.role !== 'admin') {
      notify('فتح وتعديل الفواتير السابقة مخصص للمدير فقط', 'warning');
      return;
    }
    setInvoiceId(found.id);
    setInvoiceNum(found.invoiceNumber);
    setInvoiceType(found.type);
    setPartnerId(found.partnerId);
    setSaleMode(found.saleMode);
    setPaymentMethod(found.paymentMethod);
    setPriceTier(found.priceTier);
    setItems(found.items.map((it) => ({ ...it })));
    setDiscount(found.discount);
    setAddition(found.addition);
    setPaidAmount(String(found.paidAmount));
    setNotes(found.notes || '');
    notify(`تم تحميل الفاتورة رقم ${n}`);
  };

  const handleCreateInstallmentPlan = () => {
    const principal = Math.max(0, netTotal - instDown);
    const financed = Number((principal * (1 + instInterest / 100)).toFixed(2));
    const monthly = Number((financed / Math.max(1, instMonths)).toFixed(2));
    const schedule = Array.from({ length: instMonths }).map((_, idx) => {
      const d = new Date(instFirstDate);
      d.setMonth(d.getMonth() + idx);
      return {
        id: `ip-${Date.now()}-${idx}`,
        dueDate: d.toISOString().slice(0, 10),
        amount: monthly,
        paidAmount: 0,
        status: 'pending' as const,
      };
    });
    const plan: InstallmentPlan = {
      id: `inst-${Date.now()}`,
      planNumber: `INS-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 89)}`,
      invoiceNumber: invoiceNum - 1,
      partnerId: selectedPartner?.id || 'c-walk',
      partnerName: selectedPartner?.name || 'عميل نقدي عام',
      partnerPhone: selectedPartner?.phone || '',
      totalAmount: netTotal,
      downPayment: instDown,
      interestPercent: instInterest,
      financedTotal: financed,
      months: instMonths,
      monthlyAmount: monthly,
      firstDueDate: instFirstDate,
      guarantorName: instGuarantor || 'غير محدد',
      guarantorPhone: instGuarantorPhone,
      guarantorIdNumber: instGuarantorId,
      schedule,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onCreateInstallment(plan);
    setInstallmentOpen(false);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setQuickSearchOpen(true);
      } else if (e.key === 'F3') {
        e.preventDefault();
        setQuickSearchOpen(true);
      } else if (e.key === 'F9') {
        e.preventDefault();
        handleSaveClick();
      } else if (e.key === 'F10') {
        e.preventDefault();
        if (items.length > 0) {
          onPrint({
            kind: 'invoice',
            data: {
              id: invoiceId || 'preview',
              invoiceNumber: invoiceNum,
              type: invoiceType,
              date: invDate,
              time: clock,
              partnerId,
              partnerName: selectedPartner?.name || 'عميل نقدي عام',
              previousBalance: selectedPartner?.balance || 0,
              saleMode,
              paymentMethod,
              priceTier,
              items,
              subtotal,
              discount,
              addition,
              vatAmount,
              netTotal,
              paidAmount: paidNum,
              remainingAmount,
              changeAmount,
              cashierName: currentUser.name,
            },
          });
        }
      } else if (e.ctrlKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleSuspend();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const autocompleteMatches = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.code.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [itemSearch, products]);

  const quickProducts = useMemo(() => {
    const base = isPurchase ? products : products.filter((p) => p.isQuickItem);
    if (touchCat === 'الكل') return base;
    return products.filter((p) => p.category === touchCat);
  }, [products, isPurchase, touchCat]);

  const isBento = settings.workspaceStyle === 'bento';
  const isTouch = settings.workspaceStyle === 'touch';

  const surfaceCls = isBento
    ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-[#F3F4F6]';

  const btnStyle = (kind: keyof typeof settings.buttonColors) => {
    const c = settings.buttonsUnified
      ? settings.buttonColors.save
      : settings.buttonColors[kind];
    return {
      backgroundColor: c.bg,
      color: c.text,
      borderRadius: `${settings.buttonRadius}px`,
      borderWidth: `${settings.buttonBorderWidth}px`,
      borderColor: 'rgba(255,255,255,0.12)',
      fontWeight: settings.buttonFontWeight,
      boxShadow: settings.buttonShadow ? '0 3px 10px -2px rgba(15,23,42,0.25)' : 'none',
    };
  };

  const animClass = `btn-anim-${settings.buttonAnimation}`;

  return (
    <div className="p-3 lg:p-4 space-y-3 h-full flex flex-col max-w-[1600px] mx-auto">
      {/* Top Action Bar */}
      {settings.posVisibility.showTopTools && (
        <div className={`rounded-2xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${surfaceCls}`}>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (!undoStack.length) return;
                setItems(undoStack[0]);
                setUndoStack((u) => u.slice(1));
                notify('تم التراجع عن آخر تعديل');
              }}
              className={`px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer ${animClass}`}
              style={btnStyle('secondary')}
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>تراجع</span>
            </button>

            <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg px-1.5 py-0.5 border border-slate-200 dark:border-slate-700">
              <input
                type="text"
                value={searchInvInput}
                onChange={(e) => setSearchInvInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLoadInvoiceByNumber(searchInvInput)}
                placeholder={`#${invoiceNum}`}
                className="w-20 bg-transparent text-xs font-mono-num font-bold outline-none py-1 text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => handleLoadInvoiceByNumber(searchInvInput)}
                className="p-1 text-teal-600 hover:text-teal-700 cursor-pointer"
                title="بحث برقم الفاتورة"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>

            {!isPurchase && (
              <button
                type="button"
                onClick={() => {
                  const next = invoiceType === 'return' ? 'sale' : 'return';
                  setInvoiceType(next);
                  notify(next === 'return' ? 'تم تفعيل وضع المرتجع — ابحث برقم الفاتورة الأصلية' : 'العودة لوضع البيع العادي', 'info');
                }}
                className={`px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer ${animClass}`}
                style={invoiceType === 'return' ? btnStyle('delete') : btnStyle('hold')}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{invoiceType === 'return' ? 'إلغاء المرتجع' : 'مسح الأصل (مرتجع)'}</span>
              </button>
            )}

            {invoiceId && currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => setDeleteReasonOpen(true)}
                className={`px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer ${animClass}`}
                style={btnStyle('delete')}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileCamOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-teal-600" />
              <span>كاميرا الموبايل</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={invDate}
              onChange={(e) => setInvDate(e.target.value)}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono-num border border-slate-200 dark:border-slate-700"
            />
            <span className="text-xs font-mono-num font-bold px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {clock}
            </span>

            <button
              type="button"
              onClick={() =>
                onPrint({
                  kind: 'invoice',
                  data: {
                    id: invoiceId || 'preview',
                    invoiceNumber: invoiceNum,
                    type: invoiceType,
                    date: invDate,
                    time: clock,
                    partnerId,
                    partnerName: selectedPartner?.name || 'عميل نقدي عام',
                    previousBalance: selectedPartner?.balance || 0,
                    saleMode,
                    paymentMethod,
                    priceTier,
                    items,
                    subtotal,
                    discount,
                    addition,
                    vatAmount,
                    netTotal,
                    paidAmount: paidNum,
                    remainingAmount,
                    changeAmount,
                    cashierName: currentUser.name,
                  },
                })
              }
              className={`px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer ${animClass}`}
              style={btnStyle('print')}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة F10</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!items.length) return notify('الفاتورة فارغة', 'warning');
                onPrint({
                  kind: 'invoice',
                  data: {
                    id: invoiceId || 'pdf',
                    invoiceNumber: invoiceNum,
                    type: invoiceType,
                    date: invDate,
                    time: clock,
                    partnerId,
                    partnerName: selectedPartner?.name || 'عميل نقدي عام',
                    previousBalance: selectedPartner?.balance || 0,
                    saleMode,
                    paymentMethod,
                    priceTier,
                    items,
                    subtotal,
                    discount,
                    addition,
                    vatAmount,
                    netTotal,
                    paidAmount: paidNum,
                    remainingAmount,
                    changeAmount,
                    cashierName: currentUser.name,
                  },
                });
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const text = `${settings.storeName}\nفاتورة #${invoiceNum}\nالإجمالي: ${netTotal} ${settings.currency}`;
                const a = document.createElement('a');
                a.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.click();
              }}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>واتساب</span>
            </button>
          </div>
        </div>
      )}

      {/* Style 2 Touch-First Prominent LED Grand Total Banner */}
      {isTouch && (
        <div className="rounded-2xl bg-[#020617] border-2 border-emerald-500/50 px-6 py-3 flex items-center justify-between text-emerald-400 shadow-lg">
          <div className="text-right">
            <div className="text-xs text-slate-400 font-bold">وضع الكاشير السريع باللمس · فاتورة #{invoiceNum}</div>
            <div className="text-sm text-white font-bold">{items.length} أصناف · {selectedPartner?.name}</div>
          </div>
          <div className="text-center">
            <div className="text-[11px] text-emerald-300 font-bold">الإجمالي الصافي المطلوب</div>
            <div className="text-4xl font-black font-mono-num tracking-wider text-emerald-400">
              {netTotal.toFixed(2)} <span className="text-base">{settings.currency}</span>
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs text-amber-400 font-bold">الباقي للعميل</div>
            <div className="text-2xl font-extrabold font-mono-num text-amber-400">{changeAmount.toFixed(2)}</div>
          </div>
        </div>
      )}

      {/* Three Top Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Card 1: Customer/Supplier */}
        <div className={`rounded-2xl border p-3 space-y-2 ${surfaceCls}`}>
          <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
            {isPurchase ? 'بيانات المورد' : 'بيانات العميل'}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={partnerId}
              onChange={(e) => setPartnerId(e.target.value)}
              className="flex-1 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              {partnerList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setNewPartnerOpen(true)}
              className="p-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white cursor-pointer shrink-0"
              title="إضافة سريع"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {settings.posVisibility.showPreviousBalance && selectedPartner && (
            <div
              className="rounded-xl py-1.5 px-3 text-xs font-extrabold flex items-center justify-between"
              style={{
                backgroundColor: settings.posBoxColors.prevBalanceBg,
                color: settings.posBoxColors.prevBalanceText,
              }}
            >
              <span>الرصيد السابق:</span>
              <span className="font-mono-num">
                {selectedPartner.balance.toFixed(2)} {settings.currency}{' '}
                {selectedPartner.balance > 0 ? '(مدين)' : selectedPartner.balance < 0 ? '(دائن)' : '(متزن)'}
              </span>
            </div>
          )}
        </div>

        {/* Card 2: Payment & Price Tier */}
        <div className={`rounded-2xl border p-3 space-y-2 ${surfaceCls}`}>
          <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
            الدفع وفئة السعر
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['نقدي', 'آجل'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSaleMode(m)}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    saleMode === m ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['قطاعي', 'جملة'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPriceTier(t)}
                  className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    priceTier === t ? 'bg-blue-800 text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="flex-1 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
            {paymentMethod === 'قسيمة شراء' && (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={voucherCodeInput}
                  onChange={(e) => setVoucherCodeInput(e.target.value)}
                  placeholder="كود البون"
                  className="w-24 px-2 py-1.5 rounded-lg bg-amber-50 dark:bg-slate-800 border border-amber-300 text-xs font-mono-num"
                />
                <button
                  type="button"
                  onClick={() => {
                    const v = onRedeemVoucher(voucherCodeInput);
                    if (v) {
                      setDiscount((d) => d + v.amount);
                      notify(`تم استبدال بون مشتريات بقيمة ${v.amount} ${settings.currency}`);
                      setVoucherCodeInput('');
                    } else {
                      notify('كود البون غير صالح أو مستخدم من قبل', 'error');
                    }
                  }}
                  className="p-1.5 rounded-lg bg-amber-500 text-slate-950 cursor-pointer"
                  title="استبدال بون"
                >
                  <Ticket className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Card 3: Totals & Payment */}
        <div className={`rounded-2xl border p-3 grid grid-cols-2 gap-2 ${surfaceCls}`}>
          <div
            className="rounded-xl p-2 flex flex-col justify-center"
            style={{ backgroundColor: settings.posBoxColors.subtotalBg, color: settings.posBoxColors.subtotalText }}
          >
            <div className="text-[11px] opacity-80 font-bold">الفرعي / الخصم</div>
            <div className="text-sm font-extrabold font-mono-num">
              {subtotal.toFixed(1)} / {discount.toFixed(1)}
            </div>
          </div>

          <div
            className="rounded-xl p-2 flex flex-col justify-center"
            style={{ backgroundColor: settings.posBoxColors.netBg, color: settings.posBoxColors.netText }}
          >
            <div className="text-[11px] opacity-85 font-bold">الصافي النهائي</div>
            <div className="text-lg font-black font-mono-num">
              {netTotal.toFixed(2)}
            </div>
          </div>

          <div
            className="rounded-xl px-2 py-1 border border-slate-200 dark:border-slate-700 flex flex-col justify-center"
            style={{ backgroundColor: settings.posBoxColors.paidBg, color: settings.posBoxColors.paidText }}
          >
            <label className="text-[10px] font-bold">المدفوع</label>
            <input
              type="number"
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              placeholder={netTotal.toFixed(2)}
              className="w-full bg-transparent text-sm font-extrabold font-mono-num outline-none"
            />
          </div>

          <div
            className="rounded-xl p-2 flex flex-col justify-center"
            style={{ backgroundColor: settings.posBoxColors.changeBg, color: settings.posBoxColors.changeText }}
          >
            <div className="text-[10px] font-bold">{remainingAmount > 0 ? 'المتبقي (آجل)' : 'الباقي للعميل'}</div>
            <div className="text-sm font-extrabold font-mono-num">
              {(remainingAmount > 0 ? remainingAmount : changeAmount).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-[340px]">
        {/* Invoice Center Grid */}
        <div
          className={`${
            settings.posVisibility.showQuickPanel ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'
          } rounded-2xl border flex flex-col overflow-hidden ${surfaceCls}`}
        >
          {/* Barcode & First-Letter Autocomplete Bar */}
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 relative">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <ScanBarcode className="w-4 h-4 text-teal-600 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={itemSearch}
                  onChange={(e) => {
                    setItemSearch(e.target.value);
                    setShowDropdown(e.target.value.trim().length >= 1);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (/^\d{4,}$/.test(itemSearch.trim())) {
                        handleBarcodeSubmit(itemSearch);
                      } else if (autocompleteMatches.length > 0) {
                        handleSelectProduct(autocompleteMatches[0]);
                      }
                    }
                  }}
                  placeholder="امسح الباركود أو اكتب أول حرف من اسم الصنف..."
                  className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-bold outline-none focus:ring-2 focus:ring-teal-500"
                />

                {/* Animated First-Letter Autocomplete Dropdown */}
                {showDropdown && autocompleteMatches.length > 0 && (
                  <div className="absolute right-0 left-0 top-full mt-1.5 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-fade-scale">
                    {autocompleteMatches.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectProduct(p)}
                        className="w-full px-3 py-2 flex items-center justify-between hover:bg-teal-50 dark:hover:bg-slate-800 border-b border-slate-100 dark:border-slate-800 last:border-b-0 cursor-pointer text-xs"
                      >
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {p.name}
                          {p.isBundle && (
                            <span className="mr-2 text-purple-600 dark:text-purple-400">
                              (باكدج)
                            </span>
                          )}
                        </span>
                        <span className="font-mono-num text-slate-500 dark:text-slate-400">
                          قطعة: <strong className="text-teal-600">{p.retailPrice}</strong> · دستة:{' '}
                          <strong className="text-blue-700 dark:text-blue-400">{p.dozenPrice}</strong> · رصيد:{' '}
                          <strong>{p.stock}</strong>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setQuickSearchOpen(true)}
                className="px-3.5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>بحث سريع (F2 / F3)</span>
              </button>

              <div className="flex items-center gap-1.5 text-xs">
                <label className="text-slate-500 font-bold">خصم:</label>
                <input
                  type="number"
                  value={discount || ''}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="0"
                  className="w-16 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num font-bold"
                />
                <label className="text-slate-500 font-bold">إضافة:</label>
                <input
                  type="number"
                  value={addition || ''}
                  onChange={(e) => setAddition(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="0"
                  className="w-16 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num font-bold"
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto">
            <table className="w-full text-xs border-collapse">
              <thead className="sticky top-0 z-10">
                <tr
                  style={{
                    backgroundColor: settings.tableHeaderBg,
                    color: settings.tableHeaderText,
                  }}
                >
                  <th className="p-2.5 font-bold">#</th>
                  {settings.posVisibility.showBarcodeCol && <th className="p-2.5 font-bold">الباركود</th>}
                  <th className="p-2.5 font-bold">الصنف</th>
                  <th className="p-2.5 font-bold">الوحدة (Space)</th>
                  <th className="p-2.5 font-bold">الكمية</th>
                  <th className="p-2.5 font-bold">السعر</th>
                  {settings.posVisibility.showStockCol && <th className="p-2.5 font-bold">الرصيد</th>}
                  <th className="p-2.5 font-bold">الإجمالي</th>
                  <th className="p-2.5 font-bold">حذف</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-14 text-slate-400 text-sm">
                      ابدأ بمسح الباركود، أو اكتب أول حرف من الصنف، أو اضغط على الأصناف السريعة
                    </td>
                  </tr>
                ) : (
                  items.map((row, idx) => {
                    const prod = products.find((p) => p.id === row.productId);
                    return (
                      <tr
                        key={row.id}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.code === 'Space') {
                            e.preventDefault();
                            toggleRowUnit(row.id);
                          }
                        }}
                        className="border-b border-slate-100 dark:border-slate-800 transition-colors hover:bg-blue-50/60 dark:hover:bg-slate-800/70 focus:outline-none focus:bg-teal-50 dark:focus:bg-slate-800"
                      >
                        <td className="p-2 font-mono-num">{idx + 1}</td>
                        {settings.posVisibility.showBarcodeCol && (
                          <td className="p-2 font-mono-num text-[11px] text-slate-500">{row.barcode}</td>
                        )}
                        <td className="p-2 font-extrabold">{row.name}</td>
                        <td className="p-2">
                          <button
                            type="button"
                            onClick={() => toggleRowUnit(row.id)}
                            className={`px-3 py-1 rounded-lg font-bold text-xs cursor-pointer transition-colors ${
                              row.unit === 'دستة'
                                ? 'bg-blue-900 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                            }`}
                            title="اضغط للتبديل بين القطعة والدستة"
                          >
                            {row.unit}
                          </button>
                        </td>
                        <td className="p-2">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateRowQty(row.id, 1)}
                              className={`rounded-lg bg-teal-600 text-white flex items-center justify-center cursor-pointer ${
                                isTouch ? 'w-9 h-9' : 'w-6 h-6'
                              }`}
                            >
                              <Plus className={isTouch ? 'w-4 h-4' : 'w-3 h-3'} />
                            </button>
                            <input
                              type="number"
                              value={row.quantity}
                              onChange={(e) => updateRowQty(row.id, 0, Number(e.target.value) || 0)}
                              className="w-12 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono-num font-bold border border-slate-200 dark:border-slate-700"
                            />
                            <button
                              type="button"
                              onClick={() => updateRowQty(row.id, -1)}
                              className={`rounded-lg bg-rose-600 text-white flex items-center justify-center cursor-pointer ${
                                isTouch ? 'w-9 h-9' : 'w-6 h-6'
                              }`}
                            >
                              <Minus className={isTouch ? 'w-4 h-4' : 'w-3 h-3'} />
                            </button>
                          </div>
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={row.unitPrice}
                            disabled={currentUser.role !== 'admin'}
                            onChange={(e) => updateRowPrice(row.id, Number(e.target.value) || 0)}
                            className="w-16 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono-num font-bold border border-slate-200 dark:border-slate-700 disabled:opacity-75"
                          />
                        </td>
                        {settings.posVisibility.showStockCol && (
                          <td className="p-2 font-mono-num text-slate-500">{prod?.stock ?? 0}</td>
                        )}
                        <td className="p-2 font-mono-num font-extrabold text-teal-700 dark:text-teal-400">
                          {row.total.toFixed(2)}
                        </td>
                        <td className="p-2">
                          <button
                            type="button"
                            onClick={() => updateRowQty(row.id, 0, 0)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {settings.posVisibility.showNotes && (
            <div className="p-2 border-t border-slate-200 dark:border-slate-800">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ملاحظات الفاتورة..."
                className="w-full py-1.5 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"
              />
            </div>
          )}
        </div>

        {/* Side Quick Items Panel (No-Barcode Grid & Touch-First Category Tiles) */}
        {settings.posVisibility.showQuickPanel && (
          <div className={`lg:col-span-4 xl:col-span-3 rounded-2xl border p-3 flex flex-col overflow-hidden ${surfaceCls}`}>
            <div className="text-xs font-extrabold mb-2 text-slate-500 dark:text-slate-400">
              {isTouch ? 'الأقسام السريعة باللمس' : 'أصناف سريعة (بدون باركود)'}
            </div>

            {isTouch && (
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {TOUCH_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setTouchCat(c.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-white cursor-pointer transition-opacity ${
                      touchCat === c.id ? 'opacity-100 ring-2 ring-amber-400' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.color }}
                  >
                    {c.id}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 overflow-y-auto flex-1 pr-0.5">
              {quickProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addProductDirect(p, 'قطعة')}
                  className={`rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-center transition-all cursor-pointer hover:border-teal-500 hover:bg-teal-50/70 dark:hover:bg-slate-800 ${
                    isTouch ? 'min-h-[82px]' : 'min-h-[68px]'
                  } flex flex-col items-center justify-center gap-1`}
                >
                  <div className="text-xs font-extrabold leading-tight line-clamp-2">{p.name}</div>
                  <div className="text-[11px] font-mono-num font-bold text-teal-700 dark:text-amber-400">
                    {p.retailPrice} {settings.currency}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom 6 Main Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <button
          type="button"
          onClick={resetInvoice}
          className={`py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${animClass}`}
          style={btnStyle('secondary')}
        >
          <FilePlus2 className="w-4 h-4" />
          <span>فاتورة جديدة F2</span>
        </button>

        <button
          type="button"
          onClick={handleSaveClick}
          className={`py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${animClass}`}
          style={btnStyle('save')}
        >
          <Save className="w-4 h-4" />
          <span>حفظ الفاتورة F9</span>
        </button>

        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className={`py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${animClass}`}
          style={btnStyle('print')}
        >
          <History className="w-4 h-4" />
          <span>سجل المبيعات</span>
        </button>

        <button
          type="button"
          onClick={resetInvoice}
          className={`py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${animClass}`}
          style={btnStyle('delete')}
        >
          <XCircle className="w-4 h-4" />
          <span>إلغاء الفاتورة</span>
        </button>

        <button
          type="button"
          onClick={handleSuspend}
          className={`py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${animClass}`}
          style={btnStyle('hold')}
        >
          <PauseCircle className="w-4 h-4" />
          <span>تعليق الفاتورة Ctrl+D</span>
        </button>

        <button
          type="button"
          onClick={() => setSuspendedOpen(true)}
          className={`py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer ${animClass}`}
          style={btnStyle('secondary')}
        >
          <FolderClock className="w-4 h-4" />
          <span>الفواتير المعلقة ({suspendedInvoices.length})</span>
        </button>
      </div>

      {/* MODALS */}
      {/* Piece vs Dozen Floating Popup */}
      {unitModalProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          onClick={() => setUnitModalProduct(null)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 text-center shadow-2xl animate-fade-scale"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-extrabold mb-1">{unitModalProduct.name}</h3>
            <p className="text-xs text-slate-500 mb-5">
              الرصيد المتاح: {unitModalProduct.stock} قطعة · الدستة = {unitModalProduct.piecesPerDozen} قطعة
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => addProductDirect(unitModalProduct, 'قطعة')}
                className="py-4 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold cursor-pointer"
              >
                <div className="text-sm">بيع بالقطعة</div>
                <div className="text-lg font-mono-num mt-1">
                  {priceTier === 'جملة' ? unitModalProduct.wholesalePrice : unitModalProduct.retailPrice} {settings.currency}
                </div>
              </button>
              <button
                type="button"
                onClick={() => addProductDirect(unitModalProduct, 'دستة')}
                className="py-4 px-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-extrabold cursor-pointer"
              >
                <div className="text-sm">بيع بالدستة</div>
                <div className="text-lg font-mono-num mt-1">
                  {unitModalProduct.dozenPrice} {settings.currency}
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overpayment / Change Handling Dialog (4 Smart Actions) */}
      {changeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setChangeModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 text-center shadow-2xl animate-fade-scale"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold mb-1">معالجة الباقي للعميل</h3>
            <div className="text-3xl font-black font-mono-num text-emerald-600 dark:text-emerald-400 py-3 my-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
              {changeAmount.toFixed(2)} {settings.currency}
            </div>
            <div className="grid grid-cols-1 gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => finalizeAndSave('cash')}
                className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
              >
                1. تسليم الباقي للعميل (نقدي)
              </button>
              <button
                type="button"
                onClick={() => finalizeAndSave('deduct_debt')}
                className="py-3 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-sm cursor-pointer"
              >
                2. تنزيل الباقي من حساب العميل السابق
              </button>
              <button
                type="button"
                onClick={() => finalizeAndSave('credit_balance')}
                className="py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer"
              >
                3. إضافة الباقي كرصيد للعميل (دائن)
              </button>
              <button
                type="button"
                onClick={() => {
                  const code = `VCH-${Math.floor(100000 + Math.random() * 900000)}`;
                  finalizeAndSave('voucher', code);
                }}
                className="py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm cursor-pointer"
              >
                4. طباعة بون مشتريات بالباقي (Store Credit Voucher)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Quick Items Search Modal (F2 / F3) */}
      {quickSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setQuickSearchOpen(false)}
        >
          <div
            className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl animate-fade-scale max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <Search className="w-5 h-5 text-teal-600" />
              <input
                autoFocus
                type="text"
                value={quickSearchQuery}
                onChange={(e) => setQuickSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم أو الكود أو الباركود..."
                className="flex-1 bg-transparent outline-none text-sm font-bold"
              />
              <button type="button" onClick={() => setQuickSearchOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="overflow-y-auto p-3">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800">
                    <th className="p-2">الصنف</th>
                    <th className="p-2">الباركود</th>
                    <th className="p-2">قطاعي</th>
                    <th className="p-2">دستة</th>
                    <th className="p-2">الرصيد</th>
                    <th className="p-2">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {products
                    .filter((p) => {
                      const q = quickSearchQuery.trim().toLowerCase();
                      if (!q) return true;
                      return p.name.toLowerCase().includes(q) || p.barcode.includes(q) || p.code.includes(q);
                    })
                    .map((p) => (
                      <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="p-2 font-bold">{p.name}</td>
                        <td className="p-2 font-mono-num">{p.barcode}</td>
                        <td className="p-2 font-mono-num">{p.retailPrice}</td>
                        <td className="p-2 font-mono-num">{p.dozenPrice}</td>
                        <td className="p-2 font-mono-num">{p.stock}</td>
                        <td className="p-2 flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              addProductDirect(p, 'قطعة');
                              setQuickSearchOpen(false);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold cursor-pointer"
                          >
                            + إضافة
                          </button>
                          {currentUser.role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => setEditingQuickProd(p)}
                              className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 cursor-pointer"
                              title="تعديل"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Quick edit product price inside F2/F3 modal */}
      {editingQuickProd && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setEditingQuickProd(null)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 space-y-3 border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="font-extrabold text-sm">تعديل سريع: {editingQuickProd.name}</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label>
                <div className="mb-1 text-slate-500">سعر القطعة</div>
                <input
                  type="number"
                  value={editingQuickProd.retailPrice}
                  onChange={(e) => setEditingQuickProd({ ...editingQuickProd, retailPrice: Number(e.target.value) })}
                  className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border"
                />
              </label>
              <label>
                <div className="mb-1 text-slate-500">سعر الدستة</div>
                <input
                  type="number"
                  value={editingQuickProd.dozenPrice}
                  onChange={(e) => setEditingQuickProd({ ...editingQuickProd, dozenPrice: Number(e.target.value) })}
                  className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                onSaveProduct(editingQuickProd);
                setEditingQuickProd(null);
              }}
              className="w-full py-2 rounded-xl bg-teal-600 text-white font-bold text-xs cursor-pointer"
            >
              حفظ التعديل
            </button>
          </div>
        </div>
      )}

      {/* Suspended Invoices Modal */}
      {suspendedOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setSuspendedOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold">الفواتير المعلقة والمسودات المستردة</h3>
              <button type="button" onClick={() => setSuspendedOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {suspendedInvoices.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">لا توجد فواتير معلقة حالياً</div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {suspendedInvoices.map((sus) => (
                  <div
                    key={sus.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-bold">{sus.label}</div>
                      <div className="text-xs text-slate-500">{sus.savedAt} · {sus.data.items.length} أصناف</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPartnerId(sus.data.partnerId);
                          setSaleMode(sus.data.saleMode);
                          setPaymentMethod(sus.data.paymentMethod);
                          setPriceTier(sus.data.priceTier);
                          setItems(sus.data.items);
                          setDiscount(sus.data.discount);
                          setAddition(sus.data.addition);
                          setPaidAmount(String(sus.data.paidAmount || ''));
                          setNotes(sus.data.notes);
                          onRemoveSuspended(sus.id);
                          setSuspendedOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold cursor-pointer"
                      >
                        استدعاء
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSuspended(sus.id)}
                        className="p-1.5 rounded-lg text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sales History Modal */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-extrabold">سجل الفواتير</h3>
              <button type="button" onClick={() => setHistoryOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800">
                    <th className="p-2">رقم</th>
                    <th className="p-2">التاريخ</th>
                    <th className="p-2">العميل</th>
                    <th className="p-2">الطريقة</th>
                    <th className="p-2">الصافي</th>
                    <th className="p-2">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices
                    .filter((i) => !i.isDeleted)
                    .map((inv) => (
                      <tr key={inv.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="p-2 font-mono-num font-bold">#{inv.invoiceNumber}</td>
                        <td className="p-2">{inv.date}</td>
                        <td className="p-2 font-bold">{inv.partnerName}</td>
                        <td className="p-2">{inv.paymentMethod}</td>
                        <td className="p-2 font-mono-num font-bold text-teal-700">{inv.netTotal}</td>
                        <td className="p-2">
                          <button
                            type="button"
                            onClick={() => onPrint({ kind: 'invoice', data: inv })}
                            className="px-2.5 py-1 rounded-lg bg-blue-900 text-white font-bold cursor-pointer"
                          >
                            طباعة
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Soft Delete Reason Modal */}
      {deleteReasonOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setDeleteReasonOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 space-y-3 border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-extrabold text-rose-600">حذف الفاتورة (إلزامي ذكر السبب)</h3>
            <input
              type="text"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="اكتب سبب الحذف لتسجيله في سجل المراقبة..."
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!deleteReason.trim()) return notify('سبب الحذف إلزامي', 'error');
                if (invoiceId) onSoftDeleteInvoice(invoiceId, deleteReason.trim());
                setDeleteReasonOpen(false);
                setDeleteReason('');
                resetInvoice();
              }}
              className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm cursor-pointer"
            >
              تأكيد الحذف
            </button>
          </div>
        </div>
      )}

      {/* Quick Add Customer/Supplier Modal */}
      {newPartnerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setNewPartnerOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 space-y-3 border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-extrabold">{isPurchase ? 'إضافة مورد جديد' : 'إضافة عميل جديد'}</h3>
            <input
              type="text"
              value={newPartnerName}
              onChange={(e) => setNewPartnerName(e.target.value)}
              placeholder="الاسم بالكامل"
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border text-sm"
            />
            <input
              type="text"
              value={newPartnerPhone}
              onChange={(e) => setNewPartnerPhone(e.target.value)}
              placeholder="رقم الهاتف"
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border text-sm"
            />
            <button
              type="button"
              onClick={() => {
                if (!newPartnerName.trim()) return;
                const p: Partner = {
                  id: `p-${Date.now()}`,
                  code: `${isPurchase ? 'S' : 'C'}-${Math.floor(100 + Math.random() * 899)}`,
                  name: newPartnerName.trim(),
                  type: isPurchase ? 'supplier' : 'customer',
                  phone: newPartnerPhone.trim(),
                  address: '',
                  balance: 0,
                  totalInvoices: 0,
                  createdAt: new Date().toISOString().slice(0, 10),
                };
                onSavePartner(p);
                setPartnerId(p.id);
                setNewPartnerName('');
                setNewPartnerPhone('');
                setNewPartnerOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold text-sm cursor-pointer"
            >
              حفظ وتحديد
            </button>
          </div>
        </div>
      )}

      {/* Mobile Camera Companion Scanner Modal */}
      {mobileCamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setMobileCamOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 space-y-3 text-center border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <Smartphone className="w-10 h-10 mx-auto text-teal-600" />
            <h3 className="font-extrabold">ماسح باركود كاميرا الموبايل (Wi-Fi)</h3>
            <p className="text-xs text-slate-500">
              في النسخة المحلية يعمل الموبايل كقارئ باركود لاسلكي عبر نفس الشبكة. أدخل كوداً لاختبار الإرسال المباشر للفاتورة:
            </p>
            <input
              type="text"
              value={mobileScanCode}
              onChange={(e) => setMobileScanCode(e.target.value)}
              placeholder="مثال: 1001 أو باركود EAN-13"
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num text-sm"
            />
            <button
              type="button"
              onClick={() => {
                handleBarcodeSubmit(mobileScanCode);
                setMobileScanCode('');
                setMobileCamOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold text-sm cursor-pointer"
            >
              إرسال الكود للفاتورة
            </button>
          </div>
        </div>
      )}

      {/* Installment Setup Modal (auto launches when paymentMethod === 'تقسيط') */}
      {installmentOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setInstallmentOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-5 space-y-3 border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-extrabold text-amber-600 flex items-center justify-center gap-2">
              <CalendarClock className="w-5 h-5" />
              <span>جدولة خطة التقسيط</span>
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label>
                <div className="mb-1 text-slate-500 font-bold">المقدم المدفوع</div>
                <input type="number" value={instDown} onChange={(e) => setInstDown(Number(e.target.value) || 0)} className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">نسبة الفائدة (%)</div>
                <input type="number" value={instInterest} onChange={(e) => setInstInterest(Number(e.target.value) || 0)} className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">عدد الأشهر</div>
                <input type="number" value={instMonths} onChange={(e) => setInstMonths(Math.max(1, Number(e.target.value) || 1))} className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">تاريخ أول قسط</div>
                <input type="date" value={instFirstDate} onChange={(e) => setInstFirstDate(e.target.value)} className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
            </div>
            <div className="space-y-2 text-xs">
              <input type="text" value={instGuarantor} onChange={(e) => setInstGuarantor(e.target.value)} placeholder="اسم الضامن" className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={instGuarantorPhone} onChange={(e) => setInstGuarantorPhone(e.target.value)} placeholder="هاتف الضامن" className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border font-mono-num" />
                <input type="text" value={instGuarantorId} onChange={(e) => setInstGuarantorId(e.target.value)} placeholder="الرقم القومي للضامن" className="w-full p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </div>
            </div>
            <button
              type="button"
              onClick={handleCreateInstallmentPlan}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm cursor-pointer"
            >
              اعتماد خطة التقسيط
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
