export function LoadingSpinner() {
  return <span className="loading-spinner" aria-hidden="true" />;
}

export function LoadingStatus({ label, active = true }: { label: string; active?: boolean }) {
  return <span role="status" className="loading-status">
    {active && <><LoadingSpinner />{label}</>}
  </span>;
}
