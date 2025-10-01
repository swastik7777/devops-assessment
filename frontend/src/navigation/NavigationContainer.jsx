import React, { useMemo } from "react";
import { Routes, Route } from "react-router-dom";
import { ROUTE_PATH, USER_ROLE } from "../shared/constants";
import PrivateRoute from "./PrivateRoute";
import LoginPage from "../pages/login-page/LoginPage";
import ErrorPage from "../pages/error-page/ErrorPage";
import TenantsPage from "../pages/tenants-page/TenantsPage";
import ProjectsPage from "../pages/projects/ProjectsPage";
import CustomersPage from "../pages/customers-page/CustomersPage";
import { AssessmentPage } from "../pages/assessment-page/AssessmentPage";

const NavigationContainer = () => {
  const routes = useMemo(
    () => [
      {
        path: ROUTE_PATH.CUSTOMERS,
        component: CustomersPage,
        roles: [USER_ROLE.ADMIN, USER_ROLE.MANAGER],
      },
      {
        path: ROUTE_PATH.TENANTS,
        component: TenantsPage,
        roles: [USER_ROLE.ADMIN, USER_ROLE.MANAGER],
      },
      {
        path: ROUTE_PATH.PROJECTS,
        component: ProjectsPage,
        roles: [USER_ROLE.ADMIN, USER_ROLE.MANAGER],
      },
      {
        path: ROUTE_PATH.PROJECT_ASSESSMENT,
        component: AssessmentPage,
        roles: [USER_ROLE.ADMIN, USER_ROLE.MANAGER],
      },
    ],
    []
  );

  return (
    <Routes>
      {routes.map(({ path, component: Component, roles }) => (
        <Route
          key={path}
          path={path}
          element={
            <PrivateRoute allowedRoles={roles}>
              <Component />
            </PrivateRoute>
          }
        />
      ))}
      <Route path={ROUTE_PATH.LOGIN} element={<LoginPage />} />
      <Route path="*" element={<ErrorPage />} />
    </Routes>
  );
};

export default React.memo(NavigationContainer);
