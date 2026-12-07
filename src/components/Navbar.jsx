
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
import { disconnectSocket, getSocket } from '../socket';

function Navbar({ onMenuClick }) {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    let latestRequest = 0;

    // Fetch the latest unread notification count
    async function fetchUnreadCount() {
      if (!localStorage.getItem('token')) {
        setUnreadCount(0);
        return;
      }

      const requestId = ++latestRequest;

      try {
        const response = await API.get('/notifications');

        if (isMounted && requestId === latestRequest) {
          const unread = response.data.filter(
            notification => !notification.read
          ).length;

          setUnreadCount(unread);
        }
      } catch (error) {
        console.error(
          'Error fetching notification count:',
          error.response?.data || error.message
        );
      }
    }

    // Get the existing Socket.IO connection
    const socket = getSocket();

    // New notification received
    const handleNewNotification = () => {
      fetchUnreadCount();
    };

    // All notifications marked as read
    const handleReadAll = () => {
      setUnreadCount(0);
    };

    // Notification deleted
    const handleDeletedNotification = () => {
      fetchUnreadCount();
    };

    // Listen for real-time events
    if (socket) {
      socket.on('notification:new', handleNewNotification);
      socket.on('notification:read-all', handleReadAll);
      socket.on('notification:deleted', handleDeletedNotification);
    }

    // Initial count
    fetchUnreadCount();

    return () => {
      isMounted = false;

      if (socket) {
        socket.off('notification:new', handleNewNotification);
        socket.off('notification:read-all', handleReadAll);
        socket.off('notification:deleted', handleDeletedNotification);
      }
    };
  }, []);

  function handleLogout() {
    const confirmLogout = window.confirm(
      'Are you sure you want to logout?'
    );

    if (confirmLogout) {
      // Disconnect Socket.IO before clearing the token
      disconnectSocket();

      localStorage.removeItem('token');
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userName');
      localStorage.removeItem('rememberedEmail');

      setUnreadCount(0);

      navigate('/login', { replace: true });
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-md
                       px-4 md:px-8 py-4 flex items-center justify-between">

      <div className="flex items-center gap-4">

        <button
          onClick={onMenuClick}
          className="md:hidden text-2xl text-green-800"
          aria-label="Open menu"
        >
          ☰
        </button>

        <Link to="/dashboard" className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-green-100
                          flex items-center justify-center text-3xl">
            ♻️
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-green-800">
              LifeLoop
            </h1>

            <p className="hidden sm:block text-sm text-gray-500">
              Smart Living, Less Waste
            </p>
          </div>
        </Link>

      </div>

      <div className="flex items-center gap-3 md:gap-7">

        <button
          onClick={() => navigate('/notifications')}
          className="relative w-12 h-12 rounded-full bg-green-50
                     flex items-center justify-center text-2xl
                     hover:bg-green-100 transition"
          title="Notifications"
          aria-label={`${unreadCount} unread notifications`}
        >
          🔔

          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-7 h-7 px-1
                             rounded-full bg-red-500 text-white
                             text-sm font-bold flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <Link to="/profile" className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500
                          text-white flex items-center justify-center
                          text-xl font-bold">
            U
          </div>

          <div className="hidden sm:block">
            <p className="font-bold text-gray-800">User</p>
            <p className="text-sm text-gray-500">LifeLoop Member</p>
          </div>
        </Link>

        <button
          onClick={handleLogout}
          className="bg-red-50 hover:bg-red-100 text-red-600
                     px-4 md:px-7 py-3 rounded-xl
                     font-bold transition"
        >
          Logout
        </button>

      </div>

    </header>
  );
}

export default Navbar;
