import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from 'react-hot-toast';
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
const Service = lazy(() => import("./pages/Service"));
const Activities = lazy(() => import("./pages/Activities"));
const Login = lazy(() => import("./pages/Login"));
const SymptomTracker = lazy(() => import("./pages/SymptomTracker"));
const Chatbot = lazy(() => import("./pages/Chatbot"));
const DocumentUpload = lazy(() => import("./pages/DocumentUpload"));
const DoctorsList = lazy(() => import("./pages/DoctorsList"));
const DoctorDashboard = lazy(() => import("./pages/DoctorDashboard"));
const MyAppointments = lazy(() => import("./pages/MyAppointments"));
const PatientDashboard = lazy(() => import("./pages/PatientDashboard"));
const SmartPrescriptionScanner = lazy(() => import("./pages/SmartPrescriptionScanner"));
const MedicineReminder = lazy(() => import("./pages/MedicineReminder"));
const SymptomPredictor = lazy(() => import("./pages/SymptomPredictor"));

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <Toaster
        position="top-center"
        toastOptions={{
          style: { background: '#333', color: '#fff', borderRadius: '10px', padding: '16px' },
          success: { iconTheme: { primary: '#10B981', secondary: 'white' } },
          error: { iconTheme: { primary: '#EF4444', secondary: 'white' } },
        }}
      />

      <main className="flex-grow">
        <Suspense fallback={<div role="status" style={{ padding: "7rem 1.5rem" }}>Loading page…</div>}><Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Service />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/login" element={<Login />} />

          {/* Patient-only routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute requiredRole="patient">
              <PatientDashboard />
            </ProtectedRoute>
          } />

          <Route path="/symptom" element={
            <ProtectedRoute requiredRole="patient">
              <SymptomTracker />
            </ProtectedRoute>
          } />
          <Route path="/chatbot" element={
            <ProtectedRoute requiredRole="patient">
              <Chatbot />
            </ProtectedRoute>
          } />
          <Route path="/docUpload" element={
            <ProtectedRoute requiredRole="patient">
              <DocumentUpload />
            </ProtectedRoute>
          } />
          <Route path="/doctors-list" element={
            <ProtectedRoute requiredRole="patient">
              <DoctorsList />
            </ProtectedRoute>
          } />
          <Route path="/my-appointments" element={
            <ProtectedRoute requiredRole="patient">
              <MyAppointments />
            </ProtectedRoute>
          } />
          <Route path="/smart-scanner" element={
            <ProtectedRoute requiredRole="patient"><SmartPrescriptionScanner /></ProtectedRoute>
          } />

          {/* Doctor-only routes */}
          <Route path="/doctor/dashboard" element={
            <ProtectedRoute requiredRole="doctor">
              <DoctorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/symptom-predictor" element={<ProtectedRoute requiredRole="patient"><SymptomPredictor /></ProtectedRoute>} />
          <Route path="/medicine-reminder" element={<ProtectedRoute requiredRole="patient"><MedicineReminder /></ProtectedRoute>} />
        </Routes></Suspense>
      </main>

      <Footer />
    </div>
  );
}

export default App;
