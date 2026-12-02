import React, { useState } from 'react';
import { useQuantumGuard } from '../context/QuantumGuardContext';
import { NavSection } from '../types/pqc';

interface NavItem {
  id: NavSection;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'inventory', label: 'Cryptographic Inventory', icon: 'inventory_2' },
  { id: 'assessment', label: 'Security Assessment', icon: 'shield' },
  { id: 'recommendations', label: 'PQC Recommendations', icon: 'verified_user' },
  { id: 'history', label: 'Assessment History', icon: 'history' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const VIEW_HEADERS: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Post-Quantum Cryptography Readiness Overview',
  },
  inventory: {
    title: 'Cryptographic Inventory',
    subtitle: 'Systems, Algorithms, and Exposure Classification',
  },
  assessment: {
    title: 'Security Assessment',
    subtitle: 'Quantum Threat Analysis and Algorithm Simulation',
  },
  recommendations: {
    title: 'PQC Recommendations',
    subtitle: 'NIST-Standardized Migration Guidance and Remediation Queue',
  },
  history: {
    title: 'Assessment History',
    subtitle: 'Chronological Cryptographic Evaluation Log',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Workspace Policy Thresholds, Profile, and Appearance',
  },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { activeNav, setActiveNav, settings } = useQuantumGuard();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerInfo = VIEW_HEADERS[activeNav];

  const handleNavClick = (id: NavSection) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Left Sidebar — matches design/Dashboard.html */}
      <aside className="w-full lg:w-72 shrink-0 lg:min-h-screen bg-light-primary-container dark:bg-dark-surface-container-lowest text-light-on-primary-container dark:text-dark-on-surface flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant">
        <div className="p-gutter-lg flex flex-col gap-gutter-xl">
          {/* Brand */}
          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-gutter-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary rounded"
            >
              <div className="w-9 h-9 rounded bg-light-secondary flex items-center justify-center text-light-on-secondary shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  security
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-light-on-primary tracking-tight whitespace-nowrap">
                  QUANTUM GUARD
                </span>
                <span className="font-body text-body-sm text-light-on-primary-container whitespace-nowrap">
                  PQC Assessment
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded text-light-on-primary-container hover:bg-light-primary/60 hover:text-light-on-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>

          {/* Navigation */}
          <nav
            aria-label="Primary"
            className={`${mobileMenuOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-1`}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded text-left transition-colors duration-state-change whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-primary-container hover:bg-light-primary/60 hover:text-light-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span
                    className={
                      isActive ? 'font-label text-label-lg truncate' : 'font-body text-body-md truncate'
                    }
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div
          className={`${
            mobileMenuOpen ? 'flex' : 'hidden'
          } lg:flex p-gutter-lg border-t border-light-primary flex-col gap-gutter-sm`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            className="flex items-center gap-gutter-sm text-left rounded p-1 -m-1 hover:bg-light-primary/50 transition-colors duration-state-change"
          >
            <div className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <span className="font-label text-label-md">{settings.analystInitials}</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-light-on-primary truncate">
                {settings.analystName}
              </span>
              <span className="font-body text-body-sm text-light-on-primary-container truncate">
                {settings.analystRole}
              </span>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-4 flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {headerInfo.title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {headerInfo.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span
              role="status"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-md">{settings.dataModeLabel}</span>
            </span>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-page-margin max-w-6xl w-full flex flex-col gap-gutter-xl">
          {children}
        </main>
      </div>
    </div>
  );
}
