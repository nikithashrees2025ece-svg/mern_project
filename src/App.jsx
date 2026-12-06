
import { useState } from 'react';

import {
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './Signup.jsx';

import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';

import Dashboard from './pages/Dashboard.jsx';
import Analytics from './pages/Analytics.jsx';
import TaskManager from './pages/TaskManager.jsx';
import ExpiryTracker from './pages/ExpiryTracker.jsx';
import ResourceSharing from './pages/ResourceSharing.jsx';
import Profile from './pages/Profile.jsx';
import Notifications from './pages/Notifications.jsx';

import ErrorBoundary from './components/ErrorBoundary.jsx';

function ProtectedRoute() {
  const token = localStorage.getItem('token');

  return token
    ? <Outlet />
    : <Navigate to="/login" replace />;
}
function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  function closeSidebar() {
    setIsSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-green-50">

      <Navbar
        onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex min-h-screen">

        {isSidebarOpen && (
          <button
            onClick={closeSidebar}
            aria-label="Close sidebar"
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
          />
        )}

        <Sidebar
          isOpen={isSidebarOpen}
          onNavigate={closeSidebar}
        />

        <main className="flex-1 min-w-0 p-4 md:p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        <Route element={<ProtectedRoute />}>

          <Route element={<AppLayout />}>

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/analytics" element={<Analytics />} />
            <Route path="/tasks" element={<TaskManager />} />

            <Route path="/expiry" element={<ExpiryTracker />} />

            <Route path="/sharing" element={<ResourceSharing />} />

            <Route path="/profile" element={<Profile />} />

            <Route path="/notifications" element={<Notifications />} />

          </Route>

        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </ErrorBoundary>
  );
}

export default App;
