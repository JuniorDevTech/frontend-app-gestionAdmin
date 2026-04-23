import { Routes, Route } from "react-router-dom";
import { ROLES } from "../utils/constants";
import Login from "../pages/public/Login";
import PrivateRoute from "./PrivateRoute";
import RoleRoute from "./RoleRoute";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import { Toaster } from "react-hot-toast";

import Employees from "../pages/admin/Employees";
import Contracts from "../pages/admin/contracts";
import Absences from "../pages/admin/Absences";
import Payroll from "../pages/admin/Payroll";
import Planning from "../pages/admin/Planning";
import ManagerSetting from "../pages/admin/ManagerSetting";

export default function AppRoutes() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/admin/dashboard"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN]}>
                <AdminDashboard />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/employees"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN]}>
                <Employees />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/absences"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN]}>
                <Absences />
              </RoleRoute>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/contracts"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN]}>
                <Contracts />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/payroll"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN]}>
                <Payroll />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/Planning"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN]}>
                <Planning />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/admin/ManagerSetting"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN]}>
                <ManagerSetting />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/manager/dashboard"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.ADMIN, ROLES.MANAGER]}>
                <ManagerDashboard />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/employee/dashboard"
          element={
            <PrivateRoute>
              <RoleRoute roles={[ROLES.EMPLOYEE]}>
                <EmployeeDashboard />
              </RoleRoute>
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}
