import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { RecentActivity } from '../Activity.js';
import API from '../api';
import { getSocket } from '../socket';

// ======================================
// LIFELOOP DASHBOARD
// ======================================

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [resources, setResources] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch dashboard data from MongoDB and refresh it when socket events arrive
  useEffect(() => {
    async function fetchDashboardData(showLoading = true) {
      try {
        if (showLoading) {
          setLoading(true);
        }

        setError('');

        const [productResponse, taskResponse, resourceResponse] =
          await Promise.all([
            API.get('/products'),
            API.get('/tasks'),
            API.get('/resources')
          ]);

        setProducts(
          Array.isArray(productResponse.data)
            ? productResponse.data
            : []
        );

        setTasks(
          Array.isArray(taskResponse.data)
            ? taskResponse.data
            : []
        );

        setResources(
          Array.isArray(resourceResponse.data)
            ? resourceResponse.data
            : []
        );
      } catch (err) {
        console.error('Dashboard data loading error:', err);

        setError(
          'Unable to load dashboard data. Please check whether the backend server is running.'
        );
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    }

    // Use the Socket.IO connection created after login
    const socket = getSocket();

    // Refresh dashboard data when products, tasks or resources change
    const handleDashboardUpdate = () => {
      fetchDashboardData(false);
    };

    if (socket) {
      socket.on('product:changed', handleDashboardUpdate);
      socket.on('task:changed', handleDashboardUpdate);
      socket.on('resource:changed', handleDashboardUpdate);
    }

    // Load the initial dashboard data
    fetchDashboardData();

    // Clean up listeners when the Dashboard component unmounts
    return () => {
      if (socket) {
        socket.off('product:changed', handleDashboardUpdate);
        socket.off('task:changed', handleDashboardUpdate);
        socket.off('resource:changed', handleDashboardUpdate);
      }
    };
  }, []);

  // Scroll to Analytics when Analytics route opens
  useEffect(() => {
    if (location.pathname !== '/analytics') {
      return;
    }

    const timer = setTimeout(() => {
      document.getElementById('analytics')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  // ======================================
  // TASK STATISTICS
  // ======================================

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    task => task.completed === true
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionRate = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  // ======================================
  // PRODUCT EXPIRY STATISTICS
  // ======================================

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function getExpiryDate(product) {
    if (!product.expiryDate) return null;

    const expiry = new Date(product.expiryDate);

    if (isNaN(expiry.getTime())) return null;

    expiry.setHours(0, 0, 0, 0);

    return expiry;
  }

  const expiredProducts = products.filter(product => {
    const expiry = getExpiryDate(product);

    return expiry && expiry < today;
  }).length;

  const expiringSoon = products.filter(product => {
    const expiry = getExpiryDate(product);

    if (!expiry) return false;

    const days = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );

    return days >= 0 && days <= 7;
  }).length;

  const safeProducts = Math.max(
    products.length - expiredProducts - expiringSoon,
    0
  );

  // ======================================
  // RESOURCE STATISTICS
  // ======================================

  const claimedResources = resources.filter(resource => {
    const status = String(resource.status || '').toLowerCase();

    return status === 'claimed' || resource.claimed === true;
  }).length;

  const availableResources = resources.filter(resource => {
    const status = String(resource.status || '').toLowerCase();

    return status !== 'claimed' && resource.claimed !== true;
  }).length;

  // ======================================
  // ANALYTICS CALCULATIONS
  // ======================================

  function getPercentage(value, total) {
    return total > 0
      ? Math.round((value / total) * 100)
      : 0;
  }

  const safePercentage = getPercentage(
    safeProducts,
    products.length
  );

  const expiringPercentage = getPercentage(
    expiringSoon,
    products.length
  );

  const expiredPercentage = getPercentage(
    expiredProducts,
    products.length
  );

  // ======================================
  // DASHBOARD STATISTICS
  // ======================================

  const statistics = [
    {
      title: 'Total Products',
      value: products.length,
      description: 'Products being tracked',
      icon: '📦',
      color: 'border-green-500',
      text: 'text-green-700'
    },
    {
      title: 'Expiring Soon',
      value: expiringSoon,
      description: 'Products expiring soon',
      icon: '⏰',
      color: 'border-orange-500',
      text: 'text-orange-600'
    },
    {
      title: 'Expired Products',
      value: expiredProducts,
      description: 'Products past expiry',
      icon: '⚠️',
      color: 'border-red-500',
      text: 'text-red-600'
    },
    {
      title: 'Shared Resources',
      value: resources.length,
      description: 'Resources shared',
      icon: '🤝',
      color: 'border-purple-500',
      text: 'text-purple-700'
    }
  ];

  // ======================================
  // DASHBOARD UI
  // ======================================

  return (
    <div className="w-full max-w-7xl mx-auto">

      {/* SYSTEM STATUS */}

      <div className="bg-gradient-to-r from-green-700 via-emerald-600 to-teal-600
                      text-white rounded-2xl shadow-md
                      p-4 md:p-5 mb-7">

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div className="flex items-center gap-4">
            <span className="text-3xl">🌱</span>

            <div>
              <h2 className="text-lg font-bold">
                LifeLoop System Status
              </h2>

              <p className="text-xs md:text-sm mt-1">
                Version 1.0.0 | development environment
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-semibold text-sm">
            <span className="w-2.5 h-2.5 bg-green-300 rounded-full"></span>
            System Operational
            <span className="ml-1 text-lg">✓</span>
          </div>

        </div>

        <p className="mt-3 text-sm">
          ♻️ Keep track of your products and help reduce waste!
        </p>
      </div>

      {/* WELCOME SECTION */}

      <div className="mb-7">
        <h1 className="text-2xl md:text-3xl font-bold text-green-900">
          Welcome to LifeLoop! 🌱
        </h1>

        <p className="text-gray-600 mt-2 text-sm md:text-base">
          Manage your products, track expiry dates and share
          resources with your community.
        </p>
      </div>

      {/* LOADING AND ERROR MESSAGES */}

      {loading && (
        <div className="bg-blue-50 text-blue-700 rounded-xl p-4 mb-6">
          Loading dashboard data from MongoDB...
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 rounded-xl p-4 mb-6">
          {error}
        </div>
      )}

      {/* PRODUCT AND RESOURCE STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2
                      xl:grid-cols-4 gap-4 mb-8">

        {statistics.map(item => (
          <div
            key={item.title}
            className={`bg-white rounded-2xl shadow-md
                        p-5 min-h-44
                        border-l-4 ${item.color}
                        hover:-translate-y-1
                        transition duration-200`}
          >
            <div className="flex justify-between items-center gap-2">

              <div>
                <p className="text-gray-500 text-sm font-medium">
                  {item.title}
                </p>

                <h2 className={`text-3xl font-bold mt-3 ${item.text}`}>
                  {item.value}
                </h2>

                <p className="text-gray-500 text-xs mt-2">
                  {item.description}
                </p>
              </div>

              <span className="text-3xl">
                {item.icon}
              </span>

            </div>
          </div>
        ))}

      </div>

      {/* TASK STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2
                      xl:grid-cols-3 gap-4 mb-8">

        <div className="bg-white rounded-2xl shadow-md
                        border-l-4 border-blue-500 p-5">
          <p className="text-gray-500 text-sm">
            Total Tasks
          </p>

          <h2 className="text-3xl font-bold text-blue-700 mt-3">
            {totalTasks}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow-md
                        border-l-4 border-green-500 p-5">
          <p className="text-gray-500 text-sm">
            Completed Tasks
          </p>

          <h2 className="text-3xl font-bold text-green-700 mt-3">
            {completedTasks}
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow-md
                        border-l-4 border-orange-500 p-5">
          <p className="text-gray-500 text-sm">
            Pending Tasks
          </p>

          <h2 className="text-3xl font-bold text-orange-600 mt-3">
            {pendingTasks}
          </h2>
        </div>

      </div>

      {/* DASHBOARD ANALYTICS */}

      <section id="analytics" className="mb-8 scroll-mt-24">

        <div className="mb-5">
          <h2 className="text-xl md:text-2xl font-bold text-green-900">
            Dashboard Analytics 📊
          </h2>

          <p className="text-gray-500 text-sm mt-2">
            Monitor your sustainability activities and progress.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* PRODUCT EXPIRY CHART */}

          <div className="bg-white rounded-2xl shadow-md p-5">

            <h3 className="text-lg font-bold text-green-900 mb-2">
              Product Expiry Overview
            </h3>

            <p className="text-xs text-gray-500 mb-5">
              Status of your tracked products.
            </p>

            <div className="flex h-7 w-full overflow-hidden rounded-full bg-gray-100">

              <div
                className="bg-green-500 transition-all"
                style={{ width: `${safePercentage}%` }}
                title={`Safe: ${safePercentage}%`}
              />

              <div
                className="bg-orange-400 transition-all"
                style={{ width: `${expiringPercentage}%` }}
                title={`Expiring: ${expiringPercentage}%`}
              />

              <div
                className="bg-red-500 transition-all"
                style={{ width: `${expiredPercentage}%` }}
                title={`Expired: ${expiredPercentage}%`}
              />

            </div>

            <div className="grid grid-cols-3 gap-3 mt-5">

              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                  <span className="text-xs text-gray-600">Safe</span>
                </div>

                <h3 className="text-xl font-bold text-green-700 mt-2">
                  {safeProducts}
                </h3>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-orange-400 rounded-full" />
                  <span className="text-xs text-gray-600">Expiring</span>
                </div>

                <h3 className="text-xl font-bold text-orange-600 mt-2">
                  {expiringSoon}
                </h3>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-red-500 rounded-full" />
                  <span className="text-xs text-gray-600">Expired</span>
                </div>

                <h3 className="text-xl font-bold text-red-600 mt-2">
                  {expiredProducts}
                </h3>
              </div>

            </div>

            {products.length === 0 && (
              <p className="text-xs text-gray-400 mt-4">
                Add products to see your expiry analytics.
              </p>
            )}

          </div>

          {/* TASK PERFORMANCE CHART */}

          <div className="bg-white rounded-2xl shadow-md p-5">

            <h3 className="text-lg font-bold text-green-900 mb-2">
              Task Performance
            </h3>

            <p className="text-xs text-gray-500 mb-5">
              Your overall task completion progress.
            </p>

            <div className="flex flex-col sm:flex-row items-center
                            justify-around gap-6">

              <div
                className="w-36 h-36 rounded-full flex items-center
                           justify-center shrink-0"
                style={{
                  background: `conic-gradient(
                    #16a34a ${completionRate}%,
                    #e5e7eb ${completionRate}%
                  )`
                }}
                role="img"
                aria-label={`Task completion ${completionRate}%`}
              >

                <div className="w-24 h-24 bg-white rounded-full
                                flex flex-col items-center justify-center">

                  <span className="text-2xl font-bold text-green-700">
                    {completionRate}%
                  </span>

                  <span className="text-xs text-gray-500">
                    Completed
                  </span>

                </div>
              </div>

              <div className="space-y-4 w-full sm:w-auto">

                <div>
                  <p className="text-xs text-gray-500">Total Tasks</p>
                  <h3 className="text-xl font-bold text-blue-700">
                    {totalTasks}
                  </h3>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Completed Tasks</p>
                  <h3 className="text-xl font-bold text-green-700">
                    {completedTasks}
                  </h3>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Pending Tasks</p>
                  <h3 className="text-xl font-bold text-orange-600">
                    {pendingTasks}
                  </h3>
                </div>

              </div>

            </div>

            {totalTasks === 0 && (
              <p className="text-xs text-gray-400 mt-4">
                Add tasks to see your performance analytics.
              </p>
            )}

          </div>

          {/* RESOURCE SHARING CHART */}

          <div className="bg-white rounded-2xl shadow-md p-5 lg:col-span-2">

            <h3 className="text-lg font-bold text-green-900 mb-2">
              Community Resource Sharing 🤝
            </h3>

            <p className="text-xs text-gray-500 mb-5">
              Overview of resources shared with your community.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              <div className="bg-emerald-50 rounded-xl p-4">

                <p className="text-sm text-gray-600 font-medium">
                  Available Resources
                </p>

                <h3 className="text-2xl font-bold text-green-700 mt-2">
                  {availableResources}
                </h3>

                <div className="w-full h-2.5 bg-green-100 rounded-full mt-3 overflow-hidden">

                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{
                      width: `${getPercentage(
                        availableResources,
                        resources.length
                      )}%`
                    }}
                  />

                </div>
              </div>

              <div className="bg-purple-50 rounded-xl p-4">

                <p className="text-sm text-gray-600 font-medium">
                  Claimed Resources
                </p>

                <h3 className="text-2xl font-bold text-purple-700 mt-2">
                  {claimedResources}
                </h3>

                <div className="w-full h-2.5 bg-purple-100 rounded-full mt-3 overflow-hidden">

                  <div
                    className="h-full bg-purple-500 rounded-full transition-all"
                    style={{
                      width: `${getPercentage(
                        claimedResources,
                        resources.length
                      )}%`
                    }}
                  />

                </div>
              </div>

            </div>

            {resources.length === 0 && (
              <p className="text-xs text-gray-400 mt-4">
                Share resources to see your community analytics.
              </p>
            )}

          </div>

        </div>

      </section>

      {/* QUICK ACTIONS */}

      <div className="bg-white rounded-2xl shadow-md p-5 mb-8">

        <h2 className="text-xl font-bold text-green-900 mb-5">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2
                        xl:grid-cols-3 gap-4">

          <button
            onClick={() => navigate('/expiry')}
            className="p-5 rounded-xl bg-green-50
                       hover:bg-green-100 text-left
                       transition hover:-translate-y-1"
          >
            <span className="text-3xl">⏰</span>

            <h3 className="font-semibold text-green-800 mt-3 text-base">
              Track Expiry
            </h3>

            <p className="text-gray-600 text-sm mt-2">
              Add and manage your products.
            </p>
          </button>

          <button
            onClick={() => navigate('/sharing')}
            className="p-5 rounded-xl bg-emerald-50
                       hover:bg-emerald-100 text-left
                       transition hover:-translate-y-1"
          >
            <span className="text-3xl">♻️</span>

            <h3 className="font-semibold text-green-800 mt-3 text-base">
              Share Resources
            </h3>

            <p className="text-gray-600 text-sm mt-2">
              Share resources with your community.
            </p>
          </button>

          <button
            onClick={() => navigate('/tasks')}
            className="p-5 rounded-xl bg-blue-50
                       hover:bg-blue-100 text-left
                       transition hover:-translate-y-1"
          >
            <span className="text-3xl">📝</span>

            <h3 className="font-semibold text-blue-800 mt-3 text-base">
              Manage Tasks
            </h3>

            <p className="text-gray-600 text-sm mt-2">
              Create and complete your daily tasks.
            </p>
          </button>

        </div>

      </div>

      {/* RECENT ACTIVITY */}

      <div className="bg-white rounded-2xl shadow-md
                      p-5 mb-8 overflow-hidden">

        <h2 className="text-xl font-bold text-green-800 mb-5">
          Recent Activity 📋
        </h2>

        <div
          className="w-full overflow-x-auto"
          dangerouslySetInnerHTML={{
            __html: RecentActivity()
          }}
        />

      </div>

      {/* TASK PROGRESS */}

      <div className="bg-white rounded-2xl shadow-md p-5">

        <h2 className="text-xl font-bold text-green-900 mb-5">
          Task Progress
        </h2>

        <div className="flex justify-between items-center mb-3">

          <span className="text-sm text-gray-600">
            Completion Rate
          </span>

          <span className="font-bold text-green-700 text-base">
            {completionRate}%
          </span>

        </div>

        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">

          <div
            className="bg-gradient-to-r from-green-500 to-emerald-500
                       h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />

        </div>

        <p className="text-gray-500 text-sm mt-3">
          Keep completing your tasks to make LifeLoop more sustainable!
        </p>

      </div>

    </div>
  );
}

export default Dashboard;
