import { RiskLevel } from '../types/pqc';

interface RiskBadgeProps {
  risk: RiskLevel;
}

export function RiskBadge({ risk }: RiskBadgeProps) {
  if (risk === 'High Risk') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          error
        </span>
        <span className="font-label text-label-md">High Risk</span>
      </span>
    );
  }

  if (risk === 'Medium Risk') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          warning
        </span>
        <span className="font-label text-label-md">Medium Risk</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container whitespace-nowrap shrink-0"
    >
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
        check_circle
      </span>
      <span className="font-label text-label-md">Low Risk</span>
    </span>
  );
}
