import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith("/dashboard");

  return (
    <>
      {!isDashboardRoute ? <Navbar /> : null}
      <main>
        <Outlet />
      </main>
      {!isDashboardRoute ? <Footer /> : null}
    </>
  );
}

