import React, { useState, useRef, useEffect } from 'react';
import { querySchemes } from '../api/client';

const EXAMPLE_QUERIES = [
  { text: 'मुझे खेती के लिए सहायता चाहिए', lang: 'Hindi' },
  { text: 'I am a 30 year old farmer from UP', lang: 'English' },
  { text: 'How to apply for Ayushman Bharat?', lang: 'English' },
  { text: 'मैं एक विकलांग महिला हूं, मेरे लिए योजना बताएं', lang: 'Hindi' },
  { text: 'SC student needs scholarship', lang: 'English' },
];

function TypingIndicator() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '6px',
      padding: '10px 14px', borderRadius: '16px 16px 16px 4px',
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-subtle)',
      width: 'fit-content',
    }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: '6px', height: '6px', borderRadius: '50%',
          background: 'var(--saffron)',
          display: 'block',
          animation: `typing-dot 1.2s ${i * 0.2}s infinite ease`,
        }} />
      ))}
      <style>{`
        @keyframes typing-dot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      gap: '10px',
      alignItems: 'flex-end',
      animation: 'fadeInUp 0.35s ease both',
    }}>
      {/* Avatar */}
      <div style={{
        width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '14px', fontWeight: 700,
        background: isUser
          ? 'linear-gradient(135deg,#FF9933,#FFB347)'
          : 'linear-gradient(135deg,#1E2638,#2A3554)',
        border: isUser
          ? '2px solid rgba(255,153,51,0.4)'
          : '2px solid rgba(255,255,255,0.08)',
      }}>
        {isUser ? '👤' : '🇮🇳'}
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: '78%',
        padding: '12px 16px',
        borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
        background: isUser
          ? 'linear-gradient(135deg, rgba(255,153,51,0.15), rgba(255,179,71,0.08))'
          : 'var(--bg-elevated)',
        border: isUser
          ? '1px solid rgba(255,153,51,0.25)'
          : '1px solid var(--border-subtle)',
        fontSize: '14px',
        lineHeight: 1.65,
        color: 'var(--text-primary)',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}>
        {msg.content}
        {msg.language && msg.language !== 'en' && (
          <span style={{
            display: 'block', marginTop: '6px',
            fontSize: '10px', color: 'var(--text-muted)',
          }}>
            🌐 Detected: {msg.language.toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ChatInterface({ onResult, loading, setLoading }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'नमस्ते! 🙏 I\'m your AI Citizen Copilot.\n\nI help Indian citizens discover government welfare schemes you\'re eligible for — in your language!\n\nTell me about yourself: your age, occupation, state, or ask about any specific scheme.',
    }
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const query = (text || input).trim();
    if (!query || loading) return;

    setInput('');
    const userMsg = { role: 'user', content: query };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const result = await querySchemes(query);
      const aiMsg = {
        role: 'assistant',
        content: result.response,
        language: result.language,
      };
      setMessages(prev => [...prev, aiMsg]);
      onResult(result);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ Error: ${err.message}\n\nPlease make sure the backend is running and your API keys are configured in the .env file.`,
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      overflow: 'hidden', background: 'var(--bg-base)',
    }}>
      {/* Messages */}
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '24px 20px',
        display: 'flex', flexDirection: 'column', gap: '16px',
      }}>
        {messages.map((msg, i) => (
          <Message key={i} msg={msg} />
        ))}
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'flex-end' }}>
            <div style={{
              width: '30px', height: '30px', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '14px',
              background: 'linear-gradient(135deg,#1E2638,#2A3554)',
              border: '2px solid rgba(255,255,255,0.08)',
            }}>🇮🇳</div>
            <TypingIndicator />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Example queries */}
      {messages.length === 1 && (
        <div style={{
          padding: '0 20px 12px',
          display: 'flex', gap: '8px', flexWrap: 'wrap',
        }}>
          {EXAMPLE_QUERIES.map((ex, i) => (
            <button
              key={i}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '11px' }}
              onClick={() => sendMessage(ex.text)}
            >
              {ex.text}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div style={{
        padding: '12px 20px 16px',
        borderTop: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface)',
        display: 'flex', gap: '10px', alignItems: 'flex-end',
      }}>
        <textarea
          ref={inputRef}
          id="chat-input"
          rows={1}
          value={input}
          onChange={e => {
            setInput(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
          }}
          onKeyDown={handleKey}
          placeholder="अपना सवाल पूछें... / Ask about any scheme..."
          disabled={loading}
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: '12px',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-primary)',
            fontSize: '14px',
            fontFamily: 'var(--font-sans)',
            resize: 'none',
            outline: 'none',
            lineHeight: 1.5,
            transition: 'border-color 0.2s',
            minHeight: '42px',
            maxHeight: '120px',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(255,153,51,0.4)'}
          onBlur={e => e.target.style.borderColor = 'var(--border-subtle)'}
        />
        <button
          id="send-btn"
          className="btn btn-primary"
          style={{ height: '42px', padding: '0 18px', flexShrink: 0 }}
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
        >
          {loading ? (
            <span style={{
              width: '14px', height: '14px', borderRadius: '50%',
              border: '2px solid rgba(0,0,0,0.3)',
              borderTopColor: '#1A0A00',
              display: 'inline-block',
              animation: 'spin 0.7s linear infinite',
            }} />
          ) : '➤'}
        </button>
      </div>
    </div>
  );
}
