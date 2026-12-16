
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export const PrivateRoute = () => {
  const { isAuth, authInitialized } = useSelector(
    (state) => state.user
  );

  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => {
    if (!authInitialized || !isAuth) {
      setShowDashboard(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowDashboard(true);
    }, 800);

    return () => clearTimeout(timer);
  }, [authInitialized, isAuth]);

  // STEP 1: Authentication loader
  if (!authInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />

          <p className="text-sm text-gray-400">
            Restoring your session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  // STEP 2: Wait 800ms after authentication
  if (!showDashboard) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />

          <p className="text-sm text-gray-400">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
