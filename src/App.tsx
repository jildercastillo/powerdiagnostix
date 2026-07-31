import React, { useState, useEffect } from 'react';
import {
  GroupSede,
  MonthName,
  ConsumptionRow,
  CostRow,
  CustomColumn,
  AppUser,
} from './types';
import { INITIAL_GROUPS, DEFAULT_USERS } from './data/mockData';
import { HeaderNavbar } from './components/HeaderNavbar';
import { BatchConsumptionTable } from './components/BatchConsumptionTable';
import { BatchCostTable } from './components/BatchCostTable';
import { AnalyticsSummaryTable } from './components/AnalyticsSummaryTable';
import { EnergyAuditDashboard } from './components/EnergyAuditDashboard';
import { UploadReceiptModal } from './components/UploadReceiptModal';
import { GoogleSheetsModal } from './components/GoogleSheetsModal';
import { PdfExportModal } from './components/PdfExportModal';
import { ClearDataModal, ClearDataOptions } from './components/ClearDataModal';
import { LoginScreen } from './components/LoginScreen';
import { UserManagementModal } from './components/UserManagementModal';
import { syncDataToGoogleSheets } from './utils/googleSync';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export function App() {
  // Users list state
  const [usersList, setUsersList] = useState<AppUser[]>(() => {
    try {
      const saved = localStorage.getItem('powerdiagnostix_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_USERS;
  });

  // Current logged in user
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem('powerdiagnostix_current_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
  });

  const [groups, setGroups] = useState<GroupSede[]>(() => {
    try {
      const saved = localStorage.getItem('powerdiagnostix_groups');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_GROUPS;
  });

  const [activeGroupId, setActiveGroupId] = useState<string>(() => groups[0]?.id || INITIAL_GROUPS[0].id);
  const [activeTab, setActiveTab] = useState<'consumption' | 'cost' | 'analytics' | 'dashboard'>('consumption');

  // Sync groups to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('powerdiagnostix_groups', JSON.stringify(groups));
    } catch (e) {
      console.error(e);
    }
  }, [groups]);

  // Sync usersList to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('powerdiagnostix_users', JSON.stringify(usersList));
    } catch (e) {
      console.error(e);
    }
  }, [usersList]);

  // Sync currentUser to localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('powerdiagnostix_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('powerdiagnostix_current_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  // Modals state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState<boolean>(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState<boolean>(false);
  const [isUsersModalOpen, setIsUsersModalOpen] = useState<boolean>(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleLogin = (user: AppUser) => {
    setCurrentUser(user);
    showToast(`¡Bienvenido de nuevo, ${user.name}! Modo: ${user.role === 'admin' ? 'Administrador' : 'Usuario / Analista'}`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast('Sesión cerrada correctamente.');
  };

  // Filter accessible groups for non-admin users if assigned
  const accessibleGroups = React.useMemo(() => {
    if (!currentUser) return groups;
    if (currentUser.role === 'admin' || currentUser.assignedSedes.includes('all')) {
      return groups;
    }
    const filtered = groups.filter((g) => currentUser.assignedSedes.includes(g.id));
    return filtered.length > 0 ? filtered : groups;
  }, [groups, currentUser]);

  const activeGroup = accessibleGroups.find((g) => g.id === activeGroupId) || accessibleGroups[0] || groups[0];

  // If no user is logged in, show Split Screen Login Screen
  if (!currentUser) {
    return <LoginScreen usersList={usersList} onLogin={handleLogin} />;
  }

  // Handler: Open clear modal
  const handleClearData = () => {
    setIsClearModalOpen(true);
  };

  // Handler: Execute selective clear based on user choices
  const handleConfirmClear = (options: ClearDataOptions) => {
    if (options.resetToInitialTemplate) {
      setGroups(INITIAL_GROUPS);
      setActiveGroupId(INITIAL_GROUPS[0].id);
      try {
        localStorage.setItem('powerdiagnostix_groups', JSON.stringify(INITIAL_GROUPS));
      } catch (e) {
        console.error(e);
      }
      showToast('Aplicación restaurada a la plantilla inicial por defecto.');
      return;
    }

    const updatedGroups = groups.map((g) => {
      const isTargetGroup = options.scope === 'all' || g.id === activeGroupId;
      if (!isTargetGroup) return g;

      const updatedConsumption = options.clearConsumption
        ? g.consumptionData.map((c) => ({
            ...c,
            contractedPower: 0,
            activeEnergyHP: 0,
            activeEnergyHFP: 0,
            activeEnergyTotal: 0,
            reactiveEnergy: 0,
            powerHP: 0,
            powerHFP: 0,
            powerTotal: 0,
            powerNetUseHP: 0,
            customFields: {},
          }))
        : g.consumptionData;

      const updatedCosts = options.clearCosts
        ? g.costData.map((c) => ({
            ...c,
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
            customFields: {},
          }))
        : g.costData;

      return {
        ...g,
        consumptionData: updatedConsumption,
        costData: updatedCosts,
        customColumnsConsumption: options.clearCustomColumns ? [] : g.customColumnsConsumption,
        customColumnsCost: options.clearCustomColumns ? [] : g.customColumnsCost,
      };
    });

    setGroups(updatedGroups);
    try {
      localStorage.setItem('powerdiagnostix_groups', JSON.stringify(updatedGroups));
    } catch (e) {
      console.error(e);
    }
    showToast('Los datos seleccionados han sido limpiados correctamente.');
  };

  // Handler: Create new Sede / Fundo Group
  const handleCreateGroup = (
    name: string,
    supplyNumber: string,
    provider: string
  ): string => {
    const newGroupId = `group_${Date.now()}`;
    const defaultMonths: MonthName[] = [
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

    const initialConsumption: ConsumptionRow[] = defaultMonths.map((m) => ({
      month: m,
      provider,
      tariff: 'MT3',
      contractedPower: 1500,
      activeEnergyHP: 0,
      activeEnergyHFP: 0,
      activeEnergyTotal: 0,
      reactiveEnergy: 0,
      powerHP: 0,
      powerHFP: 0,
      powerTotal: 0,
      powerNetUseHP: 0,
    }));

    const initialCosts: CostRow[] = defaultMonths.map((m) => ({
      month: m,
      fixedCharge: 12.8,
      maintenanceFee: 25.5,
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
    }));

    const newGroup: GroupSede = {
      id: newGroupId,
      name,
      company: 'CAT ENERGY S.A.C.',
      supplyNumber,
      provider,
      tariff: 'MT3',
      voltageLevel: 'MT (22.9 kV)',
      consumptionData: initialConsumption,
      costData: initialCosts,
      customColumnsConsumption: [],
      customColumnsCost: [],
    };

    setGroups((prev) => [...prev, newGroup]);
    setActiveGroupId(newGroupId);
    showToast(`Sede "${name}" creada exitosamente.`);
    return newGroupId;
  };

  // Handler: Update Row in Bach de Consumo
  const handleUpdateConsumptionRow = (
    groupId: string,
    month: MonthName,
    updatedRow: Partial<ConsumptionRow>
  ) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;

        const updatedConsumption = g.consumptionData.map((row) => {
          if (row.month !== month) return row;
          return { ...row, ...updatedRow };
        });

        return { ...g, consumptionData: updatedConsumption };
      })
    );
  };

  // Handler: Update Row in Bach de Costos
  const handleUpdateCostRow = (
    groupId: string,
    month: MonthName,
    updatedRow: Partial<CostRow>
  ) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;

        const updatedCosts = g.costData.map((row) => {
          if (row.month !== month) return row;
          return { ...row, ...updatedRow };
        });

        return { ...g, costData: updatedCosts };
      })
    );
  };

  // Handler: Add Custom Column to Bach
  const handleAddCustomColumn = (groupId: string, column: CustomColumn) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;

        if (column.section === 'consumption') {
          return {
            ...g,
            customColumnsConsumption: [...g.customColumnsConsumption, column],
          };
        } else {
          return {
            ...g,
            customColumnsCost: [...g.customColumnsCost, column],
          };
        }
      })
    );
    showToast(`Columna "${column.label}" agregada.`);
  };

  // Handler: Remove Custom Column from Bach
  const handleRemoveCustomColumn = (groupId: string, columnId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;

        return {
          ...g,
          customColumnsConsumption: g.customColumnsConsumption.filter((c) => c.id !== columnId),
          customColumnsCost: g.customColumnsCost.filter((c) => c.id !== columnId),
        };
      })
    );
    showToast('Columna eliminada.');
  };

  // Handler: Receive extracted data from UploadReceiptModal
  const handleDataExtracted = (
    targetGroupId: string,
    extractedResult: any,
    targetMonth: MonthName
  ) => {
    let updatedGroupsResult: GroupSede[] = [];

    setGroups((prev) => {
      const next = prev.map((g) => {
        if (g.id !== targetGroupId) return g;

        // Update consumption row for month
        const updatedConsumption = g.consumptionData.map((cRow) => {
          if (cRow.month !== targetMonth) return cRow;

          const hp = extractedResult.activeEnergyHP || cRow.activeEnergyHP;
          const hfp = extractedResult.activeEnergyHFP || cRow.activeEnergyHFP;
          const total = extractedResult.activeEnergyTotal || hp + hfp;

          return {
            ...cRow,
            provider: extractedResult.provider || cRow.provider,
            tariff: extractedResult.tariff || cRow.tariff,
            contractedPower: extractedResult.contractedPower || cRow.contractedPower,
            activeEnergyHP: hp,
            activeEnergyHFP: hfp,
            activeEnergyTotal: total,
            reactiveEnergy: extractedResult.reactiveEnergy || cRow.reactiveEnergy,
            powerHP: extractedResult.powerHP || cRow.powerHP,
            powerHFP: extractedResult.powerHFP || cRow.powerHFP,
            powerTotal: Math.max(
              extractedResult.powerHP || cRow.powerHP,
              extractedResult.powerHFP || cRow.powerHFP
            ),
          };
        });

        // Update cost row for month
        const updatedCosts = g.costData.map((costRow) => {
          if (costRow.month !== targetMonth) return costRow;

          const subtotal = extractedResult.subtotal || costRow.subtotal;
          const total = extractedResult.total || costRow.total;

          return {
            ...costRow,
            fixedCharge: extractedResult.fixedCharge || costRow.fixedCharge,
            maintenanceFee: extractedResult.maintenanceFee || costRow.maintenanceFee,
            activeEnergyCostHP: extractedResult.activeEnergyCostHP || costRow.activeEnergyCostHP,
            activeEnergyCostHFP: extractedResult.activeEnergyCostHFP || costRow.activeEnergyCostHFP,
            excessReactiveCost: extractedResult.excessReactiveCost || costRow.excessReactiveCost,
            excessPowerCost: extractedResult.excessPowerCost || costRow.excessPowerCost,
            subtotal,
            igv: extractedResult.igv || subtotal * 0.18,
            total,
          };
        });

        return {
          ...g,
          consumptionData: updatedConsumption,
          costData: updatedCosts,
        };
      });

      updatedGroupsResult = next;
      try {
        localStorage.setItem('powerdiagnostix_groups', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });

    showToast(`Recibo de ${targetMonth} procesado y cargado exitosamente.`);

    // Auto-sync to Google Sheets in background if configured
    setTimeout(() => {
      syncDataToGoogleSheets(updatedGroupsResult).then((res) => {
        if (res.success) {
          showToast(`¡Data de ${targetMonth} vinculada y sincronizada automáticamente a Google Sheets!`);
        }
      });
    }, 500);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-yellow-400 selection:text-black">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-yellow-400 text-black font-extrabold px-4 py-2.5 rounded shadow-2xl flex items-center gap-2 text-xs animate-bounce border border-black/20">
          <CheckCircle2 className="w-4 h-4 text-black" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header Bar */}
      <HeaderNavbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        groups={accessibleGroups}
        activeGroupId={activeGroupId}
        setActiveGroupId={setActiveGroupId}
        onOpenUploadModal={() => setIsUploadModalOpen(true)}
        onOpenSheetsModal={() => setIsSheetsModalOpen(true)}
        onOpenPdfModal={() => setIsPdfModalOpen(true)}
        onClearData={currentUser.role === 'admin' ? handleClearData : undefined}
        currentUser={currentUser}
        onOpenUsersModal={() => setIsUsersModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* View Switcher Content Body */}
      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
        {activeTab === 'consumption' && (
          <BatchConsumptionTable
            group={activeGroup}
            onUpdateConsumptionRow={handleUpdateConsumptionRow}
            onAddCustomColumn={handleAddCustomColumn}
            onRemoveCustomColumn={handleRemoveCustomColumn}
          />
        )}

        {activeTab === 'cost' && (
          <BatchCostTable
            group={activeGroup}
            onUpdateCostRow={handleUpdateCostRow}
            onAddCustomColumn={handleAddCustomColumn}
            onRemoveCustomColumn={handleRemoveCustomColumn}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsSummaryTable groups={accessibleGroups} />
        )}

        {activeTab === 'dashboard' && (
          <EnergyAuditDashboard groups={accessibleGroups} activeGroupId={activeGroupId} />
        )}
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-4 px-6 text-center text-xs text-zinc-500 flex flex-wrap items-center justify-between gap-2 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="font-bold text-yellow-400">POWERDIAGNOSTIX v2.5</span>
          <span>• Auditoría Energética, Diagnóstico Tarifario & Control Multi-Sede</span>
        </div>
        <p className="text-zinc-600">
          Normativa Vigente: Código Nacional de Electricidad (CNE) & OSINERGMIN
        </p>
      </footer>

      {/* Modals */}
      <UploadReceiptModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        groups={accessibleGroups}
        activeGroupId={activeGroupId}
        onDataExtracted={handleDataExtracted}
        onCreateGroup={handleCreateGroup}
      />

      <GoogleSheetsModal
        isOpen={isSheetsModalOpen}
        onClose={() => setIsSheetsModalOpen(false)}
        groups={accessibleGroups}
        activeGroupId={activeGroupId}
        onSyncSuccess={() => showToast('Datos sincronizados exitosamente con Google Sheets.')}
      />

      <PdfExportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        groups={accessibleGroups}
        activeGroupId={activeGroupId}
      />

      <ClearDataModal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        groups={accessibleGroups}
        activeGroupId={activeGroupId}
        onConfirmClear={handleConfirmClear}
      />

      <UserManagementModal
        isOpen={isUsersModalOpen}
        onClose={() => setIsUsersModalOpen(false)}
        usersList={usersList}
        onSaveUsers={(updated) => {
          setUsersList(updated);
          showToast('Lista de usuarios y permisos actualizada.');
        }}
        groups={groups}
        currentUser={currentUser}
      />

    </div>
  );
}

export default App;
