import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";
import Loader from "../components/ui/Loader";

const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const Members = lazy(() => import("../pages/Members"));
const MemberDetails = lazy(() => import("../pages/MemberDetails"));
const Trainers = lazy(() => import("../pages/Trainers"));
const MembershipPlans = lazy(() => import("../pages/MembershipPlans"));
const Classes = lazy(() => import("../pages/Classes"));
const Attendance = lazy(() => import("../pages/Attendance"));
const MemberMemberships = lazy(() => import("../pages/MemberMemberships"));
const Payments = lazy(() => import("../pages/Payments"));
const UPIPayment = lazy(() => import("../pages/UPIPayment"));
const AdminPaymentVerification = lazy(() => import("../pages/AdminPaymentVerification"));
const Invoices = lazy(() => import("../pages/Invoices"));
const Billing = lazy(() => import("../pages/Billing"));
const Reports = lazy(() => import("../pages/Reports"));
const Settings = lazy(() => import("../pages/Settings"));
const Profile = lazy(() => import("../pages/Profile"));
const GymSettings = lazy(() => import("../pages/GymSettings"));
const Exercises = lazy(() => import("../pages/Exercises"));
const Coupons = lazy(() => import("../pages/Coupons"));
const Notifications = lazy(() => import("../pages/Notifications"));
const AIDietPlanner = lazy(() => import("../pages/AIDietPlanner"));
const AIFitnessChat = lazy(() => import("../pages/AIFitnessChat"));
const AIProgressAnalysis = lazy(() => import("../pages/AIProgressAnalysis"));
const MarketAnalysis = lazy(() => import("../pages/MarketAnalysis"));
const NotFound = lazy(() => import("../pages/NotFound"));

function SuspenseWrapper({ children }) {
  return <Suspense fallback={<Loader />}>{children}</Suspense>;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<SuspenseWrapper><Login /></SuspenseWrapper>} />
        <Route path="/register" element={<SuspenseWrapper><Register /></SuspenseWrapper>} />
        <Route path="/forgot-password" element={<SuspenseWrapper><ForgotPassword /></SuspenseWrapper>} />
        <Route path="/reset-password" element={<SuspenseWrapper><ResetPassword /></SuspenseWrapper>} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<SuspenseWrapper><Dashboard /></SuspenseWrapper>} />
          <Route path="/members" element={<SuspenseWrapper><Members /></SuspenseWrapper>} />
          <Route path="/members/:id" element={<SuspenseWrapper><MemberDetails /></SuspenseWrapper>} />
          <Route path="/trainers" element={<SuspenseWrapper><Trainers /></SuspenseWrapper>} />
          <Route path="/membership-plans" element={<SuspenseWrapper><MembershipPlans /></SuspenseWrapper>} />
          <Route path="/classes" element={<SuspenseWrapper><Classes /></SuspenseWrapper>} />
          <Route path="/attendance" element={<SuspenseWrapper><Attendance /></SuspenseWrapper>} />
          <Route path="/member-memberships" element={<SuspenseWrapper><MemberMemberships /></SuspenseWrapper>} />
          <Route path="/payments" element={<SuspenseWrapper><Payments /></SuspenseWrapper>} />
          <Route path="/payments/upi" element={<SuspenseWrapper><UPIPayment /></SuspenseWrapper>} />
          <Route path="/payments/verify" element={<SuspenseWrapper><AdminPaymentVerification /></SuspenseWrapper>} />
          <Route path="/invoices" element={<SuspenseWrapper><Invoices /></SuspenseWrapper>} />
          <Route path="/billing" element={<SuspenseWrapper><Billing /></SuspenseWrapper>} />
          <Route path="/reports" element={<SuspenseWrapper><Reports /></SuspenseWrapper>} />
          <Route path="/settings" element={<SuspenseWrapper><Settings /></SuspenseWrapper>} />
          <Route path="/profile" element={<SuspenseWrapper><Profile /></SuspenseWrapper>} />
          <Route path="/gym-settings" element={<SuspenseWrapper><GymSettings /></SuspenseWrapper>} />
          <Route path="/exercises" element={<SuspenseWrapper><Exercises /></SuspenseWrapper>} />
          <Route path="/coupons" element={<SuspenseWrapper><Coupons /></SuspenseWrapper>} />
          <Route path="/notifications" element={<SuspenseWrapper><Notifications /></SuspenseWrapper>} />
          <Route path="/ai/diet" element={<SuspenseWrapper><AIDietPlanner /></SuspenseWrapper>} />
          <Route path="/ai/chat" element={<SuspenseWrapper><AIFitnessChat /></SuspenseWrapper>} />
          <Route path="/ai/progress" element={<SuspenseWrapper><AIProgressAnalysis /></SuspenseWrapper>} />
          <Route path="/market-analysis" element={<SuspenseWrapper><MarketAnalysis /></SuspenseWrapper>} />
        </Route>
      </Route>

      <Route path="*" element={<SuspenseWrapper><NotFound /></SuspenseWrapper>} />
    </Routes>
  );
}
