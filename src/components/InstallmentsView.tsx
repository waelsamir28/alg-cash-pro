import { CalendarClock, CheckCircle2, AlertTriangle, Printer } from 'lucide-react';
import { AppSettings, InstallmentPlan } from '../types';
import { PrintPayload } from './PrintPreviewModal';

interface InstallmentsViewProps {
  settings: AppSettings;
  installments: InstallmentPlan[];
  onPayInstallment: (planId: string, paymentId: string, amount: number) => string;
  onPrint: (payload: PrintPayload) => void;
}

export function InstallmentsView({
  settings,
  installments,
  onPayInstallment,
  onPrint,
}: InstallmentsViewProps) {
  const isBento = settings.workspaceStyle === 'bento';
  const cardCls = isBento
    ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-[#F3F4F6]';

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1400px] mx-auto">
      <div className={`rounded-2xl border p-4 flex items-center justify-between ${cardCls}`}>
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-amber-500" />
          <span>نظام التقسيط ومتابعة الأقساط المستحقة ({installments.length})</span>
        </h2>
      </div>

      {installments.length === 0 ? (
        <div className={`rounded-2xl border p-14 text-center text-slate-400 ${cardCls}`}>
          لا توجد خطط تقسيط حالياً. اختر طريقة الدفع "تقسيط" في شاشة المبيعات لإنشاء خطة جديدة.
        </div>
      ) : (
        installments.map((plan) => (
          <div key={plan.id} className={`rounded-2xl border overflow-hidden ${cardCls}`}>
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-base font-extrabold">{plan.partnerName} — {plan.planNumber}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  هاتف: {plan.partnerPhone || '—'} · الضامن: {plan.guarantorName} ({plan.guarantorPhone || '—'})
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-bold">
                <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  الإجمالي: <span className="font-mono-num">{plan.totalAmount}</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  المقدم: <span className="font-mono-num">{plan.downPayment}</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
                  المتبقي بفائدة {plan.interestPercent}%: <span className="font-mono-num">{plan.financedTotal}</span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr style={{ backgroundColor: settings.tableHeaderBg, color: settings.tableHeaderText }}>
                    <th className="p-2.5">تاريخ الاستحقاق</th>
                    <th className="p-2.5">قيمة القسط</th>
                    <th className="p-2.5">المدفوع</th>
                    <th className="p-2.5">الحالة</th>
                    <th className="p-2.5">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.schedule.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="p-2.5 font-mono-num">{row.dueDate}</td>
                      <td className="p-2.5 font-mono-num font-bold">{row.amount} {settings.currency}</td>
                      <td className="p-2.5 font-mono-num">{row.paidAmount} {settings.currency}</td>
                      <td className="p-2.5 font-bold">
                        {row.status === 'paid' ? (
                          <span className="text-emerald-600 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> مدفوع
                          </span>
                        ) : row.status === 'overdue' ? (
                          <span className="text-rose-600 inline-flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> متأخر
                          </span>
                        ) : (
                          <span className="text-slate-500">قادم</span>
                        )}
                      </td>
                      <td className="p-2.5">
                        {row.status === 'paid' ? (
                          <button
                            type="button"
                            onClick={() =>
                              onPrint({
                                kind: 'installment_receipt',
                                data: {
                                  receiptNumber: row.receiptNumber || 'RC-000',
                                  partnerName: plan.partnerName,
                                  planNumber: plan.planNumber,
                                  amount: row.paidAmount,
                                  date: row.paidAt || row.dueDate,
                                },
                              })
                            }
                            className="px-3 py-1 rounded-lg bg-blue-900 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Printer className="w-3 h-3" /> إيصال
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const rc = onPayInstallment(plan.id, row.id, row.amount - row.paidAmount);
                              onPrint({
                                kind: 'installment_receipt',
                                data: {
                                  receiptNumber: rc,
                                  partnerName: plan.partnerName,
                                  planNumber: plan.planNumber,
                                  amount: row.amount - row.paidAmount,
                                  date: new Date().toISOString().slice(0, 10),
                                },
                              });
                            }}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                          >
                            تحصيل القسط
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
