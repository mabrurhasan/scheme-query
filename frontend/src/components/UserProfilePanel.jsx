import React from 'react';

const PROFILE_LABELS = {
  age:            { label: 'Age', icon: '🎂' },
  gender:         { label: 'Gender', icon: '👤' },
  occupation:     { label: 'Occupation', icon: '💼' },
  state:          { label: 'State', icon: '📍' },
  category:       { label: 'Category', icon: '🏷️' },
  income_category:{ label: 'Income', icon: '💰' },
  monthly_income: { label: 'Monthly Income', icon: '💵' },
  annual_income:  { label: 'Annual Income', icon: '💵' },
  area:           { label: 'Area', icon: '🌐' },
  disability:     { label: 'Disability', icon: '♿' },
};

function ProfileField({ icon, label, value }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '8px 10px', borderRadius: '8px',
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-subtle)',
    }}>
      <span style={{ fontSize: '14px' }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '10px', color: 'var(--text-muted)',
          textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
          {label}
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {String(value)}
        </div>
      </div>
    </div>
  );
}

function Completeness({ profile }) {
  const total = Object.keys(PROFILE_LABELS).length;
  const filled = Object.keys(PROFILE_LABELS).filter(k => profile[k] !== undefined).length;
  const pct = Math.round((filled / total) * 100);
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between',
        fontSize: '11px', marginBottom: '5px' }}>
        <span style={{ color: 'var(--text-muted)' }}>Profile completeness</span>
        <span style={{ color: 'var(--saffron)', fontWeight: 700 }}>{pct}%</span>
      </div>
      <div style={{ height: '4px', background: 'var(--bg-elevated)', borderRadius: '2px' }}>
        <div style={{
          height: '100%', borderRadius: '2px',
          width: `${pct}%`,
          background: 'linear-gradient(90deg, #FF9933, #138808)',
          transition: 'width 0.8s ease',
        }} />
      </div>
    </div>
  );
}

export default function UserProfilePanel({ profile }) {
  const hasProfile = profile && Object.keys(profile).length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <span style={{ fontSize: '16px' }}>👤</span>
        <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
          Your Profile
        </h3>
      </div>

      {!hasProfile ? (
        <div style={{
          padding: '16px', borderRadius: '10px',
          background: 'var(--bg-elevated)',
          border: '1px dashed var(--border-card)',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '24px', marginBottom: '8px' }}>💬</div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Tell me about yourself — age, location, occupation — and I'll extract your profile automatically!
          </p>
        </div>
      ) : (
        <>
          <Completeness profile={profile} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {Object.entries(PROFILE_LABELS).map(([key, { label, icon }]) => {
              if (profile[key] === undefined) return null;
              return (
                <ProfileField key={key} icon={icon} label={label} value={profile[key]} />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
