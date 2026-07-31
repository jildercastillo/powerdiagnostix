import {
  GroupSede,
  ConsumptionRow,
  CostRow,
  CustomColumn,
  AnalyticsSummaryRow,
  EnergyAuditRecommendation,
} from '../types';

export function calculateConsumptionTotals(
  rows: ConsumptionRow[],
  customCols: CustomColumn[] = []
) {
  const totals = {
    contractedPower: 0,
    activeEnergyHP: 0,
    activeEnergyHFP: 0,
    activeEnergyTotal: 0,
    reactiveEnergy: 0,
    powerHP: 0,
    powerHFP: 0,
    powerTotal: 0,
    powerNetUseHP: 0,
    customTotals: {} as Record<string, number>,
  };

  rows.forEach((r) => {
    totals.contractedPower = r.contractedPower || totals.contractedPower;
    totals.activeEnergyHP += r.activeEnergyHP || 0;
    totals.activeEnergyHFP += r.activeEnergyHFP || 0;
    totals.activeEnergyTotal += r.activeEnergyTotal || 0;
    totals.reactiveEnergy += r.reactiveEnergy || 0;
    totals.powerHP += r.powerHP || 0;
    totals.powerHFP += r.powerHFP || 0;
    totals.powerTotal += r.powerTotal || 0;
    totals.powerNetUseHP += r.powerNetUseHP || 0;

    if (r.customFields) {
      customCols.forEach((col) => {
        if (col.type === 'number' || col.type === 'currency') {
          const val = Number(r.customFields?.[col.id]) || 0;
          totals.customTotals[col.id] = (totals.customTotals[col.id] || 0) + val;
        }
      });
    }
  });

  return totals;
}

export function calculateCostTotals(
  rows: CostRow[],
  customCols: CustomColumn[] = []
) {
  const totals = {
    fixedCharge: 0,
    maintenanceFee: 0,
    activeEnergyCostHP: 0,
    activeEnergyCostHFP: 0,
    networkUseCostHP: 0,
    generationPowerCostHP: 0,
    compInterest: 0,
    excessReactiveCost: 0,
    excessPowerCost: 0,
    subtotal: 0,
    igv: 0,
    roundingBalance: 0,
    rounding: 0,
    lerContribution: 0,
    foseContribution: 0,
    peajesOther: 0,
    total: 0,
    customTotals: {} as Record<string, number>,
  };

  rows.forEach((r) => {
    totals.fixedCharge += r.fixedCharge || 0;
    totals.maintenanceFee += r.maintenanceFee || 0;
    totals.activeEnergyCostHP += r.activeEnergyCostHP || 0;
    totals.activeEnergyCostHFP += r.activeEnergyCostHFP || 0;
    totals.networkUseCostHP += r.networkUseCostHP || 0;
    totals.generationPowerCostHP += r.generationPowerCostHP || 0;
    totals.compInterest += r.compInterest || 0;
    totals.excessReactiveCost += r.excessReactiveCost || 0;
    totals.excessPowerCost += r.excessPowerCost || 0;
    totals.subtotal += r.subtotal || 0;
    totals.igv += r.igv || 0;
    totals.roundingBalance += r.roundingBalance || 0;
    totals.rounding += r.rounding || 0;
    totals.lerContribution += r.lerContribution || 0;
    totals.foseContribution += r.foseContribution || 0;
    totals.peajesOther += r.peajesOther || 0;
    totals.total += r.total || 0;

    if (r.customFields) {
      customCols.forEach((col) => {
        if (col.type === 'number' || col.type === 'currency') {
          const val = Number(r.customFields?.[col.id]) || 0;
          totals.customTotals[col.id] = (totals.customTotals[col.id] || 0) + val;
        }
      });
    }
  });

  return totals;
}

export function buildAnalyticsSummary(groups: GroupSede[]): AnalyticsSummaryRow[] {
  return groups.map((g, idx) => {
    const cTotals = calculateConsumptionTotals(
      g.consumptionData,
      g.customColumnsConsumption
    );
    const costTotals = calculateCostTotals(g.costData, g.customColumnsCost);

    const annualConsumptionKWh = cTotals.activeEnergyTotal;
    const annualReactiveKVARh = cTotals.reactiveEnergy;
    const annualReactiveCostSoles = costTotals.excessReactiveCost * 1.18; // Con IGV
    const excessPowerCostSoles = costTotals.excessPowerCost * 1.18; // Con IGV
    const totalAnnualSoles = costTotals.total;

    const pctGastoER =
      totalAnnualSoles > 0
        ? (annualReactiveCostSoles / totalAnnualSoles) * 100
        : 0;
    const pctGastoEP =
      totalAnnualSoles > 0 ? (excessPowerCostSoles / totalAnnualSoles) * 100 : 0;

    const totalEnergyCostSoles =
      (costTotals.activeEnergyCostHP + costTotals.activeEnergyCostHFP) * 1.18;

    const peajesOthersCostSoles = Math.max(
      0,
      totalAnnualSoles - totalEnergyCostSoles - annualReactiveCostSoles - excessPowerCostSoles
    );

    const alerts: string[] = [];
    if (annualReactiveCostSoles > 1000) {
      alerts.push(`Penalidad por Energía Reactiva: S/ ${annualReactiveCostSoles.toFixed(2)} anual`);
    }
    if (excessPowerCostSoles > 500) {
      alerts.push(`Cobro por Exceso de Potencia: S/ ${excessPowerCostSoles.toFixed(2)} anual`);
    }
    if (cTotals.reactiveEnergy > cTotals.activeEnergyTotal * 0.3) {
      alerts.push('Bajo Factor de Potencia (cos φ < 0.96)');
    }

    return {
      id: g.id,
      item: idx + 1,
      fundoName: g.name,
      supplyNumber: g.supplyNumber,
      annualConsumptionKWh,
      annualReactiveKVARh,
      annualReactiveCostSoles,
      pctGastoER,
      excessPowerCostSoles,
      pctGastoEP,
      totalEnergyCostSoles,
      peajesOthersCostSoles,
      totalAnnualSoles,
      alerts,
    };
  });
}

