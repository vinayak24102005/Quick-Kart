import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuth } from '../context/AuthContext'
import Slidebar from "./Slidebar";

const Layout = () => {
  const { isLoggedin } = useAuth();
  const location = useLocation();
  const isPublicPage = location.pathname === "/" || location.pathname.startsWith("/product/");

  if (!isLoggedin && !isPublicPage) {
    return <Navigate to="/login-required" state={{ from: location }} replace />;
  }

  return (
    <>
      <Slidebar />

      <main className="md:ml-64 pb-20 md:pb-0 min-h-screen bg-slate-50/50">
        <Outlet />
      </main>
    </>
  );
};

export default Layout;
