import { HeartPulse, Mail, Phone, MapPin, Facebook, Twitter, Instagram } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-dark text-white mt-5">
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="fw-bold d-flex align-items-center gap-2 mb-2">
              <HeartPulse className="text-danger" size={20} />
              <span>Life Flow</span>
            </div>
            <p className="text-white-50 small mb-0">
              Blood support platform with role-based workflows for Admin, Donors, and Patients.
            </p>
          </div>

          <div className="col-lg-2">
            <h5 className="fw-semibold mb-3">Quick Links</h5>
            <ul className="list-unstyled text-white-50 small mb-0">
              <li className="mb-2">
                <a className="text-white-50 text-decoration-none" href="/">
                  Home
                </a>
              </li>
              <li className="mb-2">
                <a className="text-white-50 text-decoration-none" href="/about">
                  About
                </a>
              </li>
              <li className="mb-2">
                <a className="text-white-50 text-decoration-none" href="/contact">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h5 className="fw-semibold mb-3">Contact</h5>
            <div className="text-white-50 small d-flex flex-column gap-2">
              <div className="d-flex align-items-start gap-2">
                <Mail size={16} className="text-danger mt-1" />
                <span>support@lifeflow.example</span>
              </div>
              <div className="d-flex align-items-start gap-2">
                <Phone size={16} className="text-danger mt-1" />
                <span>+91 90000 00000</span>
              </div>
              <div className="d-flex align-items-start gap-2">
                <MapPin size={16} className="text-danger mt-1" />
                <span>India</span>
              </div>
            </div>
          </div>

          <div className="col-lg-3">
            <h5 className="fw-semibold mb-3">Social</h5>
            <div className="d-flex gap-2">
              {[Facebook, Twitter, Instagram].map((Icon, idx) => (
                <a
                  key={idx}
                  href="#"
                  className="btn btn-sm btn-outline-light rounded-circle"
                  aria-label="Social link"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
            <div className="text-white-50 small mt-3">
              <span className="me-2">Made for internship submission.</span>
            </div>
          </div>
        </div>

        <div className="border-top border-white-10 pt-3 mt-4 text-white-50 small">
          © {new Date().getFullYear()} Life Flow – Blood Support System
        </div>
      </div>
    </footer>
  );
}

