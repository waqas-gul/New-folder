import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./pages/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import Workers from "./pages/Workers";
import Customers from "./pages/Customers";
import Materials from "./pages/Materials";
import Attendance from "./pages/Attendance";
import Finance from "./pages/Finance";
import Users from "./pages/Users";
import Invoices from "./pages/Invoices";
import Quotations from "./pages/Quotations";
import PaymentVouchers from "./pages/PaymentVouchers";
import ProtectedRoute from "./components/shared/ProtectedRoute";

const App: React.FC = () => {
  console.log("🚀 [App] Component rendering");

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1A1A1E",
            border: "1px solid #2C2C34",
            color: "#E8E8EC",
            fontSize: "13px",
            fontFamily: "'DM Sans', sans-serif",
          },
          success: { iconTheme: { primary: "#C9A84C", secondary: "#0A0A0B" } },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetails />} />
          <Route path="workers" element={<Workers />} />
          <Route path="customers" element={<Customers />} />
          <Route path="materials" element={<Materials />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="finance" element={<Finance />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="quotations" element={<Quotations />} />
          <Route path="quotations/:id" element={<Quotations />} />
          <Route path="payment-vouchers" element={<PaymentVouchers />} />
          <Route path="payment-vouchers/:id" element={<PaymentVouchers />} />
          <Route path="users" element={<Users />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
