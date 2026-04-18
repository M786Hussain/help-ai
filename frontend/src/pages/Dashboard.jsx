import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RequestCard from '../components/RequestCard';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ open: 0, helping: 0, trend: 0 });
  const API = import.meta.env.VITE_API_URL;

  const fetchData = async () => {
    const [reqRes, notifRes] = await Promise.all([
      axios.get(`${API}/requests`),
      axios.get(`${API}/notifications`, { headers: { Authorization: `Bearer ${token}` } })
    ]);
    const all = reqRes.data;
    setRequests(all.slice(0, 6));
    setNotifications(notifRes.data.slice(0, 5));
    const open = all.filter(r => r.status === 'open').length;
    const helping = all.filter(r => r.helpers?.some(h => h._id === user?._id)).length;
    const critical = all.filter(r => r.urgency === 'Critical').length;
    setStats({ open, helping, trend: critical });
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <div className="page dashboard-page">
      <Navbar />
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}.</h1>
        <p>Your command center for requests, AI insights, helper momentum, and live community activity.</p>
      </div>
      <div className="stats-row">
        <div className="stat-box"><h2>{user?.trustScore}</h2><p>Trust score</p><small>Driven by solved requests and consistent support.</small></div>
        <div className="stat-box"><h2>{stats.helping}</h2><p>Helping</p><small>Requests where you are listed as a helper.</small></div>
        <div className="stat-box"><h2>{stats.open}</h2><p>Open requests</p><small>Community requests currently active.</small></div>
        <div className="stat-box"><h2>{stats.trend}</h2><p>AI pulse</p><small>Critical trend count in latest activity.</small></div>
      </div>
      <div className="dashboard-grid">
        <div className="dash-section">
          <h2>What the community needs right now</h2>
          <div className="requests-grid">
            {requests.map(r => <RequestCard key={r._id} request={r} onUpdate={fetchData} />)}
          </div>
          <Link to="/explore" className="btn-secondary">Go to feed</Link>
        </div>
        <div className="dash-sidebar">
          <div className="sidebar-card">
            <h3>Latest updates</h3>
            {notifications.map(n => (
              <div key={n._id} className={`notif-item ${!n.read ? 'unread' : ''}`}>
                <p>{n.message}</p>
                <small>{new Date(n.createdAt).toLocaleDateString()}</small>
              </div>
            ))}
            <Link to="/notifications">View all</Link>
          </div>
          <div className="sidebar-card">
            <h3>Suggested actions</h3>
            <p>🤖 Browse {stats.open} open requests and offer your expertise</p>
            <p>🏆 Your trust score: <strong>{user?.trustScore}</strong></p>
            <Link to="/ai-center" className="btn-secondary">Open AI Center</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;