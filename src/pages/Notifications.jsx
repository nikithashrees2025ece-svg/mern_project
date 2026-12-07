
import { useEffect, useMemo, useState } from 'react';
import API from '../api';
import { getSocket } from '../socket';

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch notifications from MongoDB
    async function fetchNotifications() {
        try {
            setLoading(true);
            setError('');

            const response = await API.get('/notifications');

            setNotifications(response.data);

        } catch (error) {
            console.error('Error fetching notifications:', error);
            setError('Unable to load notifications. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    // Fetch existing notifications and listen for real-time events
    useEffect(() => {
        const socket = getSocket();

        // Listen for new notifications
        const handleNewNotification = (notification) => {
            setNotifications(previousNotifications => {
                const alreadyExists = previousNotifications.some(
                    item => item._id === notification._id
                );

                if (alreadyExists) {
                    return previousNotifications;
                }

                return [notification, ...previousNotifications].slice(0, 50);
            });
        };

        // Listen when all notifications are marked as read
        const handleReadAll = () => {
            setNotifications(previousNotifications =>
                previousNotifications.map(notification => ({
                    ...notification,
                    read: true
                }))
            );
        };

        // Listen when a notification is deleted
        const handleDeletedNotification = ({ id }) => {
            setNotifications(previousNotifications =>
                previousNotifications.filter(
                    notification => notification._id !== id
                )
            );
        };

        if (socket) {
            socket.on('notification:new', handleNewNotification);
            socket.on('notification:read-all', handleReadAll);
            socket.on('notification:deleted', handleDeletedNotification);
        }

        fetchNotifications();

        // Remove listeners when component unmounts
        return () => {
            if (socket) {
                socket.off('notification:new', handleNewNotification);
                socket.off('notification:read-all', handleReadAll);
                socket.off('notification:deleted', handleDeletedNotification);
            }
        };
    }, []);

    // Count unread notifications
    const unreadCount = useMemo(() => {
        return notifications.filter(
            notification => !notification.read
        ).length;
    }, [notifications]);

    // Mark all notifications as read
    async function handleMarkAllRead() {
        try {
            await API.put('/notifications/read-all');

            setNotifications(previousNotifications =>
                previousNotifications.map(notification => ({
                    ...notification,
                    read: true
                }))
            );

        } catch (error) {
            console.error('Error marking notifications as read:', error);
            setError('Unable to update notifications.');
        }
    }

    // Delete notification
    async function handleDelete(id) {
        try {
            await API.delete(`/notifications/${id}`);

            setNotifications(previousNotifications =>
                previousNotifications.filter(
                    notification => notification._id !== id
                )
            );

        } catch (error) {
            console.error('Error deleting notification:', error);
            setError('Unable to delete notification.');
        }
    }

    // Notification icons
    const notificationIcons = {
        product: '📦',
        task: '📝',
        resource: '♻️',
        general: '🔔'
    };

    return (
        <div className="max-w-5xl mx-auto p-2 w-full">

            {/* PAGE HEADING */}
            <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-green-900">
                    Notifications 🔔
                </h1>

                <p className="text-gray-500 mt-2">
                    Stay updated with your LifeLoop activities.
                </p>
            </div>

            {/* SUMMARY CARD */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-2xl p-6 mb-6 shadow-lg">

                <p className="text-green-100 font-medium">
                    Unread Notifications
                </p>

                <h2 className="text-4xl font-bold mt-2">
                    {unreadCount}
                </h2>

            </div>

            {/* NOTIFICATION LIST */}
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">

                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">

                    <h2 className="text-xl font-bold text-green-900">
                        All Notifications
                    </h2>

                    <button
                        type="button"
                        onClick={handleMarkAllRead}
                        disabled={unreadCount === 0 || loading}
                        className="bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Mark All as Read
                    </button>

                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
                        {error}
                        <button
                            type="button"
                            onClick={fetchNotifications}
                            className="ml-2 underline font-semibold"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* NOTIFICATIONS */}
                <div className="space-y-4">

                    {loading ? (

                        <div className="text-center py-12 text-gray-500">
                            Loading notifications...
                        </div>

                    ) : notifications.length === 0 ? (

                        <div className="text-center py-12">

                            <div className="text-5xl mb-4">
                                🔔
                            </div>

                            <h3 className="text-lg font-bold text-gray-700">
                                No Notifications Yet
                            </h3>

                            <p className="text-gray-500 text-sm mt-2">
                                Your important updates will appear here.
                            </p>

                        </div>

                    ) : (

                        notifications.map(notification => (

                            <div
                                key={notification._id}
                                className={`flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl border ${
                                    notification.read
                                        ? 'bg-gray-50 border-gray-100'
                                        : 'bg-green-50 border-green-200'
                                }`}
                            >

                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl shrink-0">
                                    {notificationIcons[notification.type] || '🔔'}
                                </div>

                                <div className="flex-1 min-w-0">

                                    <p className="font-semibold text-gray-800 break-words">
                                        {notification.message}
                                    </p>

                                    <p className="text-xs text-gray-500 mt-2">
                                        {notification.date
                                            ? new Date(notification.date).toLocaleString()
                                            : 'Date not available'}
                                    </p>

                                    <p className={`text-xs mt-2 ${
                                        notification.read
                                            ? 'text-gray-500'
                                            : 'text-green-600 font-bold'
                                    }`}>
                                        {notification.read ? 'Read' : 'Unread'}
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(notification._id)}
                                    className="text-red-500 hover:text-red-700 text-sm font-semibold transition"
                                >
                                    🗑️ Delete
                                </button>

                            </div>

                        ))

                    )}

                </div>

            </div>

        </div>
    );
}

export default Notifications;
