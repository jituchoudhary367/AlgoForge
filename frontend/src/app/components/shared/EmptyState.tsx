import { useNavigate } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', textAlign: 'center' }}>
      {icon && <div style={{ marginBottom: 16, color: '#404040' }}>{icon}</div>}
      {!icon && <div style={{ fontSize: 40, marginBottom: 16 }}>📭</div>}
      <h3 style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 600, marginBottom: 8, fontFamily: 'DM Sans, sans-serif' }}>{title}</h3>
      {description && <p style={{ color: '#606060', fontSize: 14, maxWidth: 360, lineHeight: 1.6, fontFamily: 'DM Sans, sans-serif' }}>{description}</p>}
      {action && (
        <button onClick={action.onClick}
          style={{ marginTop: 24, padding: '10px 24px', background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
          {action.label}
        </button>
      )}
    </div>
  );
}
