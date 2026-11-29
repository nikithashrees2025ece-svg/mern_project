
import { useState } from 'react';

import {
  Routes,
  Route,
  Navigate,
  Outlet
} from 'react-router-dom';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';

import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';

import Dashboard from './pages/Dashboard.jsx';
import TaskManager from './pages/TaskManager.jsx';
import ExpiryTracker from './pages/ExpiryTracker.jsx';
import ResourceSharing from './pages/ResourceSharing.jsx';
import Profile from './pages/Profile.jsx';
import Notifications from './pages/Notifications.jsx';

import ErrorBoundary from './components/ErrorBoundary.jsx';

// ======================================
// PROTECT DASHBOARD PAGES
// ======================================

function ProtectedRoute() {

  const isLoggedIn =
    localStorage.getItem('isLoggedIn') === 'true';

  return isLoggedIn
    ? <Outlet />
    : <Navigate to="/login" replace />;

}

// ======================================
// APPLICATION LAYOUT
// ======================================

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

// ======================================
// MAIN APP
// ======================================

function App() {

  return (

    <ErrorBoundary>

      <Routes>

        {/* HOME PAGE */}

        <Route
          path="/"
          element={<Home />}
        />

        {/* LOGIN PAGE */}

        <Route
          path="/login"
          element={<Login />}
        />

        {/* PROTECTED APPLICATION PAGES */}

        <Route element={<ProtectedRoute />}>

          <Route element={<AppLayout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            {/* ANALYTICS PAGE */}

            <Route
              path="/analytics"
              element={<Dashboard />}
            />

            <Route
              path="/tasks"
              element={<TaskManager />}
            />

            <Route
              path="/expiry"
              element={<ExpiryTracker />}
            />

            <Route
              path="/sharing"
              element={<ResourceSharing />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/notifications"
              element={<Notifications />}
            />

          </Route>

        </Route>

        {/* UNKNOWN URL */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </ErrorBoundary>

  );

}

export default App;
