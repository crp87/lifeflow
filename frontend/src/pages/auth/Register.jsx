import { Eye, EyeOff, Mail, Lock, User, Phone, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ErrorAlert from "../../components/ErrorAlert";
import Loading from "../../components/Loading";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Register() {
  const navigate = useNavigate();
  const { register, dashboardPathForRole } = useAuth();

  const [role, setRole] = useState("Donor");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [location, setLocation] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const requiresBloodFields = useMemo(() => role === "Donor" || role === "Patient", [role]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (!name.trim() || !email.trim() || !password.trim()) {
        setError("Please fill name, email, and password.");
        return;
      }
      const user = await register({
        role,
        name,
        email,
        password,
        phone: phone || undefined,
        bloodGroup: requiresBloodFields ? bloodGroup : undefined,
        location: requiresBloodFields ? location : undefined,
      });
      navigate(dashboardPathForRole(user.role));
    } catch (err) {
      const msg = err?.response?.data?.message || "Registration failed";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5 min-vh-100 d-flex flex-column justify-content-center">
      <div className="row justify-content-center w-100 mx-auto">
        <div className="col-md-8 col-lg-7 col-xl-6">
          <div className="animate-fade-up lifeflow-glass-card p-4 p-md-5 border-0 position-relative overflow-hidden">
            {/* Decorative Glow */}
            <div 
              className="position-absolute top-0 end-0 rounded-circle" 
              style={{ 
                width: '180px', height: '180px', 
                background: 'rgba(229, 57, 53, 0.12)', filter: 'blur(50px)', 
                transform: 'translate(30%, -30%)',
                pointerEvents: 'none'
              }}
            ></div>

            <div className="position-relative z-1">
              <div className="text-center mb-4">
                <h2 className="fw-bold mb-2" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>Create Account</h2>
                <p className="text-muted small mb-0" style={{ color: 'var(--lf-text-body)' }}>Role-based dashboards are enabled after login.</p>
              </div>

              {error ? <ErrorAlert message={error} /> : null}
              {submitting ? <Loading text="Creating your account..." /> : null}

              <form onSubmit={onSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Role</label>
                  <select className="form-select form-select-lg border-0 shadow-sm rounded-3" style={{ backgroundColor: "rgba(255,255,255,0.7)" }} value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="Donor">Donor</option>
                    <option value="Patient">Patient</option>
                  </select>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Username or Full Name</label>
                  <div className="position-relative">
                    <User size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                    <input className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3" style={{ backgroundColor: "rgba(255,255,255,0.7)" }} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. alex_smith99" required />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Email Address</label>
                  <div className="position-relative">
                    <Mail size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                    <input className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3" style={{ backgroundColor: "rgba(255,255,255,0.7)" }} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex.smith99@example.com" required />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Password</label>
                  <div className="position-relative">
                    <Lock size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                    <input
                      className="form-control form-control-lg border-0 shadow-sm ps-5 pe-5 rounded-3"
                      style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="btn btn-link position-absolute p-0"
                      style={{ right: 16, top: 14, color: "#6b7280", border: 'none', background: 'transparent' }}
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Phone (optional)</label>
                  <div className="position-relative">
                    <Phone size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                    <input className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3" style={{ backgroundColor: "rgba(255,255,255,0.7)" }} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
                  </div>
                </div>

                {requiresBloodFields ? (
                  <>
                    <div className="mb-4">
                      <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Blood Group</label>
                      <select className="form-select form-select-lg border-0 shadow-sm rounded-3" style={{ backgroundColor: "rgba(255,255,255,0.7)" }} value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} required>
                        <option value="" disabled>
                          Select blood group
                        </option>
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Location (City/Area)</label>
                      <div className="position-relative">
                        <MapPin size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                        <datalist id="registerLocationsList">
                          <option value="Ahmedabad" />
                          <option value="Surat" />
                          <option value="Vadodara" />
                          <option value="Rajkot" />
                          <option value="Mumbai" />
                          <option value="Pune" />
                          <option value="Delhi" />
                          <option value="Bangalore" />
                        </datalist>
                        <input list="registerLocationsList" className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3" style={{ backgroundColor: "rgba(255,255,255,0.7)" }} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Mumbai - Andheri" required />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="alert alert-info border-0 rounded-3 mb-4" style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
                    Admin accounts don’t require blood group/location.
                  </div>
                )}

                <button className="btn btn-lg w-100 fw-bold rounded-pill py-3 mt-2 text-white border-0" style={{ background: 'linear-gradient(135deg, #e53935, #b71c1c)', boxShadow: '0 8px 20px rgba(229, 57, 53, 0.3)', transition: 'transform 0.2s, box-shadow 0.2s' }} type="submit" disabled={submitting} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 25px rgba(229, 57, 53, 0.4)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(229, 57, 53, 0.3)'; }}>
                  Create Account
                </button>

                <div className="mt-4 text-center small">
                  <span className="text-muted me-2">Already have an account?</span>
                  <Link to="/auth/login" className="text-decoration-none fw-bold" style={{ color: 'var(--lf-primary)' }}>
                    Login
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

