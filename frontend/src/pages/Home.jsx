import { Heart, HeartPulse, Users, Droplets, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http } from "../api/http";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalDonors: 0,
    totalRequests: 0,
    totalUnits: 0,
  });
  const [loading, setLoading] = useState(true);

  const livesSaved = useMemo(() => {
    // Simple heuristic (until you store a dedicated "livesSaved" metric):
    return Math.max(0, stats.totalRequests * 2);
  }, [stats.totalRequests]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await http.get("/public/stats");
        if (mounted && data?.stats) setStats(data.stats);
      } catch (_e) {
        // Keep defaults if backend is not running yet.
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const onDonate = () => {
    if (!user) return navigate("/auth/register");
    if (user.role === "Donor") return navigate("/dashboard/donor");
    return navigate("/auth/register");
  };

  const onRequest = () => {
    if (!user) return navigate("/auth/register");
    if (user.role === "Patient") return navigate("/dashboard/patient");
    return navigate("/auth/register");
  };

  return (
    <div className="pb-0">
      {/* Hero Section */}
      <section className="hero-container shadow-lg">
        <div className="hero-bg-overlay"></div>
        <div className="hero-gradient"></div>
        <div className="container hero-content">
          <div className="row justify-content-center text-center">
            <div className="col-lg-10">
              <div className="animate-fade-up">
                <div className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill lifeflow-glass-card mb-4 border border-light text-white bg-opacity-25" style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <ShieldCheck className="text-danger" size={18} />
                  <span className="small fw-medium">Fast blood matching & secure workflows</span>
                </div>

                <h1 className="mb-4 display-3 fw-bolder text-white" style={{ fontFamily: "Poppins, Inter, system-ui", letterSpacing: "-1.5px" }}>
                  Donate Blood, <span className="text-danger">Save Lives</span> ❤️
                </h1>
                <p className="text-light lead mb-5 mx-auto" style={{ maxWidth: '800px', fontSize: '1.25rem', opacity: 0.9 }}>
                  Empowering the community through seamless blood donation management. 
                  Connect donors, patients, and hospitals in real-time with our trusted platform.
                </p>

                <div className="d-flex flex-wrap gap-3 justify-content-center mb-5">
                  <button className="btn btn-lg btn-danger fw-bold px-5 py-3 shadow-lg border-0" onClick={onDonate} style={{ borderRadius: '50px', fontSize: '1.1rem' }}>
                    Start Donating
                  </button>
                  <button className="btn btn-lg btn-outline-light fw-bold px-5 py-3" onClick={onRequest} style={{ borderRadius: '50px', fontSize: '1.1rem', backdropFilter: 'blur(5px)' }}>
                    Request Help
                  </button>
                </div>

                {/* Simplified Live Impact inside Hero as a glass bar */}
                {!loading && (
                  <div className="lifeflow-glass-card py-3 px-4 d-inline-flex align-items-center gap-5 mt-4 flex-wrap justify-content-center" style={{ color: 'var(--lf-text-heading)' }}>
                    <div className="d-flex align-items-center gap-3">
                      <Users size={24} className="text-danger" />
                      <div className="text-start">
                        <div className="small opacity-75">Donors</div>
                        <div className="h5 mb-0 fw-bold">{stats.totalDonors}</div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      <Droplets size={24} className="text-danger" />
                      <div className="text-start">
                        <div className="small opacity-75">Requests</div>
                        <div className="h5 mb-0 fw-bold">{stats.totalRequests}</div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      <HeartPulse size={24} className="text-danger" />
                      <div className="text-start">
                        <div className="small opacity-75">Lives Saved</div>
                        <div className="h5 mb-0 fw-bold">{livesSaved}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Unified Key Features Section - Removing redundant sections */}
      <section className="py-5" style={{ background: 'var(--lf-bg-soft)' }}>
        <div className="container py-5">
          <div className="text-center mb-5 animate-fade-up">
            <h2 className="display-5 fw-bold mb-3" style={{ fontFamily: "Poppins", color: 'var(--lf-text-heading)' }}>How We Save Lives</h2>
            <p className="lead mx-auto" style={{ maxWidth: '600px', color: 'var(--lf-text-body)' }}>
              A streamlined experience designed for donors, patients, and healthcare professionals.
            </p>
          </div>

          <div className="row g-4 mt-2">
            {[
              { icon: <Heart size={28} />, title: "Request & Donate", text: "Whether you need blood or want to give, our intuitive workflow makes it effortless to schedule and track requests." },
              { icon: <ShieldCheck size={28} />, title: "Verified Management", text: "Every request is vetted by administrators to ensure urgent needs are met with precision and security." },
              { icon: <Users size={28} />, title: "Real-time Access", text: "Search blood availability by group and location instantly. No more waiting when every second counts." }
            ].map((f, idx) => (
              <div key={idx} className="col-md-4">
                <div className="lifeflow-glass-card p-5 h-100">
                  <div className="lifeflow-icon-badge shadow-sm mb-4" style={{ width: 64, height: 64 }}>
                    {f.icon}
                  </div>
                  <h4 className="fw-bold mb-3" style={{ color: 'var(--lf-text-heading)' }}>{f.title}</h4>
                  <p className="leading-relaxed mb-0" style={{ color: 'var(--lf-text-body)' }}>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-5">
        <div className="container">
          <div className="lifeflow-glass-card p-5 text-center bg-danger text-white border-0 shadow-lg" style={{ borderRadius: '30px' }}>
            <h2 className="display-6 fw-bold mb-3">Ready to Make an Impact?</h2>
            <p className="lead mb-4 opacity-75">Join thousands of donors and save lives today.</p>
            <div className="d-flex gap-3 justify-content-center">
              <button className="btn btn-light btn-lg fw-bold px-5 py-3 text-danger rounded-pill" onClick={onDonate}>
                Get Started
              </button>
              <button className="btn btn-outline-light btn-lg fw-bold px-5 py-3 rounded-pill" onClick={() => navigate('/contact')}>
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

