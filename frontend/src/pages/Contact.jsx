import { Mail, Phone, Clock } from "lucide-react";
import { useState } from "react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit form");
      }
      setSubmitted(true);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5 min-vh-100 d-flex flex-column justify-content-center">
      <div className="animate-fade-up max-w-4xl mx-auto w-100">
        <div className="text-center mb-5">
          <div className="d-inline-flex align-items-center justify-content-center rounded-pill mb-3" style={{ background: 'rgba(229, 57, 53, 0.1)', color: '#e53935', padding: '6px 16px', fontWeight: 'bold', fontSize: '0.9rem' }}>
            Support & Help
          </div>
          <h1 className="display-4 fw-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            <span style={{ color: 'var(--lf-text-heading)' }}>Get in </span>
            <span style={{ color: 'var(--lf-primary)' }}>Touch</span>
          </h1>
          <p className="lead mx-auto" style={{ maxWidth: "600px", fontSize: '1.15rem', color: 'var(--lf-text-body)', lineHeight: '1.8' }}>
            Have a question or need assistance? Our team is always here to support you. Drop us a message below.
          </p>
        </div>

        <div className="row g-4 g-lg-5 pt-2">
          <div className="col-lg-7">
            <div className="lifeflow-glass-card h-100 p-4 p-md-5 border-0 position-relative overflow-hidden">
              {/* Decorative Glow */}
              <div 
                className="position-absolute top-0 start-0 rounded-circle" 
                style={{ 
                  width: '150px', height: '150px', 
                  background: 'rgba(229, 57, 53, 0.1)', filter: 'blur(40px)', 
                  transform: 'translate(-30%, -30%)',
                  pointerEvents: 'none'
                }}
              ></div>

              <div className="card-body position-relative z-1 p-0">
                <h4 className="mb-4 fw-bold" style={{ color: 'var(--lf-text-heading)', fontFamily: "'Poppins', sans-serif" }}>Send a Message</h4>
                {submitted && (
                  <div className="alert alert-success d-flex align-items-center shadow-sm rounded-3 border-0 bg-success bg-opacity-10 text-success" role="alert">
                    <svg className="bi flex-shrink-0 me-2" width="24" height="24" role="img" aria-label="Success:"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                    <div className="fw-medium">Thanks! Your message has been sent successfully.</div>
                  </div>
                )}
                {error && (
                  <div className="alert alert-danger d-flex align-items-center shadow-sm rounded-3 border-0 bg-danger bg-opacity-10 text-danger" role="alert">
                    <div className="fw-medium">{error}</div>
                  </div>
                )}
                <form onSubmit={onSubmit}>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Username or Full Name</label>
                    <input className="form-control form-control-lg border-0 shadow-sm px-3 py-3 rounded-3" placeholder="e.g. alex_smith99" name="name" value={form.name} onChange={onChange} style={{ backgroundColor: "rgba(255,255,255,0.7)" }} required disabled={submitting} />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Email Address</label>
                    <input className="form-control form-control-lg border-0 shadow-sm px-3 py-3 rounded-3" placeholder="alex.smith99@example.com" type="email" name="email" value={form.email} onChange={onChange} style={{ backgroundColor: "rgba(255,255,255,0.7)" }} required disabled={submitting} />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>How can we help?</label>
                    <textarea className="form-control form-control-lg border-0 shadow-sm px-3 py-3 rounded-3" placeholder="Write your message here..." name="message" rows={5} value={form.message} onChange={onChange} style={{ backgroundColor: "rgba(255,255,255,0.7)" }} required disabled={submitting} />
                  </div>
                  <button className="btn btn-lg w-100 fw-bold rounded-pill py-3 mt-2 text-white border-0" style={{ background: 'linear-gradient(135deg, #e53935, #b71c1c)', boxShadow: '0 8px 20px rgba(229, 57, 53, 0.3)', transition: 'transform 0.2s, box-shadow 0.2s' }} type="submit" disabled={submitting} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 25px rgba(229, 57, 53, 0.4)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(229, 57, 53, 0.3)'; }}>
                    {submitting ? "Sending..." : "Send Message"}
                  </button>
                </form>
              </div>
            </div>
          </div>
          
          <div className="col-lg-5">
            <div className="lifeflow-glass-card h-100 p-4 p-md-5 border-0 position-relative overflow-hidden">
               {/* Decorative Glow */}
               <div 
                className="position-absolute bottom-0 end-0 rounded-circle" 
                style={{ 
                  width: '150px', height: '150px', 
                  background: 'rgba(229, 57, 53, 0.1)', filter: 'blur(40px)', 
                  transform: 'translate(30%, 30%)',
                  pointerEvents: 'none'
                }}
              ></div>

              <div className="card-body position-relative z-1 p-0">
                <h4 className="mb-4 fw-bold" style={{ color: 'var(--lf-text-heading)', fontFamily: "'Poppins', sans-serif" }}>Contact Information</h4>
                <p className="mb-5" style={{ color: 'var(--lf-text-body)', lineHeight: '1.7' }}>
                  We're open for any suggestion or just to have a chat. Reach out directly through the contact information below.
                </p>
                
                <div className="d-flex flex-column gap-4">
                  <div className="d-flex align-items-center gap-4 p-3 rounded-4 shadow-sm" style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.5)', transition: 'transform 0.3s' }} onMouseOver={(e) => e.currentTarget.style.transform='translateX(5px)'} onMouseOut={(e) => e.currentTarget.style.transform='translateX(0)'}>
                    <div className="d-flex align-items-center justify-content-center rounded-4 shadow-sm" style={{ background: "#fff", width: '56px', height: '56px' }}>
                      <Mail size={24} style={{ color: '#e53935' }} />
                    </div>
                    <div>
                      <h6 className="mb-1 fw-bold" style={{ color: 'var(--lf-text-heading)' }}>Email Us</h6>
                      <span className="small" style={{ color: 'var(--lf-text-body)' }}>support@lifeflow.example</span>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center gap-4 p-3 rounded-4 shadow-sm" style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.5)', transition: 'transform 0.3s' }} onMouseOver={(e) => e.currentTarget.style.transform='translateX(5px)'} onMouseOut={(e) => e.currentTarget.style.transform='translateX(0)'}>
                    <div className="d-flex align-items-center justify-content-center rounded-4 shadow-sm" style={{ background: "#fff", width: '56px', height: '56px' }}>
                      <Phone size={24} style={{ color: '#e53935' }} />
                    </div>
                    <div>
                      <h6 className="mb-1 fw-bold" style={{ color: 'var(--lf-text-heading)' }}>Call Us</h6>
                      <span className="small" style={{ color: 'var(--lf-text-body)' }}>+91 90000 00000</span>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-center gap-4 p-3 rounded-4 shadow-sm" style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.5)', transition: 'transform 0.3s' }} onMouseOver={(e) => e.currentTarget.style.transform='translateX(5px)'} onMouseOut={(e) => e.currentTarget.style.transform='translateX(0)'}>
                    <div className="d-flex align-items-center justify-content-center rounded-4 shadow-sm" style={{ background: "#fff", width: '56px', height: '56px' }}>
                      <Clock size={24} style={{ color: '#e53935' }} />
                    </div>
                    <div>
                      <h6 className="mb-1 fw-bold" style={{ color: 'var(--lf-text-heading)' }}>Working Hours</h6>
                      <span className="small" style={{ color: 'var(--lf-text-body)' }}>9:00 AM – 6:00 PM</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

