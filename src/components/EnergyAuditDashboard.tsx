import React from 'react';
import { GroupSede } from '../types';
import {
  calculateConsumptionTotals,
  calculateCostTotals,
  generateTechnicalRecommendations,
} from '../utils/analytics';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  Zap,
  TrendingDown,
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  ShieldCheck,
  FileCheck2,
  DollarSign,
  Activity,
  Cpu,
} from 'lucide-react';

interface EnergyAuditDashboardProps {
  groups: GroupSede[];
  activeGroupId: string;
}

export const EnergyAuditDashboard: React.FC<EnergyAuditDashboardProps> = ({
  groups,
  activeGroupId,
}) => {
  const activeGroup = groups.find((g) => g.id === activeGroupId) || groups[0];

  const consumptionTotals = calculateConsumptionTotals(
    activeGroup.consumptionData,
    activeGroup.customColumnsConsumption
  );
  const costTotals = calculateCostTotals(
    activeGroup.costData,
    activeGroup.customColumnsCost
  );

  const recommendations = generateTechnicalRecommendations([activeGroup]);

  // Data for Monthly Consumption Chart
  const monthlyChartData = activeGroup.consumptionData.map((cRow) => {
    const costRow = activeGroup.costData.find((cr) => cr.month === cRow.month);
    return {
      month: cRow.month.substring(0, 3),
      'Energía HP (kWh)': cRow.activeEnergyHP,
      'Energía HFP (kWh)': cRow.activeEnergyHFP,
      'Potencia HP (kW)': cRow.powerHP,
      'Potencia Contratada (kW)': cRow.contractedPower,
      'Total S/.': costRow?.total || 0,
      'Exceso Reactiva S/.': (costRow?.excessReactiveCost || 0) * 1.18,
    };
  });

  // Financial Cost Breakdown Data for Donut Chart
  const financialData = [
    {
      name: 'Energía Activa (HP + HFP)',
      value: (costTotals.activeEnergyCostHP + costTotals.activeEnergyCostHFP) * 1.18,
      color: '#EAB308',
    },
    {
      name: 'Uso de Redes y Peajes',
      value:
        (costTotals.networkUseCostHP +
          costTotals.generationPowerCostHP +
          costTotals.peajesOther) *
        1.18,
      color: '#3B82F6',
    },
    {
      name: 'Penalidades Exceso Reactiva',
      value: costTotals.excessReactiveCost * 1.18,
      color: '#EF4444',
    },
    {
      name: 'Penalidades Exceso Potencia',
      value: costTotals.excessPowerCost * 1.18,
      color: '#F97316',
    },
    {
      name: 'Cargos Fijos y Otros',
      value:
        (costTotals.fixedCharge +
          costTotals.maintenanceFee +
          costTotals.lerContribution +
          costTotals.foseContribution) *
        1.18,
      color: '#A855F7',
    },
  ];

  const totalSavingsEstimated = recommendations.reduce(
    (acc, r) => acc + r.estimatedSavingsSoles,
    0
  );

  return (
    <div className="space-y-6 text-zinc-100">
      {/* Sleek Interface Top Analytics Grid with Left Border Accents */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-yellow-400 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <p className="text-[10px] text-zinc-500 font-bold uppercase">Costo Total Facturado (12m)</p>
          <h3 className="text-2xl font-black text-white">
            S/ {costTotals.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-zinc-400">Promedio S/ {(costTotals.total / 12).toLocaleString('es-PE', { maximumFractionDigits: 0 })} / mes</p>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-red-500 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <p className="text-[10px] text-zinc-500 font-bold uppercase">Penalidad Reactiva (12m)</p>
          <h3 className="text-2xl font-black text-red-500">
            S/ {(costTotals.excessReactiveCost * 1.18).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-zinc-400">Exceso energía capacitiva/inductiva detectado</p>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-yellow-400 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <p className="text-[10px] text-zinc-500 font-bold uppercase">Energía Activa Consumida</p>
          <h3 className="text-2xl font-black text-yellow-400">
            {consumptionTotals.activeEnergyTotal.toLocaleString('es-PE', { maximumFractionDigits: 0 })} kWh
          </h3>
          <p className="text-[10px] text-zinc-400">Punta (HP): {((consumptionTotals.activeEnergyHP / (consumptionTotals.activeEnergyTotal || 1)) * 100).toFixed(1)}%</p>
        </div>

        <div className="bg-zinc-900 p-4 rounded-lg border-l-4 border-green-500 border-r border-t border-b border-zinc-800 shadow-md space-y-1">
          <p className="text-[10px] text-zinc-500 font-bold uppercase">Ahorro Proyectado</p>
          <h3 className="text-2xl font-black text-green-500">
            S/ {totalSavingsEstimated.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-zinc-400">Con optimización de bancos de condensadores</p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Energy Consumption Trend */}
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-yellow-400" />
              Evolución Mensual de Consumo (kWh)
            </h3>
            <span className="text-[10px] text-zinc-500 uppercase font-bold">HP vs HFP</span>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#facc15', borderRadius: '6px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Energía HP (kWh)" fill="#facc15" stackId="a" />
                <Bar dataKey="Energía HFP (kWh)" fill="#3b82f6" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Cost Breakdown Donut Chart */}
        <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-lg space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-yellow-400" />
              Estructura de Costos de Facturación
            </h3>
            <span className="text-[10px] text-zinc-500 uppercase font-bold">Distribución (S/.)</span>
          </div>

          <div className="h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={financialData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name.split(' ')[0]} ${((percent || 0) * 100).toFixed(0)}%`}
                >
                  {financialData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#facc15', borderRadius: '6px' }}
                  formatter={(val: any) => `S/ ${Number(val).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Power Demand Chart */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4 text-yellow-400" />
            Demanda Máxima de Potencia (kW) vs Potencia Contratada
          </h3>
          <span className="text-[10px] text-zinc-500 uppercase font-bold">Norma OSINERGMIN</span>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
              <YAxis stroke="#71717a" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#facc15', borderRadius: '6px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line type="monotone" dataKey="Potencia HP (kW)" stroke="#facc15" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="stepAfter" dataKey="Potencia Contratada (kW)" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Technical Audit Recommendations Panel */}
      <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-lg space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-black rounded text-yellow-400">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-yellow-400 text-sm uppercase tracking-wider">
                Dictamen Técnico & Propuestas de Mejora Eléctrica
              </h3>
              <p className="text-xs text-zinc-400">
                Reglamentos nacionales vigentes (DS 020-97-EM, CNE & OSINERGMIN)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="bg-zinc-950 border border-zinc-800 hover:border-yellow-400/50 p-4 rounded-lg space-y-3 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                      rec.urgency === 'HIGH'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/30'
                    }`}
                  >
                    Urgencia: {rec.urgency}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                    {rec.normRef}
                  </span>
                </div>

                <h4 className="font-bold text-white text-xs uppercase">{rec.title}</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">{rec.description}</p>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                    Ahorro Estimado
                  </span>
                  <span className="font-black text-green-500 text-sm">
                    S/ {rec.estimatedSavingsSoles.toLocaleString('es-PE', { minimumFractionDigits: 2 })} / año
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                    Payback
                  </span>
                  <span className="font-bold text-yellow-400 text-xs flex items-center gap-1 justify-end">
                    <Clock className="w-3.5 h-3.5" />
                    {rec.paybackMonths} meses
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sleek Interface Footer Recommendation Hero Banner matching the design preview */}
      <div className="bg-yellow-400 rounded-lg p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_0_20px_rgba(250,204,21,0.2)]">
        <div className="flex items-start gap-4">
          <div className="bg-black p-3 rounded-full shrink-0 mt-1">
            <Zap className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <h4 className="text-black font-black text-lg uppercase tracking-tight">Diagnóstico de Sistema & Normativa CNE</h4>
            <p className="text-black/80 text-sm max-w-2xl font-medium leading-snug">
              Se detectó factor de potencia fuera del límite regulado en {activeGroup.name}. Recomendación: Ampliación de banco de capacitores automático de 40 kVAR para eliminar penalidades por exceso de energía reactiva según DS 020-97-EM.
            </p>
          </div>
        </div>
        <div className="flex flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto">
          <button
            onClick={() => window.print()}
            className="flex-1 md:flex-none bg-black text-white px-6 py-2.5 rounded font-bold text-xs tracking-wide uppercase hover:scale-105 transition-transform text-center cursor-pointer"
          >
            Exportar Diagnóstico
          </button>
          <button className="flex-1 md:flex-none bg-black/10 border border-black/20 text-black px-6 py-2 rounded font-bold text-[10px] tracking-wide uppercase text-center hover:bg-black/20 transition-colors">
            Enviar a Planta
          </button>
        </div>
      </div>
    </div>
  );
};
