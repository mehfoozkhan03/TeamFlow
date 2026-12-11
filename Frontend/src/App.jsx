
import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { AllRoutes } from "./Routes/AllRoutes";
import { checkAuth } from "./Store/User/User";

export const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return <AllRoutes />;
};
