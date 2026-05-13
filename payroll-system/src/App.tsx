import React, { useState, useEffect } from 'react';
import './App.css';
import { Dashboard } from './components/Dashboard';
import { Login } from './components/Login';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('payroll_token'));
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('payroll_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (newToken: string, newUser: any) => {
    localStorage.setItem('payroll_token', newToken);
    localStorage.setItem('payroll_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('payroll_token');
    localStorage.removeItem('payroll_user');
    setToken(null);
    setUser(null);
  };

  return (
    <>
      {token && user ? (
        <Dashboard token={token} user={user} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </>
  );
}

export default App;
