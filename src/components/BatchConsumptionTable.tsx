import React, { useState } from 'react';
import { GroupSede, ConsumptionRow, CustomColumn, MonthName } from '../types';
import { calculateConsumptionTotals } from '../utils/analytics';
import { Plus, Trash2, Edit3, HelpCircle, Save, Check, RefreshCw } from 'lucide-react';

interface BatchConsumptionTableProps {
  group: GroupSede;
  onUpdateConsumptionRow: (
    groupId: string,
    month: MonthName,
    updatedRow: Partial<ConsumptionRow>
  ) => void;
  onAddCustomColumn: (groupId: string, column: CustomColumn) => void;
  onRemoveCustomColumn: (groupId: string, columnId: string) => void;
}

export const BatchConsumptionTable: React.FC<BatchConsumptionTableProps> = ({
  group,
  onUpdateConsumptionRow,
  onAddCustomColumn,
  onRemoveCustomColumn,
}) => {
  const [editingCell, setEditingCell] = useState<{
    month: MonthName;
    field: string;
  } | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const [showAddColModal, setShowAddColModal] = useState<boolean>(false);
  const [newColLabel, setNewColLabel] = useState<string>('');
  const [newColType, setNewColType] = useState<'number' | 'text' | 'currency'>('number');

  const totals = calculateConsumptionTotals(
    group.consumptionData,
    group.customColumnsConsumption
  );

  const handleStartEdit = (month: MonthName, field: string, currentValue: any) => {
    setEditingCell({ month, field });
    setEditValue(currentValue !== undefined && currentValue !== null ? String(currentValue) : '');
  };

  const handleSaveEdit = (month: MonthName, field: string) => {
    if (!editingCell) return;

    const numVal = parseFloat(editValue);
    const isNum = !isNaN(numVal);

    if (field.startsWith('custom_')) {
      const colId = field.replace('custom_', '');
      const existingRow = group.consumptionData.find((r) => r.month === month);
      const customFields = { ...existingRow?.customFields, [colId]: isNum ? numVal : editValue };
      onUpdateConsumptionRow(group.id, month, { customFields });
    } else {
      const isNumericField = [
        'contractedPower',
        'activeEnergyHP',
        'activeEnergyHFP',
        'activeEnergyTotal',
        'reactiveEnergy',
        'powerHP',
        'powerHFP',
        'powerTotal',
        'powerNetUseHP',
      ].includes(field);

      const updatePayload: any = {
        [field]: isNumericField ? (isNum ? numVal : 0) : editValue,
      };

      // Recalculate totals if active energy HP/HFP changes
      if (field === 'activeEnergyHP' || field === 'activeEnergyHFP') {
        const row = group.consumptionData.find((r) => r.month === month);
        const hp = field === 'activeEnergyHP' ? numVal || 0 : row?.activeEnergyHP || 0;
        const hfp = field === 'activeEnergyHFP' ? numVal || 0 : row?.activeEnergyHFP || 0;
        updatePayload.activeEnergyTotal = hp + hfp;
      }

      if (field === 'powerHP' || field === 'powerHFP') {
        const row = group.consumptionData.find((r) => r.month === month);
        const php = field === 'powerHP' ? numVal || 0 : row?.powerHP || 0;
        const phfp = field === 'powerHFP' ? numVal || 0 : row?.powerHFP || 0;
        updatePayload.powerTotal = Math.max(php, phfp);
      }

      onUpdateConsumptionRow(group.id, month, updatePayload);
    }

    setEditingCell(null);
  };

  const handleCreateColumn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColLabel.trim()) return;

    const colId = `col_${Date.now()}`;
    onAddCustomColumn(group.id, {
      id: colId,
      label: newColLabel.trim(),
      type: newColType,
      section: 'consumption',
    });

    setNewColLabel('');
    setShowAddColModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Bar Banner matching Excel Bach de Consumo */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-yellow-400 text-black font-black text-xs px-2 py-0.5 rounded uppercase">
              Bach de Consumo
            </span>
            <h2 className="text-lg font-black text-white uppercase tracking-tight">{group.name}</h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Proveedor: <strong className="text-zinc-200">{group.provider}</strong> | Tarifa:{' '}
            <strong className="text-zinc-200">{group.tariff}</strong> | Suministro:{' '}
            <strong className="text-yellow-400 font-mono">{group.supplyNumber}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddColModal(true)}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-yellow-400" />
            <span>Agregar Columna</span>
          </button>
        </div>
      </div>

      {/* Spreadsheet Container */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto max-h-[620px] scrollbar-thin scrollbar-thumb-zinc-700">
          <table className="w-full text-xs text-left border-collapse select-none font-sans">
            {/* Header Structure matching image 1 */}
            <thead className="sticky top-0 z-10">
              {/* Row 1: Section Banner */}
              <tr className="bg-yellow-400 text-black font-black uppercase tracking-wider text-center">
                <th colSpan={3} className="py-1 px-2 border-r border-black/20"></th>
                <th colSpan={9} className="py-1.5 text-xs border-r border-black/20 font-black">
                  Consumo - Energía y Potencia
                </th>
                {group.customColumnsConsumption.length > 0 && (
                  <th
                    colSpan={group.customColumnsConsumption.length}
                    className="py-1.5 text-xs font-black"
                  >
                    Campos Personalizados
                  </th>
                )}
              </tr>

              {/* Row 2: Units Header */}
              <tr className="bg-zinc-900 text-yellow-400 font-bold text-center border-b border-zinc-800">
                <th colSpan={4} className="border-r border-zinc-800"></th>
                <th className="py-1 border-r border-zinc-800 font-mono">kWh</th>
                <th className="py-1 border-r border-zinc-800 font-mono">kWh</th>
                <th className="py-1 border-r border-zinc-800 font-mono">kWh</th>
                <th className="py-1 border-r border-zinc-800 font-mono">kVARh</th>
                <th className="py-1 border-r border-zinc-800 font-mono">kW</th>
                <th className="py-1 border-r border-zinc-800 font-mono">kW</th>
                <th className="py-1 border-r border-zinc-800 font-mono">kW</th>
                <th className="py-1 border-r border-zinc-800 font-mono">kW</th>
                {group.customColumnsConsumption.map((col) => (
                  <th key={col.id} className="py-1 border-r border-zinc-800 font-mono">
                    {col.type}
                  </th>
                ))}
              </tr>

              {/* Row 3: Column Names */}
              <tr className="bg-zinc-950 text-zinc-400 font-bold text-center uppercase tracking-wider border-b border-zinc-800 text-[10px]">
                <th className="py-2.5 px-3 border-r border-zinc-800 w-28 bg-zinc-950 text-yellow-400">
                  Periodo
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-24">Proveedor</th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-20">Tarifa</th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-28">
                  Potencia Contratada
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-32 bg-zinc-900">
                  Energía Activa HP
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-32 bg-zinc-900">
                  Energía Activa HFP
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-36 bg-yellow-400/10 text-yellow-400">
                  Energía Activa (Total)
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-32">
                  Energía Reactiva
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-28">Potencia HP</th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-28">Potencia HFP</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32 bg-amber-500/20 text-yellow-300">
                  Potencia (Total)
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-36">
                  Pot. Uso Redes Distrib. HP
                </th>

                {/* Custom Columns Header */}
                {group.customColumnsConsumption.map((col) => (
                  <th
                    key={col.id}
                    className="py-2.5 px-3 border-r border-neutral-700 min-w-32 relative group/col"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span>{col.label}</span>
                      <button
                        onClick={() => onRemoveCustomColumn(group.id, col.id)}
                        className="text-neutral-500 hover:text-red-400 opacity-0 group-hover/col:opacity-100 transition-opacity"
                        title="Eliminar columna"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Data Rows */}
            <tbody className="divide-y divide-neutral-800/80 font-mono text-[11px]">
              {group.consumptionData.map((row) => {
                const isEditing = (field: string) =>
                  editingCell?.month === row.month && editingCell?.field === field;

                const renderCell = (field: string, value: any, isHighlight = false) => {
                  if (isEditing(field)) {
                    return (
                      <div className="flex items-center gap-1 p-0.5">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveEdit(row.month, field);
                            if (e.key === 'Escape') setEditingCell(null);
                          }}
                          autoFocus
                          className="w-full bg-yellow-400 text-black font-bold p-1 rounded focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveEdit(row.month, field)}
                          className="text-emerald-400 p-0.5 hover:text-emerald-300"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  }

                  const formattedVal =
                    typeof value === 'number'
                      ? value.toLocaleString('es-PE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 4,
                        })
                      : value || '-';

                  return (
                    <div
                      onClick={() => handleStartEdit(row.month, field, value)}
                      className={`px-3 py-2 cursor-pointer hover:bg-yellow-500/20 hover:text-yellow-300 transition-colors flex items-center justify-between group ${
                        isHighlight ? 'font-bold text-yellow-300 bg-amber-500/10' : 'text-neutral-200'
                      }`}
                    >
                      <span>{formattedVal}</span>
                      <Edit3 className="w-3 h-3 text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  );
                };

                return (
                  <tr
                    key={row.month}
                    className="hover:bg-neutral-900/60 transition-colors border-b border-neutral-800/50"
                  >
                    <td className="font-sans font-bold text-neutral-300 px-3 py-2 border-r border-neutral-800 bg-neutral-900/80">
                      {row.month}
                    </td>
                    <td className="px-3 py-2 border-r border-neutral-800 text-center font-sans text-neutral-400">
                      {renderCell('provider', row.provider)}
                    </td>
                    <td className="px-3 py-2 border-r border-neutral-800 text-center font-sans text-yellow-400 font-semibold">
                      {renderCell('tariff', row.tariff)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('contractedPower', row.contractedPower)}
                    </td>
                    <td className="text-right border-r border-neutral-800 bg-neutral-900/30">
                      {renderCell('activeEnergyHP', row.activeEnergyHP)}
                    </td>
                    <td className="text-right border-r border-neutral-800 bg-neutral-900/30">
                      {renderCell('activeEnergyHFP', row.activeEnergyHFP)}
                    </td>
                    <td className="text-right border-r border-neutral-800 bg-amber-500/10 font-bold text-yellow-300">
                      {renderCell('activeEnergyTotal', row.activeEnergyTotal, true)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('reactiveEnergy', row.reactiveEnergy)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('powerHP', row.powerHP)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('powerHFP', row.powerHFP)}
                    </td>
                    <td className="text-right border-r border-neutral-800 bg-amber-500/10 font-bold text-yellow-300">
                      {renderCell('powerTotal', row.powerTotal, true)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('powerNetUseHP', row.powerNetUseHP)}
                    </td>

                    {/* Custom columns data */}
                    {group.customColumnsConsumption.map((col) => (
                      <td key={col.id} className="text-right border-r border-neutral-800">
                        {renderCell(`custom_${col.id}`, row.customFields?.[col.id])}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>

            {/* Total Footer Row matching Image 1 exact style */}
            <tfoot>
              <tr className="bg-amber-500 text-black font-black text-xs border-t-2 border-amber-600 font-mono">
                <td className="px-3 py-2.5 font-sans uppercase font-extrabold text-black bg-amber-400 border-r border-amber-600">
                  Total
                </td>
                <td className="border-r border-amber-600"></td>
                <td className="border-r border-amber-600"></td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  {totals.contractedPower.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  {totals.activeEnergyHP.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  {totals.activeEnergyHFP.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>
                {/* Active Energy Total Highlighted Box */}
                <td className="px-3 py-2.5 text-right border-2 border-black bg-yellow-300 font-black text-sm underline">
                  {totals.activeEnergyTotal.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  {totals.reactiveEnergy.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  {totals.powerHP.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  {totals.powerHFP.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>
                {/* Power Total Highlighted Box */}
                <td className="px-3 py-2.5 text-right border-2 border-black bg-yellow-300 font-black text-sm underline">
                  {totals.powerTotal.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  {totals.powerNetUseHP.toLocaleString('es-PE', { minimumFractionDigits: 4 })}
                </td>

                {/* Custom Totals */}
                {group.customColumnsConsumption.map((col) => (
                  <td key={col.id} className="px-3 py-2.5 text-right border-r border-amber-600">
                    {(totals.customTotals[col.id] || 0).toLocaleString('es-PE', {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Add Column Modal */}
      {showAddColModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-yellow-500/40 p-5 rounded-xl max-w-md w-full space-y-4">
            <h3 className="font-bold text-yellow-400 text-base">
              Agregar Columna al Bach de Consumo
            </h3>
            <form onSubmit={handleCreateColumn} className="space-y-3">
              <div>
                <label className="text-xs text-neutral-300 font-semibold block mb-1">
                  Nombre de la Columna
                </label>
                <input
                  type="text"
                  placeholder="Ej: Factor de Potencia (cos φ)"
                  value={newColLabel}
                  onChange={(e) => setNewColLabel(e.target.value)}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-xs focus:ring-1 focus:ring-yellow-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-neutral-300 font-semibold block mb-1">
                  Tipo de Dato
                </label>
                <select
                  value={newColType}
                  onChange={(e) => setNewColType(e.target.value as any)}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-xs focus:ring-1 focus:ring-yellow-500"
                >
                  <option value="number">Número / Cantidad</option>
                  <option value="currency">Moneda (S/.)</option>
                  <option value="text">Texto</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddColModal(false)}
                  className="px-3 py-1.5 rounded bg-neutral-800 text-neutral-300 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-yellow-500 text-black font-bold text-xs hover:bg-yellow-400"
                >
                  Guardar Columna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
