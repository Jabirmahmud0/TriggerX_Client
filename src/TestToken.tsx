import React, { useEffect } from 'react';
import { useAuth } from './context/AuthContext';

const TestToken: React.FC = () => {
  const { token } = useAuth();

  useEffect(() => {
    console.log('Token from context:', token);
    console.log('Token from localStorage:', localStorage.getItem('token'));
  }, [token]);

  return (
    <div>
      <h1>Token Debug</h1>
      <p>Check console for token information</p>
    </div>
  );
};

export default TestToken;