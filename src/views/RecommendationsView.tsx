import { useMemo, useState } from 'react';
import { RiskBadge } from '../components/RiskBadge';
import { useQuantumGuard } from '../context/QuantumGuardContext';
import { NIST_PQC_STANDARDS } from '../data/pqcData';
import { evaluateCryptographicSystem } from '../utils/pqcEvaluator';

export function RecommendationsView() {
  const {
    systems,
    settings,
    reassessSystem,
    updateMigrationStatus,
    openAssessmentForSystem,
  } = useQuantumGuard();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [bannerMsg, setBannerMsg] = useState('');

  const remediationQueue = useMemo(() => {
    return systems
      .filter((s) => s.risk === 'High Risk' || s.risk === 'Medium Risk')
      .sort((a, b) => {
        if (a.risk !== b.risk) {
          return a.risk === 'High Risk' ? -1 : 1;
        }
        return b.assessedTimestamp - a.assessedTimestamp;
      })
      .map((sys) => ({
        system: sys,
        evalResult: evaluateCryptographicSystem(
          {
            algorithm: sys.algorithm,
            usage: sys.usage,
            environment: sys.environment,
            shelfLife: sys.shelfLife,
          },
          settings
        ),
      }));
  }, [systems, settings]);

  const filteredStandards = useMemo(() => {
    if (categoryFilter === 'All') return NIST_PQC_STANDARDS;
    return NIST_PQC_STANDARDS.filter((s) => s.category === categoryFilter);
  }, [categoryFilter]);

  const handleApplyStandard = (systemId: string, systemName: string, recommendedAlg: string) => {
    let targetAlg = recommendedAlg;
    if (targetAlg.includes('ML-KEM-1024')) targetAlg = 'ML-KEM-1024 / Hybrid';
    else if (targetAlg.includes('ML-KEM-768')) targetAlg = 'ML-KEM-768';
    else if (targetAlg.includes('ML-DSA-87')) targetAlg = 'ML-DSA-87';
    else if (targetAlg.includes('ML-DSA-65')) targetAlg = 'ML-DSA-65';
    else if (targetAlg.includes('AES-256-GCM')) targetAlg = 'AES-256-GCM';
    else if (targetAlg.includes('SHA-384')) targetAlg = 'SHA-384';

    reassessSystem(
      systemId,
      { algorithm: targetAlg, migrationStatus: 'PQC Compliant' },
      `Adopted ${targetAlg} from PQC Recommendations`
    );
    setBannerMsg(`${systemName} upgraded to ${targetAlg} and logged to Assessment History.`);
  };

  return (
    <>
      {bannerMsg && (
        <div
          role="status"
          className="px-gutter-lg py-3 rounded-md bg-success-container text-on-success-container flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md">{bannerMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMsg('')}
            aria-label="Dismiss notification"
            className="hover:opacity-75"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Prioritized Migration Queue */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Prioritized Migration Queue
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Systems currently exhibiting High or Medium quantum risk under {settings.complianceProfile}.
            </p>
          </div>
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {remediationQueue.length} systems requiring action
          </span>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto">
          {remediationQueue.length === 0 ? (
            <div className="p-gutter-xl text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[32px] text-success" aria-hidden="true">
                verified_user
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                All Inventory Systems Are Quantum-Ready
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                Every system in your cryptographic inventory is currently rated Low Risk.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-label text-label-md">System</span>
                  </th>
                  <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-label text-label-md">Current → Target PQC</span>
                  </th>
                  <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-label text-label-md">Risk</span>
                  </th>
                  <th scope="col" className="px-gutter-lg py-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-label text-label-md">Status</span>
                  </th>
                  <th scope="col" className="px-gutter-lg py-3 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-label text-label-md">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {remediationQueue.map(({ system, evalResult }) => (
                  <tr
                    key={system.id}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
                  >
                    <td className="px-gutter-lg py-3.5">
                      <button
                        type="button"
                        onClick={() => openAssessmentForSystem(system.id)}
                        className="text-left hover:underline font-body text-title-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        {system.name}
                      </button>
                      <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {system.usage} · HNDL: {evalResult.hndlUrgency}
                      </div>
                    </td>
                    <td className="px-gutter-lg py-3.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-mono-md">
                        <span className="text-light-error dark:text-dark-error">{system.algorithm}</span>
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
                          →
                        </span>
                        <span className="text-light-primary dark:text-dark-primary font-medium">
                          {evalResult.recommendedAlgorithm}
                        </span>
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Hybrid: {evalResult.hybridOption}
                      </div>
                    </td>
                    <td className="px-gutter-lg py-3.5">
                      <RiskBadge risk={system.risk} />
                    </td>
                    <td className="px-gutter-lg py-3.5">
                      <select
                        aria-label={`Migration status for ${system.name}`}
                        value={system.migrationStatus}
                        onChange={(e) =>
                          updateMigrationStatus(
                            system.id,
                            e.target.value as typeof system.migrationStatus
                          )
                        }
                        className="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface"
                      >
                        <option value="Unassigned">Unassigned</option>
                        <option value="Migration Planned">Migration Planned</option>
                        <option value="Hybrid Deployed">Hybrid Deployed</option>
                        <option value="PQC Compliant">PQC Compliant</option>
                      </select>
                    </td>
                    <td className="px-gutter-lg py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          handleApplyStandard(
                            system.id,
                            system.name,
                            evalResult.recommendedAlgorithm
                          )
                        }
                        className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors whitespace-nowrap"
                      >
                        Apply PQC Standard
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* NIST Standards Catalog */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              NIST Standardized PQC Reference
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Approved post-quantum primitives for key establishment, signatures, and symmetric encryption.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            {['All', 'Key Encapsulation', 'Digital Signature', 'Symmetric / Hash'].map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {filteredStandards.map((std) => (
            <article
              key={std.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary">
                    {std.fipsCode}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {std.category}
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {std.name}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {std.summary}
                </p>
              </div>

              <div className="pt-3 mt-1 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5 text-body-sm">
                <div className="text-light-on-surface dark:text-dark-on-surface">
                  <span className="font-label text-label-md">Replaces: </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {std.replaces.join(', ')}
                  </span>
                </div>
                <div className="text-light-on-surface dark:text-dark-on-surface">
                  <span className="font-label text-label-md">Footprint: </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {std.keySizeSummary}
                  </span>
                </div>
                <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Deployment Note:{' '}
                  </span>
                  {std.migrationNotes}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
