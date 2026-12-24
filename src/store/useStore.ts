import { useEffect, useState, useCallback, useRef } from 'react';
import {
  AppSettings,
  AuditLogEntry,
  BackupRecord,
  CashierShift,
  ExpenseRecord,
  InstallmentPlan,
  Invoice,
  LicenseState,
  Partner,
  Product,
  StoreVoucher,
  SuspendedInvoice,
  UserAccount,
  VoucherRecord,
} from '../types';
import {
  DEFAULT_SETTINGS,
  DEFAULT_USERS,
  SEED_EXPENSES,
  SEED_INSTALLMENTS,
  SEED_INVOICES,
  SEED_PARTNERS,
  SEED_PRODUCTS,
  SEED_SHIFT,
  SEED_VOUCHERS,
} from '../data/seed';
import { generateMachineId } from '../utils/license';

const STORAGE_KEY = 'alg_cash_pro_state_v2';
const DRAFT_KEY = 'alg_cash_pro_pos_autodraft_v1';
const MAX_BACKUPS = 30;

export interface AppStateData {
  products: Product[];
  partners: Partner[];
  invoices: Invoice[];
  suspendedInvoices: SuspendedInvoice[];
  storeVouchers: StoreVoucher[];
  installments: InstallmentPlan[];
  vouchers: VoucherRecord[];
  expenses: ExpenseRecord[];
  shifts: CashierShift[];
  auditLogs: AuditLogEntry[];
  backups: BackupRecord[];
  users: UserAccount[];
  settings: AppSettings;
  license: LicenseState;
  nextInvoiceNumber: number;
}

function getInitialState(): AppStateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppStateData>;
      return {
        products: parsed.products?.length ? parsed.products : SEED_PRODUCTS,
        partners: parsed.partners?.length ? parsed.partners : SEED_PARTNERS,
        invoices: parsed.invoices || SEED_INVOICES,
        suspendedInvoices: parsed.suspendedInvoices || [],
        storeVouchers: parsed.storeVouchers || [],
        installments: parsed.installments || SEED_INSTALLMENTS,
        vouchers: parsed.vouchers || SEED_VOUCHERS,
        expenses: parsed.expenses || SEED_EXPENSES,
        shifts: parsed.shifts?.length ? parsed.shifts : [SEED_SHIFT],
        auditLogs: parsed.auditLogs || [
          {
            id: 'log-init',
            timestamp: new Date().toLocaleString('ar-EG'),
            user: 'النظام',
            role: 'admin',
            action: 'إعدادات',
            details: 'تهيئة قاعدة البيانات الأولية وإضافة 50 صنفاً تجارياً مع باكدج بداية العام الدراسي.',
            severity: 'info',
          },
        ],
        backups: parsed.backups || [],
        users: parsed.users?.length ? parsed.users : DEFAULT_USERS,
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings || {}),
          buttonColors: {
            ...DEFAULT_SETTINGS.buttonColors,
            ...(parsed.settings?.buttonColors || {}),
          },
          posBoxColors: {
            ...DEFAULT_SETTINGS.posBoxColors,
            ...(parsed.settings?.posBoxColors || {}),
          },
          posVisibility: {
            ...DEFAULT_SETTINGS.posVisibility,
            ...(parsed.settings?.posVisibility || {}),
          },
        },
        license: parsed.license || {
          machineId: 'WAIT-INIT-0000-0000',
          trialStartDate: new Date().toISOString(),
          isActivated: false,
        },
        nextInvoiceNumber: parsed.nextInvoiceNumber || 1007,
      };
    }
  } catch {
    // Fallback to clean seed
  }
  return {
    products: SEED_PRODUCTS,
    partners: SEED_PARTNERS,
    invoices: SEED_INVOICES,
    suspendedInvoices: [],
    storeVouchers: [],
    installments: SEED_INSTALLMENTS,
    vouchers: SEED_VOUCHERS,
    expenses: SEED_EXPENSES,
    shifts: [SEED_SHIFT],
    auditLogs: [
      {
        id: 'log-init',
        timestamp: new Date().toLocaleString('ar-EG'),
        user: 'النظام',
        role: 'admin',
        action: 'إعدادات',
        details: 'تهيئة النظام وإدخال 50 صنفاً تجارياً تلقائياً مع باركود EAN-13.',
        severity: 'info',
      },
    ],
    backups: [],
    users: DEFAULT_USERS,
    settings: DEFAULT_SETTINGS,
    license: {
      machineId: 'WAIT-INIT-0000-0000',
      trialStartDate: new Date().toISOString(),
      isActivated: false,
    },
    nextInvoiceNumber: 1007,
  };
}

