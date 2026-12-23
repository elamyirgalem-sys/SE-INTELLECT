import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/PublicLayout.jsx';
import Protected from './components/Protected.jsx';
import Home from './pages/Home.jsx';
import Subjects from './pages/Subjects.jsx';
import SubjectDetail from './pages/SubjectDetail.jsx';
import Topic from './pages/Topic.jsx';
import PastPapers from './pages/PastPapers.jsx';
import RevisionNotes from './pages/RevisionNotes.jsx';
import StudyResources from './pages/StudyResources.jsx';
import VideoStudies from './pages/VideoStudies.jsx';
import Practice from './pages/Practice.jsx';
import Pricing from './pages/Pricing.jsx';
import SearchPage from './pages/SearchPage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AttemptResult from './pages/AttemptResult.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminStudents from './pages/admin/AdminStudents.jsx';
import AdminLoginActivity from './pages/admin/AdminLoginActivity.jsx';
import AdminLiveActivity from './pages/admin/AdminLiveActivity.jsx';
import AdminProgress from './pages/admin/AdminProgress.jsx';
import AdminContent from './pages/admin/AdminContent.jsx';
import AdminVideos from './pages/admin/AdminVideos.jsx';
import AdminExaminations from './pages/admin/AdminExaminations.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';
import AdminAuditLogs from './pages/admin/AdminAuditLogs.jsx';

export default function App() {
  return (
    <Routes>
      {/* Student & public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/subjects" element={<Subjects />} />
        <Route path="/subjects/:slug" element={<SubjectDetail />} />
        <Route path="/subjects/:slug/topics/:topicSlug" element={<Topic />} />
        <Route path="/past-papers" element={<PastPapers />} />
        <Route path="/revision-notes" element={<RevisionNotes />} />
        <Route path="/study-resources" element={<StudyResources />} />
        <Route path="/videos" element={<VideoStudies />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/donate" element={<Pricing />} />
        <Route path="/search" element={<SearchPage />} />
        <Route
          path="/dashboard"
          element={
            <Protected>
              <Dashboard />
            </Protected>
          }
        />
        <Route
          path="/results/:id"
          element={
            <Protected>
              <AttemptResult />
            </Protected>
          }
        />
        <Route
          path="/profile"
          element={
            <Protected>
              <Profile />
            </Protected>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Student authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Private administrator portal */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminOverview />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="login-activity" element={<AdminLoginActivity />} />
        <Route path="live-activity" element={<AdminLiveActivity />} />
        <Route path="progress" element={<AdminProgress />} />
        <Route path="content" element={<AdminContent />} />
        <Route path="videos" element={<AdminVideos />} />
        <Route path="examinations" element={<AdminExaminations />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="audit-logs" element={<AdminAuditLogs />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
