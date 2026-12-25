import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ClipboardList,
  Menu,
  Printer,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import {
  AppSettings,
  DemoScenario,
  LabelPreviewData,
  Marketplace,
  MatrixTint,
  NavTab,
  Order,
  OrderStatus,
  PrintJob,
  ShiftNote,
  ShipmentState,
} from './types';
import {
  INITIAL_LABEL_ROLL,
  INITIAL_NOTES,
  INITIAL_ORDERS,
  INITIAL_PRINT_JOBS,
  INITIAL_SETTINGS,
  INITIAL_SHIPMENT,
  formatRub,
} from './data/demoData';
import { BrandLogo } from './components/BrandLogo';
import { OrdersView } from './components/OrdersView';
import { ShipmentsView } from './components/ShipmentsView';
import { PrintQueueView } from './components/PrintQueueView';
import { SettingsView } from './components/SettingsView';
import { OrderDetailDrawer } from './components/OrderDetailDrawer';
import { LabelPreviewModal } from './components/LabelPreviewModal';
import { MarkingModal } from './components/MarkingModal';
import { MatrixClockWidget } from './components/MatrixClockWidget';
import {
  DayProgressWidget,
  DropoffCountdownWidget,
  LabelRollWidget,
  ShiftNotesWidget,
} from './components/SidebarWidgets';

const STORAGE_KEY = 'shtrih_workspace_v3';

interface PersistedState {
  orders: Order[];
  printJobs: PrintJob[];
  shipment: ShipmentState;
  settings: AppSettings;
  matrixTint: MatrixTint;
  labelRollRemaining: number;
  notes: ShiftNote[];
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        orders: INITIAL_ORDERS,
        printJobs: INITIAL_PRINT_JOBS,
        shipment: INITIAL_SHIPMENT,
        settings: INITIAL_SETTINGS,
        matrixTint: 'mint',
        labelRollRemaining: INITIAL_LABEL_ROLL.remaining,
        notes: INITIAL_NOTES,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_ORDERS,
      printJobs: Array.isArray(parsed.printJobs)
        ? parsed.printJobs
        : INITIAL_PRINT_JOBS,
      shipment: parsed.shipment
        ? { ...INITIAL_SHIPMENT, ...parsed.shipment }
        : INITIAL_SHIPMENT,
      settings: parsed.settings
        ? { ...INITIAL_SETTINGS, ...parsed.settings }
        : INITIAL_SETTINGS,
      matrixTint:
        parsed.matrixTint === 'cyan' ||
        parsed.matrixTint === 'amber' ||
        parsed.matrixTint === 'mint'
          ? parsed.matrixTint
          : 'mint',
      labelRollRemaining:
        typeof parsed.labelRollRemaining === 'number'
          ? parsed.labelRollRemaining
          : INITIAL_LABEL_ROLL.remaining,
      notes: Array.isArray(parsed.notes) ? parsed.notes : INITIAL_NOTES,
    };
  } catch {
    return {
      orders: INITIAL_ORDERS,
      printJobs: INITIAL_PRINT_JOBS,
      shipment: INITIAL_SHIPMENT,
      settings: INITIAL_SETTINGS,
      matrixTint: 'mint',
      labelRollRemaining: INITIAL_LABEL_ROLL.remaining,
      notes: INITIAL_NOTES,
    };
  }
}

