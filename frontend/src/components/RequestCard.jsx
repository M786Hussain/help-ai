import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const urgencyColors = {
  Critical: '#ef4444',
  High: '#f97316',
  Medium: '#eab308',
  Low: '#22c55e',
};

const RequestCard = ({ request, onUpdate }) => {
  const { user, token } = useAuth();
  const API = import.meta.env.VITE_API_URL;

  const offerHelp = async () => {
    if (!user) return toast.error('Please login first');
    try {
      await axios.put(`${API}/requests/${request._id}/help`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('You offered to help!');
      if (onUpdate) onUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const markSolved = async () => {
    try {
      await axios.put(`${API}/requests/${request._id}/solve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Marked as solved! +10 trust score');
      if (onUpdate) onUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="request-card">
      <div className="card-header">
        <span className="category-badge">{request.category}</span>
        <span className="urgency-badge" style={{ background: urgencyColors[request.urgency] }}>
          {request.urgency}
        </span>
        <span className={`status-badge status-${request.status}`}>{request.status}</span>
      </div>
      <h3 className="card-title">{request.title}</h3>
      <p className="card-desc">{request.description}</p>
      <div className="card-tags">
        {request.tags?.map(tag => <span key={tag} className="tag">#{tag}</span>)}
      </div>
      <div className="card-footer">
        <div className="author-info">
          <span className="author-name">👤 {request.author?.name}</span>
          <span className="trust">⭐ {request.author?.trustScore}</span>
        </div>
        <div className="card-actions">
          {user && request.status !== 'solved' && request.author?._id !== user?._id && (
            <button onClick={offerHelp} className="btn-help">Offer Help</button>
          )}
          {user && request.author?._id === user?._id && request.status !== 'solved' && (
            <button onClick={markSolved} className="btn-solve">Mark Solved</button>
          )}
        </div>
      </div>
      <div className="helpers-count">
        🤝 {request.helpers?.length || 0} helpers
      </div>
    </div>
  );
};

export default RequestCard;