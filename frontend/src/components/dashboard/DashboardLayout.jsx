import { LogOut, LayoutDashboard, User, ClipboardList, Syringe, Activity } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const sidebarItemsForRole = (role) => {
  if (role === "Admin") {
    return [
      { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { key: "profile", label: "Profile", icon: User },
      { key: "requests", label: "Requests", icon: ClipboardList },
      { key: "donations", label: "Donations", icon: Syringe },
    ];
  }
  if (role === "Donor") {
    return [
      { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { key: "profile", label: "Profile", icon: User },
      { key: "requests", label: "Requests", icon: ClipboardList },
      { key: "donations", label: "Donations", icon: Syringe },
    ];
  }
  return [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "profile", label: "Profile", icon: User },
    { key: "requests", label: "Requests", icon: ClipboardList },
    { key: "donations", label: "Donations", icon: Activity },
  ];
};

export default function DashboardLayout({ role, activeKey = "dashboard", children, routeByKey }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = useMemo(() => sidebarItemsForRole(role), [role]);

  const onLogout = () => {
    logout();
    navigate("/");
  };

  const scrollTo = (key) => {
    const id = `section-${key}`;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onItemClick = (key) => {
    if (routeByKey) {
      navigate(routeByKey(key));
      return;
    }
    scrollTo(key);
  };

  return (
    <div className="container-fluid" style={{ background: "#f8fafc" }}>
      <div className="row g-0">
        <nav className="col-md-3 col-lg-2 d-none d-md-block bg-white border-end" style={{ minHeight: "100vh" }}>
          <div className="p-3">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="lifeflow-icon-badge" style={{ width: 46, height: 46 }}>
                <span style={{ fontWeight: 900, color: "#e53935" }}>LF</span>
              </div>
              <div>
                <div className="fw-bold">Dashboard</div>
                <div className="text-muted small">{role}</div>
              </div>
            </div>

            <div className="d-flex flex-column gap-2">
              {items.map((it) => {
                const Icon = it.icon;
                return (
                  <button
                    key={it.key}
                    type="button"
                    className={`btn text-start ${activeKey === it.key ? "btn-danger" : "btn-light"} border ${activeKey === it.key ? "" : ""}`}
                    style={{ borderRadius: 14 }}
                    onClick={() => onItemClick(it.key)}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <Icon size={16} />
                      <span className="fw-semibold">{it.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <hr className="my-3" />

            <button className="btn btn-outline-danger w-100" onClick={onLogout} style={{ borderRadius: 14 }}>
              <div className="d-flex align-items-center gap-2 justify-content-center fw-semibold">
                <LogOut size={16} />
                Logout
              </div>
            </button>
          </div>
        </nav>

        <div className="col-12 col-md-9 col-lg-10 px-md-4 py-4">
          <div className="d-md-none mb-3">
            <button className="btn btn-danger fw-semibold" onClick={() => setMobileOpen(true)}>
              Menu
            </button>
          </div>

          {/* Mobile offcanvas */}
          {mobileOpen ? (
            <div
              className="position-fixed top-0 start-0 w-100 h-100"
              style={{ background: "rgba(0,0,0,0.35)", zIndex: 1050 }}
              onClick={() => setMobileOpen(false)}
              role="presentation"
            >
              <div
                className="bg-white position-absolute top-0 start-0 h-100"
                style={{ width: 280 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-3 d-flex align-items-center justify-content-between border-bottom">
                  <div className="fw-bold">Dashboard</div>
                  <button className="btn btn-sm btn-outline-secondary" onClick={() => setMobileOpen(false)}>
                    Close
                  </button>
                </div>
                <div className="p-3">
                  <div className="d-flex flex-column gap-2">
                    {items.map((it) => {
                      const Icon = it.icon;
                      return (
                        <button
                          key={it.key}
                          type="button"
                          className={`btn text-start ${activeKey === it.key ? "btn-danger" : "btn-light"}`}
                          style={{ borderRadius: 14 }}
                          onClick={() => {
                            setMobileOpen(false);
                            onItemClick(it.key);
                          }}
                        >
                          <div className="d-flex align-items-center gap-2">
                            <Icon size={16} />
                            <span className="fw-semibold">{it.label}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <hr className="my-3" />
                  <button
                    className="btn btn-outline-danger w-100"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    style={{ borderRadius: 14 }}
                  >
                    <div className="d-flex align-items-center gap-2 justify-content-center fw-semibold">
                      <LogOut size={16} />
                      Logout
                    </div>
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div className="animate-fade-up">{children}</div>
        </div>
      </div>
    </div>
  );
}

