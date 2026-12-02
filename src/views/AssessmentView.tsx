import { useEffect, useMemo, useState } from 'react';
import { NewAssessmentModal } from '../components/NewAssessmentModal';
import { RiskBadge } from '../components/RiskBadge';
import { useQuantumGuard } from '../context/QuantumGuardContext';
import { DataShelfLife, EnvironmentType, UsageContext } from '../types/pqc';
import { evaluateCryptographicSystem, SUPPORTED_ALGORITHMS } from '../utils/pqcEvaluator';

const USAGE_OPTIONS: UsageContext[] = [
  'TLS / Key Exchange',
  'Digital Signatures',
  'Data at Rest',
  'Authentication / Tokens',
  'Integrity / Audit',
];

const ENVIRONMENT_OPTIONS: EnvironmentType[] = [
  'Public Internet',
  'Partner Extranet',
  'Internal VPC',
  'Hardware / HSM',
];

const SHELF_LIFE_OPTIONS: DataShelfLife[] = [
  '< 1 Year',
  '1–5 Years',
  '5–10 Years',
  '10+ Years',
];

export function AssessmentView() {
  const {
    systems,
    selectedSystemId,
    setSelectedSystemId,
    reassessSystem,
    settings,
    setActiveNav,
  } = useQuantumGuard();

  const [modalOpen, setModalOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const selectedSystem = useMemo(
    () => systems.find((s) => s.id === selectedSystemId) ?? systems[0] ?? null,
    [systems, selectedSystemId]
  );

  const [draftAlgorithm, setDraftAlgorithm] = useState(selectedSystem?.algorithm ?? 'RSA-2048');
  const [draftUsage, setDraftUsage] = useState<UsageContext>(
    selectedSystem?.usage ?? 'TLS / Key Exchange'
  );
  const [draftEnvironment, setDraftEnvironment] = useState<EnvironmentType>(
    selectedSystem?.environment ?? 'Public Internet'
  );
  const [draftShelfLife, setDraftShelfLife] = useState<DataShelfLife>(
    selectedSystem?.shelfLife ?? '5–10 Years'
  );
  const [draftNotes, setDraftNotes] = useState(selectedSystem?.notes ?? '');

  useEffect(() => {
    if (selectedSystem) {
      setDraftAlgorithm(selectedSystem.algorithm);
      setDraftUsage(selectedSystem.usage);
      setDraftEnvironment(selectedSystem.environment);
      setDraftShelfLife(selectedSystem.shelfLife);
      setDraftNotes(selectedSystem.notes);
      setFeedbackMsg('');
    }
  }, [selectedSystem]);

  const evaluation = useMemo(
    () =>
      evaluateCryptographicSystem(
        {
          algorithm: draftAlgorithm,
          usage: draftUsage,
          environment: draftEnvironment,
          shelfLife: draftShelfLife,
        },
        settings
      ),
    [draftAlgorithm, draftUsage, draftEnvironment, draftShelfLife, settings]
  );

  if (!selectedSystem) {
    return (
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
        <span className="material-symbols-outlined text-[36px] text-light-secondary dark:text-dark-secondary" aria-hidden="true">
          shield
        </span>
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          No Systems Available to Assess
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
          Add a cryptographic system to run a post-quantum security evaluation.
        </p>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
        >
          Start New Assessment
        </button>
        <NewAssessmentModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onCreated={(id) => setSelectedSystemId(id)}
        />
      </section>
    );
  }

  const hasPendingEdits =
    draftAlgorithm !== selectedSystem.algorithm ||
    draftUsage !== selectedSystem.usage ||
    draftEnvironment !== selectedSystem.environment ||
    draftShelfLife !== selectedSystem.shelfLife ||
    draftNotes !== selectedSystem.notes;

  const handleSaveReassessment = () => {
    reassessSystem(
      selectedSystem.id,
      {
        algorithm: draftAlgorithm,
        usage: draftUsage,
        environment: draftEnvironment,
        shelfLife: draftShelfLife,
        notes: draftNotes,
      },
      'Configuration Re-Assessment'
    );
    setFeedbackMsg(`Updated assessment recorded for ${selectedSystem.name}.`);
  };

  const handleApplyRecommendedPqc = () => {
    let targetAlg = evaluation.recommendedAlgorithm;
    if (targetAlg.includes('ML-KEM-1024')) targetAlg = 'ML-KEM-1024 / Hybrid';
    else if (targetAlg.includes('ML-KEM-768')) targetAlg = 'ML-KEM-768';
    else if (targetAlg.includes('ML-DSA-87')) targetAlg = 'ML-DSA-87';
    else if (targetAlg.includes('ML-DSA-65')) targetAlg = 'ML-DSA-65';
    else if (targetAlg.includes('AES-256-GCM')) targetAlg = 'AES-256-GCM';
    else if (targetAlg.includes('SHA-384')) targetAlg = 'SHA-384';

    reassessSystem(
      selectedSystem.id,
      {
        algorithm: targetAlg,
        usage: draftUsage,
        environment: draftEnvironment,
        shelfLife: draftShelfLife,
        migrationStatus: 'PQC Compliant',
        notes: draftNotes,
      },
      `Migrated to ${targetAlg}`
    );
    setDraftAlgorithm(targetAlg);
    setFeedbackMsg(`Applied ${targetAlg} to ${selectedSystem.name} and updated compliance record.`);
  };

  const classicalPct = Math.min(100, Math.round((evaluation.classicalSecurityBits / 256) * 100));
  const quantumPct = Math.min(100, Math.round((evaluation.quantumSecurityBits / 256) * 100));

  return (
    <>
      {/* System Selector Bar */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md flex-1 min-w-0">
          <label className="flex flex-col gap-1 flex-1 max-w-md">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Selected System Under Evaluation
            </span>
            <select
              value={selectedSystem.id}
              onChange={(e) => setSelectedSystemId(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-title-md focus:outline-2 focus:outline-light-primary"
            >
              {systems.map((sys) => (
                <option key={sys.id} value={sys.id}>
                  {sys.name} — {sys.algorithm} ({sys.risk})
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1 pt-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Current Classification
            </span>
            <RiskBadge risk={selectedSystem.risk} />
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-gutter-sm px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-md transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_moderator
            </span>
            <span>New Assessment</span>
          </button>
        </div>
      </section>

      {feedbackMsg && (
        <div
          role="status"
          className="px-gutter-lg py-3 rounded-md bg-success-container text-on-success-container border border-success/20 flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md">{feedbackMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMsg('')}
            aria-label="Dismiss message"
            className="text-on-success-container hover:opacity-75"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Main 2-Column Assessment Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Column: Configuration & Simulator */}
        <section className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Cryptographic Parameters
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Adjust parameters to simulate risk changes or record an updated system audit.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Algorithm
              </span>
              <select
                value={draftAlgorithm}
                onChange={(e) => setDraftAlgorithm(e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md focus:outline-2 focus:outline-light-primary"
              >
                {SUPPORTED_ALGORITHMS.map((alg) => (
                  <option key={alg.name} value={alg.name}>
                    {alg.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Usage Context
              </span>
              <select
                value={draftUsage}
                onChange={(e) => setDraftUsage(e.target.value as UsageContext)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {USAGE_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Environment Exposure
              </span>
              <select
                value={draftEnvironment}
                onChange={(e) => setDraftEnvironment(e.target.value as EnvironmentType)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {ENVIRONMENT_OPTIONS.map((env) => (
                  <option key={env} value={env}>
                    {env}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Data Confidentiality Shelf-Life
              </span>
              <select
                value={draftShelfLife}
                onChange={(e) => setDraftShelfLife(e.target.value as DataShelfLife)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {SHELF_LIFE_OPTIONS.map((sl) => (
                  <option key={sl} value={sl}>
                    {sl}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Analyst Notes
              </span>
              <textarea
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-gutter-sm pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={handleSaveReassessment}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                fact_check
              </span>
              <span>{hasPendingEdits ? 'Save Re-Assessment' : 'Re-Run Assessment'}</span>
            </button>
          </div>
        </section>

        {/* Right Column: Quantum Vulnerability Analysis */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {/* Vulnerability Card */}
          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-start justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Quantum Threat Evaluation
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedSystem.owner} · Last assessed {selectedSystem.assessedDate} · Policy:{' '}
                  {settings.complianceProfile}
                </p>
              </div>
              <RiskBadge risk={evaluation.risk} />
            </div>

            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {evaluation.rationale}
            </p>

            {/* Bit Strength Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Classical Security Margin
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {evaluation.classicalSecurityBits} bits
                  </span>
                </div>
                <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-light-secondary dark:bg-dark-secondary transition-all duration-surface-enter"
                    style={{ width: `${classicalPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Post-Quantum Security Margin
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {evaluation.quantumSecurityBits} bits
                  </span>
                </div>
                <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full transition-all duration-surface-enter ${
                      evaluation.quantumSecurityBits === 0
                        ? 'bg-light-error dark:bg-dark-error'
                        : evaluation.quantumSecurityBits < 128
                          ? 'bg-warning'
                          : 'bg-success'
                    }`}
                    style={{ width: `${Math.max(quantumPct, evaluation.quantumSecurityBits === 0 ? 0 : 12)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Key Findings Table-like grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Attack Vector
                </span>
                <p className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                  {evaluation.attackAlgorithm}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  HNDL Urgency
                </span>
                <p className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                  {evaluation.hndlUrgency}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Recommended Target
                </span>
                <p className="font-mono text-mono-md text-light-primary dark:text-dark-primary mt-0.5">
                  {evaluation.recommendedAlgorithm}
                </p>
              </div>
            </div>
          </article>

          {/* Remediation & NIST Target Card */}
          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Recommended Migration Path
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {evaluation.recommendedStandard} · Hybrid option: {evaluation.hybridOption}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav('recommendations')}
                className="text-light-primary dark:text-dark-primary hover:underline font-label text-label-md whitespace-nowrap"
              >
                Open PQC Catalog
              </button>
            </div>

            <ol className="flex flex-col gap-2.5 list-decimal list-inside font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {evaluation.remediationSteps.map((step, i) => (
                <li key={i} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>

            {evaluation.risk !== 'Low Risk' && (
              <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Ready to record migration to NIST-standardized cryptography?
                </span>
                <button
                  type="button"
                  onClick={handleApplyRecommendedPqc}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary hover:opacity-90 font-label text-label-md transition-opacity whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    verified_user
                  </span>
                  <span>Apply Recommended PQC</span>
                </button>
              </div>
            )}
          </article>
        </section>
      </div>

      <NewAssessmentModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(id) => setSelectedSystemId(id)}
      />
    </>
  );
}
