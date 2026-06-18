export type AutosaveIndicatorStatus =
  | { kind: 'saving' }
  | { kind: 'saved'; savedAt?: Date }
  | { kind: 'error'; error?: unknown };

interface AutosaveIndicatorProps {
  status: AutosaveIndicatorStatus;
}

export function AutosaveIndicator({ status }: AutosaveIndicatorProps) {
  if (status.kind === 'error') {
    return (
      <p aria-label="Autosave status" role="alert">
        Couldn't save. Retrying...
      </p>
    );
  }

  return (
    <p aria-label="Autosave status" role="status">
      {status.kind === 'saving' ? 'Saving...' : 'Saved'}
    </p>
  );
}
