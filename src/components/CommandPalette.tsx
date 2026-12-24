import { useMemo, useState, useEffect, useRef } from 'react';
import { Search, X, ArrowLeft } from 'lucide-react';
import { Product, ViewRoute } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onNavigate: (route: ViewRoute, title: string) => void;
  onSelectProductForPos: (product: Product) => void;
}

const COMMANDS: { route: ViewRoute; title: string; subtitle: string }[] = [
  { route: 'dashboard', title: 'الرئيسية', subtitle: 'لوحة المؤشرات والإحصائيات' },
  { route: 'pos', title: 'مبيعات 1', subtitle: 'شاشة نقطة البيع والفواتير' },
  { route: 'purchases', title: 'مشتريات', subtitle: 'تسجيل فواتير الشراء وتغذية المخزن' },
  { route: 'inventory', title: 'الأصناف والمخزن', subtitle: 'إدارة الأصناف والباركود والأسعار' },
  { route: 'bundles', title: 'الباكدجات والعروض', subtitle: 'إنشاء باكدج تجميعي وخصم المكونات' },
  { route: 'barcodes', title: 'مصمم الباركود', subtitle: 'طباعة ملصقات 38×25 و 50×25 مم' },
  { route: 'shortages', title: 'كشف النواقص', subtitle: 'الأصناف التي وصلت لحد الطلب' },
  { route: 'stocktake', title: 'جرد المخزن', subtitle: 'مطابقة الرصيد الفعلي بالنظام' },
  { route: 'installments', title: 'الأقساط المستحقة', subtitle: 'خطط التقسيط وتحصيل الدفعات' },
  { route: 'customers', title: 'العملاء وكشف الحساب', subtitle: 'الأرصدة والمديونيات' },
  { route: 'suppliers', title: 'الموردون', subtitle: 'حسابات الموردين والطلبيات' },
  { route: 'vouchers', title: 'سندات القبض والصرف', subtitle: 'إيصالات النقدية والدفعات' },
  { route: 'expenses', title: 'المصروفات', subtitle: 'مصروفات المحل اليومية' },
  { route: 'shifts', title: 'الورديات وتقفيل الدرج', subtitle: 'تقرير Z-Report والمطابقة' },
  { route: 'reports', title: 'التقارير والأرباح', subtitle: 'صافي الربح وحركة المبيعات' },
  { route: 'audit', title: 'سجل المراقبة السري', subtitle: 'مراقبة التعديلات والحذف للمدير' },
  { route: 'settings', title: 'الإعدادات والتخصيص', subtitle: '8 تبويبات للتحكم الكامل بالمظهر والنظام' },
];

export function CommandPalette({
  open,
  onClose,
  products,
  onNavigate,
  onSelectProductForPos,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.code.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query, products]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-sm pt-20 px-4 no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-fade-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن شاشة أو صنف أو باركود... (Ctrl+K)"
            className="flex-1 bg-transparent text-slate-900 dark:text-slate-100 outline-none text-sm font-medium"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filteredProducts.length > 0 && (
            <div className="mb-2">
              <div className="px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 text-center">
                إضافة سريعة لنقطة البيع
              </div>
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProductForPos(p);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-amber-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm cursor-pointer transition-colors"
                >
                  <span className="font-bold">{p.name}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    {p.barcode} · {p.retailPrice} ج.م
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="px-3 py-1 text-xs font-bold text-slate-400 text-center">
            الشاشات والأقسام
          </div>
          {filteredCommands.map((cmd) => (
            <button
              key={cmd.route}
              type="button"
              onClick={() => {
                onNavigate(cmd.route, cmd.title);
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 transition-colors cursor-pointer"
            >
              <div className="text-right">
                <div className="text-sm font-bold">{cmd.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{cmd.subtitle}</div>
              </div>
              <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
          {filteredCommands.length === 0 && filteredProducts.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-400">
              لا توجد نتائج مطابقة للبحث
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
