import React, { useState } from 'react';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import UserProfilePanel from './components/UserProfilePanel';
import RecommendationPanel from './components/RecommendationPanel';

export default function App() {
  const [schemes, setSchemes] = useState([]);
  const [profile, setProfile] = useState({});
  const [intent, setIntent] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatKey, setChatKey] = useState(0);

  const handleResult = (result) => {
    setSchemes(result.schemes || []);
    setProfile(result.profile || {});
    setIntent(result.intent || '');
  };

  const handleNewChat = () => {
    setChatKey(k => k + 1);
    setSchemes([]);
    setProfile({});
    setIntent('');
  };

  return (
    <div className="app-layout">
      <Header onNewChat={handleNewChat} />

      <div className="app-body">
        {/* Chat — main area */}
        <div className="main-panel">
          <ChatInterface
            key={chatKey}
            onResult={handleResult}
            loading={loading}
            setLoading={setLoading}
          />
        </div>

        {/* Side panel */}
        <aside className="side-panel">
          <UserProfilePanel profile={profile} />

          <div style={{
            height: '1px',
            background: 'var(--border-subtle)',
            margin: '4px 0',
          }} />

          <RecommendationPanel
            schemes={schemes}
            intent={intent}
            loading={loading}
          />
        </aside>
      </div>
    </div>
  );
}
