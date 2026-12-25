import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Eye,
  FileText,
  MapPin,
  Package,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import { Order, ShipmentState } from '../types';
import { formatRub } from '../data/demoData';
import { ProductThumb } from './ProductThumb';

interface ShipmentsViewProps {
  orders: Order[];
  shipment: ShipmentState;
  printerOff: boolean;
  onToggleWbChecklist: (key: keyof ShipmentState['wbChecklist']) => void;
  onPrintWbBoxLabel: () => void;
  onPreviewWbBoxLabel: () => void;
  onCloseWbSupply: () => void;
  onToggleOrderPacked: (orderId: string) => void;
  onPrintOrder: (order: Order) => void;
  onPreviewOzonAct: () => void;
  onConfirmOzonHandover: () => void;
}

export const ShipmentsView: React.FC<ShipmentsViewProps> = ({
  orders,
  shipment,
  printerOff,
  onToggleWbChecklist,
  onPrintWbBoxLabel,
  onPreviewWbBoxLabel,
  onCloseWbSupply,
  onToggleOrderPacked,
  onPrintOrder,
  onPreviewOzonAct,
  onConfirmOzonHandover,
}) => {
  const wbOrders = useMemo(
    () => orders.filter((o) => o.marketplace === 'wb'),
    [orders]
  );
  const ozonOrders = useMemo(
    () => orders.filter((o) => o.marketplace === 'ozon'),
    [orders]
  );

  const wbBlocked = wbOrders.filter((o) => o.status === 'needs_review').length;
  const wbPackedCount = wbOrders.filter((o) => o.isPacked).length;
  const ozonPackedCount = ozonOrders.filter((o) => o.isPacked).length;

  const canCloseWb =
    shipment.wbChecklist.packed &&
    shipment.wbChecklist.labeled &&
    shipment.wbChecklist.counted &&
    shipment.wbBoxPrinted &&
    wbBlocked === 0 &&
    !shipment.wbClosed;

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
      {/* Wildberries */}
      <section className="flex flex-col rounded-xl border border-[#232D42] bg-[#121826]">
        <div className="flex items-center justify-between gap-3 border-b border-[#232D42] px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold text-[#D97AF5]">
                Wildberries
              </span>
              <span className="text-xs text-[#93A1B8]">· Коробка</span>
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#66758F]">
              <MapPin className="h-3 w-3 shrink-0" />
              {shipment.wbDropoffPoint}
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#E6ECF5] tabular-nums">
            {wbPackedCount}/{wbOrders.length}
          </span>
        </div>

        <div className="flex-1 divide-y divide-[#232D42] px-4">
          {wbBlocked > 0 && (
            <div className="py-3">
              <div className="flex items-center gap-2 rounded-lg bg-[#F5B749]/12 px-3 py-2 text-xs text-[#FDE68A]">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#F5B749]" />
                В коробке есть заказ без кода «Честный ЗНАК».
              </div>
            </div>
          )}

          {/* Box label row */}
          <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-2.5 text-sm">
              <Package className="h-4 w-4 shrink-0 text-[#D97AF5]" />
              <div>
                <div className="font-medium text-[#E6ECF5]">Этикетка коробки</div>
                <div
                  className={`text-xs ${
                    shipment.wbBoxPrinted ? 'text-[#22E5A8]' : 'text-[#93A1B8]'
                  }`}
                >
                  {shipment.wbBoxPrinted ? 'Напечатана' : 'Не напечатана'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPreviewWbBoxLabel}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#232D42] text-[#93A1B8] hover:bg-[#182032] hover:text-[#E6ECF5]"
                aria-label="Макет коробки"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onPrintWbBoxLabel}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#2F3C56] bg-[#182032] px-3 text-xs font-medium text-[#E6ECF5] hover:border-[#22E5A8] hover:text-[#22E5A8] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                {printerOff ? 'В очередь' : 'Печать'}
              </button>
            </div>
          </div>

          {/* 3 short checkboxes */}
          <div className="space-y-2 py-3 text-xs">
            {(
              [
                { key: 'packed', title: 'Всё упаковано' },
                { key: 'labeled', title: 'Наклейки ровные' },
                { key: 'counted', title: 'Количество сверено' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center gap-2.5 text-[#E6ECF5]"
              >
                <input
                  type="checkbox"
                  checked={shipment.wbChecklist[item.key]}
                  onChange={() => onToggleWbChecklist(item.key)}
                  className="h-4 w-4 rounded border-[#2F3C56] bg-[#0B0F17] accent-[#22E5A8]"
                />
                {item.title}
              </label>
            ))}
          </div>

          {/* Compact WB items */}
          <div className="divide-y divide-[#232D42]/70 py-1">
            {wbOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-2.5 py-2"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <ProductThumb
                    src={order.items[0]?.imageUrl}
                    alt={order.items[0]?.name ?? 'Товар'}
                    size="xs"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-[#E6ECF5]">
                      {order.items[0]?.name}
                    </div>
                    <div className="font-mono text-[11px] text-[#66758F]">
                      {order.externalId} · {order.quantity} шт.
                    </div>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[11px] font-medium ${
                    order.status === 'needs_review'
                      ? 'text-[#F5B749]'
                      : order.isPacked
                        ? 'text-[#22E5A8]'
                        : 'text-[#66758F]'
                  }`}
                >
                  {order.status === 'needs_review'
                    ? 'Нужен код'
                    : order.isPacked
                      ? 'Готов'
                      : 'Ждёт'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#232D42] px-4 py-3">
          {shipment.wbClosed ? (
            <div className="flex items-center gap-2 text-xs font-medium text-[#22E5A8]">
              <CheckCircle2 className="h-4 w-4" />
              Коробка готова — можно везти в ПВЗ
            </div>
          ) : (
            <button
              type="button"
              disabled={!canCloseWb}
              onClick={onCloseWbSupply}
              className="h-8 w-full rounded-lg bg-[#22E5A8] text-xs font-semibold text-[#07120E] transition-colors hover:bg-[#3CF0B7] disabled:cursor-not-allowed disabled:bg-[#1D273B] disabled:text-[#66758F]"
            >
              Готово к сдаче
            </button>
          )}
        </div>
      </section>

      {/* Ozon */}
      <section className="flex flex-col rounded-xl border border-[#232D42] bg-[#121826]">
        <div className="flex items-center justify-between gap-3 border-b border-[#232D42] px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold text-[#5BA4FF]">
                Ozon
              </span>
              <span className="text-xs text-[#93A1B8]">
                · Посылки ({shipment.ozonHandoverTime})
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[#66758F]">
              <MapPin className="h-3 w-3 shrink-0" />
              {shipment.ozonDropoffPoint}
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#E6ECF5] tabular-nums">
            {ozonPackedCount}/{ozonOrders.length}
          </span>
        </div>

        <div className="flex-1 divide-y divide-[#232D42] px-4">
          <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-2.5 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-[#5BA4FF]" />
              <span className="font-medium text-[#E6ECF5]">Лист сдачи для ПВЗ</span>
            </div>
            <button
              type="button"
              onClick={onPreviewOzonAct}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#2F3C56] bg-[#182032] px-3 text-xs font-medium text-[#E6ECF5] hover:border-[#5BA4FF] hover:text-[#5BA4FF] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              Открыть
            </button>
          </div>

          <div className="divide-y divide-[#232D42]/70 py-1">
            {ozonOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-2.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={order.isPacked}
                    onChange={() => onToggleOrderPacked(order.id)}
                    aria-label={`Упаковать ${order.externalId}`}
                    className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded border-[#2F3C56] bg-[#0B0F17] accent-[#22E5A8]"
                  />
                  <ProductThumb
                    src={order.items[0]?.imageUrl}
                    alt={order.items[0]?.name ?? 'Товар'}
                    size="xs"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-[#E6ECF5]">
                      {order.items[0]?.name}
                      {order.items.length > 1 && ` +${order.items.length - 1}`}
                    </div>
                    <div className="font-mono text-[11px] text-[#66758F] tabular-nums">
                      {order.externalId} · {formatRub(order.totalRub)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPrintOrder(order)}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-[#232D42] px-2.5 text-[11px] font-medium text-[#E6ECF5] hover:border-[#22E5A8] hover:text-[#22E5A8] whitespace-nowrap"
                >
                  <Printer className="h-3 w-3" />
                  {order.status === 'printed' ? 'Ещё раз' : 'Этикетка'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#232D42] px-4 py-3">
          {shipment.ozonConfirmed ? (
            <div className="flex items-center gap-2 text-xs font-medium text-[#22E5A8]">
              <CheckCircle2 className="h-4 w-4" />
              Посылки готовы — можно везти в ПВЗ
            </div>
          ) : (
            <button
              type="button"
              onClick={onConfirmOzonHandover}
              className="h-8 w-full rounded-lg bg-[#22E5A8] text-xs font-semibold text-[#07120E] transition-colors hover:bg-[#3CF0B7]"
            >
              Готово к сдаче
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
