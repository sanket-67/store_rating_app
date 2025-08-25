import { useState, useEffect } from 'react';
import axios from 'axios';

const OwnerDashboard = ({ user, logout }) => {
  const [store, setStore] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOwnerData();
  }, []);

  const fetchOwnerData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Get owner's store
      const storeResponse = await axios.get('http://localhost:5000/api/stores', { headers });
      const ownerStore = storeResponse.data.find(s => s.ownerId === user.id);
      setStore(ownerStore);

      if (ownerStore) {
        // Get store ratings
        const ratingsResponse = await axios.get(
          `http://localhost:5000/api/ratings/store/${ownerStore.id}`, 
          { headers }
        );
        setRatings(ratingsResponse.data.ratings || []);
      }
    } catch (error) {
      console.log('Error fetching owner data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading...</div>;
  }

  if (!store) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h1>Store Owner Dashboard</h1>
        <p>No store assigned to your account. Please contact admin.</p>
        <button 
          onClick={logout}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1>Store Owner Dashboard</h1>
          <p>Welcome, {user.name}</p>
        </div>
        <button 
          onClick={logout}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>

      {/* Store Info */}
      <div style={{ 
        border: '1px solid #ddd', 
        padding: '20px', 
        borderRadius: '8px', 
        marginBottom: '30px',
        backgroundColor: 'white'
      }}>
        <h2>Your Store: {store.name}</h2>
        <p><strong>Email:</strong> {store.email}</p>
        <p><strong>Address:</strong> {store.address}</p>
        <div style={{ display: 'flex', gap: '20px', marginTop: '15px' }}>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#e3f2fd', 
            borderRadius: '8px', 
            textAlign: 'center',
            flex: 1
          }}>
            <h3>Average Rating</h3>
            <p style={{ fontSize: '2em', color: '#1976d2', margin: '0' }}>
              {store.rating ? store.rating.toFixed(1) : '0.0'} / 5
            </p>
          </div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#e8f5e8', 
            borderRadius: '8px', 
            textAlign: 'center',
            flex: 1
          }}>
            <h3>Total Ratings</h3>
            <p style={{ fontSize: '2em', color: '#388e3c', margin: '0' }}>
              {ratings.length}
            </p>
          </div>
        </div>
      </div>

      {/* Ratings List */}
      <div>
        <h2>Customer Ratings</h2>
        {ratings.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            backgroundColor: '#f8f9fa'
          }}>
            <p>No ratings yet for your store.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '15px' }}>
            {ratings.map(rating => (
              <div key={rating.id} style={{ 
                border: '1px solid #ddd', 
                padding: '15px', 
                borderRadius: '8px',
                backgroundColor: 'white'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0' }}>
                      {rating.User ? rating.User.name : 'Anonymous User'}
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ 
                        backgroundColor: getRatingColor(rating.rating), 
                        color: 'white', 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        fontSize: '14px'
                      }}>
                        {rating.rating} / 5
                      </span>
                      <span style={{ color: '#666', fontSize: '14px' }}>
                        {new Date(rating.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                {rating.comment && (
                  <p style={{ marginTop: '10px', fontStyle: 'italic', color: '#555' }}>
                    "{rating.comment}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const getRatingColor = (rating) => {
  if (rating >= 4) return '#28a745';
  if (rating >= 3) return '#ffc107';
  return '#dc3545';
};

export default OwnerDashboard;
