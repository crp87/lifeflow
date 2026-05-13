import { Link, NavLink, useNavigate } from "react-router-dom";
import { HeartPulse } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top" style={{ zIndex: 1050 }}>
      <div className="container py-2">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <HeartPulse className="text-danger" size={22} />
          <span>
            Life Flow <span className="lifeflow-primary">❤️</span>
          </span>
        </Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#lifeFlowNav" aria-controls="lifeFlowNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="lifeFlowNav">
          <div className="ms-auto d-flex align-items-lg-center gap-2">
            <NavLink end to="/" className={({ isActive }) => `nav-link fw-medium ${isActive ? "text-danger" : "text-secondary"}`}>
              Home
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link fw-medium ${isActive ? "text-danger" : "text-secondary"}`}>
              About
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `nav-link fw-medium ${isActive ? "text-danger" : "text-secondary"}`}>
              Contact
            </NavLink>

            {user ? (
              <>
                <Link to={`/dashboard/${user.role.toLowerCase()}`} className="btn btn-outline-danger btn-sm fw-medium">
                  Dashboard
                </Link>
                <button className="btn btn-outline-secondary btn-sm fw-medium" onClick={onLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/auth/login" className="btn btn-outline-danger btn-sm fw-medium">
                  Login
                </Link>
                <Link to="/auth/register" className="btn lifeflow-btn-primary btn-sm fw-medium">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

