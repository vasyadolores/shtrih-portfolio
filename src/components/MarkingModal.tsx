import React, { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { Order } from '../types';
import { ProductThumb } from './ProductThumb';

interface MarkingModalProps {
  order: Order | null;
  onClose: () => void;
  onResolve: (orderId: string, markingCode: string, certNote: string) => void;
}

const SAMPLE_CODE = '0104607123456789215wQ8kL9mN2pR';

export const MarkingModal: React.FC<MarkingModalProps> = ({
  order,
  onClose,
  onResolve,
}) => {
  const [code, setCode] = useState(order?.markingCode ?? '');
  const [docOk, setDocOk] = useState(false);
  const [error, setError] = useState('');

  if (!order) return null;

  const firstItem = order.items[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (trimmed.length < 8) {
      setError('Введите код с упаковки.');
      return;
    }
    if (!docOk) {
      setError('Отметьте, что документ проверен.');
      return;
    }
    onResolve(order.id, trimmed, 'Проверено');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06090F]/80 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="marking-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#232D42] bg-[#121826] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#232D42] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-4 w-4 text-[#F5B749]" />
            <h2
              id="marking-modal-title"
              className="font-display text-base font-semibold text-[#E6ECF5]"
            >
              Код с упаковки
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

        <form onSubmit={handleSubmit} className="space-y-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <ProductThumb
              src={firstItem?.imageUrl}
              alt={firstItem?.name ?? 'Товар'}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-[#E6ECF5]">
                {firstItem?.name}
              </div>
              <div className="text-xs text-[#93A1B8]">
                {order.externalId} · {order.quantity} шт.
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#C9D4E5]">
            Введите код «Честный ЗНАК», чтобы открыть печать этикетки.
          </p>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="kiz-input" className="text-xs font-medium text-[#E6ECF5]">
                Код «Честный ЗНАК»
              </label>
              <button
                type="button"
                onClick={() => {
                  setCode(SAMPLE_CODE);
                  setDocOk(true);
                  setError('');
                }}
                className="text-xs font-medium text-[#38BDF8] hover:text-[#7DD3FC]"
              >
                Подставить пример
              </button>
            </div>
            <input
              id="kiz-input"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError('');
              }}
              placeholder="0104607..."
              className="w-full rounded-lg border border-[#2F3C56] bg-[#0B0F17] px-3 py-2 font-mono text-sm text-[#E6ECF5] placeholder-[#66758F] focus:border-[#22E5A8] focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#E6ECF5]">
            <input
              type="checkbox"
              checked={docOk}
              onChange={(e) => {
                setDocOk(e.target.checked);
                setError('');
              }}
              className="h-4 w-4 rounded border-[#2F3C56] bg-[#0B0F17] accent-[#22E5A8]"
            />
            Документ на товар проверен
          </label>

          {error && (
            <p className="text-xs font-medium text-[#F87171]" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-8 rounded-lg border border-[#232D42] px-3.5 text-xs font-medium text-[#E6ECF5] hover:bg-[#182032]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="h-8 rounded-lg bg-[#22E5A8] px-4 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7]"
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
