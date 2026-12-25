import React, { useMemo, useRef, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Inbox,
  KeyRound,
  PackageCheck,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  WifiOff,
  X,
} from 'lucide-react';
import { DemoScenario, Marketplace, Order, OrderStatus } from '../types';
import { formatRub, getStatusLabel } from '../data/demoData';
import { ProductThumb } from './ProductThumb';

interface OrdersViewProps {
  orders: Order[];
  scenario: DemoScenario;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  marketplaceFilter: 'all' | Marketplace;
  onMarketplaceFilterChange: (f: 'all' | Marketplace) => void;
  statusFilter: 'all' | OrderStatus;
  onStatusFilterChange: (f: 'all' | OrderStatus) => void;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onSelectAllVisible: (visibleIds: string[]) => void;
  onClearSelection: () => void;
  onOpenOrder: (order: Order) => void;
  onPrintOrder: (order: Order) => void;
  onBatchPrint: (orders: Order[]) => void;
  onBatchMarkPacked: (ids: string[]) => void;
  onOpenMarking: (order: Order) => void;
  onRetrySync: () => void;
  onTurnOnPrinter: () => void;
  onGoToSettings: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  scenario,
  searchQuery,
  onSearchChange,
  marketplaceFilter,
  onMarketplaceFilterChange,
  statusFilter,
  onStatusFilterChange,
  selectedIds,
  onToggleSelect,
  onSelectAllVisible,
  onClearSelection,
  onOpenOrder,
  onPrintOrder,
  onBatchPrint,
  onBatchMarkPacked,
  onOpenMarking,
  onRetrySync,
  onTurnOnPrinter,
  onGoToSettings,
  searchInputRef,
}) => {
  const selectAllRef = useRef<HTMLInputElement>(null);

  const counts = useMemo(() => {
    const src = scenario === 'empty' ? [] : orders;
    const byMarket =
      marketplaceFilter === 'all'
        ? src
        : src.filter((o) => o.marketplace === marketplaceFilter);
    return {
      all: byMarket.length,
      new: byMarket.filter((o) => o.status === 'new').length,
      ready: byMarket.filter((o) => o.status === 'ready').length,
      needs_review: byMarket.filter((o) => o.status === 'needs_review').length,
      printed: byMarket.filter(
        (o) => o.status === 'printed' || o.status === 'shipped'
      ).length,
    };
  }, [orders, scenario, marketplaceFilter]);

  const filteredOrders = useMemo(() => {
    if (scenario === 'empty') return [];
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (marketplaceFilter !== 'all' && order.marketplace !== marketplaceFilter) {
        return false;
      }
      if (statusFilter !== 'all') {
        if (statusFilter === 'printed') {
          if (order.status !== 'printed' && order.status !== 'shipped') return false;
        } else if (order.status !== statusFilter) {
          return false;
        }
      }
      if (q) {
        const hay = [
          order.externalId,
          order.barcode,
          ...order.items.map((i) => `${i.name} ${i.sku}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, scenario, marketplaceFilter, statusFilter, searchQuery]);

  const visibleIds = useMemo(
    () => filteredOrders.map((o) => o.id),
    [filteredOrders]
  );

  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const someVisibleSelected =
    visibleIds.some((id) => selectedIds.includes(id)) && !allVisibleSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  const selectedOrders = useMemo(
    () => orders.filter((o) => selectedIds.includes(o.id)),
    [orders, selectedIds]
  );

  const statusTabs: Array<{ value: 'all' | OrderStatus; label: string; count: number }> = [
    { value: 'all', label: 'Все', count: counts.all },
    { value: 'new', label: 'Новые', count: counts.new },
    { value: 'ready', label: 'К печати', count: counts.ready },
    { value: 'needs_review', label: 'Нужен код', count: counts.needs_review },
    { value: 'printed', label: 'Готово', count: counts.printed },
  ];

  const renderStatus = (order: Order) => {
    switch (order.status) {
      case 'new':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] whitespace-nowrap">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            {getStatusLabel(order.status)}
          </span>
        );
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#22E5A8] whitespace-nowrap">
            <PackageCheck className="h-3.5 w-3.5 shrink-0" />
            {getStatusLabel(order.status)}
          </span>
        );
      case 'needs_review':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F5B749] whitespace-nowrap">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            {getStatusLabel(order.status)}
          </span>
        );
      case 'printed':
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#93A1B8] whitespace-nowrap">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22E5A8]" />
            {getStatusLabel(order.status)}
          </span>
        );
    }
  };

  return (
    <div className="space-y-3 pb-16">
      {/* Narrow actionable alert banners only when something is wrong */}
      {scenario === 'offline' && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-[#F5B749]/35 bg-[#F5B749]/10 px-3.5 py-2.5 text-xs"
          role="alert"
        >
          <div className="flex items-center gap-2 text-[#E6ECF5]">
            <WifiOff className="h-4 w-4 shrink-0 text-[#F5B749]" />
            <span>Нет сети. Показаны последние заказы — печать работает.</span>
          </div>
          <button
            type="button"
            onClick={onRetrySync}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-[#F5B749]/50 bg-[#121826] px-2.5 font-medium text-[#E6ECF5] hover:bg-[#182032] whitespace-nowrap"
          >
            <RefreshCw className="h-3 w-3" />
            Повторить
          </button>
        </div>
      )}

      {scenario === 'api_error' && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-[#F87171]/35 bg-[#F87171]/10 px-3.5 py-2.5 text-xs"
          role="alert"
        >
          <div className="flex items-center gap-2 text-[#E6ECF5]">
            <KeyRound className="h-4 w-4 shrink-0 text-[#F87171]" />
            <span>Wildberries не отвечает — обновите ключ доступа.</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onGoToSettings}
              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#F87171] px-2.5 font-semibold text-[#180707] hover:bg-[#FA8B8B] whitespace-nowrap"
            >
              <Settings className="h-3 w-3" />
              В настройки
            </button>
            <button
              type="button"
              onClick={onRetrySync}
              className="h-7 rounded-md border border-[#2F3C56] bg-[#121826] px-2.5 font-medium text-[#E6ECF5] hover:bg-[#182032] whitespace-nowrap"
            >
              Повторить
            </button>
          </div>
        </div>
      )}

      {scenario === 'printer_off' && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-[#F87171]/35 bg-[#F87171]/10 px-3.5 py-2.5 text-xs"
          role="alert"
        >
          <div className="flex items-center gap-2 text-[#E6ECF5]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#F87171]" />
            <span>Принтер выключен. Этикетки ждут в очереди.</span>
          </div>
          <button
            type="button"
            onClick={onTurnOnPrinter}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md bg-[#22E5A8] px-2.5 font-semibold text-[#07120E] hover:bg-[#3CF0B7] whitespace-nowrap"
          >
            Включить
          </button>
        </div>
      )}

      {scenario === 'marking' && counts.needs_review > 0 && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-[#F5B749]/35 bg-[#F5B749]/10 px-3.5 py-2.5 text-xs"
          role="status"
        >
          <div className="flex items-center gap-2 text-[#E6ECF5]">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#F5B749]" />
            <span>Для наволочки изо льна нужен код «Честный ЗНАК».</span>
          </div>
          <button
            type="button"
            onClick={() => {
              const target = orders.find((o) => o.status === 'needs_review');
              if (target) onOpenMarking(target);
            }}
            className="h-7 shrink-0 rounded-md bg-[#F5B749] px-2.5 font-semibold text-[#140E02] hover:bg-[#F7C56B] whitespace-nowrap"
          >
            Добавить код
          </button>
        </div>
      )}

      {/* Single compact toolbar: Select all + Search + Marketplace + Status tabs with counts */}
      <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 sm:max-w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66758F]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Найти товар или номер"
              className="h-8 w-full rounded-lg border border-[#232D42] bg-[#121826] pl-8 pr-7 text-xs text-[#E6ECF5] placeholder-[#66758F] focus:border-[#22E5A8] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#93A1B8] hover:text-[#E6ECF5]"
                aria-label="Очистить"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-lg border border-[#232D42] bg-[#121826] p-0.5"
            role="tablist"
            aria-label="Магазин"
          >
            {(
              [
                { value: 'all', label: 'Все' },
                { value: 'wb', label: 'WB' },
                { value: 'ozon', label: 'Ozon' },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={marketplaceFilter === item.value}
                onClick={() => onMarketplaceFilterChange(item.value)}
                className={`h-full rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  marketplaceFilter === item.value
                    ? 'bg-[#1D273B] text-[#E6ECF5]'
                    : 'text-[#93A1B8] hover:text-[#E6ECF5]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Integrated counter tabs (replaces giant KPI brick cards) */}
        <div
          className="inline-flex h-8 items-center gap-0.5 overflow-x-auto rounded-lg border border-[#232D42] bg-[#121826] p-0.5"
          role="tablist"
          aria-label="Этап"
        >
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.value;
            const tone =
              tab.value === 'needs_review' && tab.count > 0
                ? 'text-[#F5B749]'
                : active
                  ? 'text-[#22E5A8]'
                  : 'text-[#66758F]';
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStatusFilterChange(tab.value)}
                className={`inline-flex h-full items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1D273B] text-[#E6ECF5]'
                    : 'text-[#93A1B8] hover:text-[#E6ECF5]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`font-mono text-[11px] tabular-nums ${tone}`}>
                  {scenario === 'loading' ? '–' : tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact orders list */}
      <div className="overflow-hidden rounded-xl border border-[#232D42] bg-[#121826]">
        {scenario !== 'empty' && scenario !== 'loading' && filteredOrders.length > 0 && (
          <div className="flex h-8 items-center border-b border-[#232D42] px-3.5 text-[11px] text-[#66758F]">
            <label className="flex cursor-pointer items-center gap-2.5 select-none hover:text-[#93A1B8]">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allVisibleSelected}
                onChange={() =>
                  allVisibleSelected
                    ? onClearSelection()
                    : onSelectAllVisible(visibleIds)
                }
                className="h-3.5 w-3.5 rounded border-[#2F3C56] bg-[#0B0F17] accent-[#22E5A8]"
              />
              <span>Выбрать все</span>
            </label>
          </div>
        )}

        {scenario === 'loading' && (
          <div className="divide-y divide-[#232D42]" aria-busy="true">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className="flex h-[68px] items-center gap-3 px-3.5">
                <div className="h-3.5 w-3.5 rounded bg-[#1D273B]" />
                <div className="h-12 w-12 shrink-0 rounded-lg bg-[#1D273B]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-2/5 rounded bg-[#1D273B]" />
                  <div className="h-2.5 w-1/3 rounded bg-[#182032]" />
                </div>
                <div className="h-8 w-24 rounded-lg bg-[#1D273B]" />
              </div>
            ))}
          </div>
        )}

        {scenario !== 'loading' && filteredOrders.length === 0 && (
          <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <Inbox className="h-7 w-7 text-[#66758F]" />
            <h3 className="mt-3 font-display text-sm font-semibold text-[#E6ECF5]">
              {scenario === 'empty' ? 'Заказов пока нет' : 'Ничего не нашлось'}
            </h3>
            <button
              type="button"
              onClick={
                scenario === 'empty'
                  ? onRetrySync
                  : () => {
                      onSearchChange('');
                      onMarketplaceFilterChange('all');
                      onStatusFilterChange('all');
                    }
              }
              className="mt-4 h-8 rounded-lg bg-[#1D273B] px-3.5 text-xs font-medium text-[#E6ECF5] hover:bg-[#26334D]"
            >
              {scenario === 'empty' ? 'Обновить' : 'Сбросить поиск'}
            </button>
          </div>
        )}

        {scenario !== 'loading' && filteredOrders.length > 0 && (
          <div className="divide-y divide-[#232D42]">
            {filteredOrders.map((order) => {
              const firstItem = order.items[0];
              const isSelected = selectedIds.includes(order.id);
              const isWB = order.marketplace === 'wb';
              const isHighlighted =
                scenario === 'marking' && order.status === 'needs_review';
              const extraCount = order.items.length - 1;

              return (
                <div
                  key={order.id}
                  onClick={() => onOpenOrder(order)}
                  className={`flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors ${
                    isSelected
                      ? 'bg-[#38BDF8]/8'
                      : isHighlighted
                        ? 'bg-[#F5B749]/8'
                        : 'hover:bg-[#161E2F]'
                  }`}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex shrink-0 items-center"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(order.id)}
                      aria-label={`Выбрать ${order.externalId}`}
                      className="h-3.5 w-3.5 cursor-pointer rounded border-[#2F3C56] bg-[#0B0F17] accent-[#22E5A8]"
                    />
                  </div>

                  <ProductThumb
                    src={firstItem?.imageUrl}
                    alt={firstItem?.name ?? 'Товар'}
                    size="md"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-[#E6ECF5]">
                      {firstItem?.name}
                      {extraCount > 0 && (
                        <span className="ml-1.5 text-xs font-normal text-[#93A1B8]">
                          +{extraCount}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#93A1B8]">
                      <span
                        className={`font-semibold ${
                          isWB ? 'text-[#D97AF5]' : 'text-[#5BA4FF]'
                        }`}
                      >
                        {isWB ? 'WB' : 'Ozon'}
                      </span>
                      <span className="font-mono tabular-nums">{order.externalId}</span>
                      <span className="tabular-nums">{order.quantity} шт.</span>
                      <span className="tabular-nums text-[#C9D4E5]">
                        {formatRub(order.totalRub)}
                      </span>
                      <span
                        className={`tabular-nums ${
                          order.deadlineUrgent && order.status !== 'printed'
                            ? 'text-[#F5B749]'
                            : ''
                        }`}
                      >
                        {order.deadlineLabel}
                      </span>
                    </div>
                  </div>

                  <div className="hidden w-[92px] shrink-0 justify-end sm:flex">
                    {renderStatus(order)}
                  </div>

                  <div
                    className="shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {order.status === 'needs_review' ? (
                      <button
                        type="button"
                        onClick={() => onOpenMarking(order)}
                        className="inline-flex h-8 w-[108px] items-center justify-center gap-1.5 rounded-lg bg-[#F5B749] px-2.5 text-xs font-semibold text-[#140E02] hover:bg-[#F7C56B] whitespace-nowrap"
                      >
                        Добавить код
                      </button>
                    ) : order.status === 'ready' ? (
                      <button
                        type="button"
                        onClick={() => onPrintOrder(order)}
                        className="inline-flex h-8 w-[108px] items-center justify-center gap-1.5 rounded-lg bg-[#22E5A8] px-2.5 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7] whitespace-nowrap"
                      >
                        <Printer className="h-3.5 w-3.5 shrink-0" />
                        {scenario === 'printer_off' ? 'В очередь' : 'Печать'}
                      </button>
                    ) : order.status === 'new' ? (
                      <button
                        type="button"
                        onClick={() => onPrintOrder(order)}
                        className="inline-flex h-8 w-[108px] items-center justify-center gap-1.5 rounded-lg border border-[#2F3C56] bg-[#182032] px-2.5 text-xs font-medium text-[#E6ECF5] hover:border-[#22E5A8] hover:text-[#22E5A8] whitespace-nowrap"
                      >
                        <Printer className="h-3.5 w-3.5 shrink-0" />
                        Собрать
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPrintOrder(order)}
                        className="inline-flex h-8 w-[108px] items-center justify-center gap-1.5 rounded-lg border border-[#232D42] px-2.5 text-xs font-medium text-[#93A1B8] hover:border-[#2F3C56] hover:bg-[#182032] hover:text-[#E6ECF5] whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                        Ещё раз
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact floating batch bar */}
      {selectedOrders.length > 0 && (
        <div
          className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-[#2F3C56] bg-[#182032]/95 px-4 py-2 shadow-2xl backdrop-blur-md lg:left-[calc(50%+112px)]"
          role="region"
          aria-label="Действия с выбранными"
        >
          <span className="text-xs font-semibold text-[#E6ECF5] tabular-nums whitespace-nowrap">
            Выбрано: {selectedOrders.length}
          </span>
          <button
            type="button"
            onClick={() => onBatchMarkPacked(selectedIds)}
            className="h-8 rounded-lg border border-[#2F3C56] bg-[#121826] px-3 text-xs font-medium text-[#E6ECF5] hover:bg-[#1D273B] whitespace-nowrap"
          >
            Упаковано
          </button>
          <button
            type="button"
            onClick={() => onBatchPrint(selectedOrders)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#22E5A8] px-3 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7] whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Печать ({selectedOrders.length})
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A1B8] hover:text-[#E6ECF5]"
            aria-label="Снять выделение"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
