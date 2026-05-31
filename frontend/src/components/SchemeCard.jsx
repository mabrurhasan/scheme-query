import React from 'react';

const CATEGORY_COLORS = {
  Agriculture: '#22C55E',
  Healthcare:  '#EF4444',
  Education:   '#6366F1',
  Housing:     '#F59E0B',
  Employment:  '#3B82F6',
  'Social Security': '#8B5CF6',
  Women:       '#EC4899',
  Disability:  '#14B8A6',
  Finance:     '#F97316',
};

function ScoreRing({ score, color }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="score-ring">
      <svg viewBox="0 0 56 56">
        <circle className="ring-bg" cx="28" cy="28" r={r} />
        <circle
          className="ring-fill"
          cx="28" cy="28" r={r}
          stroke={color || '#FF9933'}
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ring-label">{Math.round(score)}%</div>
    </div>
  );
}

function EligBadge({ score }) {
  if (score >= 70) return <span className="badge badge-green">✅ Eligible</span>;
  if (score >= 40) return <span className="badge badge-saffron">⚠️ Partial</span>;
  return <span className="badge badge-red">❌ Check</span>;
}

export default function SchemeCard({ scheme, rank, isTop }) {
  const catColor = CATEGORY_COLORS[scheme.category] || '#FF9933';

  return (
    <div
      className="scheme-card glass-card animate-fade-up"
      style={{
        '--rank-delay': `${rank * 100}ms`,
        animationDelay: `${rank * 80}ms`,
        border: isTop
          ? '1px solid rgba(255,153,51,0.5)'
          : '1px solid rgba(255,255,255,0.06)',
        position: 'relative',
        overflow: 'hidden',
        padding: '16px',
        marginBottom: '12px',
        transition: 'transform 250ms ease, box-shadow 250ms ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = isTop
          ? '0 8px 32px rgba(255,153,51,0.25)'
          : '0 8px 24px rgba(0,0,0,0.4)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      {/* Top badge */}
      {isTop && (
        <div style={{
          position: 'absolute', top: 0, right: 0,
          background: 'linear-gradient(135deg,#FF9933,#FFB347)',
          color: '#1A0A00', fontSize: '10px', fontWeight: 800,
          padding: '3px 12px', borderRadius: '0 12px 0 8px',
          letterSpacing: '0.06em', textTransform: 'uppercase'
        }}>
          ⭐ Best Match
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '12px' }}>
        <ScoreRing score={scheme.confidence_score} color={catColor} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)',
            marginBottom: '4px', lineHeight: 1.4
          }}>
            {scheme.name}
          </h3>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <span className="badge" style={{
              background: `${catColor}18`,
              color: catColor,
              border: `1px solid ${catColor}40`,
            }}>
              {scheme.category}
            </span>
            <EligBadge score={scheme.eligibility_score} />
          </div>
        </div>
      </div>

      {/* Score bar row */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr',
        gap: '8px', marginBottom: '12px'
      }}>
        {[
          { label: 'Eligibility', val: scheme.eligibility_score, color: '#22C55E' },
          { label: 'Relevance',   val: scheme.relevance_score,   color: '#6366F1' },
        ].map(({ label, val, color }) => (
          <div key={label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '3px' }}>
              <span style={{ color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ color, fontWeight: 600 }}>{Math.round(val)}%</span>
            </div>
            <div style={{ height: '3px', borderRadius: '2px', background: 'var(--bg-elevated)' }}>
              <div style={{
                height: '100%', borderRadius: '2px',
                width: `${val}%`, background: color,
                transition: 'width 1s ease',
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Benefits */}
      {scheme.benefits?.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
            Key Benefits
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {scheme.benefits.slice(0, 3).map((b, i) => (
              <li key={i} style={{ fontSize: '12px', color: 'var(--text-secondary)',
                display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                <span style={{ color: '#22C55E', fontSize: '10px', marginTop: '2px' }}>▶</span>
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Apply button */}
      {scheme.apply_url && (
        <a
          href={scheme.apply_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary btn-sm"
          style={{ width: '100%', marginTop: '4px' }}
        >
          Apply Now →
        </a>
      )}
    </div>
  );
}
