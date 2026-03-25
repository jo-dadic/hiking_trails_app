import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthUser } from "../auth/session";

const ProtectedRoute = () => {
  const currentUser = useAuthUser();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
