import { useMemo, useState } from 'react';
import { ShieldAlert, Lock, BarChart3, Clock, Printer } from 'lucide-react';
import {
  AppSettings,
  AuditLogEntry,
  CashierShift,
  ExpenseRecord,
  Invoice,
  UserRole,
} from '../types';
import { PrintPayload } from './PrintPreviewModal';

interface ShiftsAndReportsViewProps {
  mode: 'shifts' | 'reports' | 'audit';
  settings: AppSettings;
  shifts: CashierShift[];
  invoices: Invoice[];
  expenses: ExpenseRecord[];
  auditLogs: AuditLogEntry[];
  activeShift: CashierShift | null;
  userRole: UserRole;
  onOpenShift: (openingCash: number) => CashierShift;
  onCloseShift: (shiftId: string, actualCash: number) => CashierShift | null;
  onPrint: (payload: PrintPayload) => void;
}

export function ShiftsAndReportsView({
  mode,
  settings,
  shifts,
  invoices,
  expenses,
  auditLogs,
  activeShift,
  userRole,
  onOpenShift,
  onCloseShift,
  onPrint,
}: ShiftsAndReportsViewProps) {
  const [openingCashInput, setOpeningCashInput] = useState<number>(1000);
  const [actualCashInput, setActualCashInput] = useState<string>('');

  const isBento = settings.workspaceStyle === 'bento';
  const cardCls = isBento
    ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-[#F3F4F6]';

  const stats = useMemo(() => {
    const sales = invoices.filter((i) => !i.isDeleted && i.type === 'sale');
    const returns = invoices.filter((i) => !i.isDeleted && i.type === 'return');
    const totalSales = sales.reduce((a, b) => a + b.netTotal, 0);
    const totalReturns = returns.reduce((a, b) => a + b.netTotal, 0);
    const totalCost = sales.reduce(
      (sum, inv) =>
        sum +
        inv.items.reduce(
          (c, it) =>
            c +
            (it.unit === 'دستة'
              ? it.purchasePrice * (it.piecesPerDozen || 12)
              : it.purchasePrice) *
              it.quantity,
          0
        ),
      0
    );
    const totalExpenses = expenses.reduce((a, b) => a + b.amount, 0);
    const grossProfit = totalSales - totalReturns - totalCost;
    const netProfit = grossProfit - totalExpenses;
    return {
      salesCount: sales.length,
      totalSales,
      totalReturns,
      totalCost,
      totalExpenses,
      grossProfit,
      netProfit,
    };
  }, [invoices, expenses]);

  if (mode === 'audit') {
    if (userRole !== 'admin') {
      return (
        <div className="p-8 max-w-md mx-auto text-center">
          <div className={`rounded-2xl border p-8 ${cardCls}`}>
            <Lock className="w-12 h-12 mx-auto text-rose-500 mb-3" />
            <h3 className="text-lg font-extrabold">منطقة مقيدة للمدير فقط</h3>
            <p className="text-xs text-slate-500 mt-2">
              سجل المراقبة السري متاح لحساب المدير (Admin) فقط لمراجعة تعديلات الأسعار والخصومات والحذف.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 lg:p-6 space-y-4 max-w-[1300px] mx-auto">
        <div className={`rounded-2xl border p-4 flex items-center gap-2 ${cardCls}`}>
          <ShieldAlert className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-extrabold">سجل المراقبة السري (Security Audit Log)</h2>
        </div>

        <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr style={{ backgroundColor: settings.tableHeaderBg, color: settings.tableHeaderText }}>
                <th className="p-2.5">الوقت</th>
                <th className="p-2.5">المستخدم</th>
                <th className="p-2.5">نوع الحدث</th>
                <th className="p-2.5">التفاصيل</th>
                <th className="p-2.5">المستوى</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-2.5 font-mono-num text-[11px]">{log.timestamp}</td>
                  <td className="p-2.5 font-bold">{log.user}</td>
                  <td className="p-2.5 font-bold">{log.action}</td>
                  <td className="p-2.5">{log.details}</td>
                  <td
                    className={`p-2.5 font-bold ${
                      log.severity === 'critical'
                        ? 'text-rose-600'
                        : log.severity === 'warning'
                        ? 'text-amber-600'
                        : 'text-teal-600'
                    }`}
                  >
                    {log.severity === 'critical' ? 'حرج' : log.severity === 'warning' ? 'تنبيه' : 'عادي'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'reports') {
    if (userRole !== 'admin') {
      return (
        <div className="p-8 max-w-md mx-auto text-center">
          <div className={`rounded-2xl border p-8 ${cardCls}`}>
            <Lock className="w-12 h-12 mx-auto text-rose-500 mb-3" />
            <h3 className="text-lg font-extrabold">تقارير الأرباح للمدير فقط</h3>
            <p className="text-xs text-slate-500 mt-2">تكلفة الشراء وهوامش الربح مخفية عن حساب الكاشير.</p>
          </div>
        </div>
      );
    }

    const deletedInvoices = invoices.filter((i) => i.isDeleted);

    return (
      <div className="p-4 lg:p-6 space-y-5 max-w-[1300px] mx-auto">
        <div className={`rounded-2xl border p-4 flex items-center gap-2 ${cardCls}`}>
          <BarChart3 className="w-5 h-5 text-teal-600" />
          <h2 className="text-lg font-extrabold">تقارير صافي الربح وحركة النقدية</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={`rounded-2xl border p-4 text-center ${cardCls}`}>
            <div className="text-xs text-slate-500">إجمالي المبيعات</div>
            <div className="text-2xl font-extrabold font-mono-num mt-1">{stats.totalSales.toFixed(2)}</div>
          </div>
          <div className={`rounded-2xl border p-4 text-center ${cardCls}`}>
            <div className="text-xs text-slate-500">تكلفة البضاعة المباعة</div>
            <div className="text-2xl font-extrabold font-mono-num mt-1 text-slate-600 dark:text-slate-300">{stats.totalCost.toFixed(2)}</div>
          </div>
          <div className={`rounded-2xl border p-4 text-center ${cardCls}`}>
            <div className="text-xs text-rose-500">المصروفات</div>
            <div className="text-2xl font-extrabold font-mono-num mt-1 text-rose-600">{stats.totalExpenses.toFixed(2)}</div>
          </div>
          <div className={`rounded-2xl border p-4 text-center ${cardCls}`}>
            <div className="text-xs text-emerald-600 font-bold">صافي الربح الفعلي</div>
            <div className="text-2xl font-black font-mono-num mt-1 text-emerald-600">{stats.netProfit.toFixed(2)} {settings.currency}</div>
          </div>
        </div>

        {deletedInvoices.length > 0 && (
          <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
            <div className="p-3 font-extrabold text-sm text-rose-600 border-b border-slate-200 dark:border-slate-800">
              سجل الفواتير المحذوفة ({deletedInvoices.length})
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200">
                  <th className="p-2">رقم</th>
                  <th className="p-2">القيمة</th>
                  <th className="p-2">سبب الحذف</th>
                  <th className="p-2">بواسطة</th>
                </tr>
              </thead>
              <tbody>
                {deletedInvoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="p-2 font-mono-num">#{inv.invoiceNumber}</td>
                    <td className="p-2 font-mono-num">{inv.netTotal}</td>
                    <td className="p-2 font-bold">{inv.deleteReason}</td>
                    <td className="p-2">{inv.deletedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1300px] mx-auto">
      <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Clock className="w-5 h-5 text-teal-600" />
            <span>نظام الورديات وتقفيل الدرج (Z-Report)</span>
          </h2>
        </div>

        {activeShift ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="text-slate-500">رصيد الدرج الافتتاحي</div>
                <div className="text-lg font-extrabold font-mono-num mt-1">{activeShift.openingCash.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="text-slate-500">المبيعات النقدية</div>
                <div className="text-lg font-extrabold font-mono-num mt-1 text-teal-600">{activeShift.totalCashSales.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
                <div className="text-slate-500">المصروفات النقدية</div>
                <div className="text-lg font-extrabold font-mono-num mt-1 text-rose-600">{activeShift.totalExpenses.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded-xl bg-blue-900 text-white">
                <div className="opacity-80">النقدية المتوقعة بالدرج</div>
                <div className="text-xl font-black font-mono-num mt-1">{activeShift.expectedCash.toFixed(2)} {settings.currency}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <input
                type="number"
                value={actualCashInput}
                onChange={(e) => setActualCashInput(e.target.value)}
                placeholder="أدخل النقدية الفعلية بالدرج عند التقفيل"
                className="w-72 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono-num text-sm font-bold"
              />
              <button
                type="button"
                onClick={() => {
                  const actual = Number(actualCashInput);
                  if (Number.isNaN(actual)) return;
                  const closed = onCloseShift(activeShift.id, actual);
                  if (closed) {
                    onPrint({ kind: 'zreport', data: closed });
                  }
                  setActualCashInput('');
                }}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm cursor-pointer"
              >
                تقفيل الوردية وإصدار Z-Report
              </button>
              <button
                type="button"
                onClick={() => onPrint({ kind: 'zreport', data: activeShift })}
                className="px-4 py-2.5 rounded-xl bg-blue-900 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> معاينة التقرير الحالي
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 py-6">
            <input
              type="number"
              value={openingCashInput}
              onChange={(e) => setOpeningCashInput(Number(e.target.value) || 0)}
              placeholder="رصيد الدرج الافتتاحي"
              className="w-56 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num text-sm font-bold"
            />
            <button
              type="button"
              onClick={() => onOpenShift(openingCashInput)}
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer"
            >
              فتح وردية جديدة
            </button>
          </div>
        )}
      </div>

      <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr style={{ backgroundColor: settings.tableHeaderBg, color: settings.tableHeaderText }}>
              <th className="p-2.5">الوردية</th>
              <th className="p-2.5">الكاشير</th>
              <th className="p-2.5">المتوقع</th>
              <th className="p-2.5">الفعلي</th>
              <th className="p-2.5">الفارق (عجز/فائض)</th>
              <th className="p-2.5">الحالة</th>
              <th className="p-2.5">طباعة</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-2.5 font-mono-num font-bold">#{s.shiftNumber}</td>
                <td className="p-2.5">{s.userName}</td>
                <td className="p-2.5 font-mono-num">{s.expectedCash.toFixed(2)}</td>
                <td className="p-2.5 font-mono-num">{s.actualCash !== undefined ? s.actualCash.toFixed(2) : '—'}</td>
                <td className={`p-2.5 font-mono-num font-bold ${(s.difference ?? 0) < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {s.difference !== undefined ? s.difference.toFixed(2) : '—'}
                </td>
                <td className="p-2.5 font-bold">{s.status === 'open' ? 'مفتوحة' : 'مغلقة'}</td>
                <td className="p-2.5">
                  <button
                    type="button"
                    onClick={() => onPrint({ kind: 'zreport', data: s })}
                    className="px-2.5 py-1 rounded-lg bg-blue-900 text-white font-bold cursor-pointer"
                  >
                    Z-Report
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
