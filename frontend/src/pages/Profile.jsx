import { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, token } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    skills: user?.skills?.join(', ') || '',
    location: user?.location || '',
    role: user?.role || 'both',
  });
  const API = import.meta.env.VITE_API_URL;

  const getBadge = (score) => {
    if (score >= 500) return '👑 Legend';
    if (score >= 200) return '💎 Elite Mentor';
    if (score >= 100) return '🔥 Active Helper';
    if (score >= 50) return '⭐ Rising Star';
    return '🌱 Newcomer';
  };

  const handleUpdate = async () => {
    try {
      const skills = form.skills.split(',').map(s => s.trim()).filter(Boolean);
      await axios.put(`${API}/users/profile/update`, { ...form, skills }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Update failed');
    }
  };

  return (
    <div className="page profile-page">
      <Navbar />
      <div className="profile-layout">
        <div className="profile-card">
          <div className="profile-avatar">👤</div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          <div className="profile-badge">{getBadge(user?.trustScore)}</div>
          <div className="profile-stats">
            <div><h3>{user?.trustScore}</h3><p>Trust Score</p></div>
            <div><h3>{user?.solvedCount}</h3><p>Solved</p></div>
            <div><h3>{user?.helpingCount}</h3><p>Helped</p></div>
          </div>
        </div>
        <div className="profile-edit">
          <h3>Edit Profile</h3>
          <input className="form-input" placeholder="Full Name" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="form-input" placeholder="Skills (comma separated)" value={form.skills}
            onChange={e => setForm({ ...form, skills: e.target.value })} />
          <input className="form-input" placeholder="Location" value={form.location}
            onChange={e => setForm({ ...form, location: e.target.value })} />
          <select className="form-select" value={form.role}
            onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="need_help">Need Help</option>
            <option value="can_help">Can Help</option>
            <option value="both">Both</option>
          </select>
          <button className="btn-primary" onClick={handleUpdate}>Update Profile</button>
        </div>
      </div>
    </div>
  );
};

export default Profile;