import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { API_URL } from "../lib/api";

const ProtectedRoute = () => {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/me`, { credentials: "include" })
      .then((response) => setIsAuthenticated(response.ok))
      .catch(() => setIsAuthenticated(false));
  }, []);


  if (isAuthenticated === null) {
    return createPortal(
      <main
        className="fixed inset-0 z-50 flex flex-col items-center justify-center px-4"
        role="status"
        aria-live="polite"
      >
        <div className="w-full text-center">Loading...</div>
      </main>,
      document.body,
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;