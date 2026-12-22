import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface TimelineEvent {
  time: string;
  title: string;
  tag: string;
  desc: string;
  color: string;
}

const DAY_1_EVENTS: TimelineEvent[] = [
  {
    time: '9:00 AM',
    title: 'SQUAD CHECK-IN',
    tag: 'ASSEMBLY',
    desc: 'Get registered, collect your badges & set up at VIIT HQ.',
    color: '#EF4444',
  },
  {
    time: '10:00 AM',
    title: 'HACKATHON BEGINS',
    tag: 'LAUNCH',
    desc: 'Opening briefing & official 24-hour sprint kick-off.',
    color: '#38BDF8',
  },
  {
    time: '1:00 PM',
    title: 'LUNCH BREAK',
    tag: 'RECHARGE',
    desc: 'Fuel up your squad — you will need full energy ahead.',
    color: '#FFDD00',
  },
  {
    time: '5:00 PM',
    title: 'SNACK BREAK',
    tag: 'RECHARGE',
    desc: 'Quick recharge before diving deeper into your build.',
    color: '#F97316',
  },
  {
    time: '6:30 PM',
    title: 'IDEA EVALUATION',
    tag: 'REVIEW',
    desc: 'Present your agentic architecture & get mentor feedback.',
    color: '#22C55E',
  },
  {
    time: '8:00 PM',
    title: 'DINNER',
    tag: 'RECHARGE',
    desc: 'Night mission fueling station. Eat well, ship harder.',
    color: '#FFDD00',
  },
  {
    time: '9:00 PM',
    title: 'EXPERT SESSION',
    tag: 'BRIEFING',
    desc: 'Gain insights, guidance & pro tips from industry mentors.',
    color: '#38BDF8',
  },
  {
    time: '10:00 PM',
    title: 'MIDNIGHT SNACKS',
    tag: 'RECHARGE',
    desc: 'Late-night fuel to keep your autonomous agents online.',
    color: '#F97316',
  },
  {
    time: '10:30 PM',
    title: 'MUSIC & GAMES',
    tag: 'BREAK',
    desc: 'Relax, reset & recharge with squad vibes.',
    color: '#A855F7',
  },
];

const DAY_2_EVENTS: TimelineEvent[] = [
  {
    time: '2:00 AM',
    title: 'FINAL SPRINT',
    tag: 'BUILD',
    desc: 'Last push to polish your autonomous agents & live demos.',
    color: '#38BDF8',
  },
  {
    time: '5:00 AM',
    title: 'PROTOTYPE SUBMISSION',
    tag: 'SUBMIT',
    desc: 'Lock in your final working prototype, repo & demo deck.',
    color: '#F97316',
  },
  {
    time: '7:00 AM',
    title: 'BREAKFAST',
    tag: 'RECHARGE',
    desc: 'Morning rations for the final pitch. Stay sharp, Avenger.',
    color: '#FFDD00',
  },
  {
    time: '9:00 AM',
    title: 'TOP TEAMS PITCHING',
    tag: 'REVIEW',
    desc: 'Finalists present live agent demos before the jury.',
    color: '#A855F7',
  },
  {
    time: '10:00 AM',
    title: 'RESULTS DECLARATION',
    tag: 'FINALS',
    desc: 'Winners crowned, cash prizes, swags & certificates awarded.',
    color: '#22C55E',
  },
];

interface TimelineCardRowProps {
  event: TimelineEvent;
  index: number;
}

