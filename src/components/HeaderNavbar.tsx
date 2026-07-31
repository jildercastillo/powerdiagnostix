import React from 'react';
import { CompanyLogo } from './CompanyLogo';
import { GroupSede, AppUser } from '../types';
import {
  Upload,
  FileSpreadsheet,
  FileText,
  BarChart3,
  Layers,
  Plus,
  Zap,
  Table,
  CheckCircle2,
  RefreshCw,
  Trash2,
  ExternalLink,
  Users,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

interface HeaderNavbarProps {
  groups: GroupSede[];
  activeGroupId: string;
  onSelectGroup?: (groupId: string) => void;
  setActiveGroupId?: (groupId: string) => void;
  onOpenCreateGroupModal?: () => void;
  activeTab: 'consumption' | 'cost' | 'analytics' | 'dashboard';
  onSelectTab?: (tab: 'consumption' | 'cost' | 'analytics' | 'dashboard') => void;
  setActiveTab?: (tab: 'consumption' | 'cost' | 'analytics' | 'dashboard') => void;
  onOpenUploadModal: () => void;
  onOpenSheetsModal?: () => void;
  onOpenGoogleSheetsModal?: () => void;
  onExportExcel?: () => void;
  onOpenPdfModal: () => void;
  onClearData?: () => void;
  sheetsSynced?: boolean;
  currentUser?: AppUser | null;
  onOpenUsersModal?: () => void;
  onLogout?: () => void;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  groups,
  activeGroupId,
  onSelectGroup,
  setActiveGroupId,
  onOpenCreateGroupModal,
  activeTab,
  onSelectTab,
  setActiveTab,
  onOpenUploadModal,
  onOpenSheetsModal,
  onOpenGoogleSheetsModal,
  onExportExcel,
  onOpenPdfModal,
  onClearData,
  sheetsSynced = true,
  currentUser,
  onOpenUsersModal,
  onLogout,
}) => {
  const handleGroupChange = (id: string) => {
    if (setActiveGroupId) setActiveGroupId(id);
    else if (onSelectGroup) onSelectGroup(id);
  };

  const handleTabChange = (tab: 'consumption' | 'cost' | 'analytics' | 'dashboard') => {
    if (setActiveTab) setActiveTab(tab);
    else if (onSelectTab) onSelectTab(tab);
  };

  const handleSheetsClick = () => {
    if (onOpenSheetsModal) onOpenSheetsModal();
    else if (onOpenGoogleSheetsModal) onOpenGoogleSheetsModal();
  };

  const handleOpenDatabase = () => {
    const sheetUrl = localStorage.getItem('powerdiagnostix_sheet_url') || 'https://docs.google.com/spreadsheets/u/0/';
    window.open(sheetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <header className="sticky top-0 z-40 flex flex-col shrink-0">
      {/* Top Header Navigation matching exact design theme style */}
      <div className="bg-yellow-400 min-h-16 flex items-center justify-between px-4 sm:px-6 py-2 shrink-0">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Logo with black square icon container */}
          <CompanyLogo size="md" variant="on-yellow" />

          {/* Group / Sede Selector */}
          <div className="flex items-center gap-2 bg-black/10 px-2.5 py-1 rounded-md border border-black/15">
            <Layers className="w-3.5 h-3.5 text-black" />
            <span className="text-[10px] font-black text-black uppercase tracking-wider hidden md:inline">
              Sede:
            </span>
            <select
              value={activeGroupId}
              onChange={(e) => handleGroupChange(e.target.value)}
              className="bg-black text-yellow-400 font-extrabold text-xs px-2.5 py-1 rounded focus:outline-none cursor-pointer"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.provider} - {g.supplyNumber || 'Sin Suministro'})
                </option>
              ))}
            </select>
          </div>

          {/* Clear / Reset Data button */}
          {onClearData && (
            <button
              onClick={onClearData}
              className="bg-black/10 hover:bg-black/20 text-black border border-black/20 px-2.5 py-1 rounded text-[11px] font-extrabold flex items-center gap-1 uppercase transition-colors cursor-pointer"
              title="Borrar todos los datos registrados para iniciar limpia la tabla"
            >
              <Trash2 className="w-3.5 h-3.5 text-black" />
              <span className="hidden sm:inline">Limpiar Tabla</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Direct Open Database Button */}
          <button
            onClick={handleOpenDatabase}
            className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded font-black text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
            title="Abrir tu base de datos / hoja de cálculo en Google Sheets en una nueva pestaña"
          >
            <ExternalLink className="w-4 h-4 text-white" />
            <span>ABRIR BASE DE DATOS</span>
          </button>

          {/* Synced Badge & Direct Google Sheets Modal Button */}
          <button
            onClick={handleSheetsClick}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded font-black text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
            title="Cargar data en Google Sheets (Batch Consumo, Batch Costos, Resumen Analítica)"
          >
            <FileSpreadsheet className="w-4 h-4 text-white" />
            <span>CARGAR DATA A GOOGLE SHEETS</span>
          </button>

          {/* Upload Button */}
          <button
            onClick={onOpenUploadModal}
            className="bg-black text-yellow-400 px-4 py-2 rounded font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Upload className="w-3.5 h-3.5 text-yellow-400" />
            <span>NUEVA CARGA +</span>
          </button>

          {/* PDF Report Export Button */}
          <button
            onClick={onOpenPdfModal}
            className="bg-black/10 border border-black/20 text-black hover:bg-black/20 px-3 py-2 rounded font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Generar e imprimir informe PDF"
          >
            <FileText className="w-3.5 h-3.5 text-black" />
            <span className="hidden sm:inline">INFORME PDF</span>
          </button>

          {/* Admin User Management Button */}
          {currentUser?.role === 'admin' && onOpenUsersModal && (
            <button
              onClick={onOpenUsersModal}
              className="bg-black text-yellow-400 border border-black/30 hover:bg-zinc-900 px-3 py-2 rounded font-extrabold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              title="Panel de administración de usuarios y permisos"
            >
              <Users className="w-4 h-4 text-yellow-400" />
              <span>USUARIOS</span>
            </button>
          )}

          {/* User Profile Badge & Role Indicator */}
          {currentUser && (
            <div className="flex items-center gap-2 bg-black/10 border border-black/15 px-2.5 py-1 rounded-lg">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                  currentUser.role === 'admin'
                    ? 'bg-black text-yellow-400 border border-yellow-400'
                    : 'bg-blue-600 text-white'
                }`}
              >
                {currentUser.name.substring(0, 2).toUpperCase()}
              </div>
              <div className="hidden lg:flex flex-col text-left leading-tight">
                <span className="font-extrabold text-[11px] text-black truncate max-w-[120px]">
                  {currentUser.name}
                </span>
                <span className="text-[9px] font-black uppercase text-black/70">
                  {currentUser.role === 'admin' ? '⚡ ADMINISTRADOR' : '👤 USUARIO / ANALISTA'}
                </span>
              </div>
            </div>
          )}

          {/* Logout Button */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="bg-black/10 hover:bg-red-600 hover:text-white text-black p-2 rounded-lg transition-all cursor-pointer"
              title="Cerrar sesión y volver a la pantalla de inicio"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sub Header Navigation Bar matching Sleek Interface Dark Tabs */}
      <div className="bg-zinc-950 border-b border-zinc-800 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-none">
          <button
            onClick={() => handleTabChange('consumption')}
            className={`text-xs font-bold px-3 py-1.5 rounded uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'consumption'
                ? 'bg-yellow-400 text-black border border-yellow-400 shadow-md'
                : 'text-zinc-400 hover:text-yellow-400 hover:bg-zinc-900 border border-transparent'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Batch Consumo</span>
          </button>

          <button
            onClick={() => handleTabChange('cost')}
            className={`text-xs font-bold px-3 py-1.5 rounded uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'cost'
                ? 'bg-yellow-400 text-black border border-yellow-400 shadow-md'
                : 'text-zinc-400 hover:text-yellow-400 hover:bg-zinc-900 border border-transparent'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Batch Costos</span>
          </button>

          <button
            onClick={() => handleTabChange('analytics')}
            className={`text-xs font-bold px-3 py-1.5 rounded uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-yellow-400 text-black border border-yellow-400 shadow-md'
                : 'text-zinc-400 hover:text-yellow-400 hover:bg-zinc-900 border border-transparent'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Resumen Analítica</span>
          </button>

          <button
            onClick={() => handleTabChange('dashboard')}
            className={`text-xs font-bold px-3 py-1.5 rounded uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-yellow-400 text-black border border-yellow-400 shadow-md'
                : 'text-zinc-400 hover:text-yellow-400 hover:bg-zinc-900 border border-transparent'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Dashboard & Normativa CNE</span>
          </button>
        </div>
      </div>
    </header>
  );
};
