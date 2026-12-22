import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, LogIn, Mail, Shield, Sparkles } from 'lucide-react';
import { AgentronLogo } from '../components/AgentronLogo';
import { useAgentronStore } from '../data/adminStore';
import { soundEngine } from '../utils/soundEngine';

interface LoginPageProps {
  onBackHome: () => void;
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onBackHome, onLoginSuccess }) => {
  const { users } = useAgentronStore();
  const [gmail, setGmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = gmail.trim().toLowerCase();
    if (!email.endsWith('@gmail.com')) {
      setError('Please sign in using a valid @gmail.com address.');
      return;
    }

    // 1. Check Team Lead email
    const leadMatch = users.find((u) => u.email.trim().toLowerCase() === email);
    if (leadMatch) {
      if (!leadMatch.accessEnabled) {
        setError(`Access for ${leadMatch.teamName} (${leadMatch.teamCode}) is currently revoked by Admin.`);
        return;
      }
      soundEngine.playReactorActivation();
      window.sessionStorage.setItem('agentron_active_team_id', leadMatch.id);
      window.sessionStorage.setItem('agentron_active_user_email', email);
      window.sessionStorage.setItem('agentron_active_user_role', 'Team Lead');
      onLoginSuccess();
      return;
    }

    // 2. Check Normal Team Member email
    const memberMatch = users.find((u) =>
      (u.memberEmails ?? []).some((m) => m.trim().toLowerCase() === email)
    );
    if (memberMatch) {
      if (!memberMatch.accessEnabled) {
        setError(`Access for ${memberMatch.teamName} (${memberMatch.teamCode}) is currently revoked by Admin.`);
        return;
      }
      soundEngine.playReactorActivation();
      window.sessionStorage.setItem('agentron_active_team_id', memberMatch.id);
      window.sessionStorage.setItem('agentron_active_user_email', email);
      window.sessionStorage.setItem('agentron_active_user_role', 'Member');
      onLoginSuccess();
      return;
    }

    setError('This Gmail is not registered to any team. Please contact the Admin Panel to add your Gmail.');
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgba(10, 21, 46, 0.9)',
          borderBottom: '1px solid rgba(56, 189, 248, 0.35)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBlock: '0.85rem',
          }}
        >
          <AgentronLogo />
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onBackHome();
            }}
            className="font-mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.48rem 0.95rem',
              background: 'rgba(56, 189, 248, 0.15)',
              border: '1px solid rgba(56, 189, 248, 0.5)',
              color: '#E0F2FE',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
            }}
          >
            <ArrowLeft size={14} />
            <span>BACK TO HOME</span>
          </button>
        </div>
      </header>

      {/* Main Login Stage with Animated Marvel Characters */}
      <div
        className="container"
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          alignItems: 'center',
          gap: '2rem',
          paddingBlock: '2.5rem',
        }}
      >
        {/* LEFT: Animated Marvel Characters Guarding Login */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Iron Man with pulsing repulsor */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ position: 'relative', width: '165px', height: '165px' }}
            >
              <img
                src="/assets/ironman-hero.png"
                alt="Iron Man"
                style={{ width: '100%', height: '100%', objectFit: 'contain', userSelect: 'none' }}
              />
              <motion.div
                aria-hidden="true"
                animate={{ opacity: [0.85, 1, 0.78, 0.95, 0.82], scale: [0.85, 1.32, 0.96, 1.12, 0.98] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  left: '18%',
                  top: '25%',
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, #FFFFFF 0%, #E0F2FE 24%, rgba(56, 189, 248, 0.75) 50%, transparent 76%)',
                  pointerEvents: 'none',
                }}
              />
            </motion.div>

            {/* Hulk with gamma aura */}
            <motion.div
              animate={{ y: [0, -6, 0], scale: [1, 1.03, 1] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ position: 'relative', width: '145px', height: '145px' }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: '8%',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(74, 222, 128, 0.28) 0%, transparent 72%)',
                }}
              />
              <img
                src="/assets/hulk-register.png"
                alt="Hulk"
                style={{ position: 'relative', zIndex: 2, width: '100%', height: '100%', objectFit: 'contain', userSelect: 'none' }}
              />
            </motion.div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.25rem' }}>
            <motion.img
              src="/assets/chibi-02-cap.png"
              alt="Captain America"
              animate={{ y: [0, -6, 0], rotate: [0, 2, 0, -2, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ width: '82px', height: '82px', objectFit: 'contain', filter: 'drop-shadow(0 0 12px rgba(56, 189, 248, 0.45))' }}
            />
            <motion.img
              src="/assets/spidey-hanging.png"
              alt="Spider-Man"
              animate={{ rotate: [0, 3, 0, -3, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ width: '78px', height: '78px', objectFit: 'contain', transform: 'scaleX(-1)' }}
            />
            <motion.img
              src="/assets/thor-chibi-body.png"
              alt="Thor"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ width: '82px', height: '82px', objectFit: 'contain' }}
            />
          </div>
        </motion.div>

        {/* RIGHT: Gmail-Only Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48 }}
          style={{
            padding: '2rem',
            background: 'rgba(12, 24, 52, 0.92)',
            border: '1.5px solid rgba(56, 189, 248, 0.45)',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.55), 0 0 32px rgba(56, 189, 248, 0.16)',
            clipPath: 'polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.1rem',
            maxWidth: '490px',
            width: '100%',
            marginInline: 'auto',
          }}
        >
          <div className="section-eyebrow" style={{ width: 'fit-content' }}>
            <Shield size={13} color="#38BDF8" />
            <span>SQUAD GMAIL ACCESS</span>
          </div>

          <div>
            <h1 className="font-display metallic-text" style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)', fontWeight: 900, lineHeight: 1.1 }}>
              TEAM <span className="gold-text">LOGIN</span>
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: '0.88rem', marginTop: '0.35rem' }}>
              Sign in with your registered <strong style={{ color: '#38BDF8' }}>@gmail.com</strong> address to enter your team&apos;s dashboard.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label
                className="font-mono"
                style={{
                  display: 'block',
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: '#94A3B8',
                  marginBottom: '0.35rem',
                }}
              >
                GMAIL ADDRESS *
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#38BDF8' }} />
                <input
                  required
                  type="email"
                  value={gmail}
                  onChange={(e) => {
                    setGmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="yourname@gmail.com"
                  style={{
                    width: '100%',
                    padding: '0.72rem 0.9rem 0.72rem 2.5rem',
                    background: 'rgba(8, 16, 36, 0.92)',
                    border: '1px solid rgba(56, 189, 248, 0.4)',
                    borderRadius: '8px',
                    color: '#F8FAFC',
                    fontSize: '0.9rem',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {error && (
              <div
                className="font-mono"
                style={{
                  padding: '0.65rem 0.85rem',
                  background: 'rgba(239, 68, 68, 0.16)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  borderRadius: '8px',
                  color: '#FCA5A5',
                  fontSize: '0.74rem',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="font-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.78rem 1.2rem',
                background: '#DC2626',
                border: '2px solid #FFFFFF',
                boxShadow: '4px 4px 0 #020617',
                borderRadius: '9999px',
                color: '#FFFFFF',
                fontSize: '0.84rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                cursor: 'pointer',
              }}
            >
              <LogIn size={16} />
              <span>LOGIN WITH GMAIL</span>
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div style={{ paddingTop: '0.85rem', borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}>
            <div className="font-mono" style={{ fontSize: '0.62rem', color: '#94A3B8', letterSpacing: '0.1em', marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sparkles size={12} color="#FACC15" />
              <span>QUICK TEST GMAILS (UI PREVIEW)</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              <button
                type="button"
                onClick={() => setGmail('aarav.sharma@gmail.com')}
                className="font-mono"
                style={{
                  padding: '0.28rem 0.6rem',
                  borderRadius: '6px',
                  background: 'rgba(74, 222, 128, 0.14)',
                  border: '1px solid rgba(74, 222, 128, 0.45)',
                  color: '#4ADE80',
                  fontSize: '0.64rem',
                  cursor: 'pointer',
                }}
              >
                aarav.sharma@gmail.com (Team Lead)
              </button>
              <button
                type="button"
                onClick={() => setGmail('riya.mehta@gmail.com')}
                className="font-mono"
                style={{
                  padding: '0.28rem 0.6rem',
                  borderRadius: '6px',
                  background: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  color: '#7DD3FC',
                  fontSize: '0.64rem',
                  cursor: 'pointer',
                }}
              >
                riya.mehta@gmail.com (Member)
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
