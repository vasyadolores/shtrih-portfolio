import React, { useState } from 'react';
import { RefreshCw, RotateCcw, X } from 'lucide-react';
import { AppSettings, DemoScenario, LabelSize } from '../types';
import {
  DEMO_SCENARIOS,
  LABEL_SIZE_OPTIONS,
  PRINTER_OPTIONS,
  WAREHOUSE_OPTIONS,
} from '../data/demoData';

interface SettingsViewProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  scenario: DemoScenario;
  apiErrorActive: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onCheckConnection: (target: 'wb' | 'ozon') => void;
  onScenarioChange: (next: DemoScenario) => void;
  onResetDemoData: () => void;
  onTestPrint: () => void;
}

const Switch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
      checked ? 'bg-[#22E5A8]' : 'bg-[#232D42]'
    }`}
  >
    <span
      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#0B0F17] transition-transform ${
        checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
      }`}
    />
  </button>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  open,
  onClose,
  settings,
  scenario,
  apiErrorActive,
  onUpdateSettings,
  onCheckConnection,
  onScenarioChange,
  onResetDemoData,
  onTestPrint,
}) => {
  const [checking, setChecking] = useState<'wb' | 'ozon' | null>(null);

  if (!open) return null;

  const handleCheck = (target: 'wb' | 'ozon') => {
    setChecking(target);
    window.setTimeout(() => {
      onCheckConnection(target);
      setChecking(null);
    }, 500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06090F]/80 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-[600px] flex-col overflow-hidden rounded-xl border border-[#232D42] bg-[#121826] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#232D42] px-4 py-3">
          <h2
            id="settings-modal-title"
            className="font-display text-base font-bold text-[#E6ECF5]"
          >
            Настройки
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#93A1B8] hover:bg-[#182032] hover:text-[#E6ECF5]"
            aria-label="Закрыть настройки"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable compact content */}
        <div className="flex-1 divide-y divide-[#232D42] overflow-y-auto">
          {/* Stores */}
          <section className="px-4 py-3">
            <div className="mb-2 text-[11px] font-semibold text-[#66758F]">
              Магазины
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 rounded-lg bg-[#0B0F17] px-3 py-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#D97AF5]">Wildberries</span>
                    <span
                      className={
                        apiErrorActive ? 'text-[#F87171]' : 'text-[#22E5A8]'
                      }
                    >
                      {apiErrorActive ? 'нет связи' : 'подключено'}
                    </span>
                  </div>
                  <div className="truncate font-mono text-[11px] text-[#66758F]">
                    {settings.wbShopName} · {settings.wbApiKeyMasked}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={checking === 'wb'}
                  onClick={() => handleCheck('wb')}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-[#2F3C56] bg-[#182032] px-2.5 text-[11px] font-medium text-[#E6ECF5] hover:border-[#22E5A8] hover:text-[#22E5A8] whitespace-nowrap"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${checking === 'wb' ? 'animate-spin' : ''}`}
                  />
                  Проверить
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg bg-[#0B0F17] px-3 py-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#5BA4FF]">Ozon</span>
                    <span className="text-[#22E5A8]">подключено</span>
                  </div>
                  <div className="truncate font-mono text-[11px] text-[#66758F]">
                    № {settings.ozonClientIdMasked} · {settings.ozonApiKeyMasked}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={checking === 'ozon'}
                  onClick={() => handleCheck('ozon')}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-[#2F3C56] bg-[#182032] px-2.5 text-[11px] font-medium text-[#E6ECF5] hover:border-[#22E5A8] hover:text-[#22E5A8] whitespace-nowrap"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${checking === 'ozon' ? 'animate-spin' : ''}`}
                  />
                  Проверить
                </button>
              </div>
            </div>
          </section>

          {/* Printer & Warehouse */}
          <section className="space-y-3 px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#66758F]">
                Склад и принтер
              </span>
              <button
                type="button"
                onClick={onTestPrint}
                className="text-xs font-medium text-[#38BDF8] hover:text-[#7DD3FC]"
              >
                Проверить принтер
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="wh-select" className="mb-1 block text-[11px] text-[#93A1B8]">
                  Склад
                </label>
                <select
                  id="wh-select"
                  value={settings.warehouse}
                  onChange={(e) => onUpdateSettings({ warehouse: e.target.value })}
                  className="h-8 w-full rounded-lg border border-[#2F3C56] bg-[#0B0F17] px-2.5 text-xs text-[#E6ECF5] focus:border-[#22E5A8] focus:outline-none"
                >
                  {WAREHOUSE_OPTIONS.map((wh) => (
                    <option key={wh} value={wh}>
                      {wh}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pr-select" className="mb-1 block text-[11px] text-[#93A1B8]">
                  Принтер
                </label>
                <select
                  id="pr-select"
                  value={settings.printerName}
                  onChange={(e) => onUpdateSettings({ printerName: e.target.value })}
                  className="h-8 w-full rounded-lg border border-[#2F3C56] bg-[#0B0F17] px-2.5 text-xs text-[#E6ECF5] focus:border-[#22E5A8] focus:outline-none"
                >
                  {PRINTER_OPTIONS.map((pr) => (
                    <option key={pr} value={pr}>
                      {pr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {LABEL_SIZE_OPTIONS.map((opt) => {
                const active = settings.labelSize === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ labelSize: opt.value as LabelSize })
                    }
                    className={`rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? 'border-[#22E5A8] bg-[#22E5A8]/10 text-[#E6ECF5]'
                        : 'border-[#232D42] bg-[#0B0F17] text-[#93A1B8] hover:border-[#2F3C56]'
                    }`}
                  >
                    <div className="font-mono text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10px] opacity-80">{opt.note}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Switches */}
          <section className="px-4 py-3">
            <div className="mb-2 text-[11px] font-semibold text-[#66758F]">
              Работа программы
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0B0F17] px-3 py-2">
                <span className="text-xs text-[#E6ECF5]">Печатать сразу</span>
                <Switch
                  checked={settings.autoPrint}
                  onChange={() => onUpdateSettings({ autoPrint: !settings.autoPrint })}
                  label="Печатать сразу"
                />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0B0F17] px-3 py-2">
                <span className="text-xs text-[#E6ECF5]">В трее (рядом с часами)</span>
                <Switch
                  checked={settings.runInTray}
                  onChange={() => onUpdateSettings({ runInTray: !settings.runInTray })}
                  label="В трее"
                />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0B0F17] px-3 py-2">
                <span className="text-xs text-[#E6ECF5]">Запускать с ПК</span>
                <Switch
                  checked={settings.startWithWindows}
                  onChange={() =>
                    onUpdateSettings({ startWithWindows: !settings.startWithWindows })
                  }
                  label="Запускать с ПК"
                />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#0B0F17] px-3 py-2">
                <span className="text-xs text-[#E6ECF5]">Звук при заказе</span>
                <Switch
                  checked={settings.soundAlerts}
                  onChange={() =>
                    onUpdateSettings({ soundAlerts: !settings.soundAlerts })
                  }
                  label="Звук при заказе"
                />
              </div>
            </div>
          </section>

          {/* Scenarios */}
          <section className="px-4 py-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#66758F]">
                Проверка сбоев
              </span>
              <button
                type="button"
                onClick={onResetDemoData}
                className="inline-flex items-center gap-1 text-[11px] text-[#93A1B8] hover:text-[#E6ECF5]"
              >
                <RotateCcw className="h-3 w-3" />
                Сбросить данные
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_SCENARIOS.map((item) => {
                const active = scenario === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onScenarioChange(item.id);
                      onClose();
                    }}
                    className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#38BDF8]/20 text-[#7DD3FC]'
                        : 'bg-[#0B0F17] text-[#93A1B8] hover:bg-[#182032] hover:text-[#E6ECF5]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end border-t border-[#232D42] px-4 py-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-lg bg-[#22E5A8] px-4 text-xs font-semibold text-[#07120E] hover:bg-[#3CF0B7]"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
