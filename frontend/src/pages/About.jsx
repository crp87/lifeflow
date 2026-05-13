import { ShieldCheck, Heart, Activity } from "lucide-react";

export default function About() {
  const roles = [
    {
      title: "Admin",
      icon: <ShieldCheck size={32} />,
      color: "#3b82f6",
      bg: "rgba(59, 130, 246, 0.1)",
      text: "Approve/reject requests, manage users, and maintain blood inventory with powerful reports and dynamic charts."
    },
    {
      title: "Donor",
      icon: <Heart size={32} />,
      color: "#e53935",
      bg: "rgba(229, 57, 53, 0.1)",
      text: "Schedule donations seamlessly, track nearby requests instantly, and manage your detailed profile and notifications."
    },
    {
      title: "Patient",
      icon: <Activity size={32} />,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
      text: "Request blood easily, track request status in real-time, and search availability by specific blood group and location."
    }
  ];

  return (
    <div className="container py-5 min-vh-100 d-flex flex-column justify-content-center">
      <div className="text-center mb-5 animate-fade-up">
        <div className="d-inline-flex align-items-center justify-content-center rounded-pill mb-3" style={{ background: 'rgba(229, 57, 53, 0.1)', color: '#e53935', padding: '6px 16px', fontWeight: 'bold', fontSize: '0.9rem' }}>
          Platform Overview
        </div>
        <h1 className="display-4 fw-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
          <span style={{ color: 'var(--lf-text-heading)' }}>About </span>
          <span style={{ color: 'var(--lf-primary)' }}>Life Flow</span>
        </h1>
        <p className="lead mx-auto" style={{ maxWidth: '800px', fontSize: '1.15rem', color: 'var(--lf-text-body)', lineHeight: '1.8' }}>
          Life Flow is a state-of-the-art blood support platform built like a modern healthcare dashboard. It seamlessly connects donors, patients, and admins into a single unified ecosystem to save lives faster.
        </p>
      </div>

      <div className="row g-4 pt-2">
        {roles.map((role, idx) => (
          <div key={idx} className="col-lg-4 col-md-6 mb-4">
            <div 
              className="lifeflow-glass-card h-100 p-4 p-xl-5 border-0 position-relative overflow-hidden animate-fade-up d-flex flex-column" 
              style={{ animationDelay: `${idx * 150}ms` }}
            >
              {/* Decorative Glow */}
              <div 
                className="position-absolute top-0 end-0 rounded-circle" 
                style={{ 
                  width: '150px', height: '150px', 
                  background: role.bg, filter: 'blur(40px)', 
                  transform: 'translate(20%, -20%)',
                  pointerEvents: 'none'
                }}
              ></div>
              
              <div className="position-relative z-1 flex-grow-1">
                <div 
                  className="mb-4 d-inline-flex align-items-center justify-content-center rounded-4 shadow-sm"
                  style={{ width: '64px', height: '64px', background: role.bg, color: role.color }}
                >
                  {role.icon}
                </div>
                <h3 className="fw-bold mb-3" style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.4rem', color: 'var(--lf-text-heading)' }}>
                  {role.title}
                </h3>
                <p style={{ color: 'var(--lf-text-body)', lineHeight: '1.6', fontSize: '0.95rem', margin: 0 }}>
                  {role.text}
                </p>
              </div>
              
              <div className="position-relative z-1 mt-4 pt-3 border-top" style={{ borderColor: 'var(--lf-glass-border)' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: role.color, cursor: 'pointer' }} className="d-flex align-items-center gap-1">
                  Learn more
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
