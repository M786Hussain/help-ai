import { useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const Messages = () => {
  const { user } = useAuth();
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([]);

  const demoContacts = [
    { id: 1, name: 'Sarah Ahmed', role: 'Web Developer', online: true },
    { id: 2, name: 'Ali Hassan', role: 'Designer', online: false },
    { id: 3, name: 'Zara Khan', role: 'Career Coach', online: true },
  ];

  const sendMessage = () => {
    if (!message.trim()) return;
    setChat([...chat, { sender: user?.name, text: message, time: new Date().toLocaleTimeString() }]);
    setMessage('');
    setTimeout(() => {
      setChat(prev => [...prev, { sender: selected?.name, text: 'Thanks for reaching out! I\'ll be happy to help.', time: new Date().toLocaleTimeString() }]);
    }, 1000);
  };

  return (
    <div className="page messages-page">
      <Navbar />
      <div className="messages-layout">
        <div className="contacts-panel">
          <h3>Messages</h3>
          {demoContacts.map(c => (
            <div key={c.id} className={`contact-item ${selected?.id === c.id ? 'active' : ''}`}
              onClick={() => { setSelected(c); setChat([]); }}>
              <span className="contact-avatar">👤</span>
              <div>
                <strong>{c.name}</strong>
                <p>{c.role}</p>
              </div>
              {c.online && <span className="online-dot"></span>}
            </div>
          ))}
        </div>
        <div className="chat-panel">
          {selected ? (
            <>
              <div className="chat-header"><h3>{selected.name}</h3><p>{selected.role}</p></div>
              <div className="chat-messages">
                {chat.map((m, i) => (
                  <div key={i} className={`chat-bubble ${m.sender === user?.name ? 'mine' : 'theirs'}`}>
                    <p>{m.text}</p>
                    <small>{m.time}</small>
                  </div>
                ))}
              </div>
              <div className="chat-input-row">
                <input value={message} onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..." className="form-input" />
                <button className="btn-primary" onClick={sendMessage}>Send</button>
              </div>
            </>
          ) : (
            <div className="chat-empty"><p>Select a contact to start messaging</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;