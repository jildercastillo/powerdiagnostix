import React, { useState } from 'react';
import { GroupSede, AnalyticsSummaryRow } from '../types';
import { buildAnalyticsSummary } from '../utils/analytics';
import {
  AlertTriangle,
  Search,
  Zap,
  TrendingDown,
  Info,
  CheckCircle2,
  DollarSign,
  Building2,
} from 'lucide-react';

interface AnalyticsSummaryTableProps {
  groups: GroupSede[];
}

export const AnalyticsSummaryTable: React.FC<AnalyticsSummaryTableProps> = ({ groups }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const rows: AnalyticsSummaryRow[] = buildAnalyticsSummary(groups);

  const filteredRows = rows.filter(
    (r) =>
      r.fundoName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.supplyNumber.includes(searchTerm)
  );

  // Totals calculation across all sedes
  const totalAnnualKWh = rows.reduce((acc, r) => acc + r.annualConsumptionKWh, 0);
  const totalAnnualReactiveKVARh = rows.reduce((acc, r) => acc + r.annualReactiveKVARh, 0);
  const totalReactiveCostSoles = rows.reduce((acc, r) => acc + r.annualReactiveCostSoles, 0);
  const totalExcessPowerSoles = rows.reduce((acc, r) => acc + r.excessPowerCostSoles, 0);
  const totalEnergyCostSoles = rows.reduce((acc, r) => acc + r.totalEnergyCostSoles, 0);
  const totalPeajesCostSoles = rows.reduce((acc, r) => acc + r.peajesOthersCostSoles, 0);
  const totalAnnualGrandSoles = rows.reduce((acc, r) => acc + r.totalAnnualSoles, 0);

  const avgPctGastoER =
    totalAnnualGrandSoles > 0 ? (totalReactiveCostSoles / totalAnnualGrandSoles) * 100 : 0;
  const avgPctGastoEP =
    totalAnnualGrandSoles > 0 ? (totalExcessPowerSoles / totalAnnualGrandSoles) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-yellow-400 text-black font-black text-xs px-2 py-0.5 rounded uppercase">
              Consolidado
            </span>
            <h2 className="text-lg font-black text-white uppercase tracking-tight">Cuadro Resumen para Analítica</h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Resumen consolidado de sedes con foco en excesos de potencia, energía reactiva inductiva y costos comparativos.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar Fundo o Suministro..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-yellow-400 font-mono"
          />
        </div>
      </div>

      {/* Analytics KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-yellow-400 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <span className="text-[10px] text-zinc-500 font-bold uppercase flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-yellow-400" />
            Total Sedes Auditadas
          </span>
          <p className="text-2xl font-black text-white">{groups.length} Sedes</p>
          <span className="text-[10px] text-zinc-400">Fundos y Plantas procesadas</span>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-yellow-400 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <span className="text-[10px] text-zinc-500 font-bold uppercase flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            Consumo Total Anual
          </span>
          <p className="text-2xl font-black text-yellow-400 font-mono">
            {totalAnnualKWh.toLocaleString('es-PE', { maximumFractionDigits: 0 })} kWh
          </p>
          <span className="text-[10px] text-zinc-400">Energía activa acumulada</span>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-red-500 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <span className="text-[10px] text-zinc-500 font-bold uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            Gasto Penalidades (ER + EP)
          </span>
          <p className="text-2xl font-black text-red-500 font-mono">
            S/ {(totalReactiveCostSoles + totalExcessPowerSoles).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[10px] text-zinc-400">
            ER: {avgPctGastoER.toFixed(2)}% | EP: {avgPctGastoEP.toFixed(2)}% del total
          </span>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-green-500 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <span className="text-[10px] text-zinc-500 font-bold uppercase flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-green-500" />
            Facturación Anual Total
          </span>
          <p className="text-2xl font-black text-white font-mono">
            S/ {totalAnnualGrandSoles.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[10px] text-zinc-400">Incluye IGV (18%) y peajes</span>
        </div>
      </div>

      {/* Main Table matching Image 3 structure */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto max-h-[600px] scrollbar-thin scrollbar-thumb-zinc-700">
          <table className="w-full text-xs text-left border-collapse font-sans">
            <thead className="sticky top-0 z-10">
              {/* Main Banner Header */}
              <tr className="bg-yellow-400 text-black font-black uppercase text-center text-xs tracking-wider">
                <th colSpan={12} className="py-2">
                  Cuadro Resumen para Analítica
                </th>
              </tr>

              {/* Column Headers */}
              <tr className="bg-zinc-950 text-zinc-400 font-bold text-center uppercase tracking-wider border-b border-zinc-800 text-[10px]">
                <th className="py-2.5 px-2 border-r border-zinc-800 w-12 bg-zinc-950">Item</th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-36 text-left">Fundos</th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-28">Suministro</th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-36 bg-zinc-900">
                  Consumo (kWh - Anual)
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-36 bg-zinc-900">
                  ENERGÍA REACTIVA INDUCTIVA (kVARh - Anual)
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-36 text-red-400 bg-red-950/20">
                  ENERGÍA REACTIVA INDUCTIVA (S/. GRAVADO IGV)
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-24 text-red-400 bg-red-950/20">
                  % Gasto ER
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-32 text-red-400 bg-red-950/20">
                  Exceso de Potencia (S/.)
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-24 text-red-400 bg-red-950/20">
                  % Gasto EP
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-36">
                  Costo Energía (S/. GRAVADO IGV)
                </th>
                <th className="py-2.5 px-3 border-r border-zinc-800 w-36">
                  Costo Peajes y Otros (S/.)
                </th>
                <th className="py-3 px-3 border-r border-neutral-700 w-36 bg-amber-500/20 text-yellow-300 font-extrabold">
                  Total Anual (S/.)
                </th>
              </tr>
            </thead>

            {/* Body */}
            <tbody className="divide-y divide-neutral-800 font-mono text-[11px]">
              {filteredRows.map((r) => (
                <tr
                  key={r.id}
                  className="hover:bg-neutral-900/80 transition-colors border-b border-neutral-800/60"
                >
                  <td className="font-sans font-bold text-center px-2 py-2.5 text-neutral-400 border-r border-neutral-800 bg-neutral-900/60">
                    {r.item}
                  </td>
                  <td className="font-sans font-bold text-white px-3 py-2.5 border-r border-neutral-800 flex items-center justify-between">
                    <span>{r.fundoName}</span>
                    {r.alerts.length > 0 && (
                      <span
                        title={r.alerts.join(' | ')}
                        className="bg-red-500/20 text-red-400 text-[10px] px-1.5 py-0.5 rounded border border-red-500/30 font-semibold"
                      >
                        ⚠️ ALERTA
                      </span>
                    )}
                  </td>
                  <td className="text-center font-sans font-semibold text-yellow-400 px-3 py-2.5 border-r border-neutral-800">
                    {r.supplyNumber}
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 text-neutral-200">
                    {r.annualConsumptionKWh.toLocaleString('es-PE', {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 text-neutral-200">
                    {r.annualReactiveKVARh.toLocaleString('es-PE', {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 bg-red-950/20 font-bold text-red-300">
                    S/{' '}
                    {r.annualReactiveCostSoles.toLocaleString('es-PE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 bg-red-950/20 font-bold text-red-400">
                    {r.pctGastoER.toFixed(2)}%
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 bg-red-950/20 font-bold text-red-300">
                    S/{' '}
                    {r.excessPowerCostSoles.toLocaleString('es-PE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 bg-red-950/20 font-bold text-red-400">
                    {r.pctGastoEP.toFixed(2)}%
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 text-neutral-200">
                    S/{' '}
                    {r.totalEnergyCostSoles.toLocaleString('es-PE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 text-neutral-200">
                    S/{' '}
                    {r.peajesOthersCostSoles.toLocaleString('es-PE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="text-right px-3 py-2.5 border-r border-neutral-800 bg-amber-500/10 font-bold text-yellow-300 text-xs">
                    S/{' '}
                    {r.totalAnnualSoles.toLocaleString('es-PE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>

            {/* Total Row matching Image 3 style */}
            <tfoot>
              <tr className="bg-yellow-400 text-black font-black text-xs font-mono">
                <td colSpan={3} className="px-3 py-2.5 font-sans uppercase font-black border-r border-black/20 text-center">
                  Total Consolidado
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  {totalAnnualKWh.toLocaleString('es-PE', { minimumFractionDigits: 1 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  {totalAnnualReactiveKVARh.toLocaleString('es-PE', { minimumFractionDigits: 1 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  S/ {totalReactiveCostSoles.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  {avgPctGastoER.toFixed(2)}%
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  S/ {totalExcessPowerSoles.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  {avgPctGastoEP.toFixed(2)}%
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  S/ {totalEnergyCostSoles.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right border-r border-black/20">
                  S/ {totalPeajesCostSoles.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-3 py-2.5 text-right font-black text-sm underline bg-yellow-300">
                  S/ {totalAnnualGrandSoles.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
