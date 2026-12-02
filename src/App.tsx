/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppShell } from './components/AppShell';
import { QuantumGuardProvider, useQuantumGuard } from './context/QuantumGuardContext';
import { AssessmentView } from './views/AssessmentView';
import { DashboardView } from './views/DashboardView';
import { HistoryView } from './views/HistoryView';
import { InventoryView } from './views/InventoryView';
import { RecommendationsView } from './views/RecommendationsView';
import { SettingsView } from './views/SettingsView';

function ActiveViewRouter() {
  const { activeNav } = useQuantumGuard();

  switch (activeNav) {
    case 'dashboard':
      return <DashboardView />;
    case 'inventory':
      return <InventoryView />;
    case 'assessment':
      return <AssessmentView />;
    case 'recommendations':
      return <RecommendationsView />;
    case 'history':
      return <HistoryView />;
    case 'settings':
      return <SettingsView />;
    default:
      return <DashboardView />;
  }
}

export default function App() {
  return (
    <QuantumGuardProvider>
      <AppShell>
        <ActiveViewRouter />
      </AppShell>
    </QuantumGuardProvider>
  );
}
