import React, { useState } from 'react';
import { GroupSede } from '../types';
import { Trash2, AlertTriangle, X, Check, RefreshCw } from 'lucide-react';

interface ClearDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: GroupSede[];
  activeGroupId: string;
  onConfirmClear: (options: ClearDataOptions) => void;
}

export interface ClearDataOptions {
  scope: 'active' | 'all';
  clearConsumption: boolean;
  clearCosts: boolean;
  clearCustomColumns: boolean;
  resetToInitialTemplate: boolean;
}

export const ClearDataModal: React.FC<ClearDataModalProps> = ({
  isOpen,
  onClose,
  groups,
  activeGroupId,
  onConfirmClear,
}) => {
  const [scope, setScope] = useState<'active' | 'all'>('active');
  const [clearConsumption, setClearConsumption] = useState<boolean>(true);
  const [clearCosts, setClearCosts] = useState<boolean>(true);
  const [clearCustomColumns, setClearCustomColumns] = useState<boolean>(false);
  const [resetToInitialTemplate, setResetToInitialTemplate] = useState<boolean>(false);

  if (!isOpen) return null;

  const activeGroup = groups.find((g) => g.id === activeGroupId) || groups[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmClear({
      scope,
      clearConsumption,
      clearCosts,
      clearCustomColumns,
      resetToInitialTemplate,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-xl max-w-md w-full p-6 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-red-500/20 border border-red-500/40 text-red-400 rounded-lg">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base uppercase tracking-tight">
                Limpiar Tabla / Borrar Datos
              </h3>
              <p className="text-xs text-zinc-400">
                Selecciona qué información deseas reiniciar a cero
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Section 1: Scope */}
          <div className="space-y-2">
            <label className="font-extrabold text-yellow-400 uppercase tracking-wider block">
              1. Alcance (¿Qué Sedes/Fundos?):
            </label>
            <div className="space-y-1.5 bg-zinc-950 p-3 rounded-lg border border-zinc-800">
              <label className="flex items-center gap-2.5 cursor-pointer font-semibold text-zinc-200">
                <input
                  type="radio"
                  name="scope"
                  value="active"
                  checked={scope === 'active' && !resetToInitialTemplate}
                  disabled={resetToInitialTemplate}
                  onChange={() => setScope('active')}
                  className="accent-yellow-400 w-4 h-4"
                />
                <span>Sólo Sede Actual: <strong className="text-yellow-400">{activeGroup?.name || 'Sede Principal'}</strong></span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer font-semibold text-zinc-200">
                <input
                  type="radio"
                  name="scope"
                  value="all"
                  checked={scope === 'all' || resetToInitialTemplate}
                  onChange={() => setScope('all')}
                  className="accent-yellow-400 w-4 h-4"
                />
                <span>Todas las Sedes / Fundos ({groups.length} sedes registradas)</span>
              </label>
            </div>
          </div>

          {/* Section 2: Data items */}
          <div className="space-y-2">
            <label className="font-extrabold text-yellow-400 uppercase tracking-wider block">
              2. Datos a reiniciar a cero (0):
            </label>
            <div className="space-y-2 bg-zinc-950 p-3 rounded-lg border border-zinc-800">
              <label className="flex items-center gap-2.5 cursor-pointer text-zinc-200">
                <input
                  type="checkbox"
                  checked={clearConsumption}
                  disabled={resetToInitialTemplate}
                  onChange={(e) => setClearConsumption(e.target.checked)}
                  className="accent-yellow-400 w-4 h-4 rounded"
                />
                <div>
                  <span className="font-bold text-white block">Batch de Consumo</span>
                  <span className="text-[11px] text-zinc-400">Pone en 0 Energía Activa HP/HFP, Total, Reactiva, Potencia HP/HFP</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer text-zinc-200 border-t border-zinc-900 pt-2">
                <input
                  type="checkbox"
                  checked={clearCosts}
                  disabled={resetToInitialTemplate}
                  onChange={(e) => setClearCosts(e.target.checked)}
                  className="accent-yellow-400 w-4 h-4 rounded"
                />
                <div>
                  <span className="font-bold text-white block">Batch de Costos</span>
                  <span className="text-[11px] text-zinc-400">Pone en 0 Cargo Fijo, Mantenimiento, Costo Energía, IGV, Peajes, Subtotal y Total</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer text-zinc-200 border-t border-zinc-900 pt-2">
                <input
                  type="checkbox"
                  checked={clearCustomColumns}
                  disabled={resetToInitialTemplate}
                  onChange={(e) => setClearCustomColumns(e.target.checked)}
                  className="accent-yellow-400 w-4 h-4 rounded"
                />
                <div>
                  <span className="font-bold text-white block">Columnas Creadas Manualmente</span>
                  <span className="text-[11px] text-zinc-400">Elimina las columnas personalizadas agregadas</span>
                </div>
              </label>
            </div>
          </div>

          {/* Option: Full reset to initial factory state */}
          <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg space-y-1.5">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={resetToInitialTemplate}
                onChange={(e) => setResetToInitialTemplate(e.target.checked)}
                className="accent-red-500 w-4 h-4 rounded"
              />
              <span className="font-extrabold text-red-400 uppercase text-[11px]">
                Restaurar a Plantilla Inicial por Defecto
              </span>
            </label>
            <p className="text-[10px] text-zinc-400 pl-6">
              Elimina todas las sedes adicionales creadas y recarga los valores originales de muestra de PowerDiagnostix.
            </p>
          </div>

          {/* Alert */}
          <div className="flex items-center gap-2 text-amber-400 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20 text-[11px]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Esta acción no se puede deshacer. Los datos seleccionados serán reseteados.</span>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-zinc-800 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold uppercase text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs flex items-center gap-1.5 shadow-md"
            >
              <Trash2 className="w-4 h-4" />
              <span>Confirmar y Limpiar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
