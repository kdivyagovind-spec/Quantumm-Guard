import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_HISTORY,
  INITIAL_SETTINGS,
  INITIAL_SYSTEMS,
} from '../data/pqcData';
import {
  AssessmentHistoryEntry,
  CryptoSystem,
  DataShelfLife,
  EnvironmentType,
  MigrationStatus,
  NavSection,
  UsageContext,
  WorkspaceSettings,
} from '../types/pqc';
import { evaluateCryptographicSystem, getAlgorithmDefinition } from '../utils/pqcEvaluator';

const STORAGE_KEY = 'quantum_guard_workspace_v1';

interface PersistedWorkspace {
  systems: CryptoSystem[];
  history: AssessmentHistoryEntry[];
  settings: WorkspaceSettings;
}

interface NewSystemInput {
  name: string;
  algorithm: string;
  usage: UsageContext;
  environment: EnvironmentType;
  shelfLife: DataShelfLife;
  owner: string;
  notes: string;
}

interface QuantumGuardContextValue {
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  selectedSystemId: string;
  setSelectedSystemId: (id: string) => void;
  openAssessmentForSystem: (id: string) => void;
  systems: CryptoSystem[];
  history: AssessmentHistoryEntry[];
  settings: WorkspaceSettings;
  metrics: {
    totalAssessments: number;
    highRiskCount: number;
    mediumRiskCount: number;
    lowRiskCount: number;
  };
  addAndAssessSystem: (input: NewSystemInput) => CryptoSystem;
  reassessSystem: (
    systemId: string,
    updates: Partial<Pick<CryptoSystem, 'algorithm' | 'usage' | 'environment' | 'shelfLife' | 'notes' | 'migrationStatus'>>,
    trigger?: string
  ) => CryptoSystem | null;
  updateMigrationStatus: (systemId: string, status: MigrationStatus) => void;
  deleteSystem: (systemId: string) => void;
  updateSettings: (partial: Partial<WorkspaceSettings>) => void;
  resetToDemoData: () => void;
}

const QuantumGuardContext = createContext<QuantumGuardContextValue | null>(null);

