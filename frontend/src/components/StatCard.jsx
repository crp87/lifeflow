export default function StatCard({ label, value }) {
  return (
    <div className="lifeflow-glass-card h-100 p-4 border-0 position-relative overflow-hidden">
      {/* Decorative Glow */}
      <div 
        className="position-absolute top-0 end-0 rounded-circle" 
        style={{ width: '80px', height: '80px', background: 'rgba(229, 57, 53, 0.08)', filter: 'blur(20px)', transform: 'translate(30%, -30%)', pointerEvents: 'none' }}
      ></div>
      <div className="card-body p-0 position-relative z-1">
        <div className="text-uppercase text-muted small fw-semibold mb-2" style={{ letterSpacing: '0.5px' }}>{label}</div>
        <div className="display-5 fw-bold" style={{ color: 'var(--lf-text-heading)' }}>{value}</div>
      </div>
    </div>
  );
}

