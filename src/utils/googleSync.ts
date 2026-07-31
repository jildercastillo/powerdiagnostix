import { GroupSede } from '../types';
import { buildAnalyticsSummary } from './analytics';

export function copyDataForGoogleSheets(groups: GroupSede[]): boolean {
  try {
    const lines: string[] = [];

    // Header 1: BATCH CONSUMO
    lines.push('=== BATCH CONSUMO ===');
    lines.push(
      [
        'Sede / Fundo',
        'Suministro',
        'Proveedor',
        'Tarifa',
        'Periodo',
        'Pot. Contratada (kW)',
        'Energía Activa HP (kWh)',
        'Energía Activa HFP (kWh)',
        'Energía Activa Total (kWh)',
        'Energía Reactiva (kVARh)',
        'Potencia HP (kW)',
        'Potencia HFP (kW)',
        'Potencia Total (kW)',
        'Pot. Uso Redes HP (kW)',
      ].join('\t')
    );

    groups.forEach((g) => {
      (g.consumptionData || []).forEach((c) => {
        lines.push(
          [
            g.name || 'Sede Principal',
            g.supplyNumber || '',
            c.provider || g.provider || '',
            c.tariff || g.tariff || '',
            c.month || '',
            c.contractedPower || 0,
            c.activeEnergyHP || 0,
            c.activeEnergyHFP || 0,
            c.activeEnergyTotal || 0,
            c.reactiveEnergy || 0,
            c.powerHP || 0,
            c.powerHFP || 0,
            c.powerTotal || 0,
            c.powerNetUseHP || 0,
          ].join('\t')
        );
      });
    });

    lines.push('');
    lines.push('=== BATCH COSTOS ===');
    lines.push(
      [
        'Sede / Fundo',
        'Suministro',
        'Periodo',
        'Cargo Fijo (S/.)',
        'Mantenimiento (S/.)',
        'Energía Activa HP (S/.)',
        'Energía Activa HFP (S/.)',
        'Redes Distribución HP (S/.)',
        'Generación HP (S/.)',
        'Interés Comp. (S/.)',
        'Exceso Reactiva (S/.)',
        'Exceso Potencia (S/.)',
        'Subtotal (S/.)',
        'IGV 18% (S/.)',
        'Aporte LER (S/.)',
        'Aporte FOSE (S/.)',
        'Peajes y Otros (S/.)',
        'TOTAL (S/.)',
      ].join('\t')
    );

    groups.forEach((g) => {
      (g.costData || []).forEach((c) => {
        lines.push(
          [
            g.name || 'Sede Principal',
            g.supplyNumber || '',
            c.month || '',
            c.fixedCharge || 0,
            c.maintenanceFee || 0,
            c.activeEnergyCostHP || 0,
            c.activeEnergyCostHFP || 0,
            c.networkUseCostHP || 0,
            c.generationPowerCostHP || 0,
            c.compInterest || 0,
            c.excessReactiveCost || 0,
            c.excessPowerCost || 0,
            c.subtotal || 0,
            c.igv || 0,
            c.lerContribution || 0,
            c.foseContribution || 0,
            c.peajesOther || 0,
            c.total || 0,
          ].join('\t')
        );
      });
    });

    lines.push('');
    lines.push('=== RESUMEN ANALITICA ===');
    lines.push(
      [
        'Item',
        'Fundo / Sede',
        'Suministro',
        'Consumo Anual (kWh)',
        'Energía Reactiva (kVARh)',
        'Costo Reactiva (S/.)',
        '% Gasto ER',
        'Exceso Potencia (S/.)',
        '% Gasto EP',
        'Costo Energía (S/.)',
        'Peajes y Otros (S/.)',
        'Total Anual (S/.)',
      ].join('\t')
    );

    const analyticsSummary = buildAnalyticsSummary(groups);
    analyticsSummary.forEach((item) => {
      lines.push(
        [
          item.item || 1,
          item.fundoName || '',
          item.supplyNumber || '',
          item.annualConsumptionKWh || 0,
          item.annualReactiveKVARh || 0,
          item.annualReactiveCostSoles || 0,
          `${(item.pctGastoER || 0).toFixed(2)}%`,
          item.excessPowerCostSoles || 0,
          `${(item.pctGastoEP || 0).toFixed(2)}%`,
          item.totalEnergyCostSoles || 0,
          item.peajesOthersCostSoles || 0,
          item.totalAnnualSoles || 0,
        ].join('\t')
      );
    });

    const tsvText = lines.join('\n');
    navigator.clipboard.writeText(tsvText);
    return true;
  } catch (err) {
    console.error('Error copying data:', err);
    return false;
  }
}