const TimelineCardRow: React.FC<TimelineCardRowProps> = ({ event, index }) => {
  const isLeft = index % 2 === 0;

  return (
    <div className={`tl-row ${isLeft ? 'tl-row--left' : 'tl-row--right'}`}>
      <div className="tl-slot tl-slot--left">
        {isLeft && (
          <motion.article
            initial={{ opacity: 0, x: -34, y: 20 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            className="tl-card tl-card--left"
            style={{
              boxShadow: `6px 6px 0 ${event.color}, 9px 9px 0 #05070B`,
            }}
          >
            <div className="tl-card-meta tl-card-meta--left">
              <span className="tl-tag">{event.tag}</span>
              <span className="tl-time">{event.time}</span>
            </div>
            <h3 className="tl-card-title">{event.title}</h3>
            <p className="tl-card-desc">{event.desc}</p>
          </motion.article>
        )}
      </div>

      <div className="tl-node-col" aria-hidden="true">
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="tl-node-dot"
          style={{
            background: event.color,
            boxShadow: `0 0 14px ${event.color}, 0 0 0 3px #05070B`,
          }}
        />
      </div>

      <div className="tl-slot tl-slot--right">
        <motion.article
          initial={{ opacity: 0, x: 34, y: 20 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className={`tl-card tl-card--right ${isLeft ? 'tl-mobile-only' : ''}`}
          style={{
            boxShadow: `6px 6px 0 ${event.color}, 9px 9px 0 #05070B`,
          }}
        >
          <div className="tl-card-meta">
            <span className="tl-time">{event.time}</span>
            <span className="tl-tag">{event.tag}</span>
          </div>
          <h3 className="tl-card-title">{event.title}</h3>
          <p className="tl-card-desc">{event.desc}</p>
        </motion.article>
      </div>
    </div>
  );
};

interface TimelinePageProps {
  onBackHome: () => void;
}

export const TimelinePage: React.FC<TimelinePageProps> = ({ onBackHome }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 72%', 'end 68%'],
  });
  const spineScale = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="timeline-view"
      className="section-shell"
      style={{
        minHeight: 'calc(100vh - var(--nav-height))',
        paddingTop: 'clamp(1.2rem, 2.8vw, 2rem)',
        paddingBottom: 'clamp(4rem, 7vw, 5.5rem)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Back to Home white comic pill (matches FaqsPage) */}
        <div style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onBackHome();
            }}
            onMouseEnter={() => soundEngine.playUiHover()}
            className="tl-back-pill"
          >
            <ArrowLeft size={14} strokeWidth={2.6} />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Marvel Studios-style [AGENT] | TIMELINE title lockup */}
        <div className="tl-hero-lockup">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="tl-marvel-poster-wrap"
          >
            <h1 className="tl-sr-only">AGENT TIMELINE</h1>
            <img
              src="/assets/vision-marvel-timeline.png"
              alt="Cartoon Vision leaning on the Marvel Studios style AGENT TIMELINE logo"
              className="tl-marvel-poster-img"
            />
          </motion.div>

          <p className="tl-hero-subtitle">
            Two days, one mission — follow every phase of AGENTRON 2K26 as you scroll down.
          </p>
        </div>

        {/* Hero Zig-Zag Track */}
        <div ref={trackRef} className="tl-track">
          <div className="tl-spine-bg" aria-hidden="true" />
          <motion.div
            className="tl-spine-progress"
            style={{ scaleY: spineScale }}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="tl-ribbon-wrap"
          >
            <span className="tl-ribbon tl-ribbon--day1">DEC 29 — DAY 1</span>
          </motion.div>

          <div className="tl-events">
            {DAY_1_EVENTS.map((event, idx) => (
              <TimelineCardRow key={`d1-${event.time}`} event={event} index={idx} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="tl-overnight-wrap"
          >
            <span className="tl-overnight-pill">⚡ OVERNIGHT BUILD ⚡</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="tl-ribbon-wrap"
          >
            <span className="tl-ribbon tl-ribbon--day2">DEC 30 — DAY 2</span>
          </motion.div>

          <div className="tl-events">
            {DAY_2_EVENTS.map((event, idx) => (
              <TimelineCardRow key={`d2-${event.time}`} event={event} index={idx + 1} />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .tl-back-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          padding: 0.45rem 0.95rem;
          border-radius: 9999px;
          background: #FFFFFF;
          color: #05070B;
          border: 2.5px solid #05070B;
          box-shadow: 3px 3px 0 #05070B;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 0.8rem;
          font-weight: 800;
          cursor: pointer;
          transition: transform 0.16s ease, box-shadow 0.16s ease;
        }
        .tl-back-pill:hover {
          transform: translate(-1px, -2px);
          box-shadow: 4px 5px 0 #05070B;
        }
        .tl-hero-lockup {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin: 0.25rem auto 1rem;
        }
        .tl-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        .tl-marvel-poster-wrap {
          width: 100%;
          max-width: 720px;
          margin: 0.25rem auto 0.55rem;
          will-change: transform, opacity;
        }
        .tl-marvel-poster-img {
          width: 100%;
          height: auto;
          display: block;
          user-select: none;
          pointer-events: none;
          filter:
            drop-shadow(0 0 22px rgba(226, 54, 54, 0.22))
            drop-shadow(0 12px 26px rgba(0, 0, 0, 0.55));
        }
        .tl-hero-subtitle {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: clamp(0.88rem, 1.5vw, 1.02rem);
          font-weight: 600;
          color: #E2E8F0;
          max-width: 560px;
          margin: 0.25rem auto 0;
          text-shadow: 0 2px 10px rgba(5, 7, 11, 0.5);
        }
        @media (max-width: 600px) {
          .tl-marvel-poster-wrap {
            max-width: 100%;
          }
        }
        .tl-track {
          position: relative;
          max-width: 920px;
          margin: 2rem auto 0;
          padding-block: 0.75rem 1.5rem;
        }
        .tl-spine-bg,
        .tl-spine-progress {
          position: absolute;
          left: 50%;
          top: 0;
          bottom: 0;
          width: 4px;
          transform: translateX(-50%);
          border-radius: 999px;
          pointer-events: none;
        }
        .tl-spine-bg {
          background: rgba(255, 255, 255, 0.16);
        }
        .tl-spine-progress {
          transform-origin: top center;
          background: linear-gradient(180deg, #EF4444 0%, #38BDF8 35%, #A855F7 68%, #FFDD00 84%, #22C55E 100%);
          box-shadow: 0 0 14px rgba(56, 189, 248, 0.65);
        }
        .tl-ribbon-wrap,
        .tl-overnight-wrap {
          position: relative;
          z-index: 4;
          display: flex;
          justify-content: center;
          margin-block: 1rem 1.6rem;
        }
        .tl-overnight-wrap {
          margin-block: 2.2rem 1.8rem;
        }
        .tl-ribbon {
          font-family: 'Bangers', 'Russo One', system-ui, sans-serif;
          font-size: clamp(1.15rem, 2vw, 1.45rem);
          letter-spacing: 0.08em;
          padding: 0.36rem 1.3rem;
          border: 3px solid #05070B;
          box-shadow: 5px 5px 0 #05070B;
          transform: skewX(-7deg);
        }
        .tl-ribbon--day1 {
          background: #EF4444;
          color: #FFFFFF;
        }
        .tl-ribbon--day2 {
          background: #22C55E;
          color: #05070B;
        }
        .tl-overnight-pill {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          padding: 0.42rem 1.15rem;
          background: #05070B;
          color: #FFDD00;
          border: 2.5px solid #FFDD00;
          box-shadow: 0 0 18px rgba(255, 221, 0, 0.28), 4px 4px 0 #05070B;
          border-radius: 999px;
        }
        .tl-events {
          display: flex;
          flex-direction: column;
          gap: 1.35rem;
        }
        .tl-row {
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 44px minmax(0, 1fr);
          align-items: center;
        }
        .tl-node-col {
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 4;
        }
        .tl-node-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: inline-block;
        }
        .tl-slot--left {
          display: flex;
          justify-content: flex-end;
        }
        .tl-slot--right {
          display: flex;
          justify-content: flex-start;
        }
        .tl-card {
          width: 100%;
          max-width: 380px;
          background-color: #F8FAFC;
          background-image: radial-gradient(rgba(11, 23, 51, 0.085) 1.2px, transparent 1.2px);
          background-size: 10px 10px;
          border: 3px solid #05070B;
          border-radius: 14px;
          padding: 0.9rem 1.1rem 0.95rem;
          transition: transform 0.18s ease;
        }
        .tl-card:hover {
          transform: translate(-2px, -3px);
        }
        .tl-card--left {
          text-align: right;
        }
        .tl-card--right {
          text-align: left;
        }
        .tl-card-meta {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          margin-bottom: 0.36rem;
        }
        .tl-card-meta--left {
          justify-content: flex-end;
        }
        .tl-time {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          padding: 0.18rem 0.55rem;
          background: #05070B;
          color: #FFDD00;
          border-radius: 4px;
          border: 1.5px solid #05070B;
        }
        .tl-tag {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.62rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          padding: 0.16rem 0.48rem;
          background: #E2E8F0;
          color: #0F172A;
          border-radius: 4px;
          border: 1.5px solid #05070B;
        }
        .tl-card-title {
          font-family: 'Bangers', 'Russo One', system-ui, sans-serif;
          font-size: clamp(1.32rem, 2.2vw, 1.62rem);
          line-height: 1.05;
          letter-spacing: 0.045em;
          color: #05070B;
          transform: skewX(-5deg);
          display: inline-block;
          margin: 0 0 0.25rem;
        }
        .tl-card-desc {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          line-height: 1.48;
          color: #334155;
          margin: 0;
        }
        .tl-mobile-only {
          display: none;
        }
        @media (max-width: 768px) {
          .tl-spine-bg,
          .tl-spine-progress {
            left: 16px;
            transform: none;
          }
          .tl-ribbon-wrap,
          .tl-overnight-wrap {
            justify-content: flex-start;
            padding-left: 38px;
          }
          .tl-row {
            grid-template-columns: 36px minmax(0, 1fr);
          }
          .tl-slot--left {
            display: none;
          }
          .tl-mobile-only {
            display: block;
          }
          .tl-card {
            max-width: 100%;
          }
        }
      `}</style>
    </section>
  );
};
