export type MonthName =
  | 'Enero'
  | 'Febrero'
  | 'Marzo'
  | 'Abril'
  | 'Mayo'
  | 'Junio'
  | 'Julio'
  | 'Agosto'
  | 'Setiembre'
  | 'Octubre'
  | 'Noviembre'
  | 'Diciembre';

export const MONTHS_LIST: MonthName[] = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Setiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export interface CustomColumn {
  id: string;
  label: string;
  type: 'number' | 'text' | 'currency';
  section: 'consumption' | 'cost';
}

export interface ConsumptionRow {
  month: MonthName;
  provider: string;
  tariff: string;
  contractedPower: number; // kW
  activeEnergyHP: number; // kWh
  activeEnergyHFP: number; // kWh
  activeEnergyTotal: number; // kWh
  reactiveEnergy: number; // kVARh
  powerHP: number; // kW
  powerHFP: number; // kW
  powerTotal: number; // kW
  powerNetUseHP: number; // kW
  customFields?: Record<string, number | string>;
}

export interface CostRow {
  month: MonthName;
  fixedCharge: number; // Cargo Fijo Mensual S/.
  maintenanceFee: number; // Reposición y Mantenimiento S/.
  activeEnergyCostHP: number; // S/.
  activeEnergyCostHFP: number; // S/.
  networkUseCostHP: number; // Pot. Uso Redes Distrib S/.
  generationPowerCostHP: number; // Pot. Activa Generación S/.
  compInterest: number; // Interés Compensatorio S/.
  excessReactiveCost: number; // Exceso Energía Reactiva S/.
  excessPowerCost: number; // Exceso Potencia S/.
  subtotal: number; // SUBTOTAL S/.
  igv: number; // IGV 18% S/.
  roundingBalance: number; // Saldo por Redondeo S/.
  rounding: number; // Redondeo S/.
  lerContribution: number; // Aporte LER S/.
  foseContribution: number; // Aporte FOSE S/.
  peajesOther: number; // Peajes y Otros S/.
  total: number; // TOTAL S/.
  customFields?: Record<string, number | string>;
}

export interface GroupSede {
  id: string;
  name: string; // ej: "Fundos Ica", "Planta Ica", "Fundo Milagros I"
  company: string;
  supplyNumber: string; // ej: "15602354"
  provider: string; // ej: "Enosa", "Luz del Sur"
  tariff: string; // ej: "MT3"
  voltageLevel: string; // ej: "22.9 kV"
  consumptionData: ConsumptionRow[];
  costData: CostRow[];
  customColumnsConsumption: CustomColumn[];
  customColumnsCost: CustomColumn[];
}

export interface AnalyticsSummaryRow {
  id: string;
  item: number;
  fundoName: string;
  supplyNumber: string;
  annualConsumptionKWh: number;
  annualReactiveKVARh: number;
  annualReactiveCostSoles: number;
  pctGastoER: number;
  excessPowerCostSoles: number;
  pctGastoEP: number;
  totalEnergyCostSoles: number;
  peajesOthersCostSoles: number;
  totalAnnualSoles: number;
  alerts: string[];
}

export interface EnergyAuditRecommendation {
  id: string;
  category: 'POWER_FACTOR' | 'CONTRACTED_POWER' | 'TARIFF_OPTION' | 'PEAK_LOAD' | 'QUALITY';
  title: string;
  description: string;
  normRef: string;
  estimatedSavingsSoles: number;
  paybackMonths: number;
  urgency: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface ExtractionRequest {
  fileBase64: string;
  fileName: string;
  groupName: string;
  supplyNumber?: string;
  month?: MonthName;
  extractionMode: 'full' | 'specific';
  targetFields?: string[];
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  sheetName: string;
  webhookUrl: string;
  status: 'connected' | 'disconnected' | 'syncing';
  lastSync: string | null;
}

export type UserRole = 'admin' | 'user';

export interface AppUser {
  id: string;
  name: string;
  email: string; // Used as username / email
  password?: string; // Password for authentication
  role: UserRole;
  assignedSedes: string[]; // ['all'] or group IDs
  avatarUrl?: string;
  status: 'active' | 'suspended';
  createdAt: string;
}
