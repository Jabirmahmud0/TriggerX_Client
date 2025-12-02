import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import NotificationItem from './NotificationItem';
import { Notification, getNotifications, markAsRead, markAllAsRead, deleteNotification } from '../../api/notifications';
import { useAuth } from '../../context/AuthContext';

interface NotificationListProps {
  filter?: 'all' | 'read' | 'unread';
}

interface NotificationListRef {
  refresh: () => void;
  addNotification: (notification: Notification) => void;
}

const NotificationList = forwardRef<NotificationListRef, NotificationListProps>(({ filter = 'all' }, ref) => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    console.log('Fetching notifications, token exists:', !!token);
    if (!token) return;
    
    try {
      setLoading(true);
      const params: any = {};
      
      if (filter === 'read') {
        params.read = true;
      } else if (filter === 'unread') {
        params.read = false;
      }
      
      const response = await getNotifications(token, params);
      console.log('Notifications fetched:', response.notifications.length);
      setNotifications(response.notifications);
      setError(null);
    } catch (err) {
      setError('Failed to fetch notifications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    if (!token) return;
    
    try {
      const updatedNotification = await markAsRead(token, id);
      // Instead of updating in place, refresh the notifications based on current filter
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    
    try {
      await deleteNotification(token, id);
      // Refresh notifications after deletion
      fetchNotifications();
    } catch (err) {
      console.error('Failed to delete notification', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!token) return;
    
    try {
      await markAllAsRead(token);
      // Refresh notifications
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all notifications as read', err);
    }
  };

  // Add a new notification to the list
  const addNotification = (notification: Notification) => {
    // Only add the notification if it matches the current filter
    let shouldAdd = true;
    if (filter === 'read' && !notification.isRead) {
      shouldAdd = false;
    } else if (filter === 'unread' && notification.isRead) {
      shouldAdd = false;
    }
    
    if (shouldAdd) {
      // Check if notification already exists to prevent duplicates
      const exists = notifications.some(n => n.id === notification.id);
      if (!exists) {
        setNotifications(prev => [notification, ...prev]);
      }
    }
  };

  // Expose refresh method and addNotification to parent components
  useImperativeHandle(ref, () => ({
    refresh: () => {
      console.log('NotificationList refresh called');
      fetchNotifications();
    },
    addNotification
  }));

  useEffect(() => {
    console.log('NotificationList useEffect triggered, token exists:', !!token);
    fetchNotifications();
  }, [token, filter]);

  if (loading) {
    return <div className="p-4 text-center">Loading notifications...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Notifications
          </h3>
          <button
            onClick={handleMarkAllAsRead}
            className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Mark all as read
          </button>
        </div>
      </div>
      {notifications.length === 0 ? (
        <div className="p-4 text-center text-gray-500">
          No notifications found
        </div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {notifications.map((notification) => (
            <li key={`${notification.id}-${notification.createdAt}`}>
              <NotificationItem 
                notification={notification} 
                onMarkAsRead={handleMarkAsRead} 
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});

export default NotificationList;