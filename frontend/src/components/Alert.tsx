interface AlertProps {
  message: string;
  type?: 'error' | 'success';
  onDismiss?: () => void;
}

export default function Alert({ message, type = 'error', onDismiss }: AlertProps) {
  return (
    <div className={`alert alert-${type}`} role="alert">
      <span className="alert-icon">{type === 'error' ? '⚠️' : '✅'}</span>
      <div style={{ flex: 1 }}>{message}</div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          style={{
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            fontSize: '1rem',
            opacity: 0.7,
            padding: '0 0.25rem',
          }}
          aria-label="Stäng"
        >
          ✕
        </button>
      )}
    </div>
  );
}
