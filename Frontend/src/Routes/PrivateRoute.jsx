import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export const PrivateRoute = () => {
  const { isAuth, authInitialized } = useSelector(
    (state) => state.user
  );

  console.log("Private Route:", {
    isAuth,
    authInitialized,
  });

  if (!authInitialized) {
    return <div>Loading...</div>;
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};