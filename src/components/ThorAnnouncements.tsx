import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { Bell, ChevronRight, Lock, RotateCcw, Sparkles, UserPlus, Zap } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventConfig';
import { useAgentronStore } from '../data/adminStore';
import { soundEngine } from '../utils/soundEngine';

type SequencePhase = 'idle' | 'walking' | 'windup' | 'hit' | 'broken';

const DOOR_SHARDS = [
  { id: 's1', x: -120, y: -88, r: -48, w: 34, h: 26, clip: 'polygon(0 0, 100% 18%, 72% 100%, 8% 82%)' },
  { id: 's2', x: 150, y: -84, r: 52, w: 38, h: 24, clip: 'polygon(14% 0, 100% 10%, 84% 100%, 0 78%)' },
  { id: 's3', x: -90, y: 18, r: -64, w: 30, h: 32, clip: 'polygon(0 20%, 92% 0, 100% 85%, 18% 100%)' },
  { id: 's4', x: 185, y: 20, r: 68, w: 32, h: 30, clip: 'polygon(12% 0, 100% 28%, 78% 100%, 0 88%)' },
  { id: 's5', x: -75, y: 92, r: -35, w: 40, h: 22, clip: 'polygon(0 12%, 88% 0, 100% 92%, 12% 100%)' },
  { id: 's6', x: 120, y: 98, r: 42, w: 36, h: 24, clip: 'polygon(18% 0, 100% 15%, 85% 100%, 0 80%)' },
  { id: 's7', x: 20, y: -112, r: -28, w: 26, h: 24, clip: 'polygon(10% 0, 100% 35%, 68% 100%, 0 70%)' },
  { id: 's8', x: 45, y: 108, r: 34, w: 28, h: 22, clip: 'polygon(0 0, 95% 20%, 82% 100%, 22% 90%)' },
];

const BOLT_CORNERS: React.CSSProperties[] = [
  { top: '12px', left: '14px' },
  { top: '12px', right: '14px' },
  { bottom: '12px', left: '14px' },
  { bottom: '12px', right: '14px' },
];

/**
 * Single continuous white stage inside the riveted grey Announcements frame:
 * Chibi Thor stands inside on the left (zero box around him), walks up to the
 * inner sealed wall, beats it with Mjolnir, and breaks it open to reveal the dispatch.
 */
interface ThorAnnouncementsProps {
  onOpenRegister?: () => void;
}

