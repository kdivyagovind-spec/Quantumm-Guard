import { useMemo, useState } from 'react';
import { NewAssessmentModal } from '../components/NewAssessmentModal';
import { RiskBadge } from '../components/RiskBadge';
import { useQuantumGuard } from '../context/QuantumGuardContext';

export function DashboardView() {
  const {
    systems,
    metrics,
    settings,
    setActiveNav,
    openAssessmentForSystem,
  } = useQuantumGuard();

  const [newAssessmentOpen, setNewAssessmentOpen] = useState(false);

  const firstName = useMemo(
    () => settings.analystName.split(' ')[0] || 'Alex',
    [settings.analystName]
  );

  const recentSystems = useMemo(
    () =>
      [...systems]
        .sort((a, b) => b.assessedTimestamp - a.assessedTimestamp)
        .slice(0, 4),
    [systems]
  );

  return (
    <>
      {/* Welcome Banner */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1 max-w-prose">
          <h2 className="font-headline text-headline-md text-light-primary dark:text-dark-primary text-balance">
            Welcome back, {firstName}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Evaluate traditional cryptographic algorithms across your systems to identify potential
            vulnerabilities to future quantum computing attacks and plan NIST-standardized PQC
            migrations.
          </p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setNewAssessmentOpen(true)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_moderator
            </span>
            <span className="font-label text-label-lg">Start New Assessment</span>
          </button>
        </div>
      </section>

      {/* Summary Metrics */}
      <section
        aria-label="Assessment Summary"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {/* Total Assessments */}
        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Assessments
            </h3>
            <span
              className="material-symbols-outlined text-[20px] text-light-secondary dark:text-dark-secondary"
              aria-hidden="true"
            >
              fact_check
            </span>
          </header>
          <div className="flex flex-col gap-1">
            <p className="font-headline text-display-lg text-light-primary dark:text-dark-primary tabular-nums">
              {metrics.totalAssessments}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Systems evaluated in sample inventory
            </span>
          </div>
        </article>

        {/* High-Risk Algorithms Identified */}
        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              High-Risk Algorithms Identified
            </h3>
            <span
              className="material-symbols-outlined text-[20px] text-light-error dark:text-dark-error"
              aria-hidden="true"
            >
              warning
            </span>
          </header>
          <div className="flex flex-col gap-1">
            <p className="font-headline text-display-lg text-light-error dark:text-dark-error tabular-nums">
              {metrics.highRiskCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              RSA &amp; ECC endpoints requiring migration
            </span>
          </div>
        </article>

        {/* Low-Risk Configurations */}
        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Low-Risk Configurations
            </h3>
            <span
              className="material-symbols-outlined text-[20px] text-success dark:text-emerald-400"
              aria-hidden="true"
            >
              verified
            </span>
          </header>
          <div className="flex flex-col gap-1">
            <p className="font-headline text-display-lg text-success dark:text-emerald-400 tabular-nums">
              {metrics.lowRiskCount}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              AES-256 &amp; PQC-aligned deployments
            </span>
          </div>
        </article>
      </section>

      {/* Recent Assessment Activity */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Recent Assessment Activity
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Latest cryptographic evaluations recorded in the demonstration workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('history')}
            className="inline-flex items-center gap-1 text-light-primary dark:text-dark-primary hover:text-light-secondary dark:hover:text-dark-secondary transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <span className="font-label text-label-md">View All History</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto">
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
                  <span className="font-label text-label-md">Risk Classification</span>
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
              {recentSystems.map((sys) => (
                <tr
                  key={sys.id}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                >
                  <td className="px-gutter-lg py-3.5 text-light-on-surface dark:text-dark-on-surface">
                    <span className="font-body text-title-md">{sys.name}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-mono text-mono-md">{sys.algorithm}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5">
                    <RiskBadge risk={sys.risk} />
                  </td>
                  <td className="px-gutter-lg py-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    <span className="font-body text-body-md">{sys.assessedDate}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openAssessmentForSystem(sys.id)}
                      className="text-light-primary dark:text-dark-primary hover:underline font-label text-label-md whitespace-nowrap"
                    >
                      View Result
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <NewAssessmentModal
        open={newAssessmentOpen}
        onClose={() => setNewAssessmentOpen(false)}
        onCreated={(id) => openAssessmentForSystem(id)}
      />
    </>
  );
}
