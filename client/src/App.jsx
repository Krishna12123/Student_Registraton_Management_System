import React, { useState } from 'react';
import { AdminLogin } from './components';
import Dashboard from './pages/Dashboard/Dashboard.jsx';

function App() {
  const [admin, setAdmin] = useState(null);

  if (!admin) {
    return <AdminLogin onLogin={(credentials) => setAdmin(credentials)} />;
  }

  return <Dashboard adminEmail={admin.email} onLogout={() => setAdmin(null)} />;
}

export default App;
