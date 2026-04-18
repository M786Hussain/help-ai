import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import RequestCard from '../components/RequestCard';

const Home = () => {
  const [stats, setStats] = useState({ members: 0, requests: 0, solved: 0 });
  const [featured, setFeatured] = useState([]);
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    axios.get(`${API}/users/stats`).then(res => {
      setStats(s => ({ ...s, members: res.data.totalUsers }));
    });
    axios.get(`${API}/requests`).then(res => {
      const all = res.data;
      const solved = all.filter(r => r.status === 'solved').length;
      setStats(s => ({ ...s, requests: all.length, solved }));
      setFeatured(all.slice(0, 3));
    });
  }, []);

  return (
    <div className="page home-page">
      <Navbar />
      <div className="hero-badge">SMIT Grand Coding Night 2026</div>
      <section className="hero">
        <h1>Find help faster.<br />Become help that matters.</h1>
        <p>HelpHub AI is a community-powered support network for students, mentors, creators, and builders. Ask for help, offer help, track impact, and let AI surface smarter matches.</p>
        <div className="hero-btns">
          <Link to="/dashboard" className="btn-primary">Open product demo</Link>
          <Link to="/create-request" className="btn-secondary">Post a request</Link>
        </div>
      </section>
      <section className="stats-row">
        <div className="stat-box"><h2>{stats.members}</h2><p>Members</p><small>Students, mentors, and helpers in the loop.</small></div>
        <div className="stat-box"><h2>{stats.requests}</h2><p>Requests</p><small>Support posts shared across learning journeys.</small></div>
        <div className="stat-box"><h2>{stats.solved}</h2><p>Solved</p><small>Problems resolved through fast community action.</small></div>
      </section>
      <section className="features-section">
        <h2>More than a form. More like an ecosystem.</h2>
        <p>A polished multi-page experience with AI summaries, trust scores, contribution signals, notifications, and leaderboard momentum.</p>
        <div className="features-grid">
          <div className="feature-card"><h3>🤖 AI request intelligence</h3><p>Auto-categorization, urgency detection, tags, rewrite suggestions, and trend snapshots.</p></div>
          <div className="feature-card"><h3>🏆 Community trust graph</h3><p>Badges, helper rankings, trust score boosts, and visible contribution history.</p></div>
        </div>
      </section>
      <section className="featured-requests">
        <h2>Community problems currently in motion</h2>
        <div className="requests-grid">
          {featured.map(r => <RequestCard key={r._id} request={r} />)}
        </div>
        <Link to="/explore" className="btn-primary">View full feed</Link>
      </section>
      <footer className="footer"><p>HelpHub AI — Community Support Platform</p></footer>
    </div>
  );
};

export default Home;