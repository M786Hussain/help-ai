import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CreateRequest = () => {
  const [form, setForm] = useState({ title: '', description: '', category: 'Web Development', urgency: 'Medium', tags: '' });
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL;

  const applyAI = async () => {
    if (!form.title && !form.description) {
      return toast.error('Please enter title or description first');
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/ai/suggest`,
        { title: form.title, description: form.description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const s = res.data;
      setAiSuggestion(s);
      setForm(f => ({
        ...f,
        category: s.category || f.category,
        urgency: s.urgency || f.urgency,
        tags: Array.isArray(s.tags) ? s.tags.join(', ') : (s.tags || f.tags),
      }));
      toast.success('AI suggestions applied!');
    } catch (err) {
      console.error(err);
      toast.error('AI service error. Check Gemini API key.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.title || !form.description) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      await axios.post(`${API}/requests`, { ...form, tags }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Request published!');
      navigate('/explore');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating request');
    }
    setLoading(false);
  };

  return (
    <div className="page create-page">
      <Navbar />
      <div className="page-header">
        <h1>Turn a rough problem into a clear help request.</h1>
        <p>Use built-in AI suggestions for category, urgency, tags, and a stronger description rewrite.</p>
      </div>
      <div className="create-layout">
        <div className="create-form">
          <input className="form-input" placeholder="Title" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} />
          <textarea className="form-textarea" placeholder="Description" rows={5} value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} />
          <input className="form-input" placeholder="Tags (comma separated)" value={form.tags}
            onChange={e => setForm({ ...form, tags: e.target.value })} />
          <select className="form-select" value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}>
            {['Web Development', 'Design', 'Career', 'Academics', 'Content', 'Community'].map(c =>
              <option key={c}>{c}</option>)}
          </select>
          <select className="form-select" value={form.urgency}
            onChange={e => setForm({ ...form, urgency: e.target.value })}>
            {['Critical', 'High', 'Medium', 'Low'].map(u => <option key={u}>{u}</option>)}
          </select>
          <div className="form-actions">
            <button className="btn-secondary" onClick={applyAI} disabled={loading}>
              {loading ? 'AI Thinking...' : 'Apply AI suggestions'}
            </button>
            <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Publishing...' : 'Publish request'}
            </button>
          </div>
        </div>
        <div className="ai-panel">
          <h3>🤖 Smart request guidance</h3>
          {aiSuggestion ? (
            <div className="ai-suggestion">
              <p><strong>Suggested urgency:</strong> {aiSuggestion.urgency}</p>
              <p><strong>Suggested tags:</strong> {Array.isArray(aiSuggestion.tags) ? aiSuggestion.tags.join(', ') : aiSuggestion.tags}</p>
              <p><strong>Rewrite:</strong> {aiSuggestion.rewrite || 'No rewrite available'}</p>
            </div>
          ) : (
            <p>Fill in your title and description, then click "Apply AI suggestions" to get smart recommendations.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateRequest;
