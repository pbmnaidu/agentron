import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { EVENT_CONFIG } from '../data/eventConfig';
import { AvengersHeroTitle } from './AvengersHeroTitle';
import { SpideyWebNotice } from './SpideyWebNotice';
import { HeroAtmosphere } from './HeroAtmosphere';
import { Countdown } from './Countdown';
import { ThorAnnouncements } from './ThorAnnouncements';
import { soundEngine } from '../utils/soundEngine';

interface HeroProps {
  onOpenRegister?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenRegister }) => {
  const [activePill, setActivePill] = useState<'date' | 'venue' | null>(null);

  return (
    <section
      id="home"
      style={{
        position: 'relative',
        paddingBlock: '0.35rem 3rem',
        overflow: 'hidden',
      }}
    >
      <HeroAtmosphere />

      <div className="container">
        {/* Primary Above-the-Fold Command Stage */}
        <div
          style={{
            minHeight: 'calc(100vh - var(--nav-height) - 2rem)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
          }}
        >
          {/* Top Corner Interactive Marvel Stark-HUD Status Badges */}
          <div className="hero-top-pills">
            {/* LEFT: Arc Reactor Event Date Badge */}
            <div className="hero-pill-col">
              <motion.button
                type="button"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.25 }}
                onMouseEnter={() => soundEngine.playUiHover()}
                onClick={() => {
                  soundEngine.playReactorActivation();
                  setActivePill((prev) => (prev === 'date' ? null : 'date'));
                }}
                className="hero-marvel-badge"
                style={{
                  border: activePill === 'date'
                    ? '1px solid #38BDF8'
                    : '1px solid rgba(56, 189, 248, 0.45)',
                  boxShadow: activePill === 'date'
                    ? '0 0 26px rgba(56, 189, 248, 0.36), inset 0 0 18px rgba(56, 189, 248, 0.16)'
                    : '0 10px 26px rgba(0, 0, 0, 0.65), inset 0 0 14px rgba(56, 189, 248, 0.08)',
                }}
                aria-expanded={activePill === 'date'}
              >
                {/* Mini Stark Arc Reactor Emblem */}
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 36 36"
                  fill="none"
                  aria-hidden="true"
                  style={{
                    flexShrink: 0,
                    filter: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.75))',
                    transform: activePill === 'date' ? 'rotate(60deg)' : 'rotate(0deg)',
                    transition: 'transform 0.45s ease',
                  }}
                >
                  <circle cx="18" cy="18" r="15" stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="7 3" />
                  <circle cx="18" cy="18" r="10.5" stroke="#BAE6FD" strokeWidth="1.2" opacity="0.8" />
                  <polygon points="18,9 26,23 10,23" fill="rgba(56, 189, 248, 0.28)" stroke="#FFFFFF" strokeWidth="1.2" />
                  <circle cx="18" cy="18" r="3.2" fill="#FFFFFF" />
                </svg>

                <div>
                  <div
                    className="font-mono hero-marvel-badge-meta hero-marvel-badge-label"
                    style={{
                      color: '#94A3B8',
                      letterSpacing: '0.15em',
                    }}
                  >
                    <span>ARC // EVENT DATE</span>
                    <span style={{ color: '#38BDF8' }}>{activePill === 'date' ? '▼' : '▸'}</span>
                  </div>
                  <div
                    className="font-display hero-marvel-badge-title"
                    style={{
                      fontWeight: 800,
                      color: '#E0F2FE',
                      letterSpacing: '0.06em',
                      textShadow: '0 0 14px rgba(56, 189, 248, 0.5)',
                    }}
                  >
                    DEC 29–30, 2026
                  </div>
                </div>
              </motion.button>

              {activePill === 'date' && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-mono"
                  style={{
                    fontSize: '0.64rem',
                    color: '#BAE6FD',
                    padding: '0.42rem 0.75rem',
                    background: 'rgba(8, 16, 32, 0.94)',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    clipPath: 'polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px)',
                    letterSpacing: '0.08em',
                  }}
                >
                  24-HR AGENTIC AI SPRINT • STARTS DEC 29, 10:00 IST
                </motion.div>
              )}
            </div>

            {/* RIGHT: S.H.I.E.L.D. Coordinates / Venue Badge */}
            <div className="hero-pill-col hero-pill-col--right">
              <motion.button
                type="button"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.25, delay: 0.04 }}
                onMouseEnter={() => soundEngine.playUiHover()}
                onClick={() => {
                  soundEngine.playEnergyCharge();
                  setActivePill((prev) => (prev === 'venue' ? null : 'venue'));
                }}
                className="hero-marvel-badge hero-marvel-badge--right"
                style={{
                  border: activePill === 'venue'
                    ? '1px solid #FACC15'
                    : '1px solid rgba(250, 204, 21, 0.45)',
                  boxShadow: activePill === 'venue'
                    ? '0 0 26px rgba(250, 204, 21, 0.34), inset 0 0 18px rgba(239, 68, 68, 0.16)'
                    : '0 10px 26px rgba(0, 0, 0, 0.65), inset 0 0 14px rgba(250, 204, 21, 0.08)',
                }}
                aria-expanded={activePill === 'venue'}
              >
                {/* Mini Vibranium Shield / Stark Coordinates Emblem */}
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 36 36"
                  fill="none"
                  aria-hidden="true"
                  style={{
                    flexShrink: 0,
                    filter: 'drop-shadow(0 0 8px rgba(250, 204, 21, 0.65))',
                    transform: activePill === 'venue' ? 'scale(1.12)' : 'scale(1)',
                    transition: 'transform 0.35s ease',
                  }}
                >
                  <circle cx="18" cy="18" r="15" stroke="#EF4444" strokeWidth="2.2" />
                  <circle cx="18" cy="18" r="11" stroke="#E2E8F0" strokeWidth="1.6" />
                  <circle cx="18" cy="18" r="7" fill="#1E3A8A" stroke="#FACC15" strokeWidth="1" />
                  <polygon
                    points="18,12 19.6,16.1 24,16.1 20.5,18.7 21.8,22.8 18,20.3 14.2,22.8 15.5,18.7 12,16.1 16.4,16.1"
                    fill="#F8FAFC"
                  />
                </svg>

                <div>
                  <div
                    className="font-mono hero-marvel-badge-meta hero-marvel-badge-label"
                    style={{
                      color: '#94A3B8',
                      letterSpacing: '0.15em',
                    }}
                  >
                    <span style={{ color: '#FACC15' }}>{activePill === 'venue' ? '▼' : '◂'}</span>
                    <span>HQ // VENUE</span>
                  </div>
                  <div
                    className="font-display hero-marvel-badge-title"
                    style={{
                      fontWeight: 800,
                      color: '#FEF08A',
                      letterSpacing: '0.06em',
                      textShadow: '0 0 14px rgba(250, 204, 21, 0.45)',
                    }}
                  >
                    VIIT / VIZAG
                  </div>
                </div>
              </motion.button>

              {activePill === 'venue' && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-mono"
                  style={{
                    fontSize: '0.64rem',
                    color: '#FEF08A',
                    padding: '0.42rem 0.75rem',
                    background: 'rgba(20, 12, 16, 0.94)',
                    border: '1px solid rgba(250, 204, 21, 0.45)',
                    clipPath: 'polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px)',
                    letterSpacing: '0.06em',
                    textAlign: 'right',
                  }}
                >
                  VIGNAN&apos;S INSTITUTE OF INFO. TECH • CSE (AI)
                </motion.div>
              )}
            </div>
          </div>

          {/* 2-Column Split Hero: Left Avengers Title | Right Iron Man + Repulsor Hand Countdown */}
          <div className="hero-poster-grid" style={{ marginTop: 'clamp(0.25rem, 1vh, 0.75rem)' }}>
            {/* LEFT: Clean Avengers: Age of Ultron Hero Lockup */}
            <motion.div
              className="hero-poster-center"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65 }}
              style={{
                position: 'relative',
                zIndex: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                textAlign: 'left',
              }}
            >
              <div style={{ position: 'relative', zIndex: 4, width: '100%' }}>
                <AvengersHeroTitle />
              </div>
              <SpideyWebNotice />
            </motion.div>

            {/* RIGHT: Animated Iron Man Landing + Repulsor Charge -> THEN Countdown Opens Inside Palm */}
            <motion.div
              initial={{ opacity: 0, y: -88, x: 36, scale: 0.84, rotate: 4 }}
              animate={{ opacity: 1, y: 0, x: 0, scale: 1, rotate: 0 }}
              transition={{ duration: 0.92, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'relative',
                zIndex: 10,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                willChange: 'transform, opacity',
              }}
            >
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{
                  delay: 1.05,
                  duration: 4.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'inline-block',
                  lineHeight: 0,
                  willChange: 'transform',
                }}
              >
                <img
                  data-chibi-clear="true"
                  src="/assets/ironman-hero.png"
                  alt="Iron Man projecting the AGENTRON countdown"
                  className="hero-ironman-img"
                  style={{
                    userSelect: 'none',
                  }}
                />

                {/* Stage 1 & Ongoing: Movie-Accurate Spherical Repulsor Plasma Core */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0.85, scale: 0.72 }}
                  animate={{
                    opacity: [0.85, 1, 0.78, 0.95, 0.82],
                    scale: [0.85, 1.32, 0.96, 1.12, 0.98],
                  }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{
                    position: 'absolute',
                    left: '17.9%',
                    top: '25.4%',
                    width: '30%',
                    aspectRatio: '1 / 1',
                    x: '-50%',
                    y: '-50%',
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle, #FFFFFF 0%, #E0F2FE 24%, rgba(56, 189, 248, 0.72) 48%, rgba(14, 165, 233, 0.22) 64%, transparent 76%)',
                    pointerEvents: 'none',
                    zIndex: 5,
                    willChange: 'transform, opacity',
                  }}
                />

                {/* Stage 2: Round Holographic Countdown Opens Out From Palm After Iron Man Lands */}
                {EVENT_CONFIG.showCountdown && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.14 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.62, delay: 0.78, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      position: 'absolute',
                      left: '17.9%',
                      top: '25.4%',
                      x: '-50%',
                      y: '-50%',
                      width: 'clamp(92px, 23.5%, 118px)',
                      zIndex: 6,
                      pointerEvents: 'none',
                      willChange: 'transform, opacity',
                    }}
                  >
                    <Countdown variant="hologram" />
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Below-the-Fold Thor Lightning Announcements Showcase */}
        <ThorAnnouncements onOpenRegister={onOpenRegister} />
      </div>
    </section>
  );
};
