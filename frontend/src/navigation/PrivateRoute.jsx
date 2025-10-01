import React, { useMemo } from "react";
import { Navigate } from "react-router-dom";
import SessionService from "../utils/SessionService";
import { ROUTE_PATH, USER_ROLE } from "../shared/constants";
import NavbarComponent from "../components/navbar/NavbarComponent";
import AdminNavbarComponent from "../components/navbar/AdminNavbarComponent";
import { compareStrings, convertToLowerCase } from "../utils/functions";
import { useLocation } from "react-router-dom";

const PrivateRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const isAuthenticated = SessionService.getLogin();
  const userData = SessionService.getUserData();

  // Handle unauthenticated users
  if (!isAuthenticated) {
    return <Navigate to={ROUTE_PATH.LOGIN} replace />;
  }

  // Check if the user has the correct role
  const hasPermission = true;
  // allowedRoles.includes(convertToLowerCase(userData?.role)) ||
  // allowedRoles.length === 0;

  if (!hasPermission) {
    alert("You do not have permission to access this page.");
    SessionService.clearStorage();
    return <Navigate to={ROUTE_PATH.LOGIN} replace />;
  }

  // Memoize the navbar component to prevent unnecessary re-renders
  const Navbar = useMemo(() => {
    return compareStrings(userData?.role, USER_ROLE.ADMIN) ||
      compareStrings(userData?.role, USER_ROLE.MANAGER) ? (
      <AdminNavbarComponent />
    ) : (
      // <NavbarComponent />
      <AdminNavbarComponent />
    );
  }, [userData?.role]); // Only recompute when the user role changes

  return (
    <>
      {location?.pathname !== ROUTE_PATH.SET_MANAGER && Navbar}
      {children}
    </>
  );
};

export default PrivateRoute;