function formatCurrentDate(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function loadInitialWorkspace(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedWorkspace;
      if (
        Array.isArray(parsed.systems) &&
        Array.isArray(parsed.history) &&
        parsed.settings
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial data
  }
  return {
    systems: INITIAL_SYSTEMS,
    history: INITIAL_HISTORY,
    settings: INITIAL_SETTINGS,
  };
}

export function QuantumGuardProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadInitialWorkspace(), []);

  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [systems, setSystems] = useState<CryptoSystem[]>(initial.systems);
  const [history, setHistory] = useState<AssessmentHistoryEntry[]>(initial.history);
  const [settings, setSettings] = useState<WorkspaceSettings>(initial.settings);
  const [selectedSystemId, setSelectedSystemId] = useState<string>(
    initial.systems[0]?.id ?? 'sys-01'
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist workspace changes
  useEffect(() => {
    try {
      const payload: PersistedWorkspace = { systems, history, settings };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [systems, history, settings]);

  const metrics = useMemo(() => {
    const totalAssessments = systems.length;
    const highRiskCount = systems.filter((s) => s.risk === 'High Risk').length;
    const mediumRiskCount = systems.filter((s) => s.risk === 'Medium Risk').length;
    const lowRiskCount = systems.filter((s) => s.risk === 'Low Risk').length;
    return {
      totalAssessments,
      highRiskCount,
      mediumRiskCount,
      lowRiskCount,
    };
  }, [systems]);

  const openAssessmentForSystem = (id: string) => {
    setSelectedSystemId(id);
    setActiveNav('assessment');
  };

  const addAndAssessSystem = (input: NewSystemInput): CryptoSystem => {
    const def = getAlgorithmDefinition(input.algorithm);
    const evalResult = evaluateCryptographicSystem(
      {
        algorithm: input.algorithm,
        usage: input.usage,
        environment: input.environment,
        shelfLife: input.shelfLife,
      },
      settings
    );

    const now = Date.now();
    const dateLabel = formatCurrentDate();
    const newSystem: CryptoSystem = {
      id: `sys-${now}`,
      name: input.name.trim(),
      algorithm: input.algorithm,
      family: def.family,
      usage: input.usage,
      environment: input.environment,
      shelfLife: input.shelfLife,
      risk: evalResult.risk,
      assessedDate: dateLabel,
      assessedTimestamp: now,
      owner: input.owner.trim() || settings.analystName,
      migrationStatus: evalResult.risk === 'Low Risk' ? 'PQC Compliant' : 'Unassigned',
      notes: input.notes.trim(),
    };

    const historyEntry: AssessmentHistoryEntry = {
      id: `hist-${now}`,
      systemId: newSystem.id,
      systemName: newSystem.name,
      algorithm: newSystem.algorithm,
      previousRisk: null,
      newRisk: newSystem.risk,
      assessedDate: dateLabel,
      assessedTimestamp: now,
      analyst: settings.analystName,
      trigger: 'New System Assessment',
    };

    setSystems((prev) => [newSystem, ...prev]);
    setHistory((prev) => [historyEntry, ...prev]);
    setSelectedSystemId(newSystem.id);
    return newSystem;
  };

  const reassessSystem = (
    systemId: string,
    updates: Partial<
      Pick<
        CryptoSystem,
        'algorithm' | 'usage' | 'environment' | 'shelfLife' | 'notes' | 'migrationStatus'
      >
    >,
    trigger = 'Manual Re-Assessment'
  ): CryptoSystem | null => {
    const existing = systems.find((s) => s.id === systemId);
    if (!existing) return null;

    const mergedAlgorithm = updates.algorithm ?? existing.algorithm;
    const mergedUsage = updates.usage ?? existing.usage;
    const mergedEnvironment = updates.environment ?? existing.environment;
    const mergedShelfLife = updates.shelfLife ?? existing.shelfLife;

    const def = getAlgorithmDefinition(mergedAlgorithm);
    const evalResult = evaluateCryptographicSystem(
      {
        algorithm: mergedAlgorithm,
        usage: mergedUsage,
        environment: mergedEnvironment,
        shelfLife: mergedShelfLife,
      },
      settings
    );

    const now = Date.now();
    const dateLabel = formatCurrentDate();

    const updatedSystem: CryptoSystem = {
      ...existing,
      ...updates,
      algorithm: mergedAlgorithm,
      family: def.family,
      usage: mergedUsage,
      environment: mergedEnvironment,
      shelfLife: mergedShelfLife,
      risk: evalResult.risk,
      assessedDate: dateLabel,
      assessedTimestamp: now,
      migrationStatus:
        updates.migrationStatus ??
        (evalResult.risk === 'Low Risk' ? 'PQC Compliant' : existing.migrationStatus),
    };

    const historyEntry: AssessmentHistoryEntry = {
      id: `hist-${now}`,
      systemId: updatedSystem.id,
      systemName: updatedSystem.name,
      algorithm: updatedSystem.algorithm,
      previousRisk: existing.risk,
      newRisk: updatedSystem.risk,
      assessedDate: dateLabel,
      assessedTimestamp: now,
      analyst: settings.analystName,
      trigger,
    };

    setSystems((prev) => prev.map((s) => (s.id === systemId ? updatedSystem : s)));
    setHistory((prev) => [historyEntry, ...prev]);
    return updatedSystem;
  };

  const updateMigrationStatus = (systemId: string, status: MigrationStatus) => {
    setSystems((prev) =>
      prev.map((s) => (s.id === systemId ? { ...s, migrationStatus: status } : s))
    );
  };

  const deleteSystem = (systemId: string) => {
    setSystems((prev) => {
      const remaining = prev.filter((s) => s.id !== systemId);
      if (selectedSystemId === systemId && remaining.length > 0) {
        setSelectedSystemId(remaining[0].id);
      }
      return remaining;
    });
  };

  const updateSettings = (partial: Partial<WorkspaceSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      // Re-evaluate risks if policy flags changed
      if (
        partial.complianceProfile !== undefined ||
        partial.treatAes128AsHighRisk !== undefined ||
        partial.flagLongShelfLifeSymmetric !== undefined
      ) {
        setSystems((curr) =>
          curr.map((sys) => {
            const evalRes = evaluateCryptographicSystem(
              {
                algorithm: sys.algorithm,
                usage: sys.usage,
                environment: sys.environment,
                shelfLife: sys.shelfLife,
              },
              next
            );
            return { ...sys, risk: evalRes.risk };
          })
        );
      }
      return next;
    });
  };

  const resetToDemoData = () => {
    setSystems(INITIAL_SYSTEMS);
    setHistory(INITIAL_HISTORY);
    setSettings(INITIAL_SETTINGS);
    setSelectedSystemId(INITIAL_SYSTEMS[0].id);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <QuantumGuardContext.Provider
      value={{
        activeNav,
        setActiveNav,
        selectedSystemId,
        setSelectedSystemId,
        openAssessmentForSystem,
        systems,
        history,
        settings,
        metrics,
        addAndAssessSystem,
        reassessSystem,
        updateMigrationStatus,
        deleteSystem,
        updateSettings,
        resetToDemoData,
      }}
    >
      {children}
    </QuantumGuardContext.Provider>
  );
}

export function useQuantumGuard() {
  const ctx = useContext(QuantumGuardContext);
  if (!ctx) {
    throw new Error('useQuantumGuard must be used within QuantumGuardProvider');
  }
  return ctx;
}