export const ThorAnnouncements: React.FC<ThorAnnouncementsProps> = ({ onOpenRegister }) => {
  const { announcements: storeAnnouncements } = useAgentronStore();
  const published = storeAnnouncements.filter((a) => a.published);
  const announcements = published.length > 0 ? published : EVENT_CONFIG.announcements;
  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState<SequencePhase>('idle');
  const [runId, setRunId] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const enteredView = useInView(stageRef, { amount: 0.55 });
  const anyPartVisible = useInView(stageRef, { amount: 0.02 });
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const startSequence = useCallback(
    (targetIndex: number) => {
      clearTimers();
      setActiveIndex((targetIndex + announcements.length) % announcements.length);
      setRunId((prev) => prev + 1);
      setPhase('walking');

      const t1 = window.setTimeout(() => setPhase('windup'), 1120);
      const t2 = window.setTimeout(() => {
        setPhase('hit');
        soundEngine.playEnergyCharge();
      }, 1420);
      const t3 = window.setTimeout(() => setPhase('broken'), 1640);

      timersRef.current.push(t1, t2, t3);
    },
    [announcements.length, clearTimers]
  );

  useEffect(() => {
    if (enteredView && phase === 'idle') {
      startSequence(activeIndex);
    } else if (!anyPartVisible && phase !== 'idle') {
      clearTimers();
      setPhase('idle');
    }
  }, [enteredView, anyPartVisible, phase, activeIndex, startSequence, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const current = announcements[activeIndex] ?? announcements[0];
  const doorClosed = phase !== 'broken';

  return (
    <section
      ref={stageRef}
      aria-label="Event Announcements"
      style={{
        marginTop: '3.25rem',
        position: 'relative',
        paddingBlock: '1rem 0.5rem',
      }}
    >
      <style>{`
        .thor-room-grid {
          display: grid;
          grid-template-columns: 185px minmax(0, 1fr);
          gap: 0px;
          align-items: stretch;
          min-height: 225px;
        }
        @media (max-width: 720px) {
          .thor-room-grid {
            grid-template-columns: 1fr;
          }
          .thor-inside-walk {
            min-height: 155px !important;
            justify-content: center !important;
          }
        }
      `}</style>

      {/* Top Controls Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '0.85rem',
          marginBottom: '1.25rem',
          paddingBottom: '0.85rem',
          borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: '#FACC15',
              border: '2.5px solid #05070B',
              boxShadow: '2px 3px 0 #000000',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#05070B',
              flexShrink: 0,
            }}
          >
            <Zap size={18} strokeWidth={2.6} />
          </div>
          <div>
            <div
              className="font-mono"
              style={{
                fontSize: '0.66rem',
                letterSpacing: '0.16em',
                color: '#FACC15',
                fontWeight: 800,
              }}
            >
              ASGARDIAN DISPATCH // LIVE ANNOUNCEMENTS
            </div>
            <h2
              style={{
                fontFamily: "'Russo One', 'Orbitron', system-ui, sans-serif",
                fontSize: 'clamp(1.25rem, 2.4vw, 1.75rem)',
                fontWeight: 400,
                letterSpacing: '0.06em',
                transform: 'skewX(-6deg)',
                lineHeight: 1.1,
                marginTop: '0.15rem',
              }}
            >
              <span style={{ color: '#FFFFFF' }}>THOR </span>
              <span style={{ color: '#7DD3FC' }}>ANNOUNCEMENTS</span>
            </h2>
          </div>
        </div>

        {/* Dispatch Number Pills & Replay Button */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
          {announcements.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  startSequence(idx);
                }}
                onMouseEnter={() => soundEngine.playUiHover()}
                className="font-mono"
                style={{
                  padding: '0.38rem 0.78rem',
                  borderRadius: '8px',
                  background: active ? '#FACC15' : '#1E293B',
                  border: '2px solid #05070B',
                  boxShadow: '2px 3px 0 #000000',
                  color: active ? '#05070B' : '#CBD5E1',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                }}
              >
                0{idx + 1}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              startSequence(activeIndex);
            }}
            onMouseEnter={() => soundEngine.playUiHover()}
            className="font-mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.4rem 0.9rem',
              borderRadius: '8px',
              background: '#EF4444',
              border: '2px solid #05070B',
              boxShadow: '2px 3px 0 #000000',
              color: '#FFFFFF',
              fontSize: '0.68rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            <RotateCcw size={12} />
            <span>Replay Smash</span>
          </button>
        </div>
      </div>

      {/* OUTER RIVETED GREY PANEL */}
      <motion.div
        key={`door-box-${runId}`}
        animate={
          phase === 'hit'
            ? { x: [0, 8, -6, 5, -3, 0], y: [0, 3, -3, 2, 0] }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.24 }}
        style={{
          position: 'relative',
          borderRadius: '22px',
          background: '#C8CCD0',
          border: '3.5px solid #05070B',
          boxShadow: '6px 8px 0 #000000',
          padding: 'clamp(1rem, 2.2vw, 1.45rem) clamp(1.05rem, 2.4vw, 1.65rem)',
          willChange: 'transform',
        }}
      >
        {/* Four Corner Rivet Bolts */}
        {BOLT_CORNERS.map((pos, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              position: 'absolute',
              ...pos,
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#9CA3AF',
              border: '2px solid #05070B',
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Top Center Solid Yellow Pill Badge */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '0.95rem',
          }}
        >
          <div
            className="font-display"
            style={{
              padding: '0.45rem 1.55rem',
              borderRadius: '11px',
              background: '#FACC15',
              border: '3px solid #05070B',
              boxShadow: '3px 4px 0 #000000',
              color: '#05070B',
              fontSize: 'clamp(0.82rem, 1.45vw, 0.98rem)',
              fontWeight: 900,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            ANNOUNCEMENTS
          </div>
        </div>

        {/* SINGLE CONTINUOUS SOLID WHITE INNER SCREEN (Thor Inside + Sealed Wall Right Next to Him) */}
        <div
          className="thor-room-grid"
          style={{
            position: 'relative',
            borderRadius: '14px',
            background: '#FFFFFF',
            border: '3px solid #05070B',
            boxShadow: 'inset 0 5px 0 rgba(0, 0, 0, 0.12)',
            overflow: 'hidden',
          }}
        >
          {/* LEFT INSIDE SAME WHITE SCREEN: Chibi Thor (Zero Extra Box) */}
          <div
            className="thor-inside-walk"
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'flex-end',
              paddingBottom: '12px',
              zIndex: 12,
              pointerEvents: 'none',
            }}
          >
            <motion.div
              key={`thor-walk-${runId}`}
              initial={{ x: -120, opacity: 0 }}
              animate={
                phase === 'idle'
                  ? { x: -120, opacity: 0 }
                  : phase === 'walking'
                  ? {
                      x: 12,
                      opacity: 1,
                      y: [0, -12, 0, -12, 0, -9, 0],
                      rotate: [-4, 4, -4, 4, -3, 3, 0],
                    }
                  : phase === 'windup'
                  ? { x: 6, opacity: 1, y: -4, rotate: -7 }
                  : phase === 'hit'
                  ? { x: 32, opacity: 1, y: 0, rotate: 9 }
                  : { x: 8, opacity: 1, y: 0, rotate: 0 }
              }
              transition={{
                x:
                  phase === 'walking'
                    ? { duration: 1.1, ease: 'easeOut' }
                    : { duration: 0.16, ease: 'easeOut' },
                opacity: { duration: 0.25 },
                y:
                  phase === 'walking'
                    ? { duration: 1.1, times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1], ease: 'easeInOut' }
                    : { duration: 0.16 },
                rotate:
                  phase === 'walking'
                    ? { duration: 1.1, times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1], ease: 'easeInOut' }
                    : { duration: 0.16 },
              }}
              style={{
                position: 'relative',
                width: '175px',
                aspectRatio: '1 / 1',
                willChange: 'transform, opacity',
              }}
            >
              {/* Mjolnir Layer Beating Directly Against the Inner Wall */}
              <motion.img
                src="/assets/thor-chibi-hammer.png"
                alt=""
                aria-hidden="true"
                animate={{
                  rotate: phase === 'windup' ? -78 : phase === 'hit' ? 32 : 0,
                }}
                transition={{
                  duration: phase === 'hit' ? 0.14 : 0.25,
                  ease: phase === 'hit' ? [0.4, 0, 1, 1] : 'easeOut',
                }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  transformOrigin: '67% 62%',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  zIndex: 3,
                  willChange: 'transform',
                }}
              />

              <img
                src="/assets/thor-chibi-body.png"
                alt="Chibi Thor inside announcements screen breaking the sealed wall"
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  zIndex: 5,
                }}
              />

              {/* Thunder Impact Flash Right on the Wall Surface */}
              {phase === 'hit' && (
                <motion.svg
                  viewBox="0 0 80 80"
                  aria-hidden="true"
                  initial={{ scale: 0.4, opacity: 1 }}
                  animate={{ scale: 1.75, opacity: 0 }}
                  transition={{ duration: 0.34, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    right: '-22%',
                    top: '56%',
                    width: '80px',
                    height: '80px',
                    marginTop: '-40px',
                    pointerEvents: 'none',
                    zIndex: 16,
                  }}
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
          </div>

          {/* RIGHT SIDE INSIDE SAME WHITE SCREEN: Breakable Wall + Revealed Announcement */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'clamp(1.05rem, 2.4vw, 1.55rem) clamp(1rem, 2.2vw, 1.65rem)',
              overflow: 'hidden',
            }}
          >
            {/* REVEALED ANNOUNCEMENT */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${current.id}-${phase === 'broken' ? 'open' : 'hidden'}`}
                initial={{ opacity: 0, y: 10 }}
                animate={
                  phase === 'broken'
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0.05, y: 8 }
                }
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  width: '100%',
                  position: 'relative',
                  zIndex: 2,
                  willChange: 'transform, opacity',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.6rem',
                    marginBottom: '0.6rem',
                  }}
                >
                  <span
                    className="font-mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.38rem',
                      fontSize: '0.68rem',
                      letterSpacing: '0.1em',
                      padding: '0.24rem 0.62rem',
                      borderRadius: '7px',
                      background: '#05070B',
                      color: '#FACC15',
                      fontWeight: 800,
                    }}
                  >
                    <Bell size={12} />
                    {current.tag}
                  </span>

                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.65rem',
                      letterSpacing: '0.08em',
                      color: '#05070B',
                      padding: '0.24rem 0.68rem',
                      borderRadius: '8px',
                      background: '#FACC15',
                      border: '2px solid #05070B',
                      boxShadow: '2px 2px 0 #000000',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.32rem',
                    }}
                  >
                    <Sparkles size={11} color="#05070B" />
                    {current.meta}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: "'Russo One', 'Orbitron', system-ui, sans-serif",
                    fontSize: 'clamp(1.2rem, 2.3vw, 1.65rem)',
                    fontWeight: 400,
                    letterSpacing: '0.02em',
                    color: '#05070B',
                    textShadow: 'none',
                    lineHeight: 1.2,
                    marginBottom: '0.45rem',
                  }}
                >
                  {current.title}
                </h3>

                <p
                  style={{
                    fontSize: '0.93rem',
                    color: '#1E293B',
                    textShadow: 'none',
                    fontWeight: 600,
                    lineHeight: 1.55,
                    maxWidth: '64ch',
                  }}
                >
                  {current.summary}
                </p>

                <div
                  style={{
                    marginTop: '0.9rem',
                    paddingTop: '0.65rem',
                    borderTop: '2px solid #E2E8F0',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.6rem',
                  }}
                >
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.66rem',
                      color: '#475569',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                    }}
                  >
                    DISPATCH {String(activeIndex + 1).padStart(2, '0')} OF{' '}
                    {String(announcements.length).padStart(2, '0')}
                  </span>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    {current.id === 'reg-open' && onOpenRegister && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onOpenRegister();
                        }}
                        onMouseEnter={() => soundEngine.playUiHover()}
                        className="font-mono"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.34rem 0.85rem',
                          borderRadius: '8px',
                          background: '#EF4444',
                          border: '2px solid #05070B',
                          boxShadow: '2px 2px 0 #000000',
                          color: '#FFFFFF',
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          letterSpacing: '0.08em',
                          cursor: 'pointer',
                        }}
                      >
                        <UserPlus size={13} />
                        <span>REGISTER NOW</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        startSequence(activeIndex + 1);
                      }}
                      onMouseEnter={() => soundEngine.playUiHover()}
                      className="font-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.32rem 0.72rem',
                        borderRadius: '8px',
                        background: '#38BDF8',
                        border: '2px solid #05070B',
                        boxShadow: '2px 2px 0 #000000',
                        color: '#05070B',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        letterSpacing: '0.08em',
                        cursor: 'pointer',
                      }}
                    >
                      <span>NEXT SMASH</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* INNER SEALED WALL / DOOR STANDING RIGHT IN FRONT OF THOR */}
            <motion.div
              aria-hidden="true"
              initial={{ x: '0%', rotate: 0, opacity: 1 }}
              animate={
                doorClosed
                  ? { x: '0%', rotate: 0, opacity: 1 }
                  : { x: '-115%', rotate: -10, opacity: 0 }
              }
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                width: '50.5%',
                background: '#334155',
                borderLeft: '3px solid #05070B',
                borderRight: '3px solid #05070B',
                zIndex: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                paddingLeft: '1rem',
                willChange: 'transform, opacity',
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '62%',
                  borderRadius: '4px',
                  background:
                    'repeating-linear-gradient(to bottom, #FACC15 0px, #FACC15 10px, #05070B 10px, #05070B 20px)',
                }}
              />
            </motion.div>

            <motion.div
              aria-hidden="true"
              initial={{ x: '0%', rotate: 0, opacity: 1 }}
              animate={
                doorClosed
                  ? { x: '0%', rotate: 0, opacity: 1 }
                  : { x: '115%', rotate: 10, opacity: 0 }
              }
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                right: 0,
                width: '50.5%',
                background: '#334155',
                borderLeft: '3px solid #05070B',
                zIndex: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: '1rem',
                willChange: 'transform, opacity',
              }}
            >
              <div
                style={{
                  width: '8px',
                  height: '62%',
                  borderRadius: '4px',
                  background:
                    'repeating-linear-gradient(to bottom, #FACC15 0px, #FACC15 10px, #05070B 10px, #05070B 20px)',
                }}
              />
            </motion.div>

            {/* Center Yellow & Black Comic Lock Seal on the Wall */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 1, opacity: 1 }}
              animate={
                doorClosed
                  ? { scale: phase === 'hit' ? 1.24 : 1, opacity: 1 }
                  : { scale: 1.65, opacity: 0 }
              }
              transition={{ duration: 0.24 }}
              style={{
                position: 'absolute',
                zIndex: 7,
                padding: '0.65rem 1.25rem',
                borderRadius: '12px',
                background: '#FACC15',
                border: '3px solid #05070B',
                boxShadow: '4px 5px 0 #000000',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                pointerEvents: 'none',
                willChange: 'transform, opacity',
              }}
            >
              <Lock size={18} color="#05070B" strokeWidth={2.6} />
              <div>
                <div
                  className="font-mono"
                  style={{
                    fontSize: '0.58rem',
                    letterSpacing: '0.14em',
                    color: '#05070B',
                    fontWeight: 800,
                  }}
                >
                  SEALED WALL
                </div>
                <div
                  className="font-display"
                  style={{
                    fontSize: '0.86rem',
                    color: '#05070B',
                    fontWeight: 900,
                    letterSpacing: '0.05em',
                  }}
                >
                  ANNOUNCEMENT LOCKED
                </div>
              </div>
            </motion.div>

            {/* Shattering Steel Shards Bursting Out When Wall Breaks */}
            {phase === 'broken' &&
              DOOR_SHARDS.map((shard) => (
                <motion.div
                  key={`shard-${runId}-${shard.id}`}
                  aria-hidden="true"
                  initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: shard.x,
                    y: shard.y,
                    rotate: shard.r,
                    opacity: 0,
                    scale: 0.4,
                  }}
                  transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    position: 'absolute',
                    width: `${shard.w}px`,
                    height: `${shard.h}px`,
                    background: '#9CA3AF',
                    border: '2px solid #05070B',
                    clipPath: shard.clip,
                    pointerEvents: 'none',
                    zIndex: 8,
                    willChange: 'transform, opacity',
                  }}
                />
              ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
};
