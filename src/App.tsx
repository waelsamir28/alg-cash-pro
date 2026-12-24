import { useEffect, useState } from 'react';
import {
  Home,
  ShoppingCart,
  Receipt,
  Package,
  Layers,
  Barcode,
  AlertTriangle,
  ClipboardList,
  CalendarClock,
  Users,
  Truck,
  Wallet,
  Banknote,
  Clock,
  BarChart3,
  ShieldAlert,
  Settings,
  ChevronRight,
  ChevronLeft,
  Plus,
  X,
  Search,
  Headphones,
  KeyRound,
  UserCheck,
  MessageCircle,
  Lock,
} from 'lucide-react';
import { Product, ViewRoute, WorkspaceTab } from './types';
import { FONT_OPTIONS } from './data/seed';
import { useAppStore } from './store/useStore';
import { getTrialDaysLeft } from './utils/license';
import { SplashScreen } from './components/SplashScreen';
import { DashboardView } from './components/DashboardView';
import { PosView } from './components/PosView';
import { InventoryView } from './components/InventoryView';
import { InstallmentsView } from './components/InstallmentsView';
import { PartnersView } from './components/PartnersView';
import { ShiftsAndReportsView } from './components/ShiftsAndReportsView';
import { SettingsView } from './components/SettingsView';
import { PrintPayload, PrintPreviewModal } from './components/PrintPreviewModal';
import { ActivationModal } from './components/ActivationModal';
import { SupportModal } from './components/SupportModal';
import { CommandPalette } from './components/CommandPalette';

const NAV_ITEMS: { route: ViewRoute; label: string; icon: typeof Home; adminOnly?: boolean }[] = [
  { route: 'dashboard', label: 'الرئيسية', icon: Home },
  { route: 'pos', label: 'نقطة البيع (POS)', icon: ShoppingCart },
  { route: 'inventory', label: 'الأصناف والمخزن', icon: Package },
  { route: 'purchases', label: 'المشتريات', icon: Receipt },
  { route: 'bundles', label: 'الباكدجات والعروض', icon: Layers },
  { route: 'barcodes', label: 'طباعة الباركود', icon: Barcode },
  { route: 'customers', label: 'العملاء', icon: Users },
  { route: 'installments', label: 'الأقساط المستحقة', icon: CalendarClock },
  { route: 'suppliers', label: 'الموردون', icon: Truck },
  { route: 'shortages', label: 'كشف النواقص', icon: AlertTriangle },
  { route: 'vouchers', label: 'سندات القبض والصرف', icon: Wallet },
  { route: 'expenses', label: 'المصروفات', icon: Banknote },
  { route: 'stocktake', label: 'جرد المخزن', icon: ClipboardList },
  { route: 'shifts', label: 'الورديات (Z-Report)', icon: Clock },
  { route: 'reports', label: 'الأرباح والتقارير', icon: BarChart3, adminOnly: true },
  { route: 'audit', label: 'سجل المراقبة', icon: ShieldAlert, adminOnly: true },
  { route: 'settings', label: 'الإعدادات والخصائص', icon: Settings, adminOnly: true },
];