function formatBackupTimestamp(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `Backup_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}.db`;
}

export function useAppStore() {
  const [state, setState] = useState<AppStateData>(getInitialState);
  const [currentUser, setCurrentUser] = useState<UserAccount>(
    () => getInitialState().users[0] || DEFAULT_USERS[0]
  );
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const notify = useCallback((message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Recover any crash-safe POS auto-draft into Suspended Invoices on startup
  useEffect(() => {
    try {
      const draftRaw = localStorage.getItem(DRAFT_KEY);
      if (draftRaw) {
        const draft = JSON.parse(draftRaw) as SuspendedInvoice;
        if (draft?.data?.items?.length > 0) {
          setState((prev) => {
            const exists = prev.suspendedInvoices.some((s) => s.id === draft.id);
            if (exists) return prev;
            return {
              ...prev,
              suspendedInvoices: [
                {
                  ...draft,
                  label: `مسودة مستردة تلقائياً (${draft.savedAt})`,
                  isAutoDraft: true,
                },
                ...prev.suspendedInvoices,
              ],
            };
          });
          notify('تم استعادة مسودة فاتورة غير محفوظة إلى قائمة الفواتير المعلقة', 'warning');
        }
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch {
      // Ignore draft parse error
    }
  }, [notify]);

  // Initialize hardware Machine ID
  useEffect(() => {
    let active = true;
    generateMachineId().then((id) => {
      if (!active) return;
      setState((prev) => {
        if (prev.license.machineId === id) return prev;
        return { ...prev, license: { ...prev.license, machineId: id } };
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota guard: strip old backup snapshots if needed
    }
  }, [state]);

  // Auto-backup on window unload (retaining last 30 backups)
  useEffect(() => {
    const handleUnload = () => {
      try {
        const current = stateRef.current;
        const snapshotData = { ...current, backups: [] };
        const json = JSON.stringify(snapshotData);
        const rec: BackupRecord = {
          id: `bk-${Date.now()}`,
          fileName: formatBackupTimestamp(),
          createdAt: new Date().toLocaleString('ar-EG'),
          sizeLabel: `${Math.max(1, Math.round(json.length / 1024))} KB`,
          location: current.settings.backupFolderPath,
          reason: 'خروج تلقائي',
          snapshotJson: json,
        };
        const updatedBackups = [rec, ...current.backups].slice(0, MAX_BACKUPS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, backups: updatedBackups }));
      } catch {
        // Silent fail on unload
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, []);

  const addAuditLog = useCallback(
    (action: AuditLogEntry['action'], details: string, severity: AuditLogEntry['severity'] = 'info') => {
      setState((prev) => ({
        ...prev,
        auditLogs: [
          {
            id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: new Date().toLocaleString('ar-EG'),
            user: currentUser.name,
            role: currentUser.role,
            action,
            details,
            severity,
          },
          ...prev.auditLogs,
        ].slice(0, 500),
      }));
    },
    [currentUser]
  );

  const activeShift = state.shifts.find((s) => s.status === 'open') || null;

  const createBackup = useCallback(
    (reason: BackupRecord['reason'] = 'نسخة يدوية') => {
      const snapshotData = { ...stateRef.current, backups: [] };
      const json = JSON.stringify(snapshotData);
      const rec: BackupRecord = {
        id: `bk-${Date.now()}`,
        fileName: formatBackupTimestamp(),
        createdAt: new Date().toLocaleString('ar-EG'),
        sizeLabel: `${Math.max(1, Math.round(json.length / 1024))} KB`,
        location: stateRef.current.settings.backupFolderPath,
        reason,
        snapshotJson: json,
      };
      setState((prev) => ({
        ...prev,
        backups: [rec, ...prev.backups].slice(0, MAX_BACKUPS),
      }));
      notify(`تم إنشاء نسخة احتياطية: ${rec.fileName}`);
      return rec;
    },
    [notify]
  );

  const restoreBackup = useCallback(
    (backupId: string) => {
      const bk = stateRef.current.backups.find((b) => b.id === backupId);
      if (!bk) return;
      try {
        const parsed = JSON.parse(bk.snapshotJson) as AppStateData;
        setState((prev) => ({
          ...parsed,
          backups: prev.backups,
        }));
        notify(`تمت استعادة البيانات من ${bk.fileName}`);
      } catch {
        notify('تعذر قراءة ملف النسخة الاحتياطية', 'error');
      }
    },
    [notify]
  );

  const savePosAutoDraft = useCallback((draft: SuspendedInvoice | null) => {
    try {
      if (!draft || draft.data.items.length === 0) {
        localStorage.removeItem(DRAFT_KEY);
        return;
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage error
    }
  }, []);

  const saveProduct = useCallback(
    (product: Product) => {
      if (!product.name.trim()) {
        notify('يرجى إدخال اسم الصنف أولاً', 'error');
        return false;
      }
      if (!product.barcode.trim()) {
        notify('يرجى توليد أو إدخال باركود للصنف', 'error');
        return false;
      }
      setState((prev) => {
        const duplicate = prev.products.find(
          (p) => p.barcode === product.barcode && p.id !== product.id
        );
        if (duplicate) {
          notify(`الباركود مستخدم بالفعل للصنف: ${duplicate.name}`, 'error');
          return prev;
        }
        const exists = prev.products.some((p) => p.id === product.id);
        const updatedProducts = exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev.products];
        return {
          ...prev,
          products: updatedProducts,
        };
      });
      addAuditLog('تعديل صنف', `حفظ الصنف: ${product.name} (${product.barcode})`, 'info');
      notify('تم حفظ الصنف بنجاح وتحديث المخزن');
      return true;
    },
    [addAuditLog, notify]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      const target = stateRef.current.products.find((p) => p.id === productId);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      addAuditLog('تعديل صنف', `حذف الصنف: ${target.name}`, 'warning');
      notify('تم حذف الصنف بنجاح');
    },
    [addAuditLog, notify]
  );

  const savePartner = useCallback(
    (partner: Partner) => {
      setState((prev) => {
        const exists = prev.partners.some((p) => p.id === partner.id);
        return {
          ...prev,
          partners: exists
            ? prev.partners.map((p) => (p.id === partner.id ? partner : p))
            : [partner, ...prev.partners],
        };
      });
      notify(`تم حفظ بيانات ${partner.type === 'customer' ? 'العميل' : 'المورد'}: ${partner.name}`);
    },
    [notify]
  );

  const commitInvoice = useCallback(
    (invoice: Invoice) => {
      setState((prev) => {
        const existingIdx = prev.invoices.findIndex((i) => i.id === invoice.id);
        let updatedProducts = [...prev.products];

        // Only adjust stock on brand new invoice
        if (existingIdx === -1) {
          for (const line of invoice.items) {
            const pcsQty =
              line.unit === 'دستة'
                ? line.quantity * (line.piecesPerDozen || 12)
                : line.quantity;

            if (invoice.type === 'sale') {
              if (line.isBundle && line.bundleItems?.length) {
                for (const comp of line.bundleItems) {
                  updatedProducts = updatedProducts.map((p) =>
                    p.id === comp.productId
                      ? { ...p, stock: Math.max(0, p.stock - comp.quantity * pcsQty) }
                      : p
                  );
                }
                updatedProducts = updatedProducts.map((p) =>
                  p.id === line.productId
                    ? { ...p, stock: Math.max(0, p.stock - pcsQty) }
                    : p
                );
              } else {
                updatedProducts = updatedProducts.map((p) =>
                  p.id === line.productId
                    ? { ...p, stock: Math.max(0, p.stock - pcsQty) }
                    : p
                );
              }
            } else if (invoice.type === 'return' || invoice.type === 'purchase') {
              updatedProducts = updatedProducts.map((p) =>
                p.id === line.productId
                  ? { ...p, stock: p.stock + pcsQty }
                  : p
              );
            }
          }
        }

        // Update partner balance & invoice count
        let updatedPartners = [...prev.partners];
        if (existingIdx === -1) {
          updatedPartners = updatedPartners.map((p) => {
            if (p.id !== invoice.partnerId) return p;
            let newBal = p.balance;
            if (invoice.type === 'sale') {
              if (invoice.remainingAmount > 0 && invoice.paymentMethod !== 'تقسيط') {
                newBal += invoice.remainingAmount;
              }
              if (invoice.changeAmount > 0) {
                if (invoice.changeAction === 'deduct_debt' || invoice.changeAction === 'credit_balance') {
                  newBal -= invoice.changeAmount;
                }
              }
            } else if (invoice.type === 'purchase') {
              newBal -= invoice.remainingAmount;
            } else if (invoice.type === 'return') {
              newBal -= invoice.netTotal - invoice.paidAmount;
            }
            return { ...p, balance: Number(newBal.toFixed(2)), totalInvoices: p.totalInvoices + 1 };
          });
        }

        // Issue Store Credit Voucher if chosen
        let updatedStoreVouchers = [...prev.storeVouchers];
        if (invoice.changeAction === 'voucher' && invoice.voucherCode && invoice.changeAmount > 0) {
          updatedStoreVouchers = [
            {
              id: `sv-${Date.now()}`,
              code: invoice.voucherCode,
              amount: invoice.changeAmount,
              remaining: invoice.changeAmount,
              issuedAt: new Date().toLocaleString('ar-EG'),
              partnerName: invoice.partnerName,
              invoiceNumber: invoice.invoiceNumber,
              redeemed: false,
            },
            ...updatedStoreVouchers,
          ];
        }

        // Update active shift totals
        let updatedShifts = [...prev.shifts];
        if (existingIdx === -1 && invoice.shiftId) {
          updatedShifts = updatedShifts.map((s) => {
            if (s.id !== invoice.shiftId) return s;
            if (invoice.type === 'sale') {
              const cashIn =
                invoice.paymentMethod === 'نقدي'
                  ? invoice.changeAction === 'cash'
                    ? invoice.netTotal
                    : invoice.paidAmount
                  : 0;
              return {
                ...s,
                totalSales: Number((s.totalSales + invoice.netTotal).toFixed(2)),
                totalCashSales: Number((s.totalCashSales + cashIn).toFixed(2)),
                expectedCash: Number((s.expectedCash + cashIn).toFixed(2)),
                invoicesCount: s.invoicesCount + 1,
              };
            }
            if (invoice.type === 'return') {
              const cashOut = invoice.paymentMethod === 'نقدي' ? invoice.paidAmount : 0;
              return {
                ...s,
                totalReturns: Number((s.totalReturns + invoice.netTotal).toFixed(2)),
                expectedCash: Number((s.expectedCash - cashOut).toFixed(2)),
              };
            }
            return s;
          });
        }

        const updatedInvoices =
          existingIdx === -1
            ? [invoice, ...prev.invoices]
            : prev.invoices.map((i) => (i.id === invoice.id ? invoice : i));

        return {
          ...prev,
          products: updatedProducts,
          partners: updatedPartners,
          storeVouchers: updatedStoreVouchers,
          shifts: updatedShifts,
          invoices: updatedInvoices,
          nextInvoiceNumber:
            existingIdx === -1 ? Math.max(prev.nextInvoiceNumber, invoice.invoiceNumber + 1) : prev.nextInvoiceNumber,
        };
      });

      localStorage.removeItem(DRAFT_KEY);
      if (invoice.discount > 0) {
        addAuditLog(
          'تعديل خصم',
          `فاتورة رقم ${invoice.invoiceNumber} — خصم بقيمة ${invoice.discount} ${stateRef.current.settings.currency}`,
          'warning'
        );
      }
      notify(`تم حفظ الفاتورة رقم ${invoice.invoiceNumber} بنجاح`);
    },
    [addAuditLog, notify]
  );

  const softDeleteInvoice = useCallback(
    (invoiceId: string, reason: string) => {
      const target = stateRef.current.invoices.find((i) => i.id === invoiceId);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        invoices: prev.invoices.map((i) =>
          i.id === invoiceId
            ? {
                ...i,
                isDeleted: true,
                deleteReason: reason,
                deletedBy: currentUser.name,
                deletedAt: new Date().toLocaleString('ar-EG'),
              }
            : i
        ),
      }));
      addAuditLog(
        'حذف فاتورة',
        `حذف الفاتورة رقم ${target.invoiceNumber} بقيمة ${target.netTotal} — السبب: ${reason}`,
        'critical'
      );
      notify(`تم نقل الفاتورة ${target.invoiceNumber} إلى سجل المحذوفات`, 'warning');
    },
    [addAuditLog, currentUser.name, notify]
  );

  const suspendInvoice = useCallback(
    (suspended: SuspendedInvoice) => {
      setState((prev) => ({
        ...prev,
        suspendedInvoices: [suspended, ...prev.suspendedInvoices],
      }));
      localStorage.removeItem(DRAFT_KEY);
      notify('تم تعليق الفاتورة بنجاح');
    },
    [notify]
  );

  const removeSuspendedInvoice = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      suspendedInvoices: prev.suspendedInvoices.filter((s) => s.id !== id),
    }));
  }, []);

  const createInstallmentPlan = useCallback(
    (plan: InstallmentPlan) => {
      setState((prev) => ({
        ...prev,
        installments: [plan, ...prev.installments],
      }));
      notify(`تم إنشاء خطة التقسيط رقم ${plan.planNumber}`);
    },
    [notify]
  );

  const payInstallment = useCallback(
    (planId: string, paymentId: string, paidAmount: number) => {
      const receiptNumber = `RC-${Math.floor(1000 + Math.random() * 9000)}`;
      setState((prev) => ({
        ...prev,
        installments: prev.installments.map((plan) => {
          if (plan.id !== planId) return plan;
          return {
            ...plan,
            schedule: plan.schedule.map((row) => {
              if (row.id !== paymentId) return row;
              const totalPaid = row.paidAmount + paidAmount;
              return {
                ...row,
                paidAmount: Math.min(row.amount, totalPaid),
                paidAt: new Date().toISOString().slice(0, 10),
                status: totalPaid >= row.amount ? 'paid' : row.status,
                receiptNumber,
              };
            }),
          };
        }),
        shifts: prev.shifts.map((s) =>
          s.status === 'open'
            ? {
                ...s,
                totalReceipts: Number((s.totalReceipts + paidAmount).toFixed(2)),
                expectedCash: Number((s.expectedCash + paidAmount).toFixed(2)),
              }
            : s
        ),
      }));
      notify(`تم تحصيل القسط وإصدار إيصال رقم ${receiptNumber}`);
      return receiptNumber;
    },
    [notify]
  );

  const addVoucher = useCallback(
    (voucher: VoucherRecord) => {
      setState((prev) => {
        const updatedPartners = voucher.partnerId
          ? prev.partners.map((p) => {
              if (p.id !== voucher.partnerId) return p;
              const delta = voucher.type === 'receipt' ? -voucher.amount : voucher.amount;
              return { ...p, balance: Number((p.balance + delta).toFixed(2)) };
            })
          : prev.partners;

        const updatedShifts = prev.shifts.map((s) => {
          if (s.status !== 'open' || voucher.method !== 'نقدي') return s;
          if (voucher.type === 'receipt') {
            return {
              ...s,
              totalReceipts: s.totalReceipts + voucher.amount,
              expectedCash: s.expectedCash + voucher.amount,
            };
          }
          return {
            ...s,
            totalExpenses: s.totalExpenses + voucher.amount,
            expectedCash: s.expectedCash - voucher.amount,
          };
        });

        return {
          ...prev,
          vouchers: [voucher, ...prev.vouchers],
          partners: updatedPartners,
          shifts: updatedShifts,
        };
      });
      notify(`تم حفظ ${voucher.type === 'receipt' ? 'سند القبض' : 'سند الصرف'} بنجاح`);
    },
    [notify]
  );

  const addExpense = useCallback(
    (expense: ExpenseRecord) => {
      setState((prev) => ({
        ...prev,
        expenses: [expense, ...prev.expenses],
        shifts: prev.shifts.map((s) =>
          s.status === 'open'
            ? {
                ...s,
                totalExpenses: Number((s.totalExpenses + expense.amount).toFixed(2)),
                expectedCash: Number((s.expectedCash - expense.amount).toFixed(2)),
              }
            : s
        ),
      }));
      notify('تم تسجيل المصروف بنجاح');
    },
    [notify]
  );

  const openShift = useCallback(
    (openingCash: number) => {
      const num = stateRef.current.shifts.length + 1;
      const newShift: CashierShift = {
        id: `shift-${Date.now()}`,
        shiftNumber: num,
        userName: currentUser.name,
        openedAt: new Date().toLocaleString('ar-EG'),
        openingCash,
        expectedCash: openingCash,
        totalSales: 0,
        totalCashSales: 0,
        totalReturns: 0,
        totalExpenses: 0,
        totalReceipts: 0,
        invoicesCount: 0,
        status: 'open',
      };
      setState((prev) => ({ ...prev, shifts: [newShift, ...prev.shifts] }));
      notify(`تم فتح الوردية رقم ${num} برصيد افتتاحي ${openingCash}`);
      return newShift;
    },
    [currentUser.name, notify]
  );

  const closeShift = useCallback(
    (shiftId: string, actualCash: number) => {
      let closedRecord: CashierShift | null = null;
      setState((prev) => ({
        ...prev,
        shifts: prev.shifts.map((s) => {
          if (s.id !== shiftId) return s;
          closedRecord = {
            ...s,
            status: 'closed',
            closedAt: new Date().toLocaleString('ar-EG'),
            actualCash,
            difference: Number((actualCash - s.expectedCash).toFixed(2)),
          };
          return closedRecord;
        }),
      }));
      addAuditLog(
        'إغلاق وردية',
        `تقفيل وردية — فعلي: ${actualCash}، متوقع: ${activeShift?.expectedCash ?? 0}`,
        'warning'
      );
      notify('تم تقفيل الوردية وإصدار تقرير Z-Report');
      return closedRecord;
    },
    [activeShift?.expectedCash, addAuditLog, notify]
  );

  const updateStockCount = useCallback(
    (updates: { productId: string; newStock: number }[]) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          const hit = updates.find((u) => u.productId === p.id);
          return hit ? { ...p, stock: hit.newStock } : p;
        }),
      }));
      addAuditLog('جرد مخزن', `اعتماد جرد لعدد ${updates.length} صنف`, 'warning');
      notify('تم اعتماد الجرد وتحديث الأرصدة');
    },
    [addAuditLog, notify]
  );

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const replaceSettings = useCallback(
    (next: AppSettings) => {
      setState((prev) => ({ ...prev, settings: next }));
      addAuditLog('إعدادات', 'تحديث إعدادات النظام والمظهر', 'info');
      notify('تم تطبيق وحفظ جميع الإعدادات بنجاح');
    },
    [addAuditLog, notify]
  );

  const activateLicense = useCallback(
    (key: string, type: 'LIFE' | 'YEAR', expiresAt?: string) => {
      setState((prev) => ({
        ...prev,
        license: {
          ...prev.license,
          isActivated: true,
          licenseKey: key,
          licenseType: type,
          activatedAt: new Date().toISOString(),
          expiresAt,
        },
      }));
      addAuditLog('ترخيص', `تفعيل النسخة (${type === 'LIFE' ? 'مدى الحياة' : 'سنوي'})`, 'info');
      notify('تم تفعيل النسخة بنجاح! شكراً لاستخدامك الجمال برو');
    },
    [addAuditLog, notify]
  );

  const redeemStoreVoucher = useCallback((code: string) => {
    const voucher = stateRef.current.storeVouchers.find(
      (v) => v.code.toUpperCase() === code.trim().toUpperCase() && !v.redeemed
    );
    if (!voucher) return null;
    setState((prev) => ({
      ...prev,
      storeVouchers: prev.storeVouchers.map((v) =>
        v.id === voucher.id ? { ...v, redeemed: true, remaining: 0 } : v
      ),
    }));
    return voucher;
  }, []);

  return {
    state,
    currentUser,
    setCurrentUser,
    activeShift,
    toast,
    setToast,
    notify,
    addAuditLog,
    createBackup,
    restoreBackup,
    savePosAutoDraft,
    saveProduct,
    deleteProduct,
    savePartner,
    commitInvoice,
    softDeleteInvoice,
    suspendInvoice,
    removeSuspendedInvoice,
    createInstallmentPlan,
    payInstallment,
    addVoucher,
    addExpense,
    openShift,
    closeShift,
    updateStockCount,
    updateSettings,
    replaceSettings,
    activateLicense,
    redeemStoreVoucher,
  };
}
