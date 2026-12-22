import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export type AdminCharacterTab =
  | 'dashboard'
  | 'announcements'
  | 'seating'
  | 'queries'
  | 'problems'
  | 'submissions'
  | 'users';

interface AdminTabCharacterProps {
  tab: AdminCharacterTab;
}

/**
 * Renders ONE specific animated Marvel character inside its assigned Admin tab,
 * preserving the exact animation used on the main AGENTRON dashboard.
 */
export const AdminTabCharacter: React.FC<AdminTabCharacterProps> = ({ tab }) => {
  const [thorPhase, setThorPhase] = useState<'walking' | 'windup' | 'hit' | 'idle'>('walking');

  useEffect(() => {
    if (tab !== 'announcements') return;
    let mounted = true;
    const runThor = () => {
      if (!mounted) return [];
      setThorPhase('walking');
      const t1 = window.setTimeout(() => mounted && setThorPhase('windup'), 950);
      const t2 = window.setTimeout(() => mounted && setThorPhase('hit'), 1280);
      const t3 = window.setTimeout(() => mounted && setThorPhase('idle'), 1750);
      return [t1, t2, t3];
    };

    let timers = runThor();
    const interval = window.setInterval(() => {
      timers.forEach((id) => window.clearTimeout(id));
      timers = runThor();
    }, 5200);

    return () => {
      mounted = false;
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(interval);
    };
  }, [tab]);

  if (tab === 'dashboard') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.85rem 1.25rem',
          background: 'linear-gradient(145deg, rgba(30, 58, 138, 0.55), rgba(12, 24, 52, 0.9))',
          border: '1px solid rgba(56, 189, 248, 0.5)',
          clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
        }}
      >
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [0, 2, 0, -2, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: '88px', height: '88px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <img
            src="/assets/chibi-02-cap.png"
            alt="Captain America"
            style={{ width: '86px', height: '86px', objectFit: 'contain', filter: 'drop-shadow(0 0 12px rgba(56, 189, 248, 0.45))' }}
          />
        </motion.div>
        <div>
          <div className="font-mono" style={{ fontSize: '0.64rem', color: '#38BDF8', fontWeight: 800, letterSpacing: '0.14em' }}>
            COMMAND OVERVIEW // CAPTAIN AMERICA
          </div>
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>
            AGENTRON ADMIN DASHBOARD
          </div>
          <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
            Live mission telemetry across all registered teams, PPT &amp; Drive submissions, and team queries.
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'announcements') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.85rem 1.25rem',
          background: 'rgba(12, 24, 52, 0.88)',
          border: '1px solid rgba(250, 204, 21, 0.45)',
          clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
        }}
      >
        <motion.div
          animate={
            thorPhase === 'walking'
              ? { x: [-24, 4], y: [0, -10, 0, -10, 0], rotate: [-4, 4, -4, 4, 0] }
              : thorPhase === 'windup'
              ? { x: 2, y: -4, rotate: -7 }
              : thorPhase === 'hit'
              ? { x: 12, y: 0, rotate: 9 }
              : { x: 2, y: 0, rotate: 0 }
          }
          transition={{ duration: thorPhase === 'walking' ? 0.9 : 0.18, ease: 'easeOut' }}
          style={{ position: 'relative', width: '96px', height: '96px', flexShrink: 0 }}
        >
          <motion.img
            src="/assets/thor-chibi-hammer.png"
            alt=""
            aria-hidden="true"
            animate={{ rotate: thorPhase === 'windup' ? -78 : thorPhase === 'hit' ? 32 : 0 }}
            transition={{ duration: thorPhase === 'hit' ? 0.14 : 0.24 }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transformOrigin: '67% 62%',
              zIndex: 3,
              pointerEvents: 'none',
            }}
          />
          <img
            src="/assets/thor-chibi-body.png"
            alt="Thor"
            style={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', zIndex: 5 }}
          />
          {thorPhase === 'hit' && (
            <motion.svg
              viewBox="0 0 80 80"
              initial={{ scale: 0.4, opacity: 1 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 0.34 }}
              style={{ position: 'absolute', right: '-12%', top: '36%', width: '48px', height: '48px', zIndex: 10, pointerEvents: 'none' }}
            >
              <polygon
                points="40,4 48,28 74,24 54,42 70,66 44,54 32,76 28,50 4,50 26,34 14,12 36,24"
                fill="#FACC15"
                stroke="#05070B"
                strokeWidth="2.5"
              />
            </motion.svg>
          )}
        </motion.div>
        <div>
          <div className="font-mono" style={{ fontSize: '0.64rem', color: '#FACC15', fontWeight: 800, letterSpacing: '0.14em' }}>
            ASGARDIAN DISPATCH // THOR
          </div>
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>
            ANNOUNCEMENTS COMMAND
          </div>
          <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
            Dispatches published here are smashed live into the Student Portal&apos;s Thor Announcements wall.
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'seating') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.85rem 1.25rem',
          background: 'linear-gradient(145deg, rgba(30, 58, 138, 0.55), rgba(12, 24, 52, 0.9))',
          border: '1px solid rgba(56, 189, 248, 0.45)',
          clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
        }}
      >
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [0, 2, 0, -2, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: '88px', height: '88px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <img
            src="/assets/chibi-02-cap.png"
            alt="Captain America"
            style={{ width: '86px', height: '86px', objectFit: 'contain', filter: 'drop-shadow(0 0 12px rgba(56, 189, 248, 0.45))' }}
          />
        </motion.div>
        <div>
          <div className="font-mono" style={{ fontSize: '0.64rem', color: '#38BDF8', fontWeight: 800, letterSpacing: '0.14em' }}>
            SHIELD-01 // CAPTAIN AMERICA
          </div>
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>
            TEAM SEATING ARENA PANEL
          </div>
          <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
            Assign squad tables across Stark Wing A, Gamma Bay B, Asgard Hall C, and Ultron Lab D.
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'queries') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.85rem 1.25rem',
          background: 'linear-gradient(145deg, rgba(220, 38, 38, 0.22), rgba(12, 24, 52, 0.9))',
          border: '1px solid rgba(74, 222, 128, 0.45)',
          clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
          overflow: 'hidden',
        }}
      >
        <style>{`
          @keyframes tabSpideyDrop {
            0% { transform: translate3d(0, -140px, 0); opacity: 0; }
            20% { opacity: 1; }
            100% { transform: translate3d(0, 0, 0); opacity: 1; }
          }
          @keyframes tabSpideySway {
            0% { transform: rotate(0deg); }
            25% { transform: rotate(2.8deg); }
            75% { transform: rotate(-2.8deg); }
            100% { transform: rotate(0deg); }
          }
          .tab-spidey-drop { animation: tabSpideyDrop 0.95s cubic-bezier(0.22, 1, 0.36, 1) both; }
          .tab-spidey-sway { transform-origin: center -160px; animation: tabSpideySway 5s ease-in-out 1s infinite; }
        `}</style>
        <div className="tab-spidey-drop" style={{ width: '84px', height: '92px', flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
          <div className="tab-spidey-sway" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '2px', height: '14px', background: 'rgba(248, 250, 252, 0.85)' }} />
            <img
              src="/assets/spidey-hanging.png"
              alt="Spider-Man"
              style={{ width: '74px', height: '74px', objectFit: 'contain', transform: 'scaleX(-1)' }}
            />
          </div>
        </div>
        <div>
          <div className="font-mono" style={{ fontSize: '0.64rem', color: '#4ADE80', fontWeight: 800, letterSpacing: '0.14em' }}>
            WEB COMMS // SPIDER-MAN
          </div>
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>
            TEAM QUERY INFORMATION
          </div>
          <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
            Live incoming queries from team members — triage, reply, and resolve squad requests.
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'problems') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.85rem 1.25rem',
          background: 'linear-gradient(145deg, rgba(127, 29, 29, 0.45), rgba(12, 24, 52, 0.9))',
          border: '1px solid rgba(251, 113, 133, 0.45)',
          clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: -32, scale: 0.86 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{ flexShrink: 0 }}
        >
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'relative', width: '96px', height: '96px' }}
          >
            <img
              src="/assets/ironman-hero.png"
              alt="Iron Man"
              style={{ width: '96px', height: '96px', objectFit: 'contain' }}
            />
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.85, 1, 0.78, 0.95, 0.82], scale: [0.85, 1.32, 0.96, 1.12, 0.98] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                left: '18%',
                top: '25%',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, #FFFFFF 0%, #E0F2FE 24%, rgba(56, 189, 248, 0.75) 50%, transparent 76%)',
                pointerEvents: 'none',
              }}
            />
          </motion.div>
        </motion.div>
        <div>
          <div className="font-mono" style={{ fontSize: '0.64rem', color: '#FB7185', fontWeight: 800, letterSpacing: '0.14em' }}>
            STARK MISSION FORGE // IRON MAN
          </div>
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>
            PROBLEM STATEMENTS POSTING
          </div>
          <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
            Publish problem statements here so they become immediately visible to all students.
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'submissions') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.85rem 1.25rem',
          background: 'linear-gradient(145deg, rgba(107, 17, 43, 0.52), rgba(12, 24, 52, 0.9))',
          border: '1px solid rgba(168, 85, 247, 0.5)',
          clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
        }}
      >
        <div className="ultron-idle-float" style={{ position: 'relative', width: '96px', height: '96px', flexShrink: 0 }}>
          <motion.img
            src="/assets/ultron-doom-left-arm.png"
            alt=""
            aria-hidden="true"
            initial={{ rotate: -58 }}
            animate={{ rotate: 0 }}
            transition={{ delay: 0.15, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transformOrigin: '29.61% 62.96%',
              zIndex: 5,
            }}
          />
          <motion.img
            src="/assets/ultron-doom-right-arm.png"
            alt=""
            aria-hidden="true"
            initial={{ rotate: 58 }}
            animate={{ rotate: 0 }}
            transition={{ delay: 0.15, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transformOrigin: '70.39% 62.96%',
              zIndex: 5,
            }}
          />
          <img
            src="/assets/ultron-doom-body.png"
            alt="Ultron Prime"
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 14px rgba(239, 68, 68, 0.4))',
              zIndex: 6,
            }}
          />
        </div>
        <div>
          <div className="font-mono" style={{ fontSize: '0.64rem', color: '#C084FC', fontWeight: 800, letterSpacing: '0.14em' }}>
            APEX VAULT // ULTRON PRIME
          </div>
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>
            TEAM SUBMISSION PORTAL
          </div>
          <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
            Control PPT &amp; Drive/Git Repo submission gates independently and review all team links.
          </div>
        </div>
      </div>
    );
  }

  // tab === 'users' -> HULK (exact RegisterPage gamma aura & float)
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.85rem 1.25rem',
        background: 'linear-gradient(145deg, rgba(20, 83, 45, 0.52), rgba(12, 24, 52, 0.9))',
        border: '1px solid rgba(74, 222, 128, 0.5)',
        clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, x: -18, scale: 0.94 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ position: 'relative', width: '92px', height: '92px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '6%',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(74, 222, 128, 0.28) 0%, transparent 74%)',
          }}
        />
        <img
          src="/assets/hulk-register.png"
          alt="Hulk"
          style={{ position: 'relative', zIndex: 2, width: '90px', height: '90px', objectFit: 'contain' }}
        />
      </motion.div>
      <div>
        <div className="font-mono" style={{ fontSize: '0.64rem', color: '#4ADE80', fontWeight: 800, letterSpacing: '0.14em' }}>
          GAMMA CLEARANCE // INCREDIBLE HULK
        </div>
        <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF', fontWeight: 800 }}>
          TEAMS, SEATING &amp; ACCESS CONTROL
        </div>
        <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
          Manage team members, room &amp; desk assignments, Excel imports, and Team Lead page access.
        </div>
      </div>
    </div>
  );
};