export default function App() {
  const store = useAppStore();
  const { state, currentUser, setCurrentUser, activeShift, toast, notify } = store;
  const { settings, license } = state;

  const [showSplash, setShowSplash] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tabs, setTabs] = useState<WorkspaceTab[]>([
    { id: 'tab-home', route: 'dashboard', title: 'الرئيسية' },
    { id: 'tab-pos-1', route: 'pos', title: 'نقطة البيع 1', instanceNum: 1 },
    { id: 'tab-inv', route: 'inventory', title: 'الأصناف والمخزن' },
    { id: 'tab-rep', route: 'reports', title: 'التقارير المالية' },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-home');
  const [printPayload, setPrintPayload] = useState<PrintPayload | null>(null);
  const [activationOpen, setActivationOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [userSwitchOpen, setUserSwitchOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pendingProductForPos, setPendingProductForPos] = useState<Product | null>(null);

  // Apply live CSS variables & dark mode class
  useEffect(() => {
    const root = document.documentElement;
    const isDark = settings.themeMode === 'dark' || settings.workspaceStyle === 'bento';
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');

    const fontObj = FONT_OPTIONS.find((f) => f.id === settings.fontFamily) || FONT_OPTIONS[0];
    root.style.setProperty('--app-font', fontObj.css);
    root.style.setProperty('--app-font-size', `${settings.fontSizePx}px`);
    root.style.setProperty('--app-font-weight', String(settings.fontWeight));
    root.style.setProperty('--table-header-bg', settings.tableHeaderBg);
    root.style.setProperty('--table-header-text', settings.tableHeaderText);
    root.style.setProperty('--table-row-hover', settings.tableRowHover);
  }, [settings]);

  // Global Ctrl+K command palette shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openOrFocusTab = (route: ViewRoute, title: string, forceNewPos = false) => {
    if (route === 'pos' && forceNewPos) {
      const nextNum = tabs.filter((t) => t.route === 'pos').length + 1;
      const id = `tab-pos-${Date.now()}`;
      setTabs((prev) => [...prev, { id, route: 'pos', title: `نقطة البيع ${nextNum}`, instanceNum: nextNum }]);
      setActiveTabId(id);
      return;
    }
    const existing = tabs.find((t) => t.route === route);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    const id = `tab-${route}-${Date.now()}`;
    setTabs((prev) => [...prev, { id, route, title }]);
    setActiveTabId(id);
  };

  const closeTab = (tabId: string) => {
    if (tabs.length <= 1) return;
    setTabs((prev) => {
      const next = prev.filter((t) => t.id !== tabId);
      if (activeTabId === tabId && next.length > 0) {
        setActiveTabId(next[next.length - 1].id);
      }
      return next;
    });
  };

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const trialDaysLeft = getTrialDaysLeft(license.trialStartDate, 15);
  const shortagesCount = state.products.filter((p) => !p.isBundle && p.stock <= p.reorderLevel).length;
  const isBento = settings.workspaceStyle === 'bento';

  const visibleNav = NAV_ITEMS.filter((n) => !n.adminOnly || currentUser.role === 'admin');

  return (
    <div
      className={`h-screen w-screen flex flex-col overflow-hidden transition-colors ${
        isBento
          ? 'v1-shell-bg text-[#F3F4F6]'
          : 'bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-[#F3F4F6]'
      }`}
      style={
        settings.homeWallpaperUrl
          ? {
              backgroundImage: `linear-gradient(rgba(9,13,22,0.88), rgba(9,13,22,0.92)), url(${settings.homeWallpaperUrl})`,
              backgroundSize: 'cover',
            }
          : undefined
      }
    >
      {showSplash && (
        <SplashScreen
          storeName={settings.storeName}
          logoUrl={settings.logoUrl}
          onFinish={() => setShowSplash(false)}
        />
      )}

      {/* TOP HEADER (Variation 1: 60px, #111827, gold AG emblem) */}
      <header
        className={`h-[60px] shrink-0 border-b px-5 flex items-center justify-between gap-3 z-20 no-print ${
          isBento
            ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
            : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {isBento ? (
            <div className="w-[38px] h-[38px] rounded-[10px] v1-brand-badge flex items-center justify-center text-[#090D16] font-black text-base shrink-0">
              AG
            </div>
          ) : (
            <img
              src={settings.logoUrl}
              alt="شعار"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-lg object-contain bg-white border border-slate-200 dark:border-white/10 shrink-0"
            />
          )}
          <div className="truncate">
            <div className="text-sm font-black tracking-tight leading-tight truncate">
              ALG-CASH PRO | الجمال برو
            </div>
            <div className={`text-[11px] truncate ${isBento ? 'text-[#9CA3AF]' : 'text-slate-500 dark:text-[#9CA3AF]'}`}>
              {settings.storeName} · السنة المالية {settings.fiscalYear}
            </div>
          </div>
        </div>

        {/* Floating Ctrl+K Command Search Bar */}
        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className={`hidden md:flex items-center gap-2 px-4 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
            isBento
              ? 'bg-white/[0.04] border-white/[0.08] text-[#9CA3AF] hover:border-[#F59E0B]/40 hover:text-[#F59E0B]'
              : 'bg-slate-100 dark:bg-[#1F2937] border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-[#9CA3AF] hover:bg-slate-200/70'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>بحث سريع في الشاشات والأصناف...</span>
          <span className="font-mono-num text-[10px] opacity-70">Ctrl+K</span>
        </button>

        {/* Status Chips: Shift, User, License */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openOrFocusTab('shifts', 'الورديات (Z-Report)')}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap border transition-colors ${
              isBento
                ? 'bg-white/[0.05] border-white/[0.08] text-[#F3F4F6] hover:border-white/20'
                : 'bg-slate-100 dark:bg-white/[0.05] border-slate-200 dark:border-white/[0.08]'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-[#10B981]" />
            <span>
              {activeShift ? (
                <>
                  وردية نشطة: <span className="text-[#10B981]">#{activeShift.shiftNumber}</span>
                </>
              ) : (
                'لا توجد وردية'
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setUserSwitchOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap border transition-colors ${
              isBento
                ? 'bg-white/[0.05] border-white/[0.08] text-[#F3F4F6] hover:border-[#F59E0B]/40'
                : 'bg-blue-50 dark:bg-white/[0.05] border-blue-200 dark:border-white/[0.08] text-blue-900 dark:text-[#F3F4F6]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>{currentUser.role === 'admin' ? 'مدير' : 'كاشير'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActivationOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap border ${
              license.isActivated
                ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30'
                : 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{license.isActivated ? 'نسخة مفعلة بالكامل' : `تجريبية: متبقي ${trialDaysLeft} يوم`}</span>
          </button>
        </div>
      </header>

      {/* BODY: Translucent Blurred 260px Right Sidebar + MDI Tabbed Workspace */}
      <div className="flex-1 flex overflow-hidden">
        <aside
          className={`shrink-0 border-l flex flex-col transition-all duration-200 no-print ${
            sidebarCollapsed ? 'w-[70px]' : 'w-[260px]'
          } ${
            isBento
              ? 'bg-[#111827]/85 backdrop-blur-md border-white/[0.08] text-[#9CA3AF]'
              : 'border-slate-200 dark:border-white/[0.08]'
          }`}
          style={
            !isBento && settings.themeMode === 'light'
              ? { backgroundColor: settings.menuBg, opacity: settings.menuGlassOpacity }
              : undefined
          }
        >
          <div className={`px-4 pt-4 pb-2 flex items-center justify-between ${sidebarCollapsed ? 'px-2' : ''}`}>
            {!sidebarCollapsed && (
              <span className="text-[11px] font-bold tracking-wider text-[#9CA3AF]">
                القائمة الرئيسية
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="p-1.5 rounded-lg hover:bg-white/[0.08] cursor-pointer text-[#9CA3AF] hover:text-[#F59E0B] mx-auto"
              title={sidebarCollapsed ? 'توسيع القائمة' : 'طي القائمة'}
            >
              {sidebarCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab?.route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => openOrFocusTab(item.route, item.label)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-[13px] font-bold transition-all cursor-pointer ${
                    sidebarCollapsed ? 'justify-center px-2' : 'justify-start'
                  } ${
                    isBento
                      ? isActive
                        ? 'v1-nav-active'
                        : 'text-[#9CA3AF] v1-nav-item'
                      : isActive
                      ? 'text-white shadow-sm'
                      : 'text-slate-700 dark:text-[#9CA3AF] hover:bg-slate-200/60 dark:hover:bg-white/[0.06]'
                  }`}
                  style={
                    !isBento && isActive
                      ? { backgroundColor: settings.menuBtnActive, color: '#FFFFFF' }
                      : undefined
                  }
                  title={item.label}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate flex-1 text-right">{item.label}</span>}
                  {!sidebarCollapsed && item.route === 'shortages' && shortagesCount > 0 && (
                    <span className="bg-[#EF4444] text-white px-2 py-0.5 rounded-md text-[10px] font-mono-num font-black">
                      {shortagesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Permanent Support Branding in Sidebar */}
          <div className="p-3 border-t border-slate-200/70 dark:border-white/[0.08] text-center space-y-1.5">
            {!sidebarCollapsed && (
              <>
                <div className={`text-[11px] font-bold ${isBento ? 'text-[#F3F4F6]' : 'text-slate-700 dark:text-slate-300'}`}>
                  تصميم وتنفيذ: م/ وائل الجمال
                </div>
                <div className="text-[11px] font-mono-num font-bold text-[#F59E0B]">
                  الدعم الفني: 01222355769
                </div>
              </>
            )}
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className={`w-full py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                isBento
                  ? 'bg-[#10B981]/15 hover:bg-[#10B981]/25 text-[#10B981] border border-[#10B981]/30'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
              title="الدعم الفني"
            >
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span>الدعم الفني</span>}
            </button>
          </div>
        </aside>

        {/* MDI Tabbed Content Area */}
        <div className={`flex-1 flex flex-col overflow-hidden ${isBento ? 'bg-[#090D16]/50' : ''}`}>
          {/* MDI Switchable Tabs Bar (44px, rounded pills, glowing amber active) */}
          <div
            className={`h-[44px] shrink-0 border-b px-4 flex items-center gap-2 overflow-x-auto no-print ${
              isBento
                ? 'bg-[#111827] border-white/[0.08]'
                : 'bg-slate-100/80 dark:bg-[#111827] border-slate-200 dark:border-white/[0.08]'
            }`}
          >
            {tabs.map((tab) => {
              const active = tab.id === activeTab?.id;
              return (
                <div
                  key={tab.id}
                  onClick={() => setActiveTabId(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 transition-all border ${
                    isBento
                      ? active
                        ? 'v1-tab-active'
                        : 'bg-[#1F2937] text-[#9CA3AF] border-white/[0.08] hover:text-[#F3F4F6]'
                      : active
                      ? 'bg-white dark:bg-[#F59E0B] text-blue-900 dark:text-[#090D16] border-slate-200 dark:border-[#F59E0B]'
                      : 'bg-transparent text-slate-500 border-transparent hover:bg-slate-200/60'
                  }`}
                >
                  <span className="whitespace-nowrap">{tab.title}</span>
                  {tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        closeTab(tab.id);
                      }}
                      className={`p-0.5 rounded cursor-pointer ${
                        active && isBento ? 'hover:bg-black/15 text-[#090D16]' : 'hover:bg-rose-500/20 hover:text-rose-400'
                      }`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => openOrFocusTab('pos', 'نقطة البيع', true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap border transition-colors ${
                isBento
                  ? 'bg-[#F59E0B]/10 hover:bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30'
                  : 'bg-teal-600/15 hover:bg-teal-600/25 text-teal-700 border-teal-600/20'
              }`}
              title="فتح نافذة مبيعات إضافية"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>مبيعات +</span>
            </button>
          </div>

          {/* Active Workspace View */}
          <main className="flex-1 overflow-y-auto">
            {activeTab?.route === 'dashboard' && (
              <DashboardView
                settings={settings}
                products={state.products}
                invoices={state.invoices}
                partners={state.partners}
                installments={state.installments}
                userRole={currentUser.role}
                onNavigate={openOrFocusTab}
                onSwitchStyle={(style) => {
                  store.updateSettings({
                    workspaceStyle: style,
                    themeMode: style === 'bento' ? 'dark' : 'light',
                  });
                  notify(
                    `تم التبديل إلى نمط: ${
                      style === 'fluent'
                        ? 'Modern Fluent ERP'
                        : style === 'touch'
                        ? 'Touch-First Smart Retail'
                        : 'Executive Dark & Gold Bento'
                    }`
                  );
                }}
              />
            )}

            {(activeTab?.route === 'pos' || activeTab?.route === 'purchases') && (
              <PosView
                key={activeTab.id}
                mode={activeTab.route === 'purchases' ? 'purchase' : 'sale'}
                settings={settings}
                products={state.products}
                partners={state.partners}
                invoices={state.invoices}
                suspendedInvoices={state.suspendedInvoices}
                storeVouchers={state.storeVouchers}
                nextInvoiceNumber={state.nextInvoiceNumber}
                currentUser={currentUser}
                activeShift={activeShift}
                pendingProductToAdd={pendingProductForPos}
                onClearPendingProduct={() => setPendingProductForPos(null)}
                onCommitInvoice={store.commitInvoice}
                onSoftDeleteInvoice={store.softDeleteInvoice}
                onSuspendInvoice={store.suspendInvoice}
                onRemoveSuspended={store.removeSuspendedInvoice}
                onSaveAutoDraft={store.savePosAutoDraft}
                onSavePartner={store.savePartner}
                onSaveProduct={store.saveProduct}
                onCreateInstallment={store.createInstallmentPlan}
                onRedeemVoucher={store.redeemStoreVoucher}
                onPrint={setPrintPayload}
                onAddAudit={(action, details) => store.addAuditLog(action, details, 'warning')}
                notify={notify}
              />
            )}

            {(activeTab?.route === 'inventory' ||
              activeTab?.route === 'bundles' ||
              activeTab?.route === 'barcodes' ||
              activeTab?.route === 'shortages' ||
              activeTab?.route === 'stocktake') && (
              <InventoryView
                tabMode={activeTab.route}
                settings={settings}
                products={state.products}
                userRole={currentUser.role}
                onSaveProduct={store.saveProduct}
                onDeleteProduct={store.deleteProduct}
                onUpdateStockCount={store.updateStockCount}
                onPrint={setPrintPayload}
              />
            )}

            {activeTab?.route === 'installments' && (
              <InstallmentsView
                settings={settings}
                installments={state.installments}
                onPayInstallment={store.payInstallment}
                onPrint={setPrintPayload}
              />
            )}

            {(activeTab?.route === 'customers' ||
              activeTab?.route === 'suppliers' ||
              activeTab?.route === 'vouchers' ||
              activeTab?.route === 'expenses') && (
              <PartnersView
                mode={activeTab.route}
                settings={settings}
                partners={state.partners}
                vouchers={state.vouchers}
                expenses={state.expenses}
                currentUser={currentUser}
                onSavePartner={store.savePartner}
                onAddVoucher={store.addVoucher}
                onAddExpense={store.addExpense}
              />
            )}

            {(activeTab?.route === 'shifts' ||
              activeTab?.route === 'reports' ||
              activeTab?.route === 'audit') && (
              <ShiftsAndReportsView
                mode={activeTab.route}
                settings={settings}
                shifts={state.shifts}
                invoices={state.invoices}
                expenses={state.expenses}
                auditLogs={state.auditLogs}
                activeShift={activeShift}
                userRole={currentUser.role}
                onOpenShift={store.openShift}
                onCloseShift={store.closeShift}
                onPrint={setPrintPayload}
              />
            )}

            {activeTab?.route === 'settings' && (
              currentUser.role === 'admin' ? (
                <SettingsView
                  settings={settings}
                  backups={state.backups}
                  onLivePreview={(next) => store.updateSettings(next)}
                  onApplyAndSave={store.replaceSettings}
                  onCreateBackup={() => store.createBackup('نسخة يدوية')}
                  onRestoreBackup={store.restoreBackup}
                />
              ) : (
                <div className="p-10 max-w-md mx-auto text-center">
                  <div className="bg-[#111827] border border-white/[0.08] rounded-2xl p-8">
                    <Lock className="w-10 h-10 mx-auto text-rose-500 mb-2" />
                    <div className="font-extrabold">الإعدادات مخصصة للمدير فقط</div>
                  </div>
                </div>
              )
            )}
          </main>

          {/* Permanent Status & Branding Footer (Variation 1: 36px, #111827) */}
          <footer
            className={`h-[36px] shrink-0 border-t px-5 flex items-center justify-between text-[11px] no-print ${
              isBento
                ? 'bg-[#111827] border-white/[0.08] text-[#9CA3AF]'
                : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="font-bold text-[#F3F4F6]">تصميم وتنفيذ: م/ وائل الجمال</span>
              <span aria-hidden="true">·</span>
              <a
                href="https://wa.me/201222355769"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#10B981] font-bold hover:underline inline-flex items-center gap-1"
              >
                <MessageCircle className="w-3 h-3" />
                <span>الدعم الفني: 01222355769</span>
              </a>
            </div>
            <div className="hidden sm:flex items-center gap-2 font-mono-num">
              <span>{settings.storeName}</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-12 left-1/2 -translate-x-1/2 z-[70] px-5 py-2.5 rounded-xl shadow-2xl text-xs font-extrabold text-white animate-fade-scale no-print ${
            toast.type === 'error'
              ? 'bg-rose-600'
              : toast.type === 'warning'
              ? 'bg-amber-600'
              : toast.type === 'info'
              ? 'bg-blue-800'
              : 'bg-emerald-600'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* User Role Switcher Modal */}
      {userSwitchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 no-print"
          onClick={() => setUserSwitchOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#111827] text-[#F3F4F6] rounded-2xl border border-white/10 p-5 space-y-3 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-extrabold">تبديل المستخدم والصلاحية</h3>
            <p className="text-xs text-[#9CA3AF]">
              المدير (1234): صلاحيات كاملة · الكاشير (0000): بيع وطباعة فقط
            </p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="أدخل الرقم السري (PIN)"
              className="w-full p-2.5 rounded-xl bg-[#1F2937] border border-white/10 text-[#F3F4F6] font-mono-num text-sm outline-none focus:border-[#F59E0B]"
            />
            <div className="grid grid-cols-2 gap-2">
              {state.users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    if (pinInput && pinInput !== u.pin) {
                      notify('الرقم السري غير صحيح', 'error');
                      return;
                    }
                    setCurrentUser(u);
                    setPinInput('');
                    setUserSwitchOpen(false);
                    notify(`تم الدخول بحساب: ${u.name} (${u.role === 'admin' ? 'مدير' : 'كاشير'})`);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#090D16] text-xs font-extrabold cursor-pointer transition-colors"
                >
                  <div>{u.name}</div>
                  <div className="text-[10px] opacity-80">{u.role === 'admin' ? 'مدير' : 'كاشير'}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        products={state.products}
        onNavigate={(route, title) => openOrFocusTab(route, title)}
        onSelectProductForPos={(prod) => {
          setPendingProductForPos(prod);
          openOrFocusTab('pos', 'نقطة البيع 1');
        }}
      />
      <PrintPreviewModal
        payload={printPayload}
        settings={settings}
        onClose={() => setPrintPayload(null)}
      />
      <ActivationModal
        open={activationOpen}
        onClose={() => setActivationOpen(false)}
        license={license}
        onActivate={store.activateLicense}
        notify={notify}
      />
      <SupportModal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        logoUrl={settings.logoUrl}
      />
    </div>
  );
}
