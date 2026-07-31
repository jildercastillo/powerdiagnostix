import React, { useState } from 'react';
import { GroupSede } from '../types';
import {
  syncDataToGoogleSheets,
  createDatabaseInGoogleSheets,
  copyDataForGoogleSheets,
  downloadCSVForGoogleSheets,
} from '../utils/googleSync';
import { signInWithGoogle } from '../lib/googleAuth';
import {
  FileSpreadsheet,
  X,
  CheckCircle2,
  Copy,
  ExternalLink,
  RefreshCw,
  Zap,
  ChevronDown,
  ChevronUp,
  Check,
  Code2,
  AlertTriangle,
  Info,
  PlusCircle,
  Download,
  ShieldCheck,
} from 'lucide-react';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: GroupSede[];
  activeGroupId: string;
  onSyncSuccess: () => void;
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  groups,
  activeGroupId,
  onSyncSuccess,
}) => {
  const DEFAULT_WEBHOOK = 'https://script.google.com/macros/s/AKfycbxuiHPsohk_PRyOw_uofF41KnK3M6m0Hk2LsV2dJseXzDBuI9obR7bZ6PToOv2J9AGA/exec';

  const [webhookUrl, setWebhookUrl] = useState<string>(() => {
    return localStorage.getItem('powerdiagnostix_webhook_url') || DEFAULT_WEBHOOK;
  });
  const [sheetUrl, setSheetUrl] = useState<string>(() => {
    return localStorage.getItem('powerdiagnostix_sheet_url') || 'https://docs.google.com/spreadsheets/u/0/';
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState<boolean>(false);
  const [isAutoSyncing, setIsAutoSyncing] = useState<boolean>(false);
  const [dataCopied, setDataCopied] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [scriptCopied, setScriptCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleWebhookChange = (val: string) => {
    setWebhookUrl(val);
    try {
      localStorage.setItem('powerdiagnostix_webhook_url', val);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSheetUrlChange = (val: string) => {
    setSheetUrl(val);
    try {
      localStorage.setItem('powerdiagnostix_sheet_url', val);
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenDatabase = () => {
    const target = sheetUrl || 'https://docs.google.com/spreadsheets/u/0/';
    window.open(target, '_blank', 'noopener,noreferrer');
  };

  const handleAutomaticDirectSync = async () => {
    setIsAutoSyncing(true);
    setSyncStatus('idle');
    setSyncMessage(null);

    try {
      let token = localStorage.getItem('powerdiagnostix_google_access_token');
      if (!token) {
        const authRes = await signInWithGoogle();
        token = authRes.accessToken;
      }

      const res = await createDatabaseInGoogleSheets(groups, token);
      setIsAutoSyncing(false);

      if (res.success && res.spreadsheetUrl) {
        setSheetUrl(res.spreadsheetUrl);
        setSyncStatus('success');
        setSyncMessage('¡Tus datos se enviaron y actualizaron directamente en tu hoja de Google Sheets en tu Google Drive sin copiar ni pegar nada!');
        onSyncSuccess();
      } else if (res.error) {
        // Try re-authenticating once if token expired
        const authRes = await signInWithGoogle();
        const retryRes = await createDatabaseInGoogleSheets(groups, authRes.accessToken);
        if (retryRes.success && retryRes.spreadsheetUrl) {
          setSheetUrl(retryRes.spreadsheetUrl);
          setSyncStatus('success');
          setSyncMessage('¡Sincronización automática a Google Sheets exitosa!');
          onSyncSuccess();
        } else {
          setSyncStatus('error');
          setSyncMessage(retryRes.error || 'No se pudo conectar con Google Sheets.');
        }
      }
    } catch (err: any) {
      setIsAutoSyncing(false);
      setSyncStatus('error');
      setSyncMessage(err?.message || 'Se canceló la autenticación con Google.');
    }
  };

  const handleCopyAllData = () => {
    const success = copyDataForGoogleSheets(groups);
    if (success) {
      setDataCopied(true);
      setSyncStatus('success');
      setSyncMessage('¡Data copiada al portapapeles! Ahora abre tu Google Sheet ("Data app"), haz clic en la celda A1 y presiona Ctrl + V (o Cmd + V) para pegar todas las tablas.');
      setTimeout(() => setDataCopied(false), 4000);
    }
  };

  const handleDownloadCSV = () => {
    downloadCSVForGoogleSheets(groups);
    setSyncStatus('success');
    setSyncMessage('Archivo CSV descargado. Puedes ir a tu Google Sheet y presionar Archivo > Importar para cargarlo.');
  };

  const handleCreateNewDatabase = async () => {
    setIsCreatingSheet(true);
    setSyncStatus('idle');
    setSyncMessage(null);

    const res = await createDatabaseInGoogleSheets(groups);
    setIsCreatingSheet(false);

    if (res.spreadsheetUrl) {
      setSheetUrl(res.spreadsheetUrl);
      setSyncStatus('success');
      setSyncMessage(`¡Base de Datos creada con éxito en tu Google Drive! Las 3 pestañas con tu data registrada están listas.`);
      onSyncSuccess();
    } else {
      window.open('https://docs.google.com/spreadsheets/create', '_blank', 'noopener,noreferrer');
      setSyncStatus('success');
      setSyncMessage('Se abrió una nueva hoja de Google Sheets. Puedes pegar tus datos directamente en la celda A1.');
    }
  };

  const handleSyncToSheets = async () => {
    setIsSyncing(true);
    setSyncStatus('idle');
    setSyncMessage(null);

    const res = await syncDataToGoogleSheets(groups, webhookUrl);

    setIsSyncing(false);
    if (res.success) {
      setSyncStatus('success');
      setSyncMessage('¡Excelente! Las 3 pestañas ("Batch Consumo", "Batch Costos" y "Resumen Analitica") fueron enviadas al Webhook.');
      onSyncSuccess();
    } else {
      setSyncStatus('error');
      setSyncMessage(res.message || 'No se pudo sincronizar. Verifica que el Apps Script de tu Google Sheet esté publicado para "Cualquiera" (Anyone).');
    }
  };

  const googleAppsScriptCode = `function doGet(e) {
  return processRequest(e);
}

function doPost(e) {
  return processRequest(e);
}

function processRequest(e) {
  try {
    var rawData = "";
    if (e && e.postData && e.postData.contents) {
      rawData = e.postData.contents;
    } else if (e && e.parameter && e.parameter.payload) {
      rawData = e.parameter.payload;
    } else if (e && e.parameter && e.parameter.data) {
      rawData = e.parameter.data;
    }

    if (!rawData) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "No se recibieron datos en la petición."
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var data = JSON.parse(rawData);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    var groupsToProcess = data.allGroups || (data.activeGroup ? [data.activeGroup] : (data.name ? [data] : []));
    var analyticsData = data.analyticsSummary || [];

    // 1. HOJA "Batch Consumo"
    var sheetConsumo = ss.getSheetByName("Batch Consumo");
    if (!sheetConsumo) {
      sheetConsumo = ss.insertSheet("Batch Consumo");
    }
    sheetConsumo.clearContents();
    sheetConsumo.appendRow([
      "Sede / Fundo", "Suministro", "Proveedor", "Tarifa", "Periodo",
      "Pot. Contratada (kW)", "Energía Activa HP (kWh)", "Energía Activa HFP (kWh)",
      "Energía Activa Total (kWh)", "Energía Reactiva (kVARh)", "Potencia HP (kW)",
      "Potencia HFP (kW)", "Potencia Total (kW)", "Pot. Uso Redes HP (kW)"
    ]);
    sheetConsumo.getRange(1, 1, 1, 14).setBackground("#eab308").setFontWeight("bold").setFontColor("#000000");

    if (groupsToProcess && groupsToProcess.length > 0) {
      groupsToProcess.forEach(function(g) {
        if (g.consumptionData && g.consumptionData.length > 0) {
          g.consumptionData.forEach(function(row) {
            sheetConsumo.appendRow([
              g.name || "Sede Principal", g.supplyNumber || "", row.provider || g.provider || "",
              row.tariff || g.tariff || "", row.month || "", row.contractedPower || 0,
              row.activeEnergyHP || 0, row.activeEnergyHFP || 0, row.activeEnergyTotal || 0,
              row.reactiveEnergy || 0, row.powerHP || 0, row.powerHFP || 0, row.powerTotal || 0, row.powerNetUseHP || 0
            ]);
          });
        }
      });
    }

    // 2. HOJA "Batch Costos"
    var sheetCostos = ss.getSheetByName("Batch Costos");
    if (!sheetCostos) {
      sheetCostos = ss.insertSheet("Batch Costos");
    }
    sheetCostos.clearContents();
    sheetCostos.appendRow([
      "Sede / Fundo", "Suministro", "Periodo", "Cargo Fijo (S/.)", "Mantenimiento (S/.)",
      "Energía Activa HP (S/.)", "Energía Activa HFP (S/.)", "Redes Distribución HP (S/.)",
      "Generación HP (S/.)", "Interés Comp. (S/.)", "Exceso Reactiva (S/.)", "Exceso Potencia (S/.)",
      "Subtotal (S/.)", "IGV 18% (S/.)", "Aporte LER (S/.)", "Aporte FOSE (S/.)", "Peajes y Otros (S/.)", "TOTAL (S/.)"
    ]);
    sheetCostos.getRange(1, 1, 1, 18).setBackground("#eab308").setFontWeight("bold").setFontColor("#000000");

    if (groupsToProcess && groupsToProcess.length > 0) {
      groupsToProcess.forEach(function(g) {
        if (g.costData && g.costData.length > 0) {
          g.costData.forEach(function(row) {
            sheetCostos.appendRow([
              g.name || "Sede Principal", g.supplyNumber || "", row.month || "",
              row.fixedCharge || 0, row.maintenanceFee || 0, row.activeEnergyCostHP || 0,
              row.activeEnergyCostHFP || 0, row.networkUseCostHP || 0, row.generationPowerCostHP || 0,
              row.compInterest || 0, row.excessReactiveCost || 0, row.excessPowerCost || 0,
              row.subtotal || 0, row.igv || 0, row.lerContribution || 0, row.foseContribution || 0,
              row.peajesOther || 0, row.total || 0
            ]);
          });
        }
      });
    }

    // 3. HOJA "Resumen Analitica"
    var sheetAnalitica = ss.getSheetByName("Resumen Analitica");
    if (!sheetAnalitica) {
      sheetAnalitica = ss.getSheetByName("Resumen Analítica") || ss.insertSheet("Resumen Analitica");
    }
    sheetAnalitica.clearContents();
    sheetAnalitica.appendRow([
      "Item", "Fundo / Sede", "Suministro", "Consumo Anual (kWh)", "Energía Reactiva (kVARh)",
      "Costo Reactiva (S/.)", "% Gasto ER", "Exceso Potencia (S/.)", "% Gasto EP",
      "Costo Energía (S/.)", "Peajes y Otros (S/.)", "Total Anual (S/.)"
    ]);
    sheetAnalitica.getRange(1, 1, 1, 12).setBackground("#eab308").setFontWeight("bold").setFontColor("#000000");

    if (analyticsData && analyticsData.length > 0) {
      analyticsData.forEach(function(item) {
        sheetAnalitica.appendRow([
          item.item || 1, item.fundoName || "", item.supplyNumber || "",
          item.annualConsumptionKWh || 0, item.annualReactiveKVARh || 0,
          item.annualReactiveCostSoles || 0, (item.pctGastoER || 0).toFixed(2) + "%",
          item.excessPowerCostSoles || 0, (item.pctGastoEP || 0).toFixed(2) + "%",
          item.totalEnergyCostSoles || 0, item.peajesOthersCostSoles || 0,
          item.totalAnnualSoles || 0
        ]);
      });
    }

    // Auto-eliminar la hoja inicial por defecto "Hoja 1" si existen las nuevas hojas
    try {
      var unusedSheet = ss.getSheetByName("Hoja 1") || ss.getSheetByName("Sheet1");
      if (unusedSheet && ss.getSheets().length > 1) {
        ss.deleteSheet(unusedSheet);
      }
    } catch(e) {}

    return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Data cargada correctamente" })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}`;

  const copyScript = () => {
    navigator.clipboard.writeText(googleAppsScriptCode);
    setScriptCopied(true);
    setTimeout(() => setScriptCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-xl max-w-xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500 text-black rounded-lg font-black shadow-md">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-white text-lg tracking-tight uppercase">
                Vincular & Cargar a Google Sheets
              </h3>
              <p className="text-xs text-zinc-400">
                Llenar tu hoja de cálculo con la data extraída de recibos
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

        {/* 100% AUTOMATIC DIRECT GOOGLE DRIVE SYNC (NO COPY PASTE) */}
        <div className="bg-gradient-to-r from-blue-900/60 via-indigo-950/60 to-purple-900/60 border-2 border-blue-500/80 p-4 rounded-xl space-y-3 shadow-xl">
          <div className="flex items-center gap-2 text-blue-300 font-black text-xs uppercase tracking-wider">
            <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0" />
            <span>100% AUTOMÁTICO EN 1-CLIC (DIRECTO A TU GOOGLE DRIVE)</span>
          </div>
          <p className="text-xs text-zinc-200 leading-relaxed">
            Sin copiar, sin pegar y sin configurar nada. Al presionar el botón, se conectará con tu cuenta de Google y creará/actualizará la base de datos directamente en tu Google Drive.
          </p>
          <button
            onClick={handleAutomaticDirectSync}
            disabled={isAutoSyncing}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-black py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xl active:scale-[0.99]"
          >
            <Zap className={`w-5 h-5 ${isAutoSyncing ? 'animate-spin' : 'text-yellow-300'}`} />
            <span>{isAutoSyncing ? 'Conectando y Sincronizando con Google Drive...' : '⚡ SINCRONIZAR AUTOMÁTICAMENTE EN GOOGLE SHEETS'}</span>
          </button>
        </div>

        {/* Instant Fast Method: Copy to Clipboard or Download */}
        <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
            <Copy className="w-4 h-4 text-emerald-400" />
            <span>OTRAS OPCIONES: COPIAR O DESCARGAR</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={handleCopyAllData}
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-black py-2.5 px-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.99]"
            >
              {dataCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4 text-black" />}
              <span>{dataCopied ? '¡COPIADO!' : '📋 COPIAR DATOS'}</span>
            </button>

            <button
              onClick={handleDownloadCSV}
              className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold py-2.5 px-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow active:scale-[0.99]"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>📥 DESCARGAR CSV</span>
            </button>
          </div>
        </div>

        {/* Webhook Option */}
        <div className="space-y-2.5 border-t border-zinc-800 pt-3">
          <div className="flex items-center justify-between">
            <button
              onClick={handleSyncToSheets}
              disabled={isSyncing}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-yellow-400 font-bold py-2.5 px-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow border border-zinc-700"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Sincronizando...' : '🔄 Sincronizar via Webhook (Apps Script)'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={handleCreateNewDatabase}
              disabled={isCreatingSheet}
              className="w-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-medium py-2 px-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <PlusCircle className={`w-4 h-4 ${isCreatingSheet ? 'animate-spin' : ''}`} />
              <span>{isCreatingSheet ? 'Creando...' : '✨ Crear Hoja Nueva'}</span>
            </button>

            <button
              onClick={handleOpenDatabase}
              className="w-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-blue-400 font-medium py-2 px-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 text-blue-400" />
              <span>📊 Abrir Google Sheets</span>
            </button>
          </div>
        </div>

        {/* Sync Result Alert */}
        {syncStatus === 'success' && (
          <div className="p-3.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 rounded-xl text-xs font-bold flex items-start gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold text-emerald-300">¡Sincronización Completada!</p>
              <p className="text-[11px] text-emerald-200/90 leading-relaxed">{syncMessage}</p>
            </div>
          </div>
        )}

        {syncStatus === 'error' && (
          <div className="p-3.5 bg-red-500/20 border border-red-500/40 text-red-200 rounded-xl text-xs font-bold flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold text-red-300">Atención: No se pudo modificar el Sheet</p>
              <p className="text-[11px] text-red-200/90 leading-relaxed">{syncMessage}</p>
              <p className="text-[10px] text-yellow-300 mt-1">
                Tip: También puedes usar el botón de arriba &quot;📋 COPIAR DATOS&quot; para pegarlos directamente en la celda A1 de tu hoja.
              </p>
            </div>
          </div>
        )}

        {/* Step-by-Step Instructions */}
        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowInstructions(!showInstructions)}>
            <div className="flex items-center gap-2 text-yellow-400 font-bold text-xs uppercase tracking-wider">
              <Info className="w-4 h-4 text-yellow-400" />
              <span>Cómo vincular tu hoja &quot;Data app&quot; mediante Webhook</span>
            </div>
            {showInstructions ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
          </div>

          {showInstructions && (
            <div className="space-y-3 pt-2 text-xs border-t border-zinc-900">
              <div className="grid grid-cols-1 gap-2 text-zinc-300">
                <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800 flex gap-2.5 items-start">
                  <span className="bg-yellow-400 text-black font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">1</span>
                  <div>
                    <p className="font-bold text-white">En tu hoja &quot;Data app&quot;</p>
                    <p className="text-[11px] text-zinc-400">Ve a <strong>Extensiones &gt; Apps Script</strong>.</p>
                  </div>
                </div>

                <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800 flex gap-2.5 items-start">
                  <span className="bg-yellow-400 text-black font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">2</span>
                  <div className="w-full">
                    <p className="font-bold text-white">Pega el código de vinculación</p>
                    <p className="text-[11px] text-zinc-400 mb-2">Borra todo el texto existente y pega este script:</p>
                    <button
                      onClick={copyScript}
                      className="w-full bg-yellow-400 hover:bg-yellow-300 text-black font-bold py-2 rounded text-xs flex items-center justify-center gap-2 cursor-pointer shadow transition-colors"
                    >
                      {scriptCopied ? <Check className="w-4 h-4 text-black" /> : <Copy className="w-4 h-4" />}
                      <span>{scriptCopied ? '¡Código Copiado al Portapapeles!' : 'Copiar Código de Apps Script'}</span>
                    </button>
                  </div>
                </div>

                <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800 flex gap-2.5 items-start">
                  <span className="bg-yellow-400 text-black font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">3</span>
                  <div>
                    <p className="font-bold text-white">Desplegar como Aplicación Web</p>
                    <p className="text-[11px] text-zinc-400">Haz clic en <strong>Desplegar &gt; Nueva implementación</strong>. Selecciona el tipo <strong>Aplicación Web</strong>.</p>
                  </div>
                </div>

                <div className="bg-red-500/10 p-2.5 rounded-lg border border-red-500/30 flex gap-2.5 items-start">
                  <span className="bg-red-500 text-white font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">4</span>
                  <div>
                    <p className="font-bold text-red-400 uppercase">Paso Importante: Quién tiene acceso</p>
                    <p className="text-[11px] text-zinc-300">
                      En <strong>&quot;Quién tiene acceso&quot;</strong>, cambia de &quot;Solo yo&quot; a <strong className="text-yellow-300 underline">&quot;Cualquiera&quot; (Anyone)</strong>.
                    </p>
                  </div>
                </div>

                <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800 flex gap-2.5 items-start">
                  <span className="bg-yellow-400 text-black font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">5</span>
                  <div className="w-full space-y-1">
                    <p className="font-bold text-white">Copia la URL de tu Webhook</p>
                    <p className="text-[11px] text-zinc-400">Pégala aquí:</p>
                    <input
                      type="text"
                      value={webhookUrl}
                      onChange={(e) => handleWebhookChange(e.target.value)}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-xs text-yellow-300 font-mono focus:outline-none focus:border-yellow-400"
                    />
                  </div>
                </div>

                <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800 flex gap-2.5 items-start">
                  <span className="bg-blue-500 text-white font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">6</span>
                  <div className="w-full space-y-1">
                    <p className="font-bold text-white">Enlace a tu Google Sheet &quot;Data app&quot;</p>
                    <p className="text-[11px] text-zinc-400">Guarda aquí la dirección de tu hoja para abrirla con 1-clic:</p>
                    <input
                      type="text"
                      value={sheetUrl}
                      onChange={(e) => handleSheetUrlChange(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                      className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-xs text-blue-300 font-mono focus:outline-none focus:border-blue-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-zinc-800 pt-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold uppercase transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
