import React, { useState, useRef } from 'react';
import { GroupSede, MonthName, MONTHS_LIST } from '../types';
import {
  Upload,
  X,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Layers,
  Settings2,
  CheckSquare,
  Square,
  Loader2,
  Cpu,
} from 'lucide-react';

interface UploadReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: GroupSede[];
  activeGroupId: string;
  onDataExtracted: (
    targetGroupId: string,
    extractedResult: any,
    targetMonth: MonthName
  ) => void;
  onCreateGroup: (name: string, supplyNumber: string, provider: string) => string;
}

export const UploadReceiptModal: React.FC<UploadReceiptModalProps> = ({
  isOpen,
  onClose,
  groups,
  activeGroupId,
  onDataExtracted,
  onCreateGroup,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [targetGroupId, setTargetGroupId] = useState<string>(activeGroupId);
  const [isCreatingNewGroup, setIsCreatingNewGroup] = useState<boolean>(false);
  const [newGroupName, setNewGroupName] = useState<string>('');
  const [newGroupSupply, setNewGroupSupply] = useState<string>('');
  const [newGroupProvider, setNewGroupProvider] = useState<string>('Enosa');

  const [selectedMonth, setSelectedMonth] = useState<MonthName>('Enero');
  const [extractionMode, setExtractionMode] = useState<'full' | 'specific'>('full');

  // Specific extraction points checkboxes
  const [specificFields, setSpecificFields] = useState<{ [key: string]: boolean }>({
    'Exceso de Potencia': true,
    'Exceso de Energía Reactiva': true,
    'Potencia Contratada (kW)': true,
    'Energía Activa HP y HFP (kWh)': true,
    'Potencia HP y HFP (kW)': true,
    'Subtotal, IGV y Total Facturado': true,
    'Costos de Peajes y Transmisión': false,
    'Reposición y Mantenimiento': false,
  });
  const [customPointsInput, setCustomPointsInput] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractedPreview, setExtractedPreview] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setErrorMsg(null);

      const reader = new FileReader();
      reader.onload = (evt) => {
        setFilePreview(evt.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleField = (field: string) => {
    setSpecificFields((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleStartExtraction = async () => {
    if (!selectedFile || !filePreview) {
      setErrorMsg('Por favor selecciona un archivo de recibo (PDF o Imagen).');
      return;
    }

    let finalGroupId = targetGroupId;
    if (isCreatingNewGroup) {
      if (!newGroupName.trim()) {
        setErrorMsg('Por favor ingresa un nombre para la nueva Sede o Fundo.');
        return;
      }
      finalGroupId = onCreateGroup(
        newGroupName.trim(),
        newGroupSupply.trim() || '15600000',
        newGroupProvider
      );
    }

    setIsLoading(true);
    setErrorMsg(null);

    const activeSpecificPoints = Object.entries(specificFields)
      .filter(([_, enabled]) => enabled)
      .map(([name]) => name);

    if (customPointsInput.trim()) {
      activeSpecificPoints.push(customPointsInput.trim());
    }

    try {
      const response = await fetch('/api/extract-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: filePreview,
          mimeType: selectedFile.type,
          extractionMode,
          targetFields: activeSpecificPoints,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Error al comunicarse con el servidor AI');
      }

      setExtractedPreview(data.extractedData);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err.message ||
          'Ocurrió un error al procesar el recibo. Verifica la clave GEMINI_API_KEY en Secrets.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmAndSave = () => {
    if (!extractedPreview) return;

    let finalGroupId = targetGroupId;
    if (isCreatingNewGroup) {
      finalGroupId = onCreateGroup(
        newGroupName.trim(),
        newGroupSupply.trim() || '15600000',
        newGroupProvider
      );
    }

    onDataExtracted(finalGroupId, extractedPreview, selectedMonth);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-lg max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-yellow-400 text-black flex items-center justify-between border-b border-black/15">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-black text-yellow-400 rounded">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-black text-base uppercase tracking-tight">
                Cargar Recibo de Energía
              </h3>
              <p className="text-xs text-black/80 font-bold">
                Extracción inteligente Asistida por IA Gemini para Bachs de Consumo y Costos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-black/80 hover:text-black p-1.5 rounded hover:bg-black/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-sm">
          {/* Step 1: Sede / Group Selection */}
          <div className="bg-neutral-950/60 p-4 rounded-xl border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-yellow-400 text-xs uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-yellow-500" />
                1. Asignación de Sede / Fundo / Planta
              </label>
              <button
                type="button"
                onClick={() => setIsCreatingNewGroup(!isCreatingNewGroup)}
                className="text-xs text-yellow-400 hover:underline flex items-center gap-1 font-semibold"
              >
                {isCreatingNewGroup ? '← Seleccionar Sede Existente' : '+ Crear Nueva Sede'}
              </button>
            </div>

            {!isCreatingNewGroup ? (
              <select
                value={targetGroupId}
                onChange={(e) => setTargetGroupId(e.target.value)}
                className="w-full bg-neutral-900 text-white border border-neutral-700 rounded-lg p-2.5 font-medium focus:ring-2 focus:ring-yellow-500 focus:outline-none"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} - (Suministro {g.supplyNumber} / {g.provider})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-neutral-900 p-3 rounded-lg border border-yellow-500/30">
                <div>
                  <label className="text-xs text-neutral-400 font-semibold block mb-1">
                    Nombre de Sede
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Fundo Ica Sur"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-xs focus:ring-1 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400 font-semibold block mb-1">
                    Nro. Suministro
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: 16054321"
                    value={newGroupSupply}
                    onChange={(e) => setNewGroupSupply(e.target.value)}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-xs focus:ring-1 focus:ring-yellow-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400 font-semibold block mb-1">
                    Distribuidora
                  </label>
                  <select
                    value={newGroupProvider}
                    onChange={(e) => setNewGroupProvider(e.target.value)}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-xs focus:ring-1 focus:ring-yellow-500"
                  >
                    <option value="Enosa">Enosa</option>
                    <option value="Luz del Sur">Luz del Sur</option>
                    <option value="Pluz/Enel">Pluz / Enel</option>
                    <option value="Seal">Seal</option>
                    <option value="Electroperú">Electroperú</option>
                    <option value="Hidrandina">Hidrandina</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: File Upload */}
          <div className="bg-neutral-950/60 p-4 rounded-xl border border-neutral-800 space-y-3">
            <label className="font-bold text-yellow-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <Upload className="w-4 h-4 text-yellow-500" />
              2. Documento o Imagen del Recibo
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {!selectedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-neutral-700 hover:border-yellow-500/60 rounded-xl p-6 text-center cursor-pointer transition-colors bg-neutral-900/40 hover:bg-neutral-900/80 group"
              >
                <Upload className="w-8 h-8 mx-auto mb-2 text-neutral-500 group-hover:text-yellow-400 transition-colors" />
                <p className="font-semibold text-neutral-200">
                  Haz clic o arrastra aquí tu recibo de energía
                </p>
                <p className="text-xs text-neutral-400 mt-1">
                  Formatos soportados: PDF, PNG, JPG, JPEG (Máx 20MB)
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-neutral-900 p-3 rounded-lg border border-yellow-500/40">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-yellow-500" />
                  <div>
                    <p className="font-bold text-white text-xs sm:text-sm">{selectedFile.name}</p>
                    <p className="text-[11px] text-neutral-400">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {selectedFile.type}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setFilePreview(null);
                  }}
                  className="text-neutral-400 hover:text-red-400 text-xs underline font-semibold"
                >
                  Cambiar archivo
                </button>
              </div>
            )}
          </div>

          {/* Step 3: Extraction Mode & Points Selection */}
          <div className="bg-neutral-950/60 p-4 rounded-xl border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <label className="font-bold text-yellow-400 text-xs uppercase tracking-wider flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-yellow-500" />
                3. Modo de Extracción y Puntos de Interés
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-400 font-semibold">Mes de destino:</span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value as MonthName)}
                  className="bg-neutral-900 border border-neutral-700 text-yellow-300 font-bold text-xs p-1.5 rounded focus:ring-1 focus:ring-yellow-500"
                >
                  {MONTHS_LIST.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Radio Modes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                onClick={() => setExtractionMode('full')}
                className={`p-3 rounded-lg border cursor-pointer flex items-start gap-3 transition-all ${
                  extractionMode === 'full'
                    ? 'bg-yellow-500/10 border-yellow-500 text-yellow-300'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="mt-0.5">
                  {extractionMode === 'full' ? (
                    <CheckCircle2 className="w-5 h-5 text-yellow-400" />
                  ) : (
                    <Square className="w-5 h-5 text-neutral-600" />
                  )}
                </div>
                <div>
                  <p className="font-bold text-xs text-white uppercase">Información Completa</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Extrae todos los campos posibles de Consumo y Facturación automáticamente.
                  </p>
                </div>
              </label>

              <label
                onClick={() => setExtractionMode('specific')}
                className={`p-3 rounded-lg border cursor-pointer flex items-start gap-3 transition-all ${
                  extractionMode === 'specific'
                    ? 'bg-yellow-500/10 border-yellow-500 text-yellow-300'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="mt-0.5">
                  {extractionMode === 'specific' ? (
                    <CheckCircle2 className="w-5 h-5 text-yellow-400" />
                  ) : (
                    <Square className="w-5 h-5 text-neutral-600" />
                  )}
                </div>
                <div>
                  <p className="font-bold text-xs text-white uppercase">Puntos Específicos</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Indica los puntos o cobros particulares que te interesa extraer del recibo.
                  </p>
                </div>
              </label>
            </div>

            {/* Checkboxes if specific */}
            {extractionMode === 'specific' && (
              <div className="bg-neutral-900 p-3 rounded-lg border border-yellow-500/20 space-y-3">
                <p className="text-xs font-semibold text-neutral-300">
                  Selecciona los puntos que se deben extraer del recibo:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {Object.keys(specificFields).map((fieldKey) => (
                    <button
                      key={fieldKey}
                      type="button"
                      onClick={() => toggleField(fieldKey)}
                      className={`p-2 rounded border text-left flex items-center gap-2 transition-colors ${
                        specificFields[fieldKey]
                          ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-200'
                          : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                      }`}
                    >
                      {specificFields[fieldKey] ? (
                        <CheckSquare className="w-4 h-4 text-yellow-400" />
                      ) : (
                        <Square className="w-4 h-4 text-neutral-500" />
                      )}
                      <span>{fieldKey}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-xs text-neutral-400 font-semibold block mb-1">
                    Otros puntos específicos (separados por coma):
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Aporte LER, Interés Compensatorio, Factor de Potencia"
                    value={customPointsInput}
                    onChange={(e) => setCustomPointsInput(e.target.value)}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-xs focus:ring-1 focus:ring-yellow-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="bg-red-950/80 border border-red-500/50 p-3 rounded-lg flex items-center gap-3 text-red-200 text-xs">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Extraction Result Preview Card */}
          {extractedPreview && (
            <div className="bg-neutral-950 border border-emerald-500/50 p-4 rounded-xl space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400 text-xs uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Datos Extraídos Exitosamente ({selectedMonth})
                </span>
                <span className="text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-semibold">
                  Suministro: {extractedPreview.supplyNumber || 'Detectado'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-neutral-900 p-3 rounded-lg border border-neutral-800">
                <div>
                  <span className="text-neutral-400 block">Tarifa</span>
                  <span className="font-bold text-white">{extractedPreview.tariff || 'MT3'}</span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Energía HP (kWh)</span>
                  <span className="font-bold text-yellow-300">
                    {extractedPreview.activeEnergyHP?.toLocaleString() || '0'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Energía Total (kWh)</span>
                  <span className="font-bold text-yellow-300">
                    {extractedPreview.activeEnergyTotal?.toLocaleString() || '0'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Reactiva (kVARh)</span>
                  <span className="font-bold text-yellow-300">
                    {extractedPreview.reactiveEnergy?.toLocaleString() || '0'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Exceso Reactiva (S/.)</span>
                  <span className="font-bold text-red-400">
                    S/ {extractedPreview.excessReactiveCost?.toFixed(2) || '0.00'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Exceso Potencia (S/.)</span>
                  <span className="font-bold text-red-400">
                    S/ {extractedPreview.excessPowerCost?.toFixed(2) || '0.00'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">SUBTOTAL</span>
                  <span className="font-bold text-white">
                    S/ {extractedPreview.subtotal?.toFixed(2) || '0.00'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">TOTAL FACTURA</span>
                  <span className="font-bold text-yellow-400 text-sm">
                    S/ {extractedPreview.total?.toFixed(2) || '0.00'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold"
          >
            Cancelar
          </button>

          {!extractedPreview ? (
            <button
              onClick={handleStartExtraction}
              disabled={isLoading || !selectedFile}
              className={`px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${
                isLoading || !selectedFile
                  ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                  : 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-lg shadow-yellow-500/20 cursor-pointer'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>Procesando recibo con Gemini IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Extraer Datos de Recibo</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleConfirmAndSave}
              className="px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirmar y Cargar a Bachs</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
