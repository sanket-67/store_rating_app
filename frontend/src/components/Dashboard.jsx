import { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ user, logout }) => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/stores');
      setStores(response.data);
    } catch (error) {
      console.log('Error fetching stores:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitRating = async (storeId, rating) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/ratings', 
        { storeId, rating },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Rating submitted successfully!');
      fetchStores(); // Refresh stores to show updated rating
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting rating');
    }
  };

  const filteredStores = stores.filter(store => 
    store.name.toLowerCase().includes(search.toLowerCase()) ||
    store.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="user-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="welcome-section">
          <h1>Welcome, {user.name}!</h1>
          <p>Find and rate stores</p>
        </div>
        <button 
          onClick={logout}
          className="logout-button"
        >
          Logout
        </button>
      </div>

      {/* Search */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Search stores by name or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Stores List */}
      {loading ? (
        <div className="loading-container">Loading stores...</div>
      ) : (
        <div className="stores-grid">
          {filteredStores.map(store => (
            <div key={store.id} className="store-card">
              <h3 className="store-name">{store.name}</h3>
              <p className="store-detail"><strong>Address:</strong> {store.address}</p>
              <p className="store-detail"><strong>Email:</strong> {store.email}</p>
              <div className="store-rating">
                <strong>Average Rating:</strong> {store.rating ? store.rating.toFixed(1) : 'No ratings yet'} / 5 ⭐
              </div>
              
              <div className="rating-section">
                <p className="rating-label">Rate this store:</p>
                <div className="rating-buttons">
                  {[1, 2, 3, 4, 5].map(rating => (
                    <button
                      key={rating}
                      onClick={() => submitRating(store.id, rating)}
                      className="rating-button"
                      title={`Rate ${rating} star${rating > 1 ? 's' : ''}`}
                    >
                      {rating} ⭐
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredStores.length === 0 && !loading && (
        <div className="no-stores">
          <div className="no-stores-icon">🏪</div>
          <p>No stores found matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
