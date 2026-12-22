import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Phone, Plus, UserPlus } from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventConfig';
import { soundEngine } from '../utils/soundEngine';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'when-where',
    question: 'When and where is Agentron?',
    answer:
      'AGENTRON 2K26 takes place on December 29–30, 2026 at Vignan’s Institute of Information Technology (VIIT), Duvvada, Visakhapatnam. Check-in opens at 09:00 IST on Dec 29 and hacking kicks off at 10:00 IST.',
  },
  {
    id: 'team-size',
    question: 'How many people can be in a team?',
    answer:
      'Each squad must have 2 to 4 builders. Cross-year and cross-department teams from undergraduate or postgraduate programs are welcome to assemble.',
  },
  {
    id: 'reg-fee',
    question: 'Is there a registration fee?',
    answer:
      'Yes, the registration fee is ₹1,000 per team. It covers full 24-hour campus hospitality, meals, midnight fuel, mentor sessions, official swags, and participation certificates.',
  },
  {
    id: 'how-register',
    question: 'How do we register?',
    answer:
      'Click the "Register" pill in the top navigation bar or the "REGISTER YOUR SQUAD" button below, complete the registration form with your team details, and lock in your slot.',
  },
  {
    id: 'what-build',
    question: 'What will we build?',
    answer:
      'Under the "Age of Agentic AI" theme, squads build autonomous multi-agent systems that can reason, plan, invoke external tools and APIs, collaborate across workflows, and ship live real-world impact.',
  },
  {
    id: 'non-stop',
    question: 'Is it really 24 hours non-stop?',
    answer:
      'Yes! You get 24 continuous hours of building, mentor checkpoints, refreshments, and live jury demos. High-speed Wi-Fi and power strips are provided at your squad station.',
  },
  {
    id: 'prizes',
    question: 'What can we win?',
    answer:
      'Top squads win exciting cash prizes, exclusive sponsor perks, official swags, and industry jury recognition. Every team completing the sprint receives an official AGENTRON 2K26 certificate.',
  },
  {
    id: 'get-to-venue',
    question: 'How do I get to the venue?',
    answer:
      'VIIT is located at Duvvada, Visakhapatnam — easily accessible by road, city bus, or train via Duvvada Railway Station. Use the Location section on the home page for the interactive map and directions.',
  },
  {
    id: 'contact',
    question: 'Who do I contact with questions?',
    answer:
      'Reach out directly to any of our coordinators below — Mr. B A V L Sainadh (Faculty), N. Sai Sampath Vasu (Student), or S. Revanth Kumar (Student) — for instant help with registration or logistics.',
  },
];

interface FaqsPageProps {
  onBackHome: () => void;
  onOpenRegister: () => void;
}

