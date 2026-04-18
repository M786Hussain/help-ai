import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const BADGES = {
  0: '🌱 Newcomer',
  50: '⭐ Rising Star',
  100: '🔥 Active Helper',
  200: '💎 Elite Mentor',
  500: '👑 Legend',
};

const getBadge = (score) => {
  if (score >= 500) return '👑 Legend';
  if (score >= 200) return '💎 Elite Mentor';
  if (score >= 100) return '🔥 Active Helper';
  if (score >= 50) return '⭐ Rising Star';
  return '🌱 Newcomer';
};

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    axios.get(`${API}/users/leaderboard`).then(res => setLeaders(res.data));
  }, []);

  return (
    <div className="page leaderboard-page">
      <Navbar />
      <div className="page-header">
        <h1>Recognize the people who keep the community moving.</h1>
        <p>Trust score, contribution count, and badges create visible momentum for reliable helpers.</p>
      </div>
      <div className="leaderboard-layout">
        <div className="leaderboard-table">
          <h2>Rankings</h2>
          {leaders.map((user, idx) => (
            <div key={user._id} className={`leader-row ${idx < 3 ? 'top-three' : ''}`}>
              <span className="rank">#{idx + 1}</span>
              <span className="leader-avatar">👤</span>
              <div className="leader-info">
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
              <span className="leader-badge">{getBadge(user.trustScore)}</span>
              <span className="leader-score">⭐ {user.trustScore}</span>
              <span className="leader-solved">{user.solvedCount} solved</span>
            </div>
          ))}
        </div>
        <div className="badge-system">
          <h2>Trust and achievement</h2>
          {Object.entries(BADGES).map(([score, badge]) => (
            <div key={score} className="badge-item">
              <span className="badge-icon">{badge}</span>
              <span className="badge-req">Required: {score}+ trust score</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;