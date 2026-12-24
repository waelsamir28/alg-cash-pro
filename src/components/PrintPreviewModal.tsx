import { Printer, X, MessageCircle } from 'lucide-react';
import { AppSettings, CashierShift, Invoice, StoreVoucher } from '../types';
import { BarcodeSvg } from './BarcodeSvg';
import { APP_LOGO_URL } from '../data/seed';

export type PrintPayload =
  | { kind: 'invoice'; data: Invoice }
  | { kind: 'voucher'; data: StoreVoucher }
  | { kind: 'zreport'; data: CashierShift }
  | { kind: 'installment_receipt'; data: { receiptNumber: string; partnerName: string; planNumber: string; amount: number; date: string } }
  | { kind: 'shortages'; data: { name: string; barcode: string; stock: number; reorderLevel: number }[] };

interface PrintPreviewModalProps {
  payload: PrintPayload | null;
  settings: AppSettings;
  onClose: () => void;
}

export function PrintPreviewModal({ payload, settings, onClose }: PrintPreviewModalProps) {
  if (!payload) return null;

  const isThermal =
    settings.invoiceTemplate === 'thermal80' ||
    settings.invoiceTemplate === 'compact' ||
    payload.kind === 'voucher' ||
    payload.kind === 'zreport';

  const maxWidthClass =
    isThermal
      ? 'max-w-[340px]'
      : settings.invoiceTemplate === 'a4-full'
      ? 'max-w-[780px]'
      : 'max-w-[540px]';

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    if (payload.kind !== 'invoice') return;
    const inv = payload.data;
    const lines = inv.items.map((it) => `- ${it.name} (${it.quantity} ${it.unit}) = ${it.total} ${settings.currency}`).join('\n');
    const text = `${settings.storeName}\nفاتورة رقم: ${inv.invoiceNumber}\nالتاريخ: ${inv.date}\nالعميل: ${inv.partnerName}\n${lines}\nالإجمالي الصافي: ${inv.netTotal} ${settings.currency}\nالمدفوع: ${inv.paidAmount} ${settings.currency}`;
    const anchor = document.createElement('a');
    anchor.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto print-modal-backdrop"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden print-only`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal controls (hidden during print) */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white no-print">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة / حفظ PDF</span>
            </button>
            {payload.kind === 'invoice' && (
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>واتساب</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Paper Area */}
        <div
          className="bg-white text-black relative"
          style={{
            fontFamily: settings.templateFontFamily || settings.fontFamily,
            padding: `${Math.max(12, settings.templateMarginMm * 2)}px`,
          }}
        >
          {/* Optional Header */}
          <div className="text-center border-b-2 pb-3 mb-3" style={{ borderColor: settings.templatePrimaryColor }}>
            <img
              src={settings.logoUrl || APP_LOGO_URL}
              alt="شعار المتجر"
              referrerPolicy="no-referrer"
              className="w-14 h-14 mx-auto object-contain mb-1"
            />
            {settings.storeName && (
              <h2 className="text-lg font-extrabold" style={{ color: settings.templatePrimaryColor }}>
                {settings.storeName}
              </h2>
            )}
            <div className="text-xs text-slate-600 space-y-0.5 mt-1">
              {settings.address && <div>{settings.address}</div>}
              {(settings.phonePrimary || settings.phoneSecondary) && (
                <div className="font-mono-num">
                  هاتف: {[settings.phonePrimary, settings.phoneSecondary].filter(Boolean).join(' - ')}
                </div>
              )}
              {(settings.taxNumber || settings.commercialRegister) && (
                <div className="text-[11px]">
                  {settings.taxNumber && <span>ر.ض: {settings.taxNumber}</span>}
                  {settings.taxNumber && settings.commercialRegister && ' · '}
                  {settings.commercialRegister && <span>س.ت: {settings.commercialRegister}</span>}
                </div>
              )}
            </div>
          </div>

          {payload.kind === 'invoice' && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between bg-slate-50 rounded-lg p-2 border border-slate-200">
                <div>
                  <span className="font-bold">فاتورة: </span>
                  <span className="font-mono-num font-extrabold">#{payload.data.invoiceNumber}</span>
                </div>
                <div>
                  {payload.data.date} · {payload.data.time}
                </div>
              </div>
              <div className="flex items-center justify-between px-1">
                <div>العميل: <strong>{payload.data.partnerName}</strong></div>
                <div>الكاشير: <strong>{payload.data.cashierName}</strong></div>
              </div>
              <div className="flex items-center justify-between px-1">
                <div>طريقة الدفع: <strong>{payload.data.paymentMethod} ({payload.data.saleMode})</strong></div>
                <div>الفئة: <strong>{payload.data.priceTier}</strong></div>
              </div>

              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr style={{ backgroundColor: settings.templatePrimaryColor, color: '#fff' }}>
                    <th className="p-1.5 border border-slate-300">الصنف</th>
                    <th className="p-1.5 border border-slate-300">الوحدة</th>
                    <th className="p-1.5 border border-slate-300">الكمية</th>
                    <th className="p-1.5 border border-slate-300">السعر</th>
                    <th className="p-1.5 border border-slate-300">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {payload.data.items.map((it) => (
                    <tr key={it.id}>
                      <td className="p-1.5 border border-slate-200 font-bold">{it.name}</td>
                      <td className="p-1.5 border border-slate-200">{it.unit}</td>
                      <td className="p-1.5 border border-slate-200 font-mono-num">{it.quantity}</td>
                      <td className="p-1.5 border border-slate-200 font-mono-num">{it.unitPrice}</td>
                      <td className="p-1.5 border border-slate-200 font-mono-num font-bold">{it.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-slate-300 pt-2 space-y-1">
                <div className="flex justify-between"><span>الإجمالي الفرعي:</span><strong className="font-mono-num">{payload.data.subtotal.toFixed(2)} {settings.currency}</strong></div>
                {payload.data.discount > 0 && (
                  <div className="flex justify-between text-rose-700"><span>الخصم:</span><strong className="font-mono-num">-{payload.data.discount.toFixed(2)} {settings.currency}</strong></div>
                )}
                {payload.data.addition > 0 && (
                  <div className="flex justify-between"><span>إضافات:</span><strong className="font-mono-num">+{payload.data.addition.toFixed(2)} {settings.currency}</strong></div>
                )}
                {payload.data.vatAmount > 0 && (
                  <div className="flex justify-between"><span>الضريبة ({settings.vatPercent}%):</span><strong className="font-mono-num">{payload.data.vatAmount.toFixed(2)} {settings.currency}</strong></div>
                )}
                <div className="flex justify-between text-sm font-extrabold border-t border-slate-800 pt-1.5" style={{ color: settings.templatePrimaryColor }}>
                  <span>الصافي النهائي:</span>
                  <span className="font-mono-num">{payload.data.netTotal.toFixed(2)} {settings.currency}</span>
                </div>
                <div className="flex justify-between"><span>المدفوع:</span><strong className="font-mono-num">{payload.data.paidAmount.toFixed(2)} {settings.currency}</strong></div>
                {payload.data.remainingAmount > 0 && (
                  <div className="flex justify-between text-rose-700"><span>المتبقي (آجل):</span><strong className="font-mono-num">{payload.data.remainingAmount.toFixed(2)} {settings.currency}</strong></div>
                )}
                {payload.data.changeAmount > 0 && (
                  <div className="flex justify-between text-emerald-700"><span>الباقي للعميل:</span><strong className="font-mono-num">{payload.data.changeAmount.toFixed(2)} {settings.currency}</strong></div>
                )}
              </div>

              {settings.templateShowQr && (
                <div className="pt-2 flex flex-col items-center">
                  <BarcodeSvg value={`INV-${payload.data.invoiceNumber}`} width={160} height={36} />
                </div>
              )}

              {settings.welcomeEnabled && settings.welcomeMessage && (
                <div className="text-center border-t border-dashed border-slate-300 pt-2 mt-2 text-[11px] text-slate-600">
                  <div>{settings.welcomeMessage}</div>
                  {settings.welcomePromoCode && (
                    <div className="font-bold text-slate-900 mt-0.5">
                      كود الخصم للزيارة القادمة: <span className="font-mono-num">{settings.welcomePromoCode}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {payload.kind === 'voucher' && (
            <div className="text-center space-y-3 text-sm">
              <div className="text-base font-extrabold text-teal-800 border-b border-dashed pb-2">
                بون مشتريات / رصيد عميل
              </div>
              <div className="text-2xl font-extrabold font-mono-num text-black">
                {payload.data.amount.toFixed(2)} {settings.currency}
              </div>
              <div className="text-xs text-slate-600">
                العميل: {payload.data.partnerName} · فاتورة #{payload.data.invoiceNumber}
              </div>
              <div className="flex justify-center pt-1">
                <BarcodeSvg value={payload.data.code} width={190} height={48} />
              </div>
              <div className="text-[11px] text-slate-500">
                صالح للاستبدال في المشتريات القادمة داخل المحل
              </div>
            </div>
          )}

          {payload.kind === 'zreport' && (
            <div className="space-y-2 text-xs">
              <div className="text-center text-base font-extrabold border-b pb-2">
                تقرير تقفيل الوردية (Z-Report)
              </div>
              <div className="flex justify-between"><span>رقم الوردية:</span><strong>#{payload.data.shiftNumber}</strong></div>
              <div className="flex justify-between"><span>الكاشير:</span><strong>{payload.data.userName}</strong></div>
              <div className="flex justify-between"><span>وقت الفتح:</span><span>{payload.data.openedAt}</span></div>
              {payload.data.closedAt && <div className="flex justify-between"><span>وقت الإغلاق:</span><span>{payload.data.closedAt}</span></div>}
              <div className="border-t border-dashed border-slate-400 my-2 pt-2 space-y-1.5">
                <div className="flex justify-between"><span>رصيد الدرج الافتتاحي:</span><strong className="font-mono-num">{payload.data.openingCash.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span>إجمالي المبيعات:</span><strong className="font-mono-num">{payload.data.totalSales.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span>المبيعات النقدية:</span><strong className="font-mono-num">{payload.data.totalCashSales.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span>سندات القبض والتحصيل:</span><strong className="font-mono-num">{payload.data.totalReceipts.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span>المرتجعات:</span><strong className="font-mono-num text-rose-700">-{payload.data.totalReturns.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span>المصروفات النقدية:</span><strong className="font-mono-num text-rose-700">-{payload.data.totalExpenses.toFixed(2)}</strong></div>
              </div>
              <div className="border-t-2 border-black pt-2 space-y-1 text-sm">
                <div className="flex justify-between font-bold"><span>النقدية المتوقعة:</span><span className="font-mono-num">{payload.data.expectedCash.toFixed(2)} {settings.currency}</span></div>
                {payload.data.actualCash !== undefined && (
                  <>
                    <div className="flex justify-between font-bold"><span>النقدية الفعلية بالدرج:</span><span className="font-mono-num">{payload.data.actualCash.toFixed(2)} {settings.currency}</span></div>
                    <div className={`flex justify-between font-extrabold ${(payload.data.difference ?? 0) < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                      <span>{(payload.data.difference ?? 0) < 0 ? 'عجز:' : 'فائض / مطابق:'}</span>
                      <span className="font-mono-num">{(payload.data.difference ?? 0).toFixed(2)} {settings.currency}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {payload.kind === 'installment_receipt' && (
            <div className="space-y-3 text-center text-sm">
              <div className="text-base font-extrabold border-b pb-2">إيصال سداد قسط</div>
              <div className="text-xs text-slate-600">رقم الإيصال: <strong className="font-mono-num">{payload.data.receiptNumber}</strong></div>
              <div>العميل: <strong>{payload.data.partnerName}</strong></div>
              <div>خطة التقسيط: <strong className="font-mono-num">{payload.data.planNumber}</strong></div>
              <div className="text-2xl font-extrabold text-emerald-700 font-mono-num py-2 border-y border-dashed">
                {payload.data.amount.toFixed(2)} {settings.currency}
              </div>
              <div className="text-xs text-slate-500">التاريخ: {payload.data.date}</div>
            </div>
          )}

          {payload.kind === 'shortages' && (
            <div className="space-y-2 text-xs">
              <div className="text-center text-base font-extrabold border-b pb-2">
                كشف النواقص وطلب توريد
              </div>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-800 text-white">
                    <th className="p-1.5 border">الصنف</th>
                    <th className="p-1.5 border">الباركود</th>
                    <th className="p-1.5 border">الرصيد</th>
                    <th className="p-1.5 border">حد الطلب</th>
                  </tr>
                </thead>
                <tbody>
                  {payload.data.map((row, idx) => (
                    <tr key={idx}>
                      <td className="p-1.5 border font-bold">{row.name}</td>
                      <td className="p-1.5 border font-mono-num">{row.barcode}</td>
                      <td className="p-1.5 border text-rose-700 font-bold font-mono-num">{row.stock}</td>
                      <td className="p-1.5 border font-mono-num">{row.reorderLevel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="text-center text-[10px] text-slate-400 mt-4 pt-2 border-t border-slate-200">
            ALG-CASH PRO | الجمال برو — تصميم وتنفيذ: م/ وائل الجمال (01222355769)
          </div>
        </div>
      </div>
    </div>
  );
}
