import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const { token } = useAuth();
  const API = import.meta.env.VITE_API_URL;

  const fetchNotifs = async () => {
    const res = await axios.get(`${API}/notifications`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setNotifications(res.data);
  };

  const markAllRead = async () => {
    await axios.put(`${API}/notifications/read-all`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    toast.success('All marked as read');
    fetchNotifs();
  };

  useEffect(() => { fetchNotifs(); }, []);

  const typeIcon = (type) => {
    const icons = { help_offer: '🤝', request_solved: '✅', new_request: '📢', badge_earned: '🏆' };
    return icons[type] || '🔔';
  };

  return (
    <div className="page notif-page">
      <Navbar />
      <div className="page-header">
        <h1>Live community signals</h1>
        <p>Stay updated with help offers, solved requests, and community activity.</p>
        <button className="btn-secondary" onClick={markAllRead}>Mark all as read</button>
      </div>
      <div className="notif-list">
        {notifications.length === 0 ? <p className="empty-state">No notifications yet</p> :
          notifications.map(n => (
            <div key={n._id} className={`notif-card ${!n.read ? 'unread' : ''}`}>
              <span className="notif-icon">{typeIcon(n.type)}</span>
              <div className="notif-content">
                <p>{n.message}</p>
                {n.relatedRequest && <small>Re: {n.relatedRequest.title}</small>}
                <small>{new Date(n.createdAt).toLocaleString()}</small>
              </div>
              {!n.read && <span className="unread-dot"></span>}
            </div>
          ))}
      </div>
    </div>
  );
};

export default Notifications;