import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import Login from "./pages/Login"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import Profile from "./pages/Profile"
import AdminDashboard from "./pages/AdminDashboard"
import OrganizerDashboard from "./pages/OrganizerDashboard"
import CandidateDashboard from "./pages/CandidateDashboard"
import VoterDashboard from "./pages/VoterDashboard"
import CreateElection from "./pages/CreateElection"
import EditElection from "./pages/EditElection"
import ElectionResults from "./pages/ElectionResults"
import UserManagement from "./pages/UserManagement"
import AuditLogs from "./pages/AuditLogs"
import Analytics from "./pages/Analytics"
import OrganizerAnalytics from "./pages/OrganizerAnalytics"
import OrganizationManagement from "./pages/OrganizationManagement"
import OrganizationAnalytics from "./pages/OrganizationAnalytics"
import SetupAccount from "./pages/SetupAccount"
import Templates from "./pages/Templates"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/organizer-dashboard" element={<OrganizerDashboard />} />
        <Route path="/candidate-dashboard" element={<CandidateDashboard />} />
        <Route path="/voter-dashboard" element={<VoterDashboard />} />
        <Route path="/create-election" element={<CreateElection />} />
        <Route path="/edit-election/:electionId" element={<EditElection />} />
        <Route path="/election-results/:electionId" element={<ElectionResults />} />
        <Route path="/user-management" element={<UserManagement />} />
        <Route path="/audit-logs" element={<AuditLogs />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/organizer-analytics" element={<OrganizerAnalytics />} />
        <Route path="/organization-management" element={<OrganizationManagement />} />
        <Route path="/organization-analytics" element={<OrganizationAnalytics />} />
        <Route path="/setup-account" element={<SetupAccount />} />
        <Route path="/templates" element={<Templates />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App