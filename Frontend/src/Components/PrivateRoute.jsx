
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export const PrivateRoute = () => {
  const user = useSelector((state) => state.user);

  console.log("Redux User State:", user);
  console.log("Authentication:", user?.isAuth);

  return user?.isAuth ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
};
