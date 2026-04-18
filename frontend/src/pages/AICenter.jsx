import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

// ─── Chatbot Component ────────────────────────────────────────
const AIChatbot = ({ token }) => {
  const [messages, setMessages] = useState([
    { role: 'model', text: '👋 Hi! I am HelpHub AI Assistant. Ask me anything about the platform, your tech problems, career advice, or how to get help faster!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', text: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      // Build history excluding the last user message (we send it as message)
      const history = newMessages.slice(0, -1).map(m => ({
        role: m.role === 'model' ? 'model' : 'user',
        text: m.text,
      }));

      const res = await axios.post(
        `${API}/ai/chat`,
        { message: input, history },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages(prev => [...prev, { role: 'model', text: res.data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'model',
        text: '❌ Sorry, AI service is unavailable right now. Please check your Gemini API key.'
      }]);
    }
    setLoading(false);
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <span className="ai-avatar">🤖</span>
        <div>
          <h3>HelpHub AI Assistant</h3>
          <p className="ai-status">● Online — Powered by Gemini</p>
        </div>
      </div>

      <div className="chatbot-messages">
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble-ai ${m.role === 'user' ? 'user-bubble' : 'ai-bubble'}`}>
            {m.role === 'model' && <span className="bubble-avatar">🤖</span>}
            <div className="bubble-text">
              {m.text.split('\n').map((line, j) => (
                <p key={j}>{line}</p>
              ))}
            </div>
            {m.role === 'user' && <span className="bubble-avatar">👤</span>}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble-ai ai-bubble">
            <span className="bubble-avatar">🤖</span>
            <div className="bubble-text typing-indicator">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chatbot-input-row">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Ask me anything..."
          className="chat-text-input"
          disabled={loading}
        />
        <button className="btn-send" onClick={sendMessage} disabled={loading}>
          {loading ? '...' : '➤'}
        </button>
      </div>

      <div className="quick-prompts">
        {['How do I get help faster?', 'What is a trust score?', 'Help me with React error', 'Career advice for developers'].map(q => (
          <button key={q} className="quick-prompt-btn" onClick={() => { setInput(q); }}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
};

// ─── Main AI Center Page ──────────────────────────────────────
const AICenter = () => {
  const { token } = useAuth();
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('insights');

  useEffect(() => {
    const fetchInsights = async () => {
      setInsightsLoading(true);
      try {
        const res = await axios.get(`${API}/ai/insights`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInsights(res.data);
      } catch (err) {
        console.error('Insights error:', err.message);
        setInsights({ error: 'Could not load AI insights. Check your Gemini API key.' });
      }
      setInsightsLoading(false);
    };
    fetchInsights();
  }, []);

  return (
    <div className="page ai-center-page">
      <Navbar />
      <div className="page-header">
        <h1>🤖 See what the platform intelligence is noticing.</h1>
        <p>AI-powered insights, trend analysis, recommendations, and your personal AI assistant — all in one place.</p>
      </div>

      {/* Tabs */}
      <div className="ai-tabs">
        <button className={activeTab === 'insights' ? 'ai-tab active' : 'ai-tab'} onClick={() => setActiveTab('insights')}>
          📊 Platform Insights
        </button>
        <button className={activeTab === 'chat' ? 'ai-tab active' : 'ai-tab'} onClick={() => setActiveTab('chat')}>
          💬 AI Chatbot
        </button>
      </div>

      {/* INSIGHTS TAB */}
      {activeTab === 'insights' && (
        <div className="ai-insights-section">
          {insightsLoading ? (
            <div className="ai-loading">
              <div className="ai-spinner"></div>
              <p>Gemini is analyzing your community data...</p>
            </div>
          ) : insights?.error ? (
            <div className="ai-error">{insights.error}</div>
          ) : (
            <>
              {/* Alert */}
              {insights.alert && (
                <div className="ai-alert">
                  ⚠️ {insights.alert}
                </div>
              )}

              {/* Summary */}
              <div className="ai-summary-card">
                <h3>🧠 AI Platform Summary</h3>
                <p>{insights.summary}</p>
              </div>

              {/* Stats Row */}
              <div className="ai-stats-row">
                <div className="ai-stat">
                  <h2>{insights.totalRequests}</h2>
                  <p>Total Requests</p>
                </div>
                <div className="ai-stat">
                  <h2 style={{ color: '#ef4444' }}>{insights.urgentCount}</h2>
                  <p>Urgent (Critical + High)</p>
                </div>
                <div className="ai-stat">
                  <h2 style={{ color: '#a78bfa' }}>{insights.topCategory}</h2>
                  <p>Trending Category</p>
                </div>
              </div>

              {/* Trends & Recommendations */}
              <div className="ai-two-col">
                <div className="ai-card">
                  <h3>📈 Detected Trends</h3>
                  <ul className="ai-list">
                    {insights.trends?.map((t, i) => (
                      <li key={i}>
                        <span className="trend-dot"></span> {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="ai-card">
                  <h3>💡 AI Recommendations</h3>
                  <ul className="ai-list">
                    {insights.recommendations?.map((r, i) => (
                      <li key={i}>
                        <span className="rec-dot"></span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Category Breakdown */}
              <div className="ai-card">
                <h3>📊 Category Breakdown</h3>
                <div className="cat-breakdown">
                  {Object.entries(insights.categoryBreakdown || {}).map(([cat, count]) => {
                    const total = Object.values(insights.categoryBreakdown).reduce((a, b) => a + b, 0);
                    const pct = total ? Math.round((count / total) * 100) : 0;
                    return (
                      <div key={cat} className="cat-row">
                        <span className="cat-name">{cat}</span>
                        <div className="cat-bar-wrap">
                          <div className="cat-bar-fill" style={{ width: `${pct}%` }}></div>
                        </div>
                        <span className="cat-count">{count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* CHAT TAB */}
      {activeTab === 'chat' && (
        <div className="chatbot-wrapper">
          <AIChatbot token={token} />
        </div>
      )}
    </div>
  );
};

export default AICenter;