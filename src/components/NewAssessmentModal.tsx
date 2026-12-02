import React, { useMemo, useState } from 'react';
import { useQuantumGuard } from '../context/QuantumGuardContext';
import { DataShelfLife, EnvironmentType, UsageContext } from '../types/pqc';
import { evaluateCryptographicSystem, SUPPORTED_ALGORITHMS } from '../utils/pqcEvaluator';
import { RiskBadge } from './RiskBadge';

interface NewAssessmentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (systemId: string) => void;
}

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

export function NewAssessmentModal({ open, onClose, onCreated }: NewAssessmentModalProps) {
  const { addAndAssessSystem, settings } = useQuantumGuard();

  const [name, setName] = useState('');
  const [algorithm, setAlgorithm] = useState('RSA-2048');
  const [usage, setUsage] = useState<UsageContext>('TLS / Key Exchange');
  const [environment, setEnvironment] = useState<EnvironmentType>('Public Internet');
  const [shelfLife, setShelfLife] = useState<DataShelfLife>('5–10 Years');
  const [owner, setOwner] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const preview = useMemo(
    () =>
      evaluateCryptographicSystem(
        { algorithm, usage, environment, shelfLife },
        settings
      ),
    [algorithm, usage, environment, shelfLife, settings]
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a system or service name.');
      return;
    }
    const created = addAndAssessSystem({
      name,
      algorithm,
      usage,
      environment,
      shelfLife,
      owner,
      notes,
    });
    setName('');
    setOwner('');
    setNotes('');
    setError('');
    onClose();
    if (onCreated) {
      onCreated(created.id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-assessment-title"
    >
      <div className="w-full max-w-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
        <div className="px-gutter-lg py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md bg-light-surface-container-low dark:bg-dark-surface-container-high">
          <div>
            <h2
              id="new-assessment-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Start New PQC Assessment
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Register a cryptographic workload to evaluate quantum readiness and NIST migration path.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-highest transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="px-3 py-2 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                System Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g., Partner Webhook Gateway"
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                System Owner
              </span>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="e.g., Core Platform"
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Cryptographic Algorithm
              </span>
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-mono text-mono-md focus:outline-2 focus:outline-light-primary"
              >
                {SUPPORTED_ALGORITHMS.map((alg) => (
                  <option key={alg.name} value={alg.name}>
                    {alg.name} ({alg.family})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Usage Context
              </span>
              <select
                value={usage}
                onChange={(e) => setUsage(e.target.value as UsageContext)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {USAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Exposure Environment
              </span>
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as EnvironmentType)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {ENVIRONMENT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Data Confidentiality Shelf-Life
              </span>
              <select
                value={shelfLife}
                onChange={(e) => setShelfLife(e.target.value as DataShelfLife)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {SHELF_LIFE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Technical Notes
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional certificate chain, cipher suite, or endpoint details..."
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          {/* Live Evaluation Preview */}
          <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Live Risk Preview ({settings.complianceProfile})
              </span>
              <RiskBadge risk={preview.risk} />
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {preview.rationale}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-body-sm text-light-on-surface dark:text-dark-on-surface pt-1">
              <span>
                Target: <strong className="font-mono">{preview.recommendedAlgorithm}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                HNDL Exposure: <strong>{preview.hndlUrgency}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg transition-colors duration-state-change whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_moderator
              </span>
              <span>Run Assessment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
