import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import RequestCard from '../components/RequestCard';

const CATEGORIES = ['all', 'Web Development', 'Design', 'Career', 'Academics', 'Content', 'Community'];
const URGENCIES = ['all', 'Critical', 'High', 'Medium', 'Low'];

const Explore = () => {
  const [requests, setRequests] = useState([]);
  const [filters, setFilters] = useState({ category: 'all', urgency: 'all' });
  const API = import.meta.env.VITE_API_URL;

  const fetchRequests = async () => {
    const params = {};
    if (filters.category !== 'all') params.category = filters.category;
    if (filters.urgency !== 'all') params.urgency = filters.urgency;
    const res = await axios.get(`${API}/requests`, { params });
    setRequests(res.data);
  };

  useEffect(() => { fetchRequests(); }, [filters]);

  return (
    <div className="page explore-page">
      <Navbar />
      <div className="page-header">
        <h1>Browse help requests with filterable community context.</h1>
        <p>Filter by category, urgency, skills, and location to surface the best matches.</p>
      </div>
      <div className="explore-layout">
        <aside className="filters-panel">
          <h3>Refine the feed</h3>
          <label>Category</label>
          <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c === 'all' ? 'All categories' : c}</option>)}
          </select>
          <label>Urgency</label>
          <select value={filters.urgency} onChange={e => setFilters({ ...filters, urgency: e.target.value })}>
            {URGENCIES.map(u => <option key={u} value={u}>{u === 'all' ? 'All urgency levels' : u}</option>)}
          </select>
        </aside>
        <div className="requests-grid">
          {requests.length === 0 ? (
            <p className="empty-state">No requests found. Be the first to post!</p>
          ) : (
            requests.map(r => <RequestCard key={r._id} request={r} onUpdate={fetchRequests} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;