import { Eye, EyeOff, Mail, Lock, Key } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ErrorAlert from "../../components/ErrorAlert";
import Loading from "../../components/Loading";
import { toast } from "react-hot-toast";
import { http } from "../../api/http";

export default function Login() {
  const navigate = useNavigate();
  const { login, dashboardPathForRole } = useAuth();

  const [view, setView] = useState("login"); // "login" | "forgot" | "reset"
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (!email.trim() || !password.trim()) {
        setError("Please enter email and password.");
        return;
      }
      const user = await login({ email, password });
      navigate(dashboardPathForRole(user.role));
    } catch (err) {
      const msg = err?.response?.data?.message || "Login failed";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const onForgotSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await http.post("/auth/forgot-password", { email });
      const otpReceived = res.data?.otp;
      if (otpReceived) {
        setOtp(otpReceived);
        toast.success(`OTP auto-filled for testing!`);
      } else {
        toast.success("OTP sent to your email!");
      }
      setView("reset");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to request password reset");
    } finally {
      setSubmitting(false);
    }
  };

  const onResetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await http.post("/auth/reset-password", { email, otp, newPassword });
      toast.success("Password reset successfully. You can now login.");
      setPassword("");
      setView("login");
    } catch (err) {
      setError(err?.response?.data?.message || "Reset failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5 min-vh-100 d-flex flex-column justify-content-center">
      <div className="row justify-content-center w-100 mx-auto">
        <div className="col-md-7 col-lg-6 col-xl-5">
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
                <h2 className="fw-bold mb-2" style={{ fontFamily: "'Poppins', sans-serif", color: 'var(--lf-text-heading)' }}>
                  {view === "login" ? "Login" : view === "forgot" ? "Forgot Password" : "Reset Password"}
                </h2>
                <p className="text-muted small mb-0" style={{ color: 'var(--lf-text-body)' }}>
                  {view === "login" ? "Enter your credentials to access your dashboard." : view === "forgot" ? "Enter your email to receive an OTP." : "Enter the OTP sent to your email and a new password."}
                </p>
              </div>

              {error ? <ErrorAlert message={error} /> : null}
              {submitting ? <Loading text="Please wait..." /> : null}

              {view === "login" && (
                <form onSubmit={onLoginSubmit}>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Email Address</label>
                    <div className="position-relative">
                      <Mail size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                      <input
                        className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3"
                        style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex.smith99@example.com"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Password</label>
                    <div className="position-relative">
                      <Lock size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                      <input
                        className="form-control form-control-lg border-0 shadow-sm ps-5 pe-5 rounded-3"
                        style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Your password"
                        autoComplete="current-password"
                        required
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
                  
                  <div className="text-end mb-4">
                    <button type="button" className="btn btn-link p-0 text-decoration-none small text-danger" onClick={() => { setView("forgot"); setError(""); }}>
                      Forgot your password?
                    </button>
                  </div>

                  <button className="btn btn-lg w-100 fw-bold rounded-pill py-3 text-white border-0" style={{ background: 'linear-gradient(135deg, #e53935, #b71c1c)', boxShadow: '0 8px 20px rgba(229, 57, 53, 0.3)', transition: 'transform 0.2s, box-shadow 0.2s' }} type="submit" disabled={submitting} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 25px rgba(229, 57, 53, 0.4)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(229, 57, 53, 0.3)'; }}>
                    Login
                  </button>
                </form>
              )}

              {view === "forgot" && (
                <form onSubmit={onForgotSubmit}>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>Email Address</label>
                    <div className="position-relative">
                      <Mail size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                      <input
                        className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3"
                        style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex.smith99@example.com"
                        required
                      />
                    </div>
                  </div>
                  <button className="btn btn-lg w-100 fw-bold rounded-pill py-3 text-white border-0 mb-3" style={{ background: 'linear-gradient(135deg, #e53935, #b71c1c)', boxShadow: '0 8px 20px rgba(229, 57, 53, 0.3)', transition: 'transform 0.2s, box-shadow 0.2s' }} type="submit" disabled={submitting}>
                    Send OTP
                  </button>
                  <div className="text-center">
                    <button type="button" className="btn btn-link p-0 text-decoration-none small text-muted hover-danger" onClick={() => { setView("login"); setError(""); }}>
                      Back to Login
                    </button>
                  </div>
                </form>
              )}

              {view === "reset" && (
                <form onSubmit={onResetSubmit}>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>OTP Received</label>
                    <div className="position-relative">
                      <Key size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                      <input
                        className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-3"
                        style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="123456"
                        autoComplete="off"
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small" style={{ color: 'var(--lf-text-heading)' }}>New Password</label>
                    <div className="position-relative">
                      <Lock size={20} className="position-absolute" style={{ left: 16, top: 14, color: "#9ca3af" }} />
                      <input
                        className="form-control form-control-lg border-0 shadow-sm ps-5 pe-5 rounded-3"
                        style={{ backgroundColor: "rgba(255,255,255,0.7)" }}
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password"
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-link position-absolute p-0"
                        style={{ right: 16, top: 14, color: "#6b7280", border: 'none', background: 'transparent' }}
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                  <button className="btn btn-lg w-100 fw-bold rounded-pill py-3 text-white border-0 mb-3" style={{ background: 'linear-gradient(135deg, #e53935, #b71c1c)', boxShadow: '0 8px 20px rgba(229, 57, 53, 0.3)', transition: 'transform 0.2s, box-shadow 0.2s' }} type="submit" disabled={submitting}>
                    Reset Password
                  </button>
                  <div className="text-center">
                    <button type="button" className="btn btn-link p-0 text-decoration-none small text-muted hover-danger" onClick={() => { setView("login"); setError(""); }}>
                      Back to Login
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

