import './StatusChip.css';

export default function StatusChip({ status, count }) {
  const config = {
    success: { icon: '✅', label: 'Success', className: 'chip--success' },
    partial: { icon: '⚠️', label: 'Partial', className: 'chip--warning' },
    failed:  { icon: '❌', label: 'Failed',  className: 'chip--error' },
  };

  const { icon, label, className } = config[status] || config.success;

  return (
    <div className={`status-chip ${className}`}>
      <span className="status-chip__icon">{icon}</span>
      <span className="status-chip__count">{count}</span>
      <span className="status-chip__label">{label}</span>
    </div>
  );
}
