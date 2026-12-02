import { useMemo, useState } from 'react';
import { NewAssessmentModal } from '../components/NewAssessmentModal';
import { RiskBadge } from '../components/RiskBadge';
import { useQuantumGuard } from '../context/QuantumGuardContext';
import { RiskLevel } from '../types/pqc';

type RiskFilter = 'All' | RiskLevel;

export function InventoryView() {
  const { systems, openAssessmentForSystem, deleteSystem } = useQuantumGuard();

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('All');
  const [envFilter, setEnvFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const filteredSystems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return systems.filter((sys) => {
      if (riskFilter !== 'All' && sys.risk !== riskFilter) return false;
      if (envFilter !== 'All' && sys.environment !== envFilter) return false;
      if (!q) return true;
      return (
        sys.name.toLowerCase().includes(q) ||
        sys.algorithm.toLowerCase().includes(q) ||
        sys.owner.toLowerCase().includes(q) ||
        sys.usage.toLowerCase().includes(q)
      );
    });
  }, [systems, search, riskFilter, envFilter]);

  const counts = useMemo(
    () => ({
      All: systems.length,
      'High Risk': systems.filter((s) => s.risk === 'High Risk').length,
      'Medium Risk': systems.filter((s) => s.risk === 'Medium Risk').length,
      'Low Risk': systems.filter((s) => s.risk === 'Low Risk').length,
    }),
    [systems]
  );

  const filterTabs: RiskFilter[] = ['All', 'High Risk', 'Medium Risk', 'Low Risk'];

  return (
    <>
      {/* Toolbar */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex-1 flex flex-col sm:flex-row gap-gutter-sm">
            <label className="relative flex-1 min-w-0">
              <span className="sr-only">Search inventory</span>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search system, algorithm, or owner..."
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              />
            </label>

            <label className="shrink-0">
              <span className="sr-only">Filter by environment</span>
              <select
                value={envFilter}
                onChange={(e) => setEnvFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              >
                <option value="All">All Environments</option>
                <option value="Public Internet">Public Internet</option>
                <option value="Partner Extranet">Partner Extranet</option>
                <option value="Internal VPC">Internal VPC</option>
                <option value="Hardware / HSM">Hardware / HSM</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-label text-label-lg whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_moderator
            </span>
            <span>Add &amp; Assess System</span>
          </button>
        </div>

        {/* Segmented Filter */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div
            role="tablist"
            aria-label="Filter systems by risk level"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
          >
            {filterTabs.map((tab) => {
              const active = riskFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRiskFilter(tab)}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            })}
          </div>

          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Showing {filteredSystems.length} of {systems.length} systems
          </span>
        </div>
      </section>

      {/* Inventory Table */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto">
        {filteredSystems.length === 0 ? (
          <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[32px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              inventory_2
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              No matching systems found
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              Adjust your search query or risk filter, or register a new cryptographic system for
              assessment.
            </p>
            <div className="flex items-center gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setRiskFilter('All');
                  setEnvFilter('All');
                }}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
              >
                Add System
              </button>
            </div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">System &amp; Context</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Algorithm</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Usage</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Risk Classification</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Migration</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredSystems.map((sys) => (
                <tr
                  key={sys.id}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                >
                  <td className="px-gutter-lg py-3.5">
                    <div className="flex flex-col">
                      <span className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {sys.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {sys.owner} · {sys.environment} · {sys.shelfLife}
                      </span>
                    </div>
                  </td>
                  <td className="px-gutter-lg py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-mono text-mono-md">{sys.algorithm}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-body text-body-md">{sys.usage}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5">
                    <RiskBadge risk={sys.risk} />
                  </td>
                  <td className="px-gutter-lg py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-body text-body-sm">{sys.migrationStatus}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5 text-right">
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openAssessmentForSystem(sys.id)}
                        className="text-light-primary dark:text-dark-primary hover:underline font-label text-label-md whitespace-nowrap"
                      >
                        Assess
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSystem(sys.id)}
                        aria-label={`Remove ${sys.name}`}
                        className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <NewAssessmentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(id) => openAssessmentForSystem(id)}
      />
    </>
  );
}
