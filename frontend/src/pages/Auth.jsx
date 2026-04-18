import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'both' });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password, form.role);
      }
      toast.success('Welcome to HelpHub AI!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div className="page auth-page">
      <Navbar />
      <div className="auth-container">
        <div className="auth-left">
          <h1>Enter the support network.</h1>
          <ul>
            <li>✅ Role-based entry for Need Help, Can Help, or Both</li>
            <li>✅ Direct path into dashboard, requests, AI Center, and community feed</li>
            <li>✅ Persistent session with JWT authentication</li>
          </ul>
        </div>
        <div className="auth-card">
          <div className="auth-tabs">
            <button className={isLogin ? 'active' : ''} onClick={() => setIsLogin(true)}>Login</button>
            <button className={!isLogin ? 'active' : ''} onClick={() => setIsLogin(false)}>Signup</button>
          </div>
          {!isLogin && (
            <input className="auth-input" placeholder="Full Name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
          )}
          <input className="auth-input" type="email" placeholder="Email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} />
          <input className="auth-input" type="password" placeholder="Password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} />
          {!isLogin && (
            <select className="auth-select" value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="need_help">Need Help</option>
              <option value="can_help">Can Help</option>
              <option value="both">Both</option>
            </select>
          )}
          <button className="btn-primary full-width" onClick={handleSubmit}>
            Continue to dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;