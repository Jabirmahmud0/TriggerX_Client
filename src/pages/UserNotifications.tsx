import React, { useState, useRef, useEffect } from 'react';
import Swal from 'sweetalert2';
import AppLayout from '../components/layout/AppLayout';
import NotificationList from '../components/notifications/NotificationList';
import useSocket from '../hooks/useSocket';
import { Notification } from '../api/notifications';
import { useAuth } from '../context/AuthContext';

const UserNotifications: React.FC = () => {
  const { token } = useAuth();
  const [filter, setFilter] = useState<'all' | 'read' | 'unread'>('all');
  const socket = useSocket();
  const notificationListRef = useRef<{ refresh: () => void; addNotification: (notification: Notification) => void }>(null);

  // Listen for new notifications
  useEffect(() => {
    console.log('Setting up socket listener, socket exists:', !!socket, 'token exists:', !!token);
    if (socket && token) {
      console.log('Socket connected:', socket.connected, 'Socket ID:', socket.id);
      
      socket.on('notification:new', (data) => {
        console.log('New notification received:', data);
        // Add the new notification directly to the list
        if (notificationListRef.current) {
          console.log('Adding notification to list');
          notificationListRef.current.addNotification(data);
        } else {
          console.log('Notification list ref not available');
        }
        // Show SweetAlert notification in top right
        Swal.fire({
          title: 'New Notification',
          text: data.title,
          icon: data.type === 'warning' ? 'warning' : 
                data.type === 'error' ? 'error' : 
                data.type === 'success' ? 'success' : 'info',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          customClass: {
            popup: 'colored-toast'
          }
        });
      });
      
      // Log connection errors
      socket.on('connect_error', (error) => {
        console.error('Socket connection error in UserNotifications:', error);
      });
      
      // Update status when socket connects
      socket.on('connect', () => {
        console.log('Socket connected');
      });
      
      // Update status when socket disconnects
      socket.on('disconnect', (reason) => {
        console.log('Socket disconnected. Reason:', reason);
      });

      return () => {
        console.log('Cleaning up socket listener');
        socket.off('notification:new');
        socket.off('connect_error');
        socket.off('connect');
        socket.off('disconnect');
      };
    }
  }, [socket, token]);

  return (
    <AppLayout>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
            <p className="mt-2 text-sm text-gray-700">
              View and manage your notifications
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex space-x-4 mb-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                filter === 'all'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                filter === 'unread'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Unread
            </button>
            <button
              onClick={() => setFilter('read')}
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                filter === 'read'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Read
            </button>
          </div>

          <NotificationList filter={filter} ref={notificationListRef} />
        </div>
      </div>
    </AppLayout>
  );
};

export default UserNotifications;