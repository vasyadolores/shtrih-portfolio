import React from 'react';
import {
  Eye,
  PackageCheck,
  Printer,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Order } from '../types';
import { formatRub, getStatusLabel } from '../data/demoData';
import { ProductThumb } from './ProductThumb';
import { BarcodeSvg } from './LabelPreviewModal';

interface OrderDetailDrawerProps {
  order: Order | null;
  printerOff: boolean;
  onClose: () => void;
  onTogglePacked: (orderId: string) => void;
  onPrintOrder: (order: Order) => void;
  onPreviewLabel: (order: Order) => void;
  onOpenMarking: (order: Order) => void;
}

export const OrderDetailDrawer: React.FC<OrderDetailDrawerProps> = ({
  order,
  printerOff,
  onClose,
  onTogglePacked,
  onPrintOrder,
  onPreviewLabel,
  onOpenMarking,
}) => {
  if (!order) return null;

  const isWB = order.marketplace === 'wb';

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#06090F]/70 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-order-title"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[380px] flex-col border-l border-[#232D42] bg-[#121826] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#232D42] px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-[#93A1B8]">
              <span className={`font-semibold ${isWB ? 'text-[#D97AF5]' : 'text-[#5BA4FF]'}`}>
                {isWB ? 'WB' : 'Ozon'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{getStatusLabel(order.status)}</span>
            </div>
            <h2
              id="drawer-order-title"
              className="font-mono text-base font-bold text-[#E6ECF5] tabular-nums"
            >
              {order.externalId}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A1B8] hover:bg-[#182032] hover:text-[#E6ECF5]"
            aria-label="Закрыть"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {order.status === 'needs_review' && (
            <div className="flex items-start gap-2.5 rounded-lg bg-[#F5B749]/12 p-3 text-xs text-[#FDE68A]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B749]" />
              <span>{order.issueDescription ?? 'Нужен код «Честный ЗНАК».'}</span>
            </div>
          )}

          {/* Items */}
          <div className="divide-y divide-[#232D42] border-y border-[#232D42]">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3">
                <ProductThumb src={item.imageUrl} alt={item.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium leading-snug text-[#E6ECF5]">
                    {item.name}
                  </div>
                  <div className="mt-0.5 text-xs text-[#93A1B8]">
                    {item.variant} · {item.sku}
                  </div>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <div className="text-sm font-semibold text-[#E6ECF5]">×{item.qty}</div>
                  <div className="text-xs text-[#93A1B8]">
                    {formatRub(item.priceRub * item.qty)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Key info */}
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#93A1B8]">Итого</dt>
              <dd className="font-mono font-semibold text-[#E6ECF5] tabular-nums">
                {formatRub(order.totalRub)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#93A1B8]">Сдать</dt>
              <dd
                className={`font-medium tabular-nums ${
                  order.deadlineUrgent && order.status !== 'printed'
                    ? 'text-[#F5B749]'
                    : 'text-[#E6ECF5]'
                }`}
              >
                {order.deadlineLabel}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#93A1B8]">Ячейка</dt>
              <dd className="font-mono text-[#E6ECF5]">{order.sortCode}</dd>
            </div>
            {order.supplyId && (
              <div className="flex justify-between">
                <dt className="text-[#93A1B8]">Коробка</dt>
                <dd className="font-mono text-[#E6ECF5]">{order.supplyId}</dd>
              </div>
            )}
            {order.markingCode && (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-[#93A1B8]">Код</dt>
                <dd className="truncate font-mono text-[#22E5A8]">{order.markingCode}</dd>
              </div>
            )}
          </dl>

          {/* Packed toggle */}
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#232D42] bg-[#0B0F17] px-3.5 py-2.5">
            <span className="flex items-center gap-2 text-sm font-medium text-[#E6ECF5]">
              <PackageCheck
                className={`h-4 w-4 ${order.isPacked ? 'text-[#22E5A8]' : 'text-[#66758F]'}`}
              />
              Товар упакован
            </span>
            <input
              type="checkbox"
              checked={order.isPacked}
              onChange={() => onTogglePacked(order.id)}
              className="h-4 w-4 rounded border-[#2F3C56] bg-[#0B0F17] accent-[#22E5A8]"
            />
          </label>

          {/* Label preview */}
          <button
            type="button"
            onClick={() => onPreviewLabel(order)}
            className="w-full rounded-lg bg-[#F7F9FC] p-3 text-left text-[#0B0F17] transition-opacity hover:opacity-95"
          >
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span>{isWB ? 'WILDBERRIES' : 'OZON'}</span>
              <span className="font-mono">{order.sortCode}</span>
            </div>
            <div className="mt-1.5">
              <BarcodeSvg value={order.barcode} height={34} />
            </div>
            <div className="mt-1 text-center font-mono text-[10px] tracking-[0.12em] text-[#334155]">
              {order.barcode}
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 border-t border-[#232D42] px-4 py-3">
          {order.status === 'needs_review' ? (
            <button
              type="button"
              onClick={() => onOpenMarking(order)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#F5B749] px-4 text-xs font-semibold text-[#140E02] hover:bg-[#F7C56B]"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Добавить код
            </button>
          ) : order.status === 'printed' || order.status === 'shipped' ? (
            <button
              type="button"
              onClick={() => onPrintOrder(order)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2F3C56] bg-[#182032] px-4 text-xs font-medium text-[#E6ECF5] hover:border-[#38BDF8] hover:text-[#38BDF8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ещё раз
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onPrintOrder(order)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#22E5A8] px-4 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7]"
            >
              <Printer className="h-3.5 w-3.5" />
              {printerOff ? 'В очередь' : 'Печать'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onPreviewLabel(order)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#232D42] text-[#E6ECF5] hover:bg-[#182032]"
            aria-label="Открыть этикетку"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </div>
  );
};