function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [printJobs, setPrintJobs] = useState<PrintJob[]>(initial.printJobs);
  const [shipment, setShipment] = useState<ShipmentState>(initial.shipment);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);
  const [matrixTint, setMatrixTint] = useState<MatrixTint>(initial.matrixTint);
  const [labelRollRemaining, setLabelRollRemaining] = useState<number>(
    initial.labelRollRemaining
  );
  const [notes, setNotes] = useState<ShiftNote[]>(initial.notes);

  const [activeTab, setActiveTab] = useState<NavTab>('orders');
  const [scenario, setScenario] = useState<DemoScenario>('normal');
  const [searchQuery, setSearchQuery] = useState('');
  const [marketplaceFilter, setMarketplaceFilter] = useState<'all' | Marketplace>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [markingOrderId, setMarkingOrderId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [labelPreview, setLabelPreview] = useState<LabelPreviewData | null>(null);
  const [ozonActOpen, setOzonActOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [toast, setToast] = useState<{
    id: number;
    text: string;
    tone: 'ok' | 'warn';
  } | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const printerOff = scenario === 'printer_off';

  const showToast = useCallback((text: string, tone: 'ok' | 'warn' = 'ok') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        orders,
        printJobs,
        shipment,
        settings,
        matrixTint,
        labelRollRemaining,
        notes,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [orders, printJobs, shipment, settings, matrixTint, labelRollRemaining, notes]);

  const consumeLabels = useCallback((count: number) => {
    setLabelRollRemaining((prev) => Math.max(0, prev - count));
  }, []);

  const handleCycleTint = useCallback(() => {
    setMatrixTint((prev) =>
      prev === 'mint' ? 'cyan' : prev === 'cyan' ? 'amber' : 'mint'
    );
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setActiveTab('orders');
        window.setTimeout(() => searchInputRef.current?.focus(), 40);
      } else if (e.key === 'Escape') {
        setLabelPreview(null);
        setMarkingOrderId(null);
        setActiveOrderId(null);
        setOzonActOpen(false);
        setSettingsOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) ?? null,
    [orders, activeOrderId]
  );

  const markingOrder = useMemo(
    () => orders.find((o) => o.id === markingOrderId) ?? null,
    [orders, markingOrderId]
  );

  const attentionOrdersCount = useMemo(
    () =>
      scenario === 'empty'
        ? 0
        : orders.filter(
            (o) =>
              o.status === 'new' ||
              o.status === 'ready' ||
              o.status === 'needs_review'
          ).length,
    [orders, scenario]
  );

  const pendingPrintCount = useMemo(
    () =>
      printJobs.filter((j) => j.status === 'waiting' || j.status === 'check')
        .length,
    [printJobs]
  );

  const handleScenarioChange = (next: DemoScenario) => {
    setScenario(next);
    setSelectedIds([]);
    if (next !== 'normal') {
      setActiveTab('orders');
      setStatusFilter('all');
      setMarketplaceFilter('all');
    }
    showToast(
      next === 'normal'
        ? 'Обычный режим'
        : next === 'printer_off'
          ? 'Включён сбой: принтер выключен'
          : 'Сценарий переключён'
    );
  };

  const handleRetrySync = () => {
    setSyncing(true);
    window.setTimeout(() => {
      setSyncing(false);
      if (scenario === 'offline' || scenario === 'api_error' || scenario === 'loading') {
        setScenario('normal');
        showToast('Заказы обновлены');
      } else if (scenario === 'empty') {
        showToast('Новых заказов нет');
      } else {
        setSettings((prev) => ({
          ...prev,
          wbLastSync: 'только что',
          ozonLastSync: 'только что',
        }));
        showToast('Всё актуально');
      }
    }, 450);
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleTogglePacked = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextPacked = !o.isPacked;
        return {
          ...o,
          isPacked: nextPacked,
          status:
            o.status === 'new' && nextPacked
              ? 'ready'
              : o.status === 'ready' && !nextPacked
                ? 'new'
                : o.status,
        };
      })
    );
  };

  const buildOrderLabelPreview = (order: Order): LabelPreviewData => ({
    title: order.items[0]?.name ?? 'Товар',
    subtitle:
      order.items.length > 1
        ? `Позиций: ${order.items.length}`
        : order.items[0]?.variant ?? '',
    marketplace: order.marketplace,
    kind: 'order_label',
    barcode: order.barcode,
    externalId: order.externalId,
    sortCode: order.sortCode,
    sku: order.items[0]?.sku,
    qty: order.quantity,
    labelSize: order.marketplace === 'ozon' ? '75x120' : settings.labelSize,
    warehouse: order.warehouse,
    deadlineLabel: order.deadlineLabel,
  });

  const enqueuePrintForOrders = (targetOrders: Order[]) => {
    const blocked = targetOrders.filter((o) => o.status === 'needs_review');
    const printable = targetOrders.filter((o) => o.status !== 'needs_review');

    if (blocked.length > 0 && printable.length === 0) {
      setMarkingOrderId(blocked[0].id);
      return;
    }

    const time = nowTimeLabel();
    const newJobs: PrintJob[] = printable.map((o, idx) => ({
      id: `job-${Date.now()}-${idx}`,
      orderId: o.id,
      title: o.externalId,
      subtitle: `${o.items[0]?.name ?? 'Товар'} · ${o.quantity} шт.`,
      marketplace: o.marketplace,
      kind: 'order_label',
      labelSize: o.marketplace === 'ozon' ? '75x120' : settings.labelSize,
      status: printerOff ? 'waiting' : 'sent',
      copies: 1,
      createdAt: time,
      barcode: o.barcode,
      sortCode: o.sortCode,
      errorNote: printerOff ? 'Принтер выключен' : undefined,
    }));

    setPrintJobs((prev) => [...newJobs, ...prev]);

    if (!printerOff) {
      consumeLabels(printable.length);
      const printableIds = new Set(printable.map((o) => o.id));
      setOrders((prev) =>
        prev.map((o) =>
          printableIds.has(o.id)
            ? {
                ...o,
                isPacked: true,
                status: 'printed',
                marketplaceStatus: 'Готово к сдаче',
                printedAt: `Сегодня, ${time}`,
              }
            : o
        )
      );
      showToast(
        printable.length === 1
          ? `Отправлено на печать: ${printable[0].externalId}`
          : `Отправлено на печать: ${printable.length}`
      );
    } else {
      showToast(`Добавлено в очередь: ${printable.length}`, 'warn');
    }

    if (blocked.length > 0) {
      showToast(`Нужен код: ${blocked[0].externalId}`, 'warn');
    }
    setSelectedIds([]);
  };

  const handleBatchMarkPacked = (ids: string[]) => {
    const idSet = new Set(ids);
    setOrders((prev) =>
      prev.map((o) =>
        idSet.has(o.id) && o.status !== 'needs_review'
          ? {
              ...o,
              isPacked: true,
              status: o.status === 'new' ? 'ready' : o.status,
            }
          : o
      )
    );
    setSelectedIds([]);
    showToast(`Упаковано: ${ids.length}`);
  };

  const handleResolveMarking = (
    orderId: string,
    markingCode: string,
    certNote: string
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'ready',
              isPacked: true,
              requiresMarking: false,
              markingCode,
              certificateNote: certNote,
              marketplaceStatus: 'Ждёт печати',
              issueTitle: undefined,
              issueDescription: undefined,
            }
          : o
      )
    );
    setPrintJobs((prev) =>
      prev.map((j) =>
        j.orderId === orderId && j.status === 'check'
          ? { ...j, status: 'waiting', errorNote: undefined }
          : j
      )
    );
    setMarkingOrderId(null);
    if (scenario === 'marking') {
      setScenario('normal');
    }
    showToast('Код сохранён — можно печатать');
  };

  const handleTestPrint = () => {
    const time = nowTimeLabel();
    const job: PrintJob = {
      id: `job-test-${Date.now()}`,
      title: 'Тест принтера',
      subtitle: settings.printerName,
      marketplace: 'system',
      kind: 'test',
      labelSize: settings.labelSize,
      status: printerOff ? 'waiting' : 'done',
      copies: 1,
      createdAt: time,
      barcode: '9900112233445',
      sortCode: 'ТЕСТ',
    };
    setPrintJobs((prev) => [job, ...prev]);
    if (!printerOff) {
      consumeLabels(1);
    }
    showToast(
      printerOff ? 'В очереди — включите принтер' : 'Тестовая этикетка отправлена',
      printerOff ? 'warn' : 'ok'
    );
  };

  const handleReprintJob = (job: PrintJob) => {
    const time = nowTimeLabel();
    const copyJob: PrintJob = {
      ...job,
      id: `job-reprint-${Date.now()}`,
      createdAt: time,
      status: printerOff ? 'waiting' : 'sent',
      errorNote: printerOff ? 'Принтер выключен' : undefined,
    };
    setPrintJobs((prev) => [copyJob, ...prev]);
    if (!printerOff) {
      consumeLabels(job.copies || 1);
    }
    showToast(
      printerOff ? 'Добавлено в очередь' : `Ещё раз: ${job.title}`,
      printerOff ? 'warn' : 'ok'
    );
  };

  const handleTurnOnPrinter = () => {
    setScenario('normal');
    showToast('Принтер готов');
  };

  const handleFlushWaitingJobs = () => {
    let flushed = 0;
    const printedOrderIds = new Set<string>();
    const time = nowTimeLabel();

    setPrintJobs((prev) =>
      prev.map((j) => {
        if (j.status === 'waiting') {
          flushed += 1;
          if (j.orderId) printedOrderIds.add(j.orderId);
          return { ...j, status: 'sent', errorNote: undefined };
        }
        return j;
      })
    );

    if (printedOrderIds.size > 0) {
      setOrders((prev) =>
        prev.map((o) =>
          printedOrderIds.has(o.id)
            ? { ...o, status: 'printed', isPacked: true, printedAt: `Сегодня, ${time}` }
            : o
        )
      );
    }

    if (flushed > 0) {
      consumeLabels(flushed);
      showToast(`Отправлено: ${flushed}`);
    }
  };

  const handlePrintWbBoxLabel = () => {
    const time = nowTimeLabel();
    const boxJob: PrintJob = {
      id: `job-box-${Date.now()}`,
      title: `Коробка ${shipment.wbSupplyId}`,
      subtitle: 'Этикетка для ПВЗ WB',
      marketplace: 'wb',
      kind: 'wb_box',
      labelSize: '100x150',
      status: printerOff ? 'waiting' : 'done',
      copies: 1,
      createdAt: time,
      barcode: '4609912840192',
      sortCode: 'КОРОБ 1',
    };
    setPrintJobs((prev) => [boxJob, ...prev]);
    if (!printerOff) {
      consumeLabels(1);
      setShipment((prev) => ({ ...prev, wbBoxPrinted: true }));
      showToast('Этикетка коробки отправлена');
    } else {
      showToast('В очереди — включите принтер', 'warn');
    }
  };

  const handlePreviewWbBoxLabel = () => {
    setLabelPreview({
      title: `Коробка ${shipment.wbSupplyId}`,
      subtitle: shipment.wbDropoffPoint,
      marketplace: 'wb',
      kind: 'wb_box',
      barcode: '4609912840192',
      externalId: shipment.wbBoxCode,
      sortCode: 'КОРОБ 1',
      labelSize: '100x150',
      warehouse: settings.warehouse,
    });
  };

  const handleCloseWbSupply = () => {
    setShipment((prev) => ({ ...prev, wbClosed: true }));
    showToast('Коробка WB готова к сдаче');
  };

  const handleConfirmOzonHandover = () => {
    setShipment((prev) => ({ ...prev, ozonActPrepared: true, ozonConfirmed: true }));
    showToast('Посылки Ozon готовы к сдаче');
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleCheckConnection = (target: 'wb' | 'ozon') => {
    if (target === 'wb' && scenario === 'api_error') {
      showToast('WB не отвечает — обновите ключ', 'warn');
      return;
    }
    showToast(target === 'wb' ? 'WB подключён' : 'Ozon подключён');
  };

  const handleResetDemoData = () => {
    setOrders(INITIAL_ORDERS);
    setPrintJobs(INITIAL_PRINT_JOBS);
    setShipment(INITIAL_SHIPMENT);
    setSettings(INITIAL_SETTINGS);
    setMatrixTint('mint');
    setLabelRollRemaining(INITIAL_LABEL_ROLL.remaining);
    setNotes(INITIAL_NOTES);
    setScenario('normal');
    setSelectedIds([]);
    setSearchQuery('');
    setMarketplaceFilter('all');
    setStatusFilter('all');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast('Данные сброшены');
  };

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    {
      id: 'orders',
      label: 'Заказы',
      icon: ClipboardList,
      badge: attentionOrdersCount > 0 ? attentionOrdersCount : undefined,
    },
    { id: 'shipments', label: 'Поставки', icon: Box },
    {
      id: 'print',
      label: 'Печать',
      icon: Printer,
      badge: pendingPrintCount > 0 ? pendingPrintCount : undefined,
    },
  ];

  const pageTitle =
    activeTab === 'orders'
      ? 'Заказы'
      : activeTab === 'shipments'
        ? 'Поставки'
        : 'Печать';

  const ozonOrders = useMemo(
    () => orders.filter((o) => o.marketplace === 'ozon'),
    [orders]
  );

  return (
    <div className="flex min-h-screen bg-[#0B0F17] text-[#E6ECF5]">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#06090F]/75 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Compact Sidebar (224px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[224px] shrink-0 flex-col border-r border-[#232D42] bg-[#0E131E] transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#232D42] px-4">
          <BrandLogo />
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded p-1 text-[#93A1B8] hover:bg-[#182032] lg:hidden"
            aria-label="Закрыть меню"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="shrink-0 space-y-0.5 p-2.5" aria-label="Навигация">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#161E2F] text-[#E6ECF5]'
                    : 'text-[#93A1B8] hover:bg-[#121826] hover:text-[#E6ECF5]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#22E5A8]' : 'text-[#66758F]'
                    }`}
                  />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-[#22E5A8]' : 'text-[#66758F]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Scrollable Matrix Widgets Stack (starts right below nav) */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-2.5 pb-2.5 pt-1">
          <MatrixClockWidget tint={matrixTint} onCycleTint={handleCycleTint} />
          <DayProgressWidget
            orders={scenario === 'empty' ? [] : orders}
            tint={matrixTint}
            onShowRemaining={() => {
              setActiveTab('orders');
              setStatusFilter('ready');
              setMobileNavOpen(false);
            }}
          />
          <DropoffCountdownWidget
            tint={matrixTint}
            onOpenShipments={() => {
              setActiveTab('shipments');
              setMobileNavOpen(false);
            }}
          />
          <LabelRollWidget
            remaining={labelRollRemaining}
            capacity={INITIAL_LABEL_ROLL.capacity}
            tint={matrixTint}
            onRefill={() => {
              setLabelRollRemaining(INITIAL_LABEL_ROLL.capacity);
              showToast('Загружен новый рулон (500 шт.)');
            }}
          />
          <ShiftNotesWidget
            notes={notes}
            tint={matrixTint}
            onAddNote={(text) =>
              setNotes((prev) => [
                ...prev,
                { id: `note-${Date.now()}`, text, done: false },
              ])
            }
            onToggleNote={(id) =>
              setNotes((prev) =>
                prev.map((n) => (n.id === id ? { ...n, done: !n.done } : n))
              )
            }
            onDeleteNote={(id) =>
              setNotes((prev) => prev.filter((n) => n.id !== id))
            }
          />
        </div>

        {/* Bottom footer: Settings button + Printer state */}
        <div className="space-y-1 border-t border-[#232D42] p-2.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setSettingsOpen(true);
              setMobileNavOpen(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[#93A1B8] transition-colors hover:bg-[#161E2F] hover:text-[#E6ECF5]"
          >
            <Settings className="h-4 w-4 shrink-0 text-[#66758F]" />
            Настройки
          </button>

          <div
            className={`flex items-center gap-2 px-2.5 py-1.5 font-medium ${
              printerOff ? 'text-[#F87171]' : 'text-[#93A1B8]'
            }`}
          >
            {printerOff ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Принтер выкл.
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22E5A8]" />
                Принтер готов
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Full-width compact workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-4 border-b border-[#232D42] bg-[#0B0F17]/95 px-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#232D42] text-[#E6ECF5] hover:bg-[#161E2F] lg:hidden"
              aria-label="Открыть меню"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate font-display text-base font-bold text-[#E6ECF5]">
              {pageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeTab === 'orders' && (
              <button
                type="button"
                onClick={handleRetrySync}
                disabled={syncing}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#22E5A8] px-3 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7] disabled:opacity-70 whitespace-nowrap"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                Обновить
              </button>
            )}
            {activeTab === 'print' && (
              <button
                type="button"
                onClick={handleTestPrint}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#22E5A8] px-3 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                Тест
              </button>
            )}
            {activeTab === 'shipments' && (
              <button
                type="button"
                onClick={handlePreviewWbBoxLabel}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#22E5A8] px-3 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                Этикетка коробки
              </button>
            )}
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-4">
          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              scenario={scenario}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              marketplaceFilter={marketplaceFilter}
              onMarketplaceFilterChange={setMarketplaceFilter}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onSelectAllVisible={setSelectedIds}
              onClearSelection={() => setSelectedIds([])}
              onOpenOrder={(o) => setActiveOrderId(o.id)}
              onPrintOrder={(o) => enqueuePrintForOrders([o])}
              onBatchPrint={enqueuePrintForOrders}
              onBatchMarkPacked={handleBatchMarkPacked}
              onOpenMarking={(o) => setMarkingOrderId(o.id)}
              onRetrySync={handleRetrySync}
              onTurnOnPrinter={handleTurnOnPrinter}
              onGoToSettings={() => setSettingsOpen(true)}
              searchInputRef={searchInputRef}
            />
          )}

          {activeTab === 'shipments' && (
            <ShipmentsView
              orders={orders}
              shipment={shipment}
              printerOff={printerOff}
              onToggleWbChecklist={(key) =>
                setShipment((prev) => ({
                  ...prev,
                  wbChecklist: {
                    ...prev.wbChecklist,
                    [key]: !prev.wbChecklist[key],
                  },
                }))
              }
              onPrintWbBoxLabel={handlePrintWbBoxLabel}
              onPreviewWbBoxLabel={handlePreviewWbBoxLabel}
              onCloseWbSupply={handleCloseWbSupply}
              onToggleOrderPacked={handleTogglePacked}
              onPrintOrder={(o) => enqueuePrintForOrders([o])}
              onPreviewOzonAct={() => {
                setShipment((prev) => ({ ...prev, ozonActPrepared: true }));
                setOzonActOpen(true);
              }}
              onConfirmOzonHandover={handleConfirmOzonHandover}
            />
          )}

          {activeTab === 'print' && (
            <PrintQueueView
              jobs={printJobs}
              settings={settings}
              printerOff={printerOff}
              onToggleAutoPrint={() => {
                const next = !settings.autoPrint;
                handleUpdateSettings({ autoPrint: next });
                showToast(next ? 'Будет печатать сразу' : 'Печать вручную');
              }}
              onTestPrint={handleTestPrint}
              onReprintJob={handleReprintJob}
              onFlushWaitingJobs={handleFlushWaitingJobs}
              onTurnOnPrinter={handleTurnOnPrinter}
              onPreviewJob={(job) =>
                setLabelPreview({
                  title: job.title,
                  subtitle: job.subtitle,
                  marketplace: job.marketplace ?? 'system',
                  kind: job.kind,
                  barcode: job.barcode,
                  externalId: job.title,
                  sortCode: job.sortCode ?? 'ТЕСТ',
                  labelSize: job.labelSize,
                  warehouse: settings.warehouse,
                })
              }
              onOpenMarkingFromJob={(orderId) => setMarkingOrderId(orderId)}
            />
          )}

        </main>
      </div>

      <SettingsView
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        scenario={scenario}
        apiErrorActive={scenario === 'api_error'}
        onUpdateSettings={handleUpdateSettings}
        onCheckConnection={handleCheckConnection}
        onScenarioChange={handleScenarioChange}
        onResetDemoData={handleResetDemoData}
        onTestPrint={handleTestPrint}
      />

      <OrderDetailDrawer
        order={activeOrder}
        printerOff={printerOff}
        onClose={() => setActiveOrderId(null)}
        onTogglePacked={handleTogglePacked}
        onPrintOrder={(o) => enqueuePrintForOrders([o])}
        onPreviewLabel={(o) => setLabelPreview(buildOrderLabelPreview(o))}
        onOpenMarking={(o) => setMarkingOrderId(o.id)}
      />

      <MarkingModal
        key={markingOrderId ?? 'marking-closed'}
        order={markingOrder}
        onClose={() => setMarkingOrderId(null)}
        onResolve={handleResolveMarking}
      />

      <LabelPreviewModal
        data={labelPreview}
        printerOff={printerOff}
        onClose={() => setLabelPreview(null)}
        onPrint={(data) => {
          if (data.kind === 'wb_box') {
            handlePrintWbBoxLabel();
          } else if (data.kind === 'test') {
            handleTestPrint();
          } else {
            const match = orders.find((o) => o.externalId === data.externalId);
            if (match) {
              enqueuePrintForOrders([match]);
            }
          }
          setLabelPreview(null);
        }}
      />

      {ozonActOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06090F]/80 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ozon-act-title"
          onClick={() => setOzonActOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#232D42] bg-[#121826] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#232D42] px-4 py-3">
              <h2
                id="ozon-act-title"
                className="font-display text-base font-semibold text-[#E6ECF5]"
              >
                Лист сдачи Ozon
              </h2>
              <button
                type="button"
                onClick={() => setOzonActOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A1B8] hover:bg-[#182032] hover:text-[#E6ECF5]"
                aria-label="Закрыть"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4">
              <div className="rounded-lg bg-[#F7F9FC] p-4 text-[#0B0F17]">
                <div className="flex items-center justify-between border-b border-[#0B0F17] pb-2 text-xs font-bold">
                  <span>{shipment.ozonDropoffPoint}</span>
                  <span>{shipment.ozonHandoverTime}</span>
                </div>
                <table className="mt-3 w-full text-left text-xs">
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {ozonOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-1.5 font-mono font-medium">{o.externalId}</td>
                        <td className="py-1.5 pr-2">
                          {o.items[0]?.name} ({o.quantity} шт.)
                        </td>
                        <td className="py-1.5 text-right font-mono tabular-nums">
                          {formatRub(o.totalRub)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-3 flex justify-between border-t border-[#0B0F17] pt-2 text-xs font-bold">
                  <span>Посылок: {ozonOrders.length}</span>
                  <span className="font-mono tabular-nums">
                    {formatRub(ozonOrders.reduce((s, o) => s + o.totalRub, 0))}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#232D42] px-4 py-3">
              <button
                type="button"
                onClick={() => setOzonActOpen(false)}
                className="h-8 rounded-lg border border-[#232D42] px-3.5 text-xs font-medium text-[#E6ECF5] hover:bg-[#182032]"
              >
                Закрыть
              </button>
              <button
                type="button"
                onClick={() => {
                  handleConfirmOzonHandover();
                  setOzonActOpen(false);
                }}
                className="h-8 rounded-lg bg-[#22E5A8] px-3.5 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7]"
              >
                Готово к сдаче
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed right-4 top-14 z-50 flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium shadow-xl ${
            toast.tone === 'warn'
              ? 'border-[#F5B749]/40 bg-[#1B1710] text-[#FDE68A]'
              : 'border-[#22E5A8]/40 bg-[#0F1E1A] text-[#D1FAE5]'
          }`}
        >
          {toast.tone === 'warn' ? (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#F5B749]" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22E5A8]" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
