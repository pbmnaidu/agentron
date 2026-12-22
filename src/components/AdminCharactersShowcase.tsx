import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface AdminCharactersShowcaseProps {
  activeTab: string;
}

/**
 * Renders all animated Marvel characters from the main AGENTRON dashboard
 * using their exact same animations (Iron Man repulsor hover, Spider-Man web
 * pendulum, Thor Mjolnir smash loop, Ultron articulated arms, Hulk gamma glow,
 * Captain America shield unit, and Chibi squad).
 */
export const AdminCharactersShowcase: React.FC<AdminCharactersShowcaseProps> = ({ activeTab }) => {
  const [thorPhase, setThorPhase] = useState<'walking' | 'windup' | 'hit' | 'idle'>('walking');

  useEffect(() => {
    let mounted = true;
    const runThorCycle = () => {
      if (!mounted) return;
      setThorPhase('walking');
      const t1 = window.setTimeout(() => mounted && setThorPhase('windup'), 950);
      const t2 = window.setTimeout(() => mounted && setThorPhase('hit'), 1280);
      const t3 = window.setTimeout(() => mounted && setThorPhase('idle'), 1750);
      return [t1, t2, t3];
    };

    let timers = runThorCycle() || [];
    const interval = window.setInterval(() => {
      timers.forEach((id) => window.clearTimeout(id));
      timers = runThorCycle() || [];
    }, 5200);

    return () => {
      mounted = false;
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(interval);
    };
  }, [activeTab]);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '0.85rem',
        marginBottom: '1.35rem',
      }}
    >
      <style>{`
        @keyframes adminSpideySway {
          0% { transform: rotate(0deg); }
          25% { transform: rotate(3.2deg); }
          75% { transform: rotate(-3.2deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes adminSpideyDrop {
          0% { transform: translate3d(0, -140px, 0); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translate3d(0, 0, 0); opacity: 1; }
        }
        .admin-spidey-drop {
          animation: adminSpideyDrop 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .admin-spidey-pendulum {
          transform-origin: center -120px;
          animation: adminSpideySway 4.8s ease-in-out 1s infinite;
        }
      `}</style>

      {/* 1. IRON MAN (Hero landing + float + spherical repulsor plasma core) */}
      <motion.div
        initial={{ opacity: 0, y: -24, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ y: -4, scale: 1.02 }}
        className="hud-panel"
        style={{
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(155deg, rgba(127, 29, 29, 0.45), rgba(12, 24, 52, 0.88))',
          border: '1px solid rgba(56, 189, 248, 0.45)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '148px',
        }}
      >
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'relative', width: '92px', height: '92px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <img
            src="/assets/ironman-hero.png"
            alt="Iron Man"
            style={{ width: '92px', height: '92px', objectFit: 'contain', userSelect: 'none' }}
          />
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.85, 1, 0.78, 0.95, 0.82], scale: [0.85, 1.32, 0.96, 1.12, 0.98] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              left: '21%',
              top: '28%',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, #FFFFFF 0%, #E0F2FE 24%, rgba(56, 189, 248, 0.75) 50%, transparent 76%)',
              pointerEvents: 'none',
            }}
          />
        </motion.div>
        <div className="font-mono" style={{ fontSize: '0.62rem', color: '#38BDF8', fontWeight: 700, letterSpacing: '0.12em' }}>
          IRON MAN // MK-85
        </div>
      </motion.div>

      {/* 2. SPIDER-MAN (Silk web drop + pendulum swing) */}
      <div
        className="hud-panel"
        style={{
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(155deg, rgba(220, 38, 38, 0.25), rgba(12, 24, 52, 0.88))',
          border: '1px solid rgba(239, 68, 68, 0.42)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '148px',
        }}
      >
        <div className="admin-spidey-drop" style={{ position: 'relative', height: '92px', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
          <div className="admin-spidey-pendulum" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '2px', height: '14px', background: 'rgba(248, 250, 252, 0.85)' }} />
            <img
              src="/assets/spidey-hanging.png"
              alt="Spider-Man"
              style={{ width: '74px', height: '74px', objectFit: 'contain', transform: 'scaleX(-1)', userSelect: 'none' }}
            />
          </div>
        </div>
        <div className="font-mono" style={{ fontSize: '0.62rem', color: '#FCA5A5', fontWeight: 700, letterSpacing: '0.12em' }}>
          SPIDER-MAN // WEB OPS
        </div>
      </div>

      {/* 3. THOR (Chibi Thor walk + Mjolnir windup + smash thunder flash) */}
      <div
        className="hud-panel"
        style={{
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(155deg, rgba(250, 204, 21, 0.22), rgba(12, 24, 52, 0.88))',
          border: '1px solid rgba(250, 204, 21, 0.45)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '148px',
        }}
      >
        <motion.div
          animate={
            thorPhase === 'walking'
              ? { x: [-18, 4], y: [0, -8, 0, -8, 0], rotate: [-4, 4, -4, 4, 0] }
              : thorPhase === 'windup'
              ? { x: 2, y: -4, rotate: -7 }
              : thorPhase === 'hit'
              ? { x: 10, y: 0, rotate: 9 }
              : { x: 2, y: 0, rotate: 0 }
          }
          transition={{ duration: thorPhase === 'walking' ? 0.9 : 0.18, ease: 'easeOut' }}
          style={{ position: 'relative', width: '92px', height: '92px' }}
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
            style={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', zIndex: 5, pointerEvents: 'none' }}
          />
          {thorPhase === 'hit' && (
            <motion.svg
              viewBox="0 0 80 80"
              initial={{ scale: 0.4, opacity: 1 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.34 }}
              style={{ position: 'absolute', right: '-10%', top: '35%', width: '44px', height: '44px', zIndex: 10, pointerEvents: 'none' }}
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
        <div className="font-mono" style={{ fontSize: '0.62rem', color: '#FACC15', fontWeight: 700, letterSpacing: '0.12em' }}>
          THOR // DISPATCH
        </div>
      </div>

      {/* 4. HULK (Gamma aura pulse + floating chibi/hero) */}
      <motion.div
        whileHover={{ y: -4, scale: 1.02 }}
        className="hud-panel"
        style={{
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(155deg, rgba(20, 83, 45, 0.52), rgba(12, 24, 52, 0.88))',
          border: '1px solid rgba(74, 222, 128, 0.45)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '148px',
        }}
      >
        <motion.div
          animate={{ y: [0, -5, 0], scale: [1, 1.03, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'relative', width: '92px', height: '92px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '8%',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(74, 222, 128, 0.32) 0%, transparent 72%)',
            }}
          />
          <img
            src="/assets/hulk-register.png"
            alt="Hulk"
            style={{ position: 'relative', zIndex: 2, width: '90px', height: '90px', objectFit: 'contain', userSelect: 'none' }}
          />
        </motion.div>
        <div className="font-mono" style={{ fontSize: '0.62rem', color: '#4ADE80', fontWeight: 700, letterSpacing: '0.12em' }}>
          HULK // GAMMA CORE
        </div>
      </motion.div>

      {/* 5. CAPTAIN AMERICA (Chibi Shield Sentinel) */}
      <motion.div
        whileHover={{ y: -4, scale: 1.02 }}
        className="hud-panel"
        style={{
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(155deg, rgba(30, 58, 138, 0.55), rgba(12, 24, 52, 0.88))',
          border: '1px solid rgba(96, 165, 250, 0.45)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '148px',
        }}
      >
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [0, 2, 0, -2, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: '88px', height: '88px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <img
            src="/assets/chibi-02-cap.png"
            alt="Captain America"
            style={{ width: '84px', height: '84px', objectFit: 'contain', filter: 'drop-shadow(0 0 12px rgba(56, 189, 248, 0.4))', userSelect: 'none' }}
          />
        </motion.div>
        <div className="font-mono" style={{ fontSize: '0.62rem', color: '#93C5FD', fontWeight: 700, letterSpacing: '0.12em' }}>
          CAP // SHIELD-01
        </div>
      </motion.div>

      {/* 6. ULTRON PRIME (Articulated arms swing-up + idle float) */}
      <motion.div
        whileHover={{ y: -4, scale: 1.02 }}
        className="hud-panel"
        style={{
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(155deg, rgba(107, 17, 43, 0.52), rgba(12, 24, 52, 0.88))',
          border: '1px solid rgba(251, 113, 133, 0.45)',
          position: 'relative',
          overflow: 'hidden',
          minHeight: '148px',
        }}
      >
        <div className="ultron-idle-float" style={{ position: 'relative', width: '92px', height: '92px' }}>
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
              pointerEvents: 'none',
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
              pointerEvents: 'none',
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
              pointerEvents: 'none',
            }}
          />
        </div>
        <div className="font-mono" style={{ fontSize: '0.62rem', color: '#FB7185', fontWeight: 700, letterSpacing: '0.12em' }}>
          ULTRON // APEX-AI
        </div>
      </motion.div>
    </div>
  );
};
