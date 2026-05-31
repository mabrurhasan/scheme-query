import React from 'react';
import SchemeCard from './SchemeCard';

const FOLLOW_UPS = {
  Agriculture:     'Would you like to know about crop insurance options too?',
  Healthcare:      'Need help with the hospital registration process?',
  Education:       'Want to explore scholarship options for your children?',
  Housing:         'Shall I explain the loan subsidy calculation?',
  Employment:      'Want to find skill training programs near you?',
  'Social Security': 'Would you like pension comparison details?',
  Women:           'Want to explore more women empowerment schemes?',
  Finance:         'Need help opening a Jan Dhan account?',
};

export default function RecommendationPanel({ schemes, intent, loading }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '16px' }}>✨</span>
          <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Finding Schemes...
          </h3>
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="skeleton" style={{ height: '180px', borderRadius: '12px' }} />
        ))}
      </div>
    );
  }

  if (!schemes || schemes.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '16px' }}>✨</span>
          <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Recommendations
          </h3>
        </div>
        <div style={{
          padding: '20px 16px', borderRadius: '12px',
          background: 'var(--bg-elevated)',
          border: '1px dashed var(--border-card)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '28px', marginBottom: '10px' }}>🔍</div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Ask me anything about government schemes and I'll recommend the best ones for you here.
          </p>
          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              '"मैं किसान हूं, मेरे लिए कौन सी योजना है?"',
              '"I am a 25-year-old woman from UP"',
              '"How to apply for Ayushman Bharat?"',
            ].map((ex, i) => (
              <div key={i} style={{
                padding: '6px 10px', borderRadius: '6px',
                background: 'var(--bg-card)',
                fontSize: '11px', color: 'var(--text-secondary)',
                fontStyle: 'italic',
              }}>
                {ex}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const topCategory = schemes[0]?.category;
  const followUp = FOLLOW_UPS[topCategory];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>✨</span>
          <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Top Matches
          </h3>
        </div>
        <span className="badge badge-saffron">{schemes.length} found</span>
      </div>

      {/* Intent badge */}
      {intent && (
        <div style={{
          padding: '6px 12px', borderRadius: '8px',
          background: 'rgba(99,132,255,0.1)',
          border: '1px solid rgba(99,132,255,0.2)',
          fontSize: '11px', color: '#6384FF',
          display: 'flex', alignItems: 'center', gap: '6px',
          marginBottom: '4px',
        }}>
          <span>🎯</span>
          Intent detected: <strong>{intent.replace('_', ' ')}</strong>
        </div>
      )}

      {/* Scheme cards */}
      {schemes.map((scheme, i) => (
        <SchemeCard key={scheme.scheme_id} scheme={scheme} rank={i} isTop={i === 0} />
      ))}

      {/* Follow-up suggestion */}
      {followUp && (
        <div style={{
          marginTop: '4px', padding: '10px 14px', borderRadius: '10px',
          background: 'rgba(255,153,51,0.06)',
          border: '1px solid rgba(255,153,51,0.15)',
          fontSize: '12px', color: 'var(--text-secondary)',
          display: 'flex', gap: '8px', alignItems: 'center',
        }}>
          <span>💡</span>
          <span>{followUp}</span>
        </div>
      )}
    </div>
  );
}
