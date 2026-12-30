import React, { useState } from 'react';
import { AdminLogin } from './components';
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import API_BASE_URL from './services/api.js';

function App() {
  const [admin, setAdmin] = useState(null);
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (credentials) => {
    try {
      setLoading(true);
      setLoginError('');

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Login failed');
      }

      localStorage.setItem('ecs_admin_token', result.token);
      setAdmin({ ...result.admin, token: result.token });
    } catch (error) {
      setLoginError(error.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ecs_admin_token');
    setAdmin(null);
  };

  if (!admin) {
    return (
      <>
        <AdminLogin onLogin={handleLogin} />
        {loginError && (
          <p role="alert" style={{ textAlign: 'center', color: 'red' }}>
            {loginError}
          </p>
        )}
        {loading && <p style={{ textAlign: 'center' }}>Logging in...</p>}
      </>
    );
  }

  return (
    <Dashboard
      adminEmail={admin.email}
      token={admin.token}
      onLogout={handleLogout}
    />
  );
}

export default App;


