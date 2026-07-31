import React, { useState } from 'react';
import { GroupSede, CostRow, CustomColumn, MonthName } from '../types';
import { calculateCostTotals } from '../utils/analytics';
import { Plus, Trash2, Edit3, Check } from 'lucide-react';

interface BatchCostTableProps {
  group: GroupSede;
  onUpdateCostRow: (
    groupId: string,
    month: MonthName,
    updatedRow: Partial<CostRow>
  ) => void;
  onAddCustomColumn: (groupId: string, column: CustomColumn) => void;
  onRemoveCustomColumn: (groupId: string, columnId: string) => void;
}

export const BatchCostTable: React.FC<BatchCostTableProps> = ({
  group,
  onUpdateCostRow,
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
  const [newColType, setNewColType] = useState<'number' | 'text' | 'currency'>('currency');

  const totals = calculateCostTotals(group.costData, group.customColumnsCost);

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
      const existingRow = group.costData.find((r) => r.month === month);
      const customFields = { ...existingRow?.customFields, [colId]: isNum ? numVal : editValue };
      onUpdateCostRow(group.id, month, { customFields });
    } else {
      const row = group.costData.find((r) => r.month === month);
      const val = isNum ? numVal : 0;

      const updatePayload: any = {
        [field]: val,
      };

      // Recalculate Subtotal, IGV, and Total dynamically
      const fixedCharge = field === 'fixedCharge' ? val : row?.fixedCharge || 0;
      const maintenanceFee = field === 'maintenanceFee' ? val : row?.maintenanceFee || 0;
      const activeEnergyCostHP = field === 'activeEnergyCostHP' ? val : row?.activeEnergyCostHP || 0;
      const activeEnergyCostHFP = field === 'activeEnergyCostHFP' ? val : row?.activeEnergyCostHFP || 0;
      const networkUseCostHP = field === 'networkUseCostHP' ? val : row?.networkUseCostHP || 0;
      const generationPowerCostHP = field === 'generationPowerCostHP' ? val : row?.generationPowerCostHP || 0;
      const compInterest = field === 'compInterest' ? val : row?.compInterest || 0;
      const excessReactiveCost = field === 'excessReactiveCost' ? val : row?.excessReactiveCost || 0;
      const excessPowerCost = field === 'excessPowerCost' ? val : row?.excessPowerCost || 0;

      const subtotal =
        fixedCharge +
        maintenanceFee +
        activeEnergyCostHP +
        activeEnergyCostHFP +
        networkUseCostHP +
        generationPowerCostHP +
        compInterest +
        excessReactiveCost +
        excessPowerCost;

      const igv = subtotal * 0.18;

      const roundingBalance = field === 'roundingBalance' ? val : row?.roundingBalance || 0;
      const rounding = field === 'rounding' ? val : row?.rounding || 0;
      const lerContribution = field === 'lerContribution' ? val : row?.lerContribution || 0;
      const foseContribution = field === 'foseContribution' ? val : row?.foseContribution || 0;
      const peajesOther = field === 'peajesOther' ? val : row?.peajesOther || 0;

      const total =
        subtotal +
        igv +
        roundingBalance +
        rounding +
        lerContribution +
        foseContribution +
        peajesOther;

      updatePayload.subtotal = subtotal;
      updatePayload.igv = igv;
      updatePayload.total = total;

      onUpdateCostRow(group.id, month, updatePayload);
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
      section: 'cost',
    });

    setNewColLabel('');
    setShowAddColModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner matching Excel Bach de Costos */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-yellow-400 text-black font-black text-xs px-2 py-0.5 rounded uppercase">
              Bach de Costos
            </span>
            <h2 className="text-lg font-black text-white uppercase tracking-tight">{group.name}</h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Valores en Soles (S/.) con desglose de cargos fijos, energía, potencia, peajes y penalidades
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

      {/* Spreadsheet Table Container */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto max-h-[620px] scrollbar-thin scrollbar-thumb-zinc-700">
          <table className="w-full text-xs text-left border-collapse select-none font-sans">
            <thead className="sticky top-0 z-10">
              {/* Row 1: Banner Header */}
              <tr className="bg-yellow-400 text-black font-black uppercase tracking-wider text-center">
                <th colSpan={1} className="py-1.5 border-r border-black/20"></th>
                <th colSpan={17} className="py-1.5 text-xs font-black border-r border-black/20">
                  Facturación (Soles S/.)
                </th>
                {group.customColumnsCost.length > 0 && (
                  <th colSpan={group.customColumnsCost.length} className="py-1.5 text-xs font-black">
                    Campos Adicionales
                  </th>
                )}
              </tr>

              {/* Row 2: Soles Units */}
              <tr className="bg-zinc-900 text-yellow-400 font-bold text-center border-b border-zinc-800">
                <th className="py-1 border-r border-zinc-800">Periodo</th>
                <th colSpan={16} className="py-1 border-r border-zinc-800 font-mono">
                  Soles (S/.)
                </th>
                {group.customColumnsCost.map((col) => (
                  <th key={col.id} className="py-1 border-r border-zinc-800 font-mono">
                    Soles
                  </th>
                ))}
              </tr>

              {/* Row 3: Column Headers matching Image 2 */}
              <tr className="bg-neutral-800 text-neutral-200 font-bold text-center uppercase tracking-wider border-b border-neutral-700">
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28 bg-neutral-900">
                  Mes
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28">Cargo Fijo Mensual</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32">
                  Reposición y Mantenimiento de Conx
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32 bg-neutral-800/80">
                  Energía Activa HP
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32 bg-neutral-800/80">
                  Energía Activa HFP
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32">
                  Pot. Uso Redes Distrib. HP
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32">
                  Pot. Activa Generación HP
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28">Interés Comp.</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32 bg-red-950/40 text-red-300">
                  Exceso Energía Reactiva
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32 bg-red-950/40 text-red-300">
                  Exceso Potencia
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-32 bg-neutral-900 font-extrabold text-white">
                  SUBTOTAL
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28 text-amber-300">
                  IGV (18%)
                </th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28">Saldo por Redondeo</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-24">Redondeo</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28">Aporte LER</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28">Aporte FOSE</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-28">Peajes / Otros</th>
                <th className="py-2.5 px-3 border-r border-neutral-700 w-36 bg-amber-500/20 text-yellow-300 font-extrabold">
                  Total (S/.)
                </th>

                {/* Custom Columns */}
                {group.customColumnsCost.map((col) => (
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
              {group.costData.map((row) => {
                const isEditing = (field: string) =>
                  editingCell?.month === row.month && editingCell?.field === field;

                const renderCell = (field: string, value: number, isHighlight = false, isPenalty = false) => {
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
                    value !== undefined && value !== null
                      ? `S/ ${value.toLocaleString('es-PE', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`
                      : 'S/ 0.00';

                  return (
                    <div
                      onClick={() => handleStartEdit(row.month, field, value)}
                      className={`px-3 py-2 cursor-pointer hover:bg-yellow-500/20 hover:text-yellow-300 transition-colors flex items-center justify-between group ${
                        isPenalty && value > 0
                          ? 'bg-red-950/30 text-red-300 font-bold'
                          : isHighlight
                          ? 'font-bold text-yellow-300 bg-amber-500/10'
                          : 'text-neutral-200'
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
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('fixedCharge', row.fixedCharge)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('maintenanceFee', row.maintenanceFee)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('activeEnergyCostHP', row.activeEnergyCostHP)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('activeEnergyCostHFP', row.activeEnergyCostHFP)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('networkUseCostHP', row.networkUseCostHP)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('generationPowerCostHP', row.generationPowerCostHP)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('compInterest', row.compInterest)}
                    </td>
                    {/* Excess Reactive Penalty Cell */}
                    <td className="text-right border-r border-neutral-800 bg-red-950/20">
                      {renderCell('excessReactiveCost', row.excessReactiveCost, false, true)}
                    </td>
                    {/* Excess Power Penalty Cell */}
                    <td className="text-right border-r border-neutral-800 bg-red-950/20">
                      {renderCell('excessPowerCost', row.excessPowerCost, false, true)}
                    </td>
                    <td className="text-right border-r border-neutral-800 bg-neutral-900 font-bold text-white">
                      {renderCell('subtotal', row.subtotal, true)}
                    </td>
                    <td className="text-right border-r border-neutral-800 text-amber-300">
                      {renderCell('igv', row.igv)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('roundingBalance', row.roundingBalance)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('rounding', row.rounding)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('lerContribution', row.lerContribution)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('foseContribution', row.foseContribution)}
                    </td>
                    <td className="text-right border-r border-neutral-800">
                      {renderCell('peajesOther', row.peajesOther)}
                    </td>
                    <td className="text-right border-r border-neutral-800 bg-amber-500/10 font-bold text-yellow-300">
                      {renderCell('total', row.total, true)}
                    </td>

                    {/* Custom columns */}
                    {group.customColumnsCost.map((col) => (
                      <td key={col.id} className="text-right border-r border-neutral-800">
                        {renderCell(`custom_${col.id}`, Number(row.customFields?.[col.id]) || 0)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>

            {/* Total Footer Row matching Image 2 exact style */}
            <tfoot>
              <tr className="bg-amber-500 text-black font-black text-xs border-t-2 border-amber-600 font-mono">
                <td className="px-3 py-2.5 font-sans uppercase font-extrabold text-black bg-amber-400 border-r border-amber-600">
                  Total
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.fixedCharge.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.maintenanceFee.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.activeEnergyCostHP.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.activeEnergyCostHFP.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.networkUseCostHP.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.generationPowerCostHP.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.compInterest.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600 text-red-950 font-extrabold">
                  S/ {totals.excessReactiveCost.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600 text-red-950 font-extrabold">
                  S/ {totals.excessPowerCost.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600 font-black">
                  S/ {totals.subtotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.igv.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.roundingBalance.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.rounding.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.lerContribution.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.foseContribution.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-amber-600">
                  S/ {totals.peajesOther.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>

                {/* Total Anual Highlighted Box matching Image 2 */}
                <td className="px-3 py-2.5 text-right border-2 border-black bg-yellow-300 font-black text-sm underline">
                  S/ {totals.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>

                {/* Custom Totals */}
                {group.customColumnsCost.map((col) => (
                  <td key={col.id} className="px-3 py-2.5 text-right border-r border-amber-600">
                    S/{' '}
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
              Agregar Columna al Bach de Costos
            </h3>
            <form onSubmit={handleCreateColumn} className="space-y-3">
              <div>
                <label className="text-xs text-neutral-300 font-semibold block mb-1">
                  Nombre de la Columna
                </label>
                <input
                  type="text"
                  placeholder="Ej: Impuesto Municipal / Peaje Adicional"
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
                  <option value="currency">Moneda Soles (S/.)</option>
                  <option value="number">Número / Cantidad</option>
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