export function downloadCSVForGoogleSheets(groups: GroupSede[]): void {
  try {
    const lines: string[] = [];

    // BATCH CONSUMO
    lines.push('BATCH CONSUMO');
    lines.push(
      [
        'Sede / Fundo',
        'Suministro',
        'Proveedor',
        'Tarifa',
        'Periodo',
        'Pot. Contratada (kW)',
        'Energía Activa HP (kWh)',
        'Energía Activa HFP (kWh)',
        'Energía Activa Total (kWh)',
        'Energía Reactiva (kVARh)',
        'Potencia HP (kW)',
        'Potencia HFP (kW)',
        'Potencia Total (kW)',
        'Pot. Uso Redes HP (kW)',
      ]
        .map((x) => `"${x}"`)
        .join(',')
    );

    groups.forEach((g) => {
      (g.consumptionData || []).forEach((c) => {
        lines.push(
          [
            g.name || 'Sede Principal',
            g.supplyNumber || '',
            c.provider || g.provider || '',
            c.tariff || g.tariff || '',
            c.month || '',
            c.contractedPower || 0,
            c.activeEnergyHP || 0,
            c.activeEnergyHFP || 0,
            c.activeEnergyTotal || 0,
            c.reactiveEnergy || 0,
            c.powerHP || 0,
            c.powerHFP || 0,
            c.powerTotal || 0,
            c.powerNetUseHP || 0,
          ]
            .map((x) => `"${x}"`)
            .join(',')
        );
      });
    });

    lines.push('');
    lines.push('BATCH COSTOS');
    lines.push(
      [
        'Sede / Fundo',
        'Suministro',
        'Periodo',
        'Cargo Fijo (S/.)',
        'Mantenimiento (S/.)',
        'Energía Activa HP (S/.)',
        'Energía Activa HFP (S/.)',
        'Redes Distribución HP (S/.)',
        'Generación HP (S/.)',
        'Interés Comp. (S/.)',
        'Exceso Reactiva (S/.)',
        'Exceso Potencia (S/.)',
        'Subtotal (S/.)',
        'IGV 18% (S/.)',
        'Aporte LER (S/.)',
        'Aporte FOSE (S/.)',
        'Peajes y Otros (S/.)',
        'TOTAL (S/.)',
      ]
        .map((x) => `"${x}"`)
        .join(',')
    );

    groups.forEach((g) => {
      (g.costData || []).forEach((c) => {
        lines.push(
          [
            g.name || 'Sede Principal',
            g.supplyNumber || '',
            c.month || '',
            c.fixedCharge || 0,
            c.maintenanceFee || 0,
            c.activeEnergyCostHP || 0,
            c.activeEnergyCostHFP || 0,
            c.networkUseCostHP || 0,
            c.generationPowerCostHP || 0,
            c.compInterest || 0,
            c.excessReactiveCost || 0,
            c.excessPowerCost || 0,
            c.subtotal || 0,
            c.igv || 0,
            c.lerContribution || 0,
            c.foseContribution || 0,
            c.peajesOther || 0,
            c.total || 0,
          ]
            .map((x) => `"${x}"`)
            .join(',')
        );
      });
    });

    lines.push('');
    lines.push('RESUMEN ANALITICA');
    lines.push(
      [
        'Item',
        'Fundo / Sede',
        'Suministro',
        'Consumo Anual (kWh)',
        'Energía Reactiva (kVARh)',
        'Costo Reactiva (S/.)',
        '% Gasto ER',
        'Exceso Potencia (S/.)',
        '% Gasto EP',
        'Costo Energía (S/.)',
        'Peajes y Otros (S/.)',
        'Total Anual (S/.)',
      ]
        .map((x) => `"${x}"`)
        .join(',')
    );

    const analyticsSummary = buildAnalyticsSummary(groups);
    analyticsSummary.forEach((item) => {
      lines.push(
        [
          item.item || 1,
          item.fundoName || '',
          item.supplyNumber || '',
          item.annualConsumptionKWh || 0,
          item.annualReactiveKVARh || 0,
          item.annualReactiveCostSoles || 0,
          `${(item.pctGastoER || 0).toFixed(2)}%`,
          item.excessPowerCostSoles || 0,
          `${(item.pctGastoEP || 0).toFixed(2)}%`,
          item.totalEnergyCostSoles || 0,
          item.peajesOthersCostSoles || 0,
          item.totalAnnualSoles || 0,
        ]
          .map((x) => `"${x}"`)
          .join(',')
      );
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + lines.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Base_de_Datos_PowerDiagnostix.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error('Error downloading CSV:', err);
  }
}

export async function createDatabaseInGoogleSheets(
  groups: GroupSede[],
  providedToken?: string
): Promise<{ success: boolean; spreadsheetId?: string; spreadsheetUrl?: string; message?: string; error?: string }> {
  try {
    const analyticsSummary = buildAnalyticsSummary(groups);
    const token = providedToken || localStorage.getItem('powerdiagnostix_google_access_token');
    const existingSpreadsheetId = localStorage.getItem('powerdiagnostix_sheet_id') || undefined;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch('/api/create-google-sheet', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        allGroups: groups,
        analyticsSummary,
        spreadsheetId: existingSpreadsheetId,
      }),
    });

    const resData = await response.json();
    if (resData.spreadsheetUrl) {
      localStorage.setItem('powerdiagnostix_sheet_url', resData.spreadsheetUrl);
    }
    if (resData.spreadsheetId) {
      localStorage.setItem('powerdiagnostix_sheet_id', resData.spreadsheetId);
    }
    return resData;
  } catch (err: any) {
    console.error('Error creating database in Google Sheets:', err);
    return {
      success: false,
      message: err?.message || 'Error de conexión al crear la base de datos.',
    };
  }
}

export async function syncDataToGoogleSheets(
  groups: GroupSede[],
  customWebhookUrl?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const token = localStorage.getItem('powerdiagnostix_google_access_token');
    // If token exists, sync directly via API
    if (token) {
      const res = await createDatabaseInGoogleSheets(groups, token);
      if (res.success) {
        return {
          success: true,
          message: res.message || 'Sincronización automática a Google Sheets completada.',
        };
      }
    }

    // Fallback to Webhook if token not present or fails
    const webhookUrl =
      customWebhookUrl ||
      localStorage.getItem('powerdiagnostix_webhook_url') ||
      '';

    if (!webhookUrl) {
      return {
        success: false,
        message: 'Por favor inicia sesión con Google para sincronizar automáticamente, o configura un Webhook URL.',
      };
    }

    const analyticsSummary = buildAnalyticsSummary(groups);

    const response = await fetch('/api/sync-google-sheets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        webhookUrl,
        allGroups: groups,
        analyticsSummary,
      }),
    });

    const resData = await response.json();
    return resData;
  } catch (err: any) {
    console.error('Error in syncDataToGoogleSheets:', err);
    return {
      success: false,
      message: err?.message || 'Error de conexión con el servidor de sincronización.',
    };
  }
}
