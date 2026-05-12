import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LangProvider }    from "./i18n/LangContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppProvider }     from "./context/AppContext";
import { VideosProvider }  from "./context/VideosContext";
import Layout              from "./components/Layout";
import Login               from "./pages/Login";
import Dashboard           from "./pages/Dashboard";
import Tasks               from "./pages/Tasks";
import Team                from "./pages/Team";
import Assets              from "./pages/Assets";
import Projects            from "./pages/Projects";
import Profile             from "./pages/Profile";
import Settings            from "./pages/Settings";
import QrTool              from "./pages/QrTool";
import Pomodoro            from "./pages/Pomodoro";
import VideosDashboard     from "./pages/videos/VideosDashboard";
import Schedule            from "./pages/videos/Schedule";
import Planning            from "./pages/videos/Planning";
import VideoDetail         from "./pages/videos/VideoDetail";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="*" element={
        <ProtectedRoute>
          <AppProvider>
            <VideosProvider>
              <Layout>
                <Routes>
                  <Route path="/"                  element={<Dashboard />} />
                  <Route path="/projects"          element={<Projects />} />
                  <Route path="/tasks"             element={<Tasks />} />
                  <Route path="/team"              element={<Team />} />
                  <Route path="/assets"            element={<Assets />} />
                  <Route path="/profile"           element={<Profile />} />
                  <Route path="/settings"          element={<Settings />} />
                  <Route path="/tools/qr"          element={<QrTool />} />
                  <Route path="/tools/pomodoro"    element={<Pomodoro />} />
                  <Route path="/videos"            element={<VideosDashboard />} />
                  <Route path="/videos/schedule"   element={<Schedule />} />
                  <Route path="/videos/planning"   element={<Planning />} />
                  <Route path="/videos/:id"        element={<VideoDetail />} />
                </Routes>
              </Layout>
            </VideosProvider>
          </AppProvider>
        </ProtectedRoute>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </LangProvider>
  );
}