export function generateTechnicalRecommendations(
  groups: GroupSede[]
): EnergyAuditRecommendation[] {
  const recommendations: EnergyAuditRecommendation[] = [];

  let totalReactiveCostAll = 0;
  let totalExcessPowerAll = 0;
  let highestReactiveGroup: GroupSede | null = null;
  let maxReactiveCost = 0;

  groups.forEach((g) => {
    const costTot = calculateCostTotals(g.costData);
    const reactiveSoles = costTot.excessReactiveCost * 1.18;
    const powerExcessSoles = costTot.excessPowerCost * 1.18;

    totalReactiveCostAll += reactiveSoles;
    totalExcessPowerAll += powerExcessSoles;

    if (reactiveSoles > maxReactiveCost) {
      maxReactiveCost = reactiveSoles;
      highestReactiveGroup = g;
    }
  });

  // Recommendation 1: Capacitor Bank / Power Factor Correction
  if (totalReactiveCostAll > 1500) {
    recommendations.push({
      id: 'rec-1',
      category: 'POWER_FACTOR',
      title: 'Instalación de Banco de Condensadores Automático (Filtro Anti-Armónicos)',
      description: `Se ha identificado un penalizable gasto anual de S/ ${totalReactiveCostAll.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} por exceso de energía reactiva inductiva en las sedes (${highestReactiveGroup ? (highestReactiveGroup as GroupSede).name : 'Sedes varias'}). Según la norma OSINERGMIN N° 206-2013-OS/CD, corregir el factor de potencia cos φ > 0.96 mediante un banco automático eliminará el 100% de esta penalidad mensual.`,
      normRef: 'OSINERGMIN N° 206-2013-OS/CD & CNE Suministro 2011 Reg. 018',
      estimatedSavingsSoles: totalReactiveCostAll,
      paybackMonths: Math.max(3, Math.round(18000 / (totalReactiveCostAll / 12))),
      urgency: 'HIGH',
    });
  }

  // Recommendation 2: Contracted Power Adjustment
  if (totalExcessPowerAll > 800) {
    recommendations.push({
      id: 'rec-2',
      category: 'CONTRACTED_POWER',
      title: 'Ajuste y Re-Contratación de Potencia en Horas Punta (HP / HFP)',
      description: `Existen cobros adicionales por Exceso de Potencia que ascienden a S/ ${totalExcessPowerAll.toLocaleString('es-PE', { minimumFractionDigits: 2 })} anuales. Se recomienda renegociar con la distribuidora la Potencia Contratada adaptada al perfil de demanda máxima registrado para evitar tarifas de penalización de 2x sobre el precio regular por kW excedido.`,
      normRef: 'Reglamento de la Ley de Concesiones Eléctricas (D.S. 009-93-EM)',
      estimatedSavingsSoles: totalExcessPowerAll * 0.85,
      paybackMonths: 2,
      urgency: 'HIGH',
    });
  }

  // Recommendation 3: Tariff Switch Optimization (MT2 vs MT3)
  recommendations.push({
    id: 'rec-3',
    category: 'TARIFF_OPTION',
    title: 'Evaluación y Migración de Opción Tarifaria (Opción MT2 vs MT3)',
    description: `Para sedes agroindustriales con alta concentración de bombeo de agua nocturno (Horas Fuera de Punta HFP - 23:00 a 18:00), migrar a una opción tarifaria MT2 o ajustar los horarios de operación durante las Horas Punta (18:00 a 23:00) reducirá el costo unitario de energía activa hasta en un 18%.`,
    normRef: 'Pliego Tarifario Regulado OSINERGMIN para Media Tensión',
    estimatedSavingsSoles: 12500.0,
    paybackMonths: 4,
    urgency: 'MEDIUM',
  });

  // Recommendation 4: Harmonic Audit & Energy Quality IEEE 519
  recommendations.push({
    id: 'rec-4',
    category: 'QUALITY',
    title: 'Auditoría de Calidad de Energía y Análisis de Armónicos (IEEE 519 / CNE)',
    description: `Realizar monitoreo continuo de transitorios de voltaje y distorsión armónica total (THDi > 15%) en los variadores de frecuencia de bombas de agua. Esto previene sobrecalentamiento en transformadores de aislamiento y disparos intempestivos en interruptores de protección.`,
    normRef: 'CNE Calidad de Suministro & Estándar IEEE 519-2022',
    estimatedSavingsSoles: 6400.0,
    paybackMonths: 6,
    urgency: 'MEDIUM',
  });

  return recommendations;
}