export const FaqsPage: React.FC<FaqsPageProps> = ({ onBackHome, onOpenRegister }) => {
  const [openId, setOpenId] = useState<string>('');
  const contacts = EVENT_CONFIG.contacts;

  const handleToggle = (id: string) => {
    soundEngine.playUiClick();
    setOpenId((prev) => (prev === id ? '' : id));
  };

  return (
    <section
      id="faqs-view"
      className="section-shell"
      style={{
        minHeight: 'calc(100vh - var(--nav-height))',
        paddingTop: 'clamp(1.2rem, 2.8vw, 2rem)',
        paddingBottom: 'clamp(3.5rem, 7vw, 5.25rem)',
        position: 'relative',
      }}
    >
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Back to Home white comic pill */}
        <div style={{ marginBottom: '0.75rem' }}>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onBackHome();
            }}
            onMouseEnter={() => soundEngine.playUiHover()}
            className="faq-comic-back"
          >
            <ArrowLeft size={14} strokeWidth={2.6} />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Centered FAQS Title + Subtitle */}
        <div style={{ textAlign: 'center', marginBottom: '1.35rem' }}>
          <h1 className="faq-comic-title">FAQS</h1>
          <p className="faq-comic-subtitle">
            Everything you need to know before you assemble your squad.
          </p>
        </div>

        {/* Ultron Portrait Badge + Comic Speech Bubble */}
        <div className="faq-hero-mascot">
          <div className="faq-portrait-wrap">
            <div className="faq-portrait-card">
              <img
                src="/assets/chibi-09-ultron-prime.png"
                alt="Ultron Prime"
                className="faq-portrait-img"
              />
            </div>
            <span className="faq-nameplate">ULTRON</span>
          </div>

          <div className="faq-speech-bubble">
            <span className="faq-speech-tail" aria-hidden="true" />
            <span>
              GOT QUESTIONS? I&apos;VE GOT
              <br />
              ANSWERS. TAP ONE BELOW!
            </span>
          </div>
        </div>

        {/* White Comic Accordion Stack */}
        <div className="faq-comic-list">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="faq-comic-row"
                data-open={isOpen}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => handleToggle(item.id)}
                  onMouseEnter={() => soundEngine.playUiHover()}
                  className="faq-comic-trigger"
                >
                  <span className="faq-comic-q">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="faq-comic-plus"
                    style={{
                      transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                    }}
                  >
                    <Plus size={16} strokeWidth={3} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div className="faq-comic-answer">{item.answer}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Bottom Cream Halftone "STILL STUCK?" Card */}
        <div className="faq-stuck-card">
          <h2 className="faq-stuck-title">STILL STUCK?</h2>
          <p className="faq-stuck-sub">
            Call a coordinator, or lock in your team now.
          </p>

          <div className="faq-stuck-actions">
            {contacts.map((person) => {
              const displayName = person.name.replace(/^Mr\.\s*/i, '');
              return (
                <a
                  key={person.id}
                  href={person.telHref}
                  onClick={() => soundEngine.playUiClick()}
                  onMouseEnter={() => soundEngine.playUiHover()}
                  className="faq-contact-pill"
                >
                  <Phone size={13} strokeWidth={2.5} />
                  <span>{displayName}</span>
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenRegister();
              }}
              onMouseEnter={() => soundEngine.playUiHover()}
              className="faq-register-pill"
            >
              <UserPlus size={14} strokeWidth={2.6} />
              <span>REGISTER YOUR SQUAD</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .faq-comic-back {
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
        .faq-comic-back:hover {
          transform: translate(-1px, -2px);
          box-shadow: 4px 5px 0 #05070B;
        }
        .faq-comic-title {
          font-family: 'Bangers', 'Russo One', system-ui, sans-serif;
          font-size: clamp(2.85rem, 5.5vw, 4.1rem);
          line-height: 0.95;
          letter-spacing: 0.055em;
          color: #FFDD00;
          text-shadow: 4px 4px 0 #05070B;
          transform: skewX(-6deg);
          margin: 0 0 0.4rem;
        }
        .faq-comic-subtitle {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: clamp(0.88rem, 1.5vw, 1rem);
          font-weight: 600;
          color: #F8FAFC;
          margin: 0;
          text-shadow: 0 2px 8px rgba(5, 7, 11, 0.45);
        }
        .faq-hero-mascot {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.15rem;
          margin: 1.15rem auto 1.65rem;
          flex-wrap: wrap;
        }
        .faq-portrait-wrap {
          position: relative;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          transform: rotate(-4deg);
          flex-shrink: 0;
        }
        .faq-portrait-card {
          width: 96px;
          height: 96px;
          background-color: #FFDD00;
          background-image: radial-gradient(rgba(5, 7, 11, 0.14) 1.2px, transparent 1.2px);
          background-size: 8px 8px;
          border: 3px solid #FFFFFF;
          outline: 3px solid #05070B;
          box-shadow: 5px 5px 0 #05070B;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          overflow: hidden;
          padding-top: 6px;
        }
        .faq-portrait-img {
          width: 84%;
          height: 96%;
          object-fit: contain;
          object-position: center bottom;
          display: block;
          user-select: none;
          pointer-events: none;
        }
        .faq-nameplate {
          margin-top: -11px;
          background: #FFDD00;
          color: #05070B;
          border: 2.5px solid #05070B;
          box-shadow: 2px 2px 0 #05070B;
          padding: 0.12rem 0.65rem;
          font-family: 'Bangers', 'Orbitron', system-ui, sans-serif;
          font-size: 0.92rem;
          letter-spacing: 0.08em;
          line-height: 1;
          position: relative;
          z-index: 2;
        }
        .faq-speech-bubble {
          position: relative;
          background: #FFFFFF;
          color: #05070B;
          border: 3px solid #05070B;
          box-shadow: 5px 5px 0 #05070B;
          border-radius: 16px;
          padding: 0.72rem 1.2rem;
          font-family: 'Bangers', 'Russo One', system-ui, sans-serif;
          font-size: clamp(1.05rem, 1.8vw, 1.28rem);
          line-height: 1.15;
          letter-spacing: 0.045em;
          transform: skewX(-4deg);
        }
        .faq-speech-tail {
          position: absolute;
          left: -10px;
          top: 50%;
          width: 16px;
          height: 16px;
          background: #FFFFFF;
          border-left: 3px solid #05070B;
          border-bottom: 3px solid #05070B;
          transform: translateY(-50%) rotate(45deg);
        }
        .faq-comic-list {
          max-width: 780px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 0.78rem;
        }
        .faq-comic-row {
          background: #FFFFFF;
          border: 2.5px solid #05070B;
          box-shadow: 4px 4px 0 #05070B;
          border-radius: 14px;
          overflow: hidden;
          transition: transform 0.16s ease, box-shadow 0.16s ease;
        }
        .faq-comic-row:hover {
          transform: translate(-1px, -1px);
          box-shadow: 5px 6px 0 #05070B;
        }
        .faq-comic-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.92rem 1.2rem;
          background: transparent;
          border: none;
          text-align: left;
          cursor: pointer;
        }
        .faq-comic-q {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: clamp(0.92rem, 1.45vw, 1.02rem);
          font-weight: 800;
          color: #0F172A;
          line-height: 1.3;
        }
        .faq-comic-plus {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #B91C1C;
          border: 2px solid #05070B;
          color: #FFFFFF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: transform 0.24s ease, background 0.18s ease;
        }
        .faq-comic-row[data-open="true"] .faq-comic-plus {
          background: #05070B;
          color: #FFDD00;
        }
        .faq-comic-answer {
          padding: 0 1.2rem 1rem;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 0.9rem;
          font-weight: 600;
          line-height: 1.6;
          color: #334155;
          border-top: 2px dashed rgba(15, 23, 42, 0.12);
          padding-top: 0.75rem;
        }
        .faq-stuck-card {
          max-width: 780px;
          margin: 1.75rem auto 0;
          padding: 1.25rem 1.35rem 1.3rem;
          border-radius: 16px;
          background-color: #FFFBEB;
          background-image: radial-gradient(rgba(5, 7, 11, 0.1) 1.2px, transparent 1.2px);
          background-size: 9px 9px;
          border: 2.5px solid #05070B;
          box-shadow: 5px 5px 0 #05070B;
        }
        .faq-stuck-title {
          font-family: 'Bangers', 'Russo One', system-ui, sans-serif;
          font-size: 1.65rem;
          letter-spacing: 0.045em;
          color: #05070B;
          transform: skewX(-5deg);
          display: inline-block;
          margin: 0 0 0.15rem;
          line-height: 1;
        }
        .faq-stuck-sub {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 0.86rem;
          font-weight: 600;
          color: #334155;
          margin: 0 0 0.95rem;
        }
        .faq-stuck-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.6rem;
        }
        .faq-contact-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.38rem;
          padding: 0.48rem 0.92rem;
          border-radius: 9999px;
          background: #FFFFFF;
          color: #05070B;
          border: 2px solid #05070B;
          box-shadow: 2px 2px 0 #05070B;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          font-size: 0.8rem;
          font-weight: 700;
          text-decoration: none;
          transition: transform 0.15s ease, background 0.15s ease;
        }
        .faq-contact-pill:hover {
          background: #FFDD00;
          transform: translate(-1px, -2px);
        }
        .faq-register-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          padding: 0.5rem 1.15rem;
          border-radius: 9999px;
          background: #DC2626;
          color: #FFFFFF;
          border: 2px solid #05070B;
          box-shadow: 3px 3px 0 #05070B;
          font-family: 'Bangers', 'Orbitron', system-ui, sans-serif;
          font-size: 1.08rem;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: transform 0.15s ease, background 0.15s ease;
        }
        .faq-register-pill:hover {
          background: #EF4444;
          transform: translate(-1px, -2px);
        }
        @media (max-width: 560px) {
          .faq-speech-tail {
            display: none;
          }
          .faq-comic-trigger {
            padding: 0.82rem 0.95rem;
          }
          .faq-stuck-card {
            padding: 1.05rem 1rem;
          }
        }
      `}</style>
    </section>
  );
};
