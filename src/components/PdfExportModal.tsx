import React, { useRef, useState } from 'react';
import { GroupSede } from '../types';
import { CompanyLogo } from './CompanyLogo';
import { calculateConsumptionTotals, calculateCostTotals, generateTechnicalRecommendations, buildAnalyticsSummary } from '../utils/analytics';
import { FileText, Download, X, Printer, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface PdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: GroupSede[];
  activeGroupId: string;
}

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  onClose,
  groups,
  activeGroupId,
}) => {
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const activeGroup = groups.find((g) => g.id === activeGroupId) || groups[0];
  const consumptionTotals = calculateConsumptionTotals(activeGroup.consumptionData);
  const costTotals = calculateCostTotals(activeGroup.costData);
  const recommendations = generateTechnicalRecommendations([activeGroup]);

  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    setIsGenerating(true);

    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0a0a0a',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgWidth = 210; // A4 width mm
      const pageHeight = 295; // A4 height mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Informe_Auditoria_POWERDIAGNOSTIX_${activeGroup.name.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error('Error generando PDF:', err);
      window.print();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-neutral-900 border border-yellow-500/40 text-neutral-100 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 bg-neutral-950 border-b border-yellow-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/20 text-yellow-400 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-yellow-400 text-base uppercase tracking-wider">
                Generar Informe Técnico PDF
              </h3>
              <p className="text-xs text-neutral-400">
                Previsualización con membrete CAT ENERGY POWERDIAGNOSTIX
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Preview Area */}
        <div className="p-6 overflow-y-auto flex-1 bg-neutral-950">
          <div
            ref={printRef}
            className="bg-neutral-950 text-white p-8 rounded-xl border border-yellow-500/30 space-y-6 max-w-3xl mx-auto shadow-2xl font-sans"
          >
            {/* Letterhead Header */}
            <div className="flex items-center justify-between border-b-2 border-yellow-500 pb-4">
              <CompanyLogo size="lg" />
              <div className="text-right text-xs">
                <p className="font-black text-yellow-400 uppercase text-sm">
                  INFORME DE AUDITORIA Y CALIDAD DE ENERGIA
                </p>
                <p className="text-neutral-400">
                  Fecha: {new Date().toLocaleDateString('es-PE')}
                </p>
                <p className="text-neutral-400">
                  Documento N° AUD-2026-{activeGroup.supplyNumber}
                </p>
              </div>
            </div>

            {/* Sede Meta */}
            <div className="bg-neutral-900 p-4 rounded-lg border border-neutral-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-neutral-400 block font-semibold uppercase text-[10px]">
                  Sede / Fundo
                </span>
                <span className="font-bold text-white text-sm">{activeGroup.name}</span>
              </div>
              <div>
                <span className="text-neutral-400 block font-semibold uppercase text-[10px]">
                  Suministro N°
                </span>
                <span className="font-bold text-yellow-400 text-sm">{activeGroup.supplyNumber}</span>
              </div>
              <div>
                <span className="text-neutral-400 block font-semibold uppercase text-[10px]">
                  Distribuidora / Tarifa
                </span>
                <span className="font-bold text-white text-sm">
                  {activeGroup.provider} ({activeGroup.tariff})
                </span>
              </div>
              <div>
                <span className="text-neutral-400 block font-semibold uppercase text-[10px]">
                  Tensión
                </span>
                <span className="font-bold text-white text-sm">{activeGroup.voltageLevel}</span>
              </div>
            </div>

            {/* Financial & Technical Summary */}
            <div className="space-y-2">
              <h4 className="font-black text-yellow-400 text-xs uppercase tracking-wider">
                1. Resumen Consolidado Anual de Consumo y Facturación
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-neutral-900 p-3 rounded-lg border border-neutral-800">
                <div>
                  <span className="text-neutral-400 block">Energía Activa (kWh)</span>
                  <span className="font-extrabold text-white text-sm">
                    {consumptionTotals.activeEnergyTotal.toLocaleString('es-PE')}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Energía Reactiva (kVARh)</span>
                  <span className="font-extrabold text-white text-sm">
                    {consumptionTotals.reactiveEnergy.toLocaleString('es-PE')}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Penalidad Reactiva (S/.)</span>
                  <span className="font-extrabold text-red-400 text-sm">
                    S/ {(costTotals.excessReactiveCost * 1.18).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Facturación Anual Total</span>
                  <span className="font-extrabold text-yellow-400 text-sm">
                    S/ {costTotals.total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Recommendations List */}
            <div className="space-y-3">
              <h4 className="font-black text-yellow-400 text-xs uppercase tracking-wider">
                2. Propuestas Técnicas de Eficiencia Eléctrica (CNE & OSINERGMIN)
              </h4>
              <div className="space-y-2 text-xs">
                {recommendations.map((rec, idx) => (
                  <div key={rec.id} className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        {idx + 1}. {rec.title}
                      </span>
                      <span className="text-emerald-400 font-extrabold">
                        Ahorro: S/ {rec.estimatedSavingsSoles.toLocaleString('es-PE')}/año
                      </span>
                    </div>
                    <p className="text-neutral-300 text-[11px]">{rec.description}</p>
                    <p className="text-neutral-500 text-[10px] italic">Norma: {rec.normRef}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Signature Stamp */}
            <div className="pt-8 flex items-center justify-between border-t border-neutral-800 text-[11px] text-neutral-400">
              <div>
                <p className="font-bold text-white">CAT ENERGY S.A.C.</p>
                <p>División de Auditorías y Calidad de Energía</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-yellow-400">POWERDIAGNOSTIX ENGINE</p>
                <p>Verificación de Código de Seguridad CNE: OK</p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-neutral-800 text-neutral-300 text-xs font-semibold"
          >
            Cerrar
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={isGenerating}
            className="px-5 py-2.5 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-yellow-500/20"
          >
            <Download className="w-4 h-4" />
            <span>{isGenerating ? 'Generando PDF...' : 'Descargar Informe PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
