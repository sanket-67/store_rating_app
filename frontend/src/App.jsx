import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import OwnerDashboard from './components/OwnerDashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={user ? <Navigate to={getDashboardPath(user.role)} /> : <Login setUser={setUser} />} 
          />
          <Route 
            path="/signup" 
            element={user ? <Navigate to={getDashboardPath(user.role)} /> : <Signup setUser={setUser} />} 
          />
          <Route 
            path="/dashboard" 
            element={user && user.role === 'user' ? <Dashboard user={user} logout={logout} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin" 
            element={user && user.role === 'admin' ? <AdminDashboard user={user} logout={logout} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/owner" 
            element={user && user.role === 'store_owner' ? <OwnerDashboard user={user} logout={logout} /> : <Navigate to="/login" />} 
          />
          <Route path="/" element={<Navigate to={user ? getDashboardPath(user.role) : "/login"} />} />
        </Routes>
      </div>
    </Router>
  );
}

const getDashboardPath = (role) => {
  if (role === 'admin') return '/admin';
  if (role === 'store_owner') return '/owner';
  return '/dashboard';
};

export default App;
