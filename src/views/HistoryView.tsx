import { useMemo, useState } from 'react';
import { RiskBadge } from '../components/RiskBadge';
import { useQuantumGuard } from '../context/QuantumGuardContext';
import { RiskLevel } from '../types/pqc';

type HistoryFilter = 'All' | RiskLevel;

export function HistoryView() {
  const { history, systems, openAssessmentForSystem } = useQuantumGuard();
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<HistoryFilter>('All');

  const existingIds = useMemo(() => new Set(systems.map((s) => s.id)), [systems]);

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...history]
      .sort((a, b) => b.assessedTimestamp - a.assessedTimestamp)
      .filter((entry) => {
        if (riskFilter !== 'All' && entry.newRisk !== riskFilter) return false;
        if (!q) return true;
        return (
          entry.systemName.toLowerCase().includes(q) ||
          entry.algorithm.toLowerCase().includes(q) ||
          entry.trigger.toLowerCase().includes(q) ||
          entry.analyst.toLowerCase().includes(q)
        );
      });
  }, [history, search, riskFilter]);

  const handleExportCsv = () => {
    const headers = [
      'Assessment ID',
      'System Name',
      'Algorithm Assessed',
      'Previous Risk',
      'New Risk',
      'Trigger',
      'Analyst',
      'Assessed Date',
    ];
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = filteredHistory.map((item) =>
      [
        item.id,
        item.systemName,
        item.algorithm,
        item.previousRisk ?? 'Initial',
        item.newRisk,
        item.trigger,
        item.analyst,
        item.assessedDate,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'quantum-guard-assessment-history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col sm:flex-row gap-gutter-sm flex-1">
            <label className="relative flex-1 min-w-0">
              <span className="sr-only">Search assessment history</span>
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
                placeholder="Search system, algorithm, event, or analyst..."
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              />
            </label>

            <div className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
              {(['All', 'High Risk', 'Medium Risk', 'Low Risk'] as HistoryFilter[]).map((tab) => {
                const active = riskFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setRiskFilter(tab)}
                    className={`px-3 py-1 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-md transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            <span>Export CSV</span>
          </button>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto">
        {filteredHistory.length === 0 ? (
          <div className="p-gutter-xl text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              history
            </span>
            <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              No Assessment Records Found
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Try clearing your search or risk filter to view recorded evaluations.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setRiskFilter('All');
              }}
              className="mt-2 px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">System Name</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Algorithm Assessed</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Risk Result</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Event &amp; Analyst</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Assessed Date</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md">Action</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredHistory.map((entry) => {
                const canOpen = existingIds.has(entry.systemId);
                return (
                  <tr
                    key={entry.id}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                  >
                    <td className="px-gutter-lg py-3.5 text-light-on-surface dark:text-dark-on-surface">
                      <span className="font-body text-title-md">{entry.systemName}</span>
                    </td>
                    <td className="px-gutter-lg py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span className="font-mono text-mono-md">{entry.algorithm}</span>
                    </td>
                    <td className="px-gutter-lg py-3.5">
                      <div className="flex items-center gap-2">
                        <RiskBadge risk={entry.newRisk} />
                        {entry.previousRisk && entry.previousRisk !== entry.newRisk && (
                          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            from {entry.previousRisk}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-gutter-lg py-3.5">
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                          {entry.trigger}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {entry.analyst}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      <span className="font-body text-body-md">{entry.assessedDate}</span>
                    </td>
                    <td className="px-gutter-lg py-3.5 text-right">
                      {canOpen ? (
                        <button
                          type="button"
                          onClick={() => openAssessmentForSystem(entry.systemId)}
                          className="text-light-primary dark:text-dark-primary hover:underline font-label text-label-md whitespace-nowrap"
                        >
                          View Result
                        </button>
                      ) : (
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Archived
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
