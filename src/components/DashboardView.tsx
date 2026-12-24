import { useMemo } from 'react';
import {
  ShoppingCart,
  Package,
  AlertTriangle,
  Layers,
  Barcode,
  Receipt,
  LayoutGrid,
  MonitorSmartphone,
  Sparkles,
  CalendarClock,
  Phone,
} from 'lucide-react';
import {
  AppSettings,
  InstallmentPlan,
  Invoice,
  Partner,
  Product,
  UserRole,
  ViewRoute,
  WorkspaceStyle,
} from '../types';

interface DashboardViewProps {
  settings: AppSettings;
  products: Product[];
  invoices: Invoice[];
  partners: Partner[];
  installments: InstallmentPlan[];
  userRole: UserRole;
  onNavigate: (route: ViewRoute, title: string) => void;
  onSwitchStyle: (style: WorkspaceStyle) => void;
}

export function DashboardView({
  settings,
  products,
  invoices,
  partners,
  installments,
  userRole,
  onNavigate,
  onSwitchStyle,
}: DashboardViewProps) {
  const activeInvoices = useMemo(
    () => invoices.filter((i) => !i.isDeleted && i.type === 'sale'),
    [invoices]
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const todaySales = useMemo(
    () =>
      activeInvoices
        .filter((i) => i.date === todayIso)
        .reduce((acc, i) => acc + i.netTotal, 0),
    [activeInvoices, todayIso]
  );

  const totalSales = useMemo(
    () => activeInvoices.reduce((acc, i) => acc + i.netTotal, 0),
    [activeInvoices]
  );

  const totalProfit = useMemo(
    () =>
      activeInvoices.reduce((acc, inv) => {
        const cost = inv.items.reduce(
          (c, it) =>
            c +
            (it.unit === 'دستة'
              ? it.purchasePrice * (it.piecesPerDozen || 12)
              : it.purchasePrice) *
              it.quantity,
          0
        );
        return acc + (inv.netTotal - cost);
      }, 0),
    [activeInvoices]
  );

  const shortages = useMemo(
    () => products.filter((p) => !p.isBundle && p.stock <= p.reorderLevel),
    [products]
  );

  const overdueInstallments = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const pl of installments) {
      for (const sc of pl.schedule) {
        if (sc.status === 'overdue') {
          count++;
          total += sc.amount - sc.paidAmount;
        }
      }
    }
    return { count, total };
  }, [installments]);

  const customerDebts = useMemo(
    () =>
      partners
        .filter((p) => p.type === 'customer' && p.balance > 0)
        .reduce((acc, p) => acc + p.balance, 0),
    [partners]
  );

  const isBento = settings.workspaceStyle === 'bento';

  const quickActions: {
    route: ViewRoute;
    title: string;
    icon: typeof ShoppingCart;
  }[] = [
    { route: 'pos', title: 'نقطة البيع (POS)', icon: ShoppingCart },
    { route: 'purchases', title: 'المشتريات', icon: Receipt },
    { route: 'inventory', title: 'الأصناف والمخزن', icon: Package },
    { route: 'bundles', title: 'الباكدجات والعروض', icon: Layers },
    { route: 'barcodes', title: 'طباعة الباركود', icon: Barcode },
    { route: 'shortages', title: 'كشف النواقص', icon: AlertTriangle },
  ];

  const cardSurface = isBento
    ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-[#F3F4F6]';

  return (
    <div className="p-5 lg:p-6 space-y-6 max-w-[1440px] mx-auto animate-fade-slide-up">
      {/* Executive Welcome Hero Banner */}
      {settings.showTopBanner && (
        <div
          className={`rounded-[20px] p-6 lg:p-7 flex flex-col lg:flex-row items-center justify-between gap-4 ${
            isBento
              ? 'v1-hero-banner text-[#F3F4F6]'
              : 'bg-gradient-to-l from-[#1E3A8A] to-[#0D9488] text-white shadow-lg'
          }`}
        >
          <div className="text-center lg:text-right relative z-10">
            <h1 className="text-[22px] font-black mb-1.5">
              مرحباً بك في {settings.storeName}
            </h1>
            <p className={`text-[13px] ${isBento ? 'text-[#9CA3AF]' : 'text-white/85'}`}>
              السنة المالية <span className="font-mono-num">{settings.fiscalYear}</span> · {settings.branchName} · تصميم وتنفيذ: م/ وائل الجمال
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 relative z-10">
            <button
              type="button"
              onClick={() => onNavigate('pos', 'نقطة البيع 1')}
              className={`px-5 py-2.5 rounded-[10px] text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
                isBento
                  ? 'bg-[#F59E0B] hover:bg-[#D97706] text-[#090D16] shadow-lg shadow-[#F59E0B]/20'
                  : 'bg-white text-slate-900 hover:bg-slate-100'
              }`}
            >
              بدء بيع سريع
            </button>
            <button
              type="button"
              onClick={() => onNavigate('inventory', 'الأصناف والمخزن')}
              className={`px-5 py-2.5 rounded-[10px] text-xs font-extrabold cursor-pointer transition-all border whitespace-nowrap ${
                isBento
                  ? 'bg-white/[0.08] hover:bg-white/[0.14] text-[#F3F4F6] border-white/[0.1]'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
              }`}
            >
              إضافة صنف جديد
            </button>
          </div>
        </div>
      )}

      {/* 4-Column KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="v1-stat-card rounded-[16px] p-5 flex flex-col gap-2">
          <div className="text-xs font-bold text-[#F59E0B]">مبيعات اليوم</div>
          <div className="text-[26px] font-black font-mono-num text-[#F3F4F6]">
            {todaySales.toFixed(0)}{' '}
            <span className="text-xs font-normal text-[#9CA3AF]">{settings.currency}</span>
          </div>
        </div>

        <div className="v1-stat-card rounded-[16px] p-5 flex flex-col gap-2">
          <div className="text-xs font-bold text-[#38BDF8]">
            {userRole === 'admin' ? 'إجمالي المبيعات (الصافي)' : 'فواتير البيع'}
          </div>
          <div className="text-[26px] font-black font-mono-num text-[#F3F4F6]">
            {userRole === 'admin' ? totalSales.toFixed(0) : activeInvoices.length}{' '}
            {userRole === 'admin' && (
              <span className="text-xs font-normal text-[#9CA3AF]">{settings.currency}</span>
            )}
          </div>
        </div>

        <div className="v1-stat-card rounded-[16px] p-5 flex flex-col gap-2">
          <div className="text-xs font-bold text-[#10B981]">
            {userRole === 'admin' ? 'تقدير صافي الربح' : 'مديونيات العملاء'}
          </div>
          <div
            className={`text-[26px] font-black font-mono-num ${
              userRole === 'admin' && totalProfit < 0 ? 'text-[#EF4444]' : 'text-[#10B981]'
            }`}
          >
            {userRole === 'admin' ? totalProfit.toFixed(0) : customerDebts.toFixed(0)}{' '}
            <span className="text-xs font-normal text-[#9CA3AF]">{settings.currency}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('shortages', 'كشف النواقص')}
          className="v1-stat-card rounded-[16px] p-5 flex flex-col gap-2 text-right cursor-pointer hover:border-[#EF4444]/50 transition-colors"
        >
          <div className="text-xs font-bold text-[#EF4444]">نواقص المخزن</div>
          <div className="text-[26px] font-black font-mono-num text-[#EF4444]">
            {shortages.length}{' '}
            <span className="text-xs font-normal text-[#9CA3AF]">أصناف</span>
          </div>
        </button>
      </div>

      {/* 6-Column Quick Actions Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {quickActions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.route}
              type="button"
              onClick={() => onNavigate(act.route, act.title)}
              className={`rounded-[14px] py-4 px-3 flex flex-col items-center justify-center gap-2.5 cursor-pointer text-center ${
                isBento ? 'v1-action-tile text-[#F3F4F6]' : `border ${cardSurface} hover:border-teal-500`
              }`}
            >
              <div
                className={`w-[42px] h-[42px] rounded-[12px] flex items-center justify-center ${
                  isBento
                    ? 'bg-[#F59E0B]/10 text-[#F59E0B]'
                    : 'bg-teal-500/10 text-teal-600 dark:text-[#F59E0B]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-xs font-extrabold whitespace-nowrap">{act.title}</div>
            </button>
          );
        })}
      </div>

      {/* 2:1 Section Grid: Shortages Alert List + System Info & Direct Support Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className={`lg:col-span-2 rounded-[16px] p-5 border ${cardSurface}`}>
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.08]">
            <h3 className="text-sm font-extrabold text-[#EF4444] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>تنبيه نواقص المخزن ({shortages.length} أصناف)</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('shortages', 'كشف النواقص')}
              className="text-xs font-bold text-[#F59E0B] hover:underline cursor-pointer"
            >
              عرض الكل والطباعة
            </button>
          </div>

          {shortages.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#9CA3AF]">
              جميع الأصناف فوق حد الطلب حالياً
            </div>
          ) : (
            <div className="space-y-2">
              {shortages.slice(0, 5).map((it) => (
                <div
                  key={it.id}
                  className="v1-alert-row rounded-[10px] px-3.5 py-3 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-[#F3F4F6]">{it.name}</span>
                  <span className="font-mono-num font-bold text-[#EF4444]">
                    المتبقي: {it.stock} / حد الطلب: {it.reorderLevel}
                  </span>
                </div>
              ))}
            </div>
          )}

          {overdueInstallments.count > 0 && (
            <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
              <span className="text-[#F59E0B] font-bold flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4" />
                <span>
                  أقساط متأخرة: <span className="font-mono-num">{overdueInstallments.count}</span> (<span className="font-mono-num">{overdueInstallments.total.toFixed(0)}</span> {settings.currency})
                </span>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('installments', 'الأقساط المستحقة')}
                className="text-[#10B981] font-bold hover:underline cursor-pointer"
              >
                تحصيل الآن
              </button>
            </div>
          )}
        </div>

        {/* System Info & Direct Support Card */}
        <div className={`rounded-[16px] p-5 border flex flex-col justify-between gap-4 ${cardSurface}`}>
          <div>
            <h3 className="text-sm font-extrabold mb-2 pb-3 border-b border-white/[0.08]">معلومات النظام</h3>
            <p className={`text-xs leading-relaxed ${isBento ? 'text-[#9CA3AF]' : 'text-slate-600 dark:text-[#9CA3AF]'}`}>
              نظام إدارة المحلات التجارية ونقاط البيع والتقسيط متعدد الأنماط. مصمم لتلبية احتياجات الأنشطة التجارية بأعلى كفاءة وأداء سريع.
            </p>

            {/* Discreet 3-Style Workspace Switcher */}
            <div className="mt-4 pt-3 border-t border-white/[0.08]">
              <div className="text-[11px] font-bold text-[#9CA3AF] mb-2">تبديل نمط مساحة العمل</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'bento', label: 'Bento', icon: Sparkles },
                    { id: 'fluent', label: 'Fluent', icon: LayoutGrid },
                    { id: 'touch', label: 'Touch', icon: MonitorSmartphone },
                  ] as const
                ).map((st) => {
                  const Icon = st.icon;
                  const active = settings.workspaceStyle === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSwitchStyle(st.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors border ${
                        active
                          ? 'bg-[#F59E0B] text-[#090D16] border-[#F59E0B]'
                          : 'bg-white/[0.04] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.08] pt-3">
            <div className="text-[11px] text-[#9CA3AF] flex items-center justify-center gap-1">
              <Phone className="w-3 h-3" />
              <span>الدعم الفني المباشر</span>
            </div>
            <div className="font-mono-num text-sm font-bold text-[#F59E0B] mt-1 text-center">
              01222355769
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
