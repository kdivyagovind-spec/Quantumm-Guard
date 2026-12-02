import React, { useState } from 'react';
import { useQuantumGuard } from '../context/QuantumGuardContext';

export function SettingsView() {
  const { settings, systems, history, updateSettings, resetToDemoData } = useQuantumGuard();

  const [analystName, setAnalystName] = useState(settings.analystName);
  const [analystRole, setAnalystRole] = useState(settings.analystRole);
  const [organizationName, setOrganizationName] = useState(settings.organizationName);
  const [dataModeLabel, setDataModeLabel] = useState(settings.dataModeLabel);
  const [savedBanner, setSavedBanner] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = analystName.trim() || 'Alex Rivera';
    const parts = trimmed.split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : trimmed.slice(0, 2).toUpperCase();

    updateSettings({
      analystName: trimmed,
      analystInitials: initials,
      analystRole: analystRole.trim() || 'Security Analyst',
      organizationName: organizationName.trim() || 'Quantum Guard Enterprise',
      dataModeLabel: dataModeLabel.trim() || 'Demonstration Data',
    });
    setSavedBanner('Workspace profile settings saved.');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      organization: settings.organizationName,
      complianceProfile: settings.complianceProfile,
      systems,
      history,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'quantum-guard-pqc-report.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConfirmReset = () => {
    resetToDemoData();
    setAnalystName('Alex Rivera');
    setAnalystRole('Security Analyst');
    setOrganizationName('Quantum Guard Enterprise');
    setDataModeLabel('Demonstration Data');
    setConfirmReset(false);
    setSavedBanner('Workspace restored to initial demonstration data.');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {savedBanner && (
        <div
          role="status"
          className="px-gutter-lg py-3 rounded-md bg-success-container text-on-success-container flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md">{savedBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setSavedBanner('')}
            aria-label="Dismiss notification"
            className="hover:opacity-75"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Assessment Policy & Theme */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Assessment Policy Thresholds
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Changing policy thresholds immediately recalculates risk classifications across your
              inventory.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Compliance Framework Profile
              </span>
              <div className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant self-start">
                {(['NIST Baseline', 'NSA CNSA 2.0'] as const).map((profile) => {
                  const active = settings.complianceProfile === profile;
                  return (
                    <button
                      key={profile}
                      type="button"
                      onClick={() => {
                        updateSettings({ complianceProfile: profile });
                        setSavedBanner(`Policy switched to ${profile}. Inventory risks updated.`);
                      }}
                      className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {profile}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-start justify-between gap-gutter-md p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
              <div>
                <div className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  Elevate AES-128 to High Risk
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Enforce strict 128-bit post-quantum margin by flagging AES-128 deployments as High
                  Risk.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.treatAes128AsHighRisk}
                onChange={(e) => {
                  updateSettings({ treatAes128AsHighRisk: e.target.checked });
                  setSavedBanner('AES-128 risk threshold updated across inventory.');
                }}
                className="mt-1 h-4 w-4 accent-light-primary"
              />
            </label>

            <label className="flex items-start justify-between gap-gutter-md p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
              <div>
                <div className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  Flag Long-Retention Symmetric Keys
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Treat AES-128 data with 5+ year confidentiality shelf-life as High Risk.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.flagLongShelfLifeSymmetric}
                onChange={(e) => {
                  updateSettings({ flagLongShelfLifeSymmetric: e.target.checked });
                  setSavedBanner('Shelf-life policy updated across inventory.');
                }}
                className="mt-1 h-4 w-4 accent-light-primary"
              />
            </label>
          </div>
        </section>

        {/* Appearance & Workspace Data */}
        <div className="flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Display Appearance
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Switch between light and dark workspace surfaces.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant self-start">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                  settings.theme === 'light'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  light_mode
                </span>
                <span>Light Surface</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                  settings.theme === 'dark'
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  dark_mode
                </span>
                <span>Dark Surface</span>
              </button>
            </div>
          </section>

          <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Workspace Data &amp; Reporting
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Export your current cryptographic posture or restore the sample demonstration
                inventory.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-md transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  download
                </span>
                <span>Export JSON Report</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded border border-light-error/40 text-light-error dark:text-dark-error hover:bg-light-error-container/40 font-label text-label-md transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    restart_alt
                  </span>
                  <span>Reset Demonstration Data</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="px-3 py-2 rounded bg-light-error text-light-on-error font-label text-label-md whitespace-nowrap"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Analyst Profile Form */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Analyst &amp; Workspace Profile
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Used to attribute new cryptographic assessments and customize header labels.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Analyst Name
            </span>
            <input
              type="text"
              value={analystName}
              onChange={(e) => setAnalystName(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Role Title
            </span>
            <input
              type="text"
              value={analystRole}
              onChange={(e) => setAnalystRole(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Organization Name
            </span>
            <input
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Workspace Environment Label
            </span>
            <input
              type="text"
              value={dataModeLabel}
              onChange={(e) => setDataModeLabel(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          <div className="md:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors whitespace-nowrap"
            >
              Save Profile Settings
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
