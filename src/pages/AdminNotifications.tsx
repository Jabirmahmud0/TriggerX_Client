import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import AdminLayout from '../components/layout/AdminLayout';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { createNotification, getUsers, getNotificationHistory, adminDeleteNotification, adminHardDeleteNotification } from '../api/notifications';
import { useAuth } from '../context/AuthContext';

const AdminNotifications: React.FC = () => {
  const { token, logout } = useAuth();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'info' | 'warning' | 'error' | 'success' | 'system'>('info');
  const [target, setTarget] = useState<'all' | 'user'>('all');
  const [selectedUser, setSelectedUser] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    console.log('Fetching users, token:', token);
    if (!token) return;
    
    try {
      const userList = await getUsers(token);
      setUsers(userList);
    } catch (err: any) {
      console.error('Failed to fetch users', err);
      // Handle token expiration or invalidation
      if (err.message && (err.message.includes('expired') || err.message.includes('Invalid token'))) {
        setError('Session expired. Please log in again.');
        logout(); // This will clear the invalid token
      } else {
        setError('Failed to fetch users: ' + (err.message || 'Unknown error'));
      }
    }
  };

  const fetchHistory = async () => {
    console.log('Fetching notification history, token:', token);
    if (!token) return;
    
    try {
      const response = await getNotificationHistory(token);
      setHistory(response.notifications);
    } catch (err: any) {
      console.error('Failed to fetch notification history', err);
      // Handle token expiration or invalidation
      if (err.message && (err.message.includes('expired') || err.message.includes('Invalid token'))) {
        setError('Session expired. Please log in again.');
        logout(); // This will clear the invalid token
      } else {
        setError('Failed to fetch notification history: ' + (err.message || 'Unknown error'));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting notification, token:', token);
    if (!token) {
      setError('No authentication token found');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      const data: any = {
        title,
        message,
        type,
        target,
      };
      
      if (target === 'user' && selectedUser) {
        data.userId = selectedUser;
      }
      
      await createNotification(token, data);
      
      // Reset form
      setTitle('');
      setMessage('');
      setType('info');
      setTarget('all');
      setSelectedUser('');
      
      // Refresh history
      fetchHistory();
    } catch (err: any) {
      // Handle token expiration or invalidation
      if (err.message && (err.message.includes('expired') || err.message.includes('Invalid token'))) {
        setError('Session expired. Please log in again.');
        logout(); // This will clear the invalid token
      } else {
        setError('Failed to create notification: ' + (err.message || 'Unknown error'));
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete (soft delete for admins)
  const handleDelete = async (id: string) => {
    if (!token) return;
    
    // Use SweetAlert for confirmation instead of window.confirm
    const result = await Swal.fire({
      title: 'Delete Notification',
      text: 'Are you sure you want to delete this notification?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel'
    });
    
    if (result.isConfirmed) {
      try {
        await adminDeleteNotification(token, id);
        // Refresh history after deletion
        fetchHistory();
        
        // Show success message
        Swal.fire({
          title: 'Deleted!',
          text: 'The notification has been deleted.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      } catch (err: any) {
        // Handle token expiration or invalidation
        if (err.message && (err.message.includes('expired') || err.message.includes('Invalid token'))) {
          setError('Session expired. Please log in again.');
          logout(); // This will clear the invalid token
        } else {
          console.error('Failed to delete notification', err);
          Swal.fire({
            title: 'Error!',
            text: 'Failed to delete notification: ' + (err.message || 'Unknown error'),
            icon: 'error'
          });
        }
      }
    }
  };

  // Handle hard delete (permanent deletion)
  const handleHardDelete = async (id: string) => {
    if (!token) return;
    
    // Use SweetAlert for confirmation instead of window.confirm
    const result = await Swal.fire({
      title: 'Permanently Delete Notification',
      text: 'Are you sure you want to permanently delete this notification? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete permanently',
      cancelButtonText: 'Cancel'
    });
    
    if (result.isConfirmed) {
      try {
        await adminHardDeleteNotification(token, id);
        // Refresh history after deletion
        fetchHistory();
        
        // Show success message
        Swal.fire({
          title: 'Permanently Deleted!',
          text: 'The notification has been permanently deleted.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      } catch (err: any) {
        // Handle token expiration or invalidation
        if (err.message && (err.message.includes('expired') || err.message.includes('Invalid token'))) {
          setError('Session expired. Please log in again.');
          logout(); // This will clear the invalid token
        } else {
          console.error('Failed to permanently delete notification', err);
          Swal.fire({
            title: 'Error!',
            text: 'Failed to permanently delete notification: ' + (err.message || 'Unknown error'),
            icon: 'error'
          });
        }
      }
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchHistory();
  }, [token]);

  return (
    <AdminLayout>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-bold text-gray-900">Create Notification</h1>
            <p className="mt-2 text-sm text-gray-700">
              Send notifications to users
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium leading-6 text-gray-900">New Notification</h3>
              
              {error && (
                <div className="mt-4 rounded-md bg-red-50 p-4">
                  <div className="text-sm text-red-700">
                    {error}
                  </div>
                </div>
              )}
              
              <form className="mt-5 space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Title
                  </label>
                  <div className="mt-1">
                    <input
                      type="text"
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700">
                    Message
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                    Type
                  </label>
                  <div className="mt-1">
                    <select
                      id="type"
                      value={type}
                      onChange={(e) => setType(e.target.value as any)}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                      <option value="info">Info</option>
                      <option value="warning">Warning</option>
                      <option value="error">Error</option>
                      <option value="success">Success</option>
                      <option value="system">System</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Target</label>
                  <div className="mt-2 space-y-4">
                    <div className="flex items-center">
                      <input
                        id="target-all"
                        name="target"
                        type="radio"
                        checked={target === 'all'}
                        onChange={() => setTarget('all')}
                        className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label
                        htmlFor="target-all"
                        className="ml-3 block text-sm font-medium text-gray-700"
                      >
                        All Users
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        id="target-user"
                        name="target"
                        type="radio"
                        checked={target === 'user'}
                        onChange={() => setTarget('user')}
                        className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label
                        htmlFor="target-user"
                        className="ml-3 block text-sm font-medium text-gray-700"
                      >
                        Specific User
                      </label>
                    </div>
                  </div>
                </div>

                {target === 'user' && (
                  <div>
                    <label htmlFor="user" className="block text-sm font-medium text-gray-700">
                      Select User
                    </label>
                    <div className="mt-1">
                      <select
                        id="user"
                        value={selectedUser}
                        onChange={(e) => setSelectedUser(e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        required={target === 'user'}
                      >
                        <option value="">Select a user</option>
                        {users.map((user) => (
                          <option key={`${user.id || user._id || user.email}-${user.name}`} value={user.id || user._id}>
                            {user.name} ({user.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center"
                  >
                    {loading ? 'Sending...' : 'Send Notification'}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Notification History</h3>
              
              <div className="mt-6">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No notifications sent yet</p>
                ) : (
                  <div className="flow-root">
                    <ul className="divide-y divide-gray-200">
                      {history.map((notification) => (
                        <li key={`${notification.id}-${notification.createdAt}`} className="py-4">
                          <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                              <Badge variant={notification.type}>{notification.type}</Badge>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-gray-900">
                                {notification.title}
                                {notification.deleted && (
                                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    Deleted
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-sm text-gray-500">
                                {notification.message}
                              </p>
                            </div>
                            <div className="flex flex-col items-end">
                              <p className="text-sm text-gray-500">
                                {new Date(notification.createdAt).toLocaleString()}
                              </p>
                              <p className="text-xs text-gray-400">
                                {notification.userName || (notification.userId ? 'Specific user' : 'All users')}
                              </p>
                              <div className="flex space-x-2 mt-2">
                                {!notification.deleted && (
                                  <button
                                    onClick={() => handleDelete(notification.id)}
                                    className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200"
                                  >
                                    Delete
                                  </button>
                                )}
                                {notification.deleted && (
                                  <button
                                    onClick={() => handleHardDelete(notification.id)}
                                    className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200"
                                  >
                                    Permanently Delete
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminNotifications;