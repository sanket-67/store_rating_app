import { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = ({ user, logout }) => {
  const [stats, setStats] = useState({ users: 0, stores: 0, ratings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  // New user form
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user'
  });

  // New store form
  const [newStore, setNewStore] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, usersRes, storesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/dashboard', { headers }),
        axios.get('http://localhost:5000/api/users', { headers }),
        axios.get('http://localhost:5000/api/stores', { headers })
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
      setStores(storesRes.data);
    } catch (error) {
      console.log('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (e) => {
    e.preventDefault();
    
    if (newUser.name.length < 20 || newUser.name.length > 60) {
      alert('Name must be 20-60 characters');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/users', newUser, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('User created successfully!');
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating user');
    }
  };

  const createStore = async (e) => {
    e.preventDefault();
    
    if (newStore.name.length < 20 || newStore.name.length > 60) {
      alert('Store name must be 20-60 characters');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/stores', newStore, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Store created successfully!');
      setNewStore({ name: '', email: '', address: '', ownerId: '' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating store');
    }
  };

  const storeOwners = users.filter(u => u.role === 'store_owner');

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Admin Dashboard</h1>
          <p className="dashboard-welcome">Welcome, {user.name}</p>
        </div>
        <button 
          onClick={logout}
          className="logout-button"
        >
          Logout
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        {['dashboard', 'users', 'stores'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`tab-button ${activeTab === tab ? 'active' : ''}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div className="stats-grid">
          <div className="stat-card users">
            <h3 className="stat-card-title">Total Users</h3>
            <p className="stat-card-value">{stats.users}</p>
          </div>
          <div className="stat-card stores">
            <h3 className="stat-card-title">Total Stores</h3>
            <p className="stat-card-value">{stats.stores}</p>
          </div>
          <div className="stat-card ratings">
            <h3 className="stat-card-title">Total Ratings</h3>
            <p className="stat-card-value">{stats.ratings}</p>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="content-grid">
          {/* Create User Form */}
          <div className="content-section">
            <h3 className="section-title">Create New User</h3>
            <form onSubmit={createUser} className="form-container">
              <div className="form-group">
                <label className="form-label">Name:</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email:</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password:</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Address:</label>
                <textarea
                  value={newUser.address}
                  onChange={(e) => setNewUser({...newUser, address: e.target.value})}
                  required
                  className="form-textarea"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role:</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="form-select"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
              <button type="submit" className="submit-button create-user">
                Create User
              </button>
            </form>
          </div>

          {/* Users List */}
          <div className="content-section">
            <h3 className="section-title">All Users</h3>
            <div className="list-container">
              {users.map(user => (
                <div key={user.id} className="list-item">
                  <h4 className="item-name">{user.name}</h4>
                  <p className="item-detail">{user.email}</p>
                  <p className="item-detail">{user.address}</p>
                  <span className={`role-badge ${user.role}`}>
                    {user.role.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stores Tab */}
      {activeTab === 'stores' && (
        <div className="content-grid">
          {/* Create Store Form */}
          <div className="content-section">
            <h3 className="section-title">Create New Store</h3>
            <form onSubmit={createStore} className="form-container">
              <div className="form-group">
                <label className="form-label">Store Name:</label>
                <input
                  type="text"
                  value={newStore.name}
                  onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email:</label>
                <input
                  type="email"
                  value={newStore.email}
                  onChange={(e) => setNewStore({...newStore, email: e.target.value})}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Address:</label>
                <textarea
                  value={newStore.address}
                  onChange={(e) => setNewStore({...newStore, address: e.target.value})}
                  required
                  className="form-textarea"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Store Owner:</label>
                <select
                  value={newStore.ownerId}
                  onChange={(e) => setNewStore({...newStore, ownerId: e.target.value})}
                  required
                  className="form-select"
                >
                  <option value="">Select Owner</option>
                  {storeOwners.map(owner => (
                    <option key={owner.id} value={owner.id}>{owner.name} ({owner.email})</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="submit-button create-store">
                Create Store
              </button>
            </form>
          </div>

          {/* Stores List */}
          <div className="content-section">
            <h3 className="section-title">All Stores</h3>
            <div className="list-container">
              {stores.map(store => (
                <div key={store.id} className="list-item">
                  <h4 className="item-name">{store.name}</h4>
                  <p className="item-detail">{store.email}</p>
                  <p className="item-detail">{store.address}</p>
                  <p className="item-rating">
                    <strong>Rating:</strong> {store.rating ? store.rating.toFixed(1) : '0.0'} / 5
                  </p>
                  {store.User && (
                    <p className="owner-info">
                      Owner: {store.User.name}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
