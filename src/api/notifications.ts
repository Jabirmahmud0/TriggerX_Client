const API_BASE_URL = 'http://localhost:3002/api';

export interface Notification {
  id: string;
  userId: string | null;
  userName?: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success' | 'system';
  isRead: boolean;
  deleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetNotificationsResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export const getNotifications = async (
  token: string,
  params?: {
    page?: number;
    limit?: number;
    read?: boolean;
  }
): Promise<GetNotificationsResponse> => {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.read !== undefined) searchParams.append('read', params.read.toString());

  const response = await fetch(`${API_BASE_URL}/notifications?${searchParams}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch notifications: ${response.status} ${errorText}`);
  }

  return response.json();
};

export const markAsRead = async (
  token: string,
  notificationId: string
): Promise<Notification> => {
  const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to mark notification as read: ${response.status} ${errorText}`);
  }

  return response.json();
};

export const markAllAsRead = async (token: string): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to mark all notifications as read: ${response.status} ${errorText}`);
  }

  return response.json();
};

export const deleteNotification = async (
  token: string,
  notificationId: string
): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to delete notification: ${response.status} ${errorText}`);
  }

  return response.json();
};

// Admin APIs
export const createNotification = async (
  token: string,
  data: {
    title: string;
    message: string;
    type?: 'info' | 'warning' | 'error' | 'success' | 'system';
    target: 'all' | 'user';
    userId?: string;
  }
): Promise<Notification> => {
  console.log('Creating notification with token:', token.substring(0, 20) + '...');
  // Ensure token is properly formatted
  const formattedToken = token.trim();
  
  const response = await fetch(`${API_BASE_URL}/admin/notifications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${formattedToken}`,
    },
    body: JSON.stringify(data),
  });

  console.log('Create notification response status:', response.status);
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Create notification error response:', errorText);
    throw new Error(`Failed to create notification: ${response.status} ${errorText}`);
  }

  return response.json();
};

// Add soft delete function for admins
export const adminDeleteNotification = async (
  token: string,
  notificationId: string
): Promise<{ message: string }> => {
  console.log('Deleting notification with token:', token.substring(0, 20) + '...');
  const response = await fetch(`${API_BASE_URL}/admin/notifications/${notificationId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  console.log('Delete notification response status:', response.status);
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Delete notification error response:', errorText);
    throw new Error(`Failed to delete notification: ${response.status} ${errorText}`);
  }

  return response.json();
};

// Add hard delete function for admins
export const adminHardDeleteNotification = async (
  token: string,
  notificationId: string
): Promise<{ message: string }> => {
  console.log('Hard deleting notification with token:', token.substring(0, 20) + '...');
  const response = await fetch(`${API_BASE_URL}/admin/notifications/${notificationId}/hard`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  console.log('Hard delete notification response status:', response.status);
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Hard delete notification error response:', errorText);
    throw new Error(`Failed to permanently delete notification: ${response.status} ${errorText}`);
  }

  return response.json();
};

export const getUsers = async (token: string): Promise<any[]> => {
  console.log('Getting users with token:', token.substring(0, 20) + '...');
  // Ensure token is properly formatted
  const formattedToken = token.trim();
  
  const response = await fetch(`${API_BASE_URL}/admin/users`, {
    headers: {
      'Authorization': `Bearer ${formattedToken}`,
    },
  });

  console.log('Get users response status:', response.status);
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Get users error response:', errorText);
    throw new Error(`Failed to fetch users: ${response.status} ${errorText}`);
  }

  return response.json();
};

export const getNotificationHistory = async (
  token: string,
  params?: {
    page?: number;
    limit?: number;
  }
): Promise<GetNotificationsResponse> => {
  console.log('Getting notification history with token:', token.substring(0, 20) + '...');
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());

  const response = await fetch(`${API_BASE_URL}/admin/notifications/history?${searchParams}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  console.log('Get notification history response status:', response.status);
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Get notification history error response:', errorText);
    throw new Error(`Failed to fetch notification history: ${response.status} ${errorText}`);
  }

  return response.json();
};