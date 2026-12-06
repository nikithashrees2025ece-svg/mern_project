
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

import API from '../api';

const COLORS = ['#16a34a', '#f59e0b', '#dc2626', '#8b5cf6'];

function Analytics() {
  const [products, setProducts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const [productRes, taskRes, resourceRes] =
          await Promise.all([
            API.get('/products'),
            API.get('/tasks'),
            API.get('/resources')
          ]);

        setProducts(Array.isArray(productRes.data) ? productRes.data : []);
        setTasks(Array.isArray(taskRes.data) ? taskRes.data : []);
        setResources(Array.isArray(resourceRes.data) ? resourceRes.data : []);
      } catch (err) {
        console.error('Analytics loading error:', err);
        setError('Unable to load analytics. Please check your backend connection.');
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expired = products.filter(product => {
    const date = new Date(product.expiryDate);
    return !isNaN(date.getTime()) && date < today;
  }).length;

  const expiringSoon = products.filter(product => {
    const date = new Date(product.expiryDate);
    if (isNaN(date.getTime())) return false;

    const days = Math.ceil((date - today) / 86400000);
    return days >= 0 && days <= 7;
  }).length;

  const safe = Math.max(
    products.length - expired - expiringSoon,
    0
  );

  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;

  const available = resources.filter(
    resource => resource.status === 'Available'
  ).length;

  const claimed = resources.filter(
    resource => resource.status === 'Claimed'
  ).length;

  const expiryData = [
    { name: 'Safe', value: safe },
    { name: 'Expiring Soon', value: expiringSoon },
    { name: 'Expired', value: expired }
  ];

  const taskData = [
    { name: 'Completed', value: completed },
    { name: 'Pending', value: pending }
  ];

  const resourceData = [
    { name: 'Available', value: available },
    { name: 'Claimed', value: claimed }
  ];

  const categoryCounts = Object.values(
    products.reduce((result, product) => {
      const category = product.category || 'Other';

      if (!result[category]) {
        result[category] = { category, count: 0 };
      }

      result[category].count += 1;
      return result;
    }, {})
  );

  if (loading) {
    return (
      <div className="p-8 text-center text-green-700 font-semibold">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-5 rounded-xl">
        {error}
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Products',
      value: products.length,
      icon: '📦',
      color: 'border-green-500'
    },
    {
      title: 'Total Tasks',
      value: tasks.length,
      icon: '📋',
      color: 'border-blue-500'
    },
    {
      title: 'Shared Resources',
      value: resources.length,
      icon: '🤝',
      color: 'border-purple-500'
    },
    {
      title: 'Completed Tasks',
      value: completed,
      icon: '✅',
      color: 'border-emerald-500'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto">

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-green-900">
          Advanced Analytics 📊
        </h1>
        <p className="text-gray-600 mt-2">
          Monitor your products, tasks and community resources.
        </p>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {cards.map((card) => (
          <div
            key={card.title}
            className={`bg-white rounded-xl shadow p-5 border-l-4 ${card.color}`}
          >
            <div className="flex justify-between items-center">
              <p className="text-gray-500 font-medium">{card.title}</p>
              <span className="text-2xl">{card.icon}</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mt-3">
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      {/* CHARTS */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        <div className="bg-white rounded-2xl shadow p-5">
          <h2 className="text-lg font-bold text-green-900 mb-4">
            Product Expiry Analysis
          </h2>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={expiryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {expiryData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow p-5">
          <h2 className="text-lg font-bold text-green-900 mb-4">
            Task Performance
          </h2>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={taskData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {taskData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={index === 0 ? '#16a34a' : '#f59e0b'}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow p-5">
          <h2 className="text-lg font-bold text-green-900 mb-4">
            Resource Sharing Analysis
          </h2>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={resourceData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {resourceData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={index === 0 ? '#8b5cf6' : '#0d9488'}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow p-5">
          <h2 className="text-lg font-bold text-green-900 mb-4">
            Products by Category
          </h2>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryCounts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* SUMMARY */}

      <div className="bg-gradient-to-r from-green-700 to-emerald-600 text-white rounded-2xl p-6 shadow">
        <h2 className="text-xl font-bold mb-3">
          🌱 LifeLoop Summary
        </h2>

        <p className="mb-2">
          You are tracking {products.length} products and managing {tasks.length} tasks.
        </p>

        <p className="mb-2">
          {safe} products are safe, {expiringSoon} are expiring soon and {expired} have expired.
        </p>

        <p>
          Your community has {available} available resources and {claimed} claimed resources.
        </p>
      </div>

    </div>
  );
}

export default Analytics;
