
import API from './api';

// Add notification to MongoDB
export async function addNotification(message, type = 'general') {
    try {
        // Check notification preference
        if (localStorage.getItem('lifeloopNotifications') === 'false') {
            return;
        }

        const response = await API.post('/notifications', {
            message,
            type
        });

        return response.data;

    } catch (error) {
        console.error(
            'Error adding notification:',
            error.response?.data || error.message
        );
    }
}
