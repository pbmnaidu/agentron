import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FileText,
  FolderGit2,
  Link2,
  Lock,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import { AgentronLogo } from '../components/AgentronLogo';
import {
  AdminUser,
  PptSubmission,
  ProjectSubmission,
  TeamQuery,
  useAgentronStore,
} from '../data/adminStore';
import { soundEngine } from '../utils/soundEngine';

type TeamTab = 'details' | 'announcements' | 'problems' | 'submissions' | 'queries';

interface TeamPageProps {
  onOpenHome: () => void;
}

const TEAM_TABS: { id: TeamTab; path: string; num: string; label: string }[] = [
  { id: 'details', path: '/team/details', num: '01', label: 'Team Details' },
  { id: 'announcements', path: '/team/announcements', num: '02', label: 'Announcements' },
  { id: 'problems', path: '/team/problems', num: '03', label: 'Problem Statements' },
  { id: 'submissions', path: '/team/submissions', num: '04', label: 'Submission Portal' },
  { id: 'queries', path: '/team/queries', num: '05', label: 'Raise Query' },
];

const MEMBER_CHARACTERS = [
  {
    hero: 'IRON MAN',
    roleTag: 'TEAM LEAD // MK-85',
    src: '/assets/chibi-01-ironman.png',
    accent: '#FACC15',
    grad: 'linear-gradient(145deg, rgba(127, 29, 29, 0.72), rgba(12, 24, 52, 0.92))',
  },
  {
    hero: 'CAPTAIN AMERICA',
    roleTag: 'MEMBER 02 // SHIELD-01',
    src: '/assets/chibi-02-cap.png',
    accent: '#38BDF8',
    grad: 'linear-gradient(145deg, rgba(30, 58, 138, 0.72), rgba(12, 24, 52, 0.92))',
  },
  {
    hero: 'INCREDIBLE HULK',
    roleTag: 'MEMBER 03 // GAMMA-03',
    src: '/assets/chibi-08-hulk.png',
    accent: '#4ADE80',
    grad: 'linear-gradient(145deg, rgba(20, 83, 45, 0.72), rgba(12, 24, 52, 0.92))',
  },
  {
    hero: 'SPIDER-MAN',
    roleTag: 'MEMBER 04 // WEB-OPS',
    src: '/assets/chibi-14-spiderman.png',
    accent: '#FB7185',
    grad: 'linear-gradient(145deg, rgba(136, 19, 55, 0.72), rgba(12, 24, 52, 0.92))',
  },
];

function getTeamTabFromUrl(): TeamTab {
  if (typeof window === 'undefined') return 'details';
  const seg = window.location.pathname.replace(/^\/team\/?/, '').split('/')[0];
  const hashSeg = window.location.hash.replace(/^#\/team\/?/, '').split('/')[0];
  const candidate = seg || hashSeg;
  const match = TEAM_TABS.find((t) => t.id === candidate);
  return match ? match.id : 'details';
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.6rem 0.85rem',
  background: 'rgba(8, 16, 36, 0.9)',
  border: '1px solid rgba(56, 189, 248, 0.35)',
  borderRadius: '8px',
  color: '#F8FAFC',
  fontSize: '0.85rem',
  outline: 'none',
};

export const TeamPage: React.FC<TeamPageProps> = ({ onOpenHome }) => {
  const {
    users,
    announcements,
    problems,
    problemPdfs,
    allowProblemSelection,
    submissionControls,
    pptSubmissions,
    projectSubmissions,
    queries,
    updateStore,
  } = useAgentronStore();

  const [selectedTeamId, setSelectedTeamId] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.sessionStorage.getItem('agentron_active_team_id') || '';
  });
  const [teamCodeInput, setTeamCodeInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TeamTab>(() => getTeamTabFromUrl());
  const [openPdfId, setOpenPdfId] = useState<string | null>(null);

  // Submission states
  const [pptLinkInput, setPptLinkInput] = useState('');
  const [driveLinkInput, setDriveLinkInput] = useState('');
  const [gitLinkInput, setGitLinkInput] = useState('');
  const [subNotice, setSubNotice] = useState<string | null>(null);

  // Query states
  const [queryMember, setQueryMember] = useState('');
  const [queryCategory, setQueryCategory] = useState<TeamQuery['category']>('Technical');
  const [queryPriority, setQueryPriority] = useState<TeamQuery['priority']>('Normal');
  const [queryMessage, setQueryMessage] = useState('');
  const [querySentNotice, setQuerySentNotice] = useState(false);

  // Right-side comic drawer refs
  const [menuOpen, setMenuOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const layerYellowRef = useRef<HTMLDivElement | null>(null);
  const layerBlueRef = useRef<HTMLDivElement | null>(null);
  const layerRedRef = useRef<HTMLDivElement | null>(null);
  const linkInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const panelFooterRef = useRef<HTMLDivElement | null>(null);
  const labelInnerRef = useRef<HTMLSpanElement | null>(null);
  const plusIconRef = useRef<HTMLSpanElement | null>(null);

  const activeTeam: AdminUser | undefined = useMemo(
    () => users.find((u) => u.id === selectedTeamId) ?? users.find((u) => u.teamCode.toLowerCase() === selectedTeamId.toLowerCase()),
    [users, selectedTeamId]
  );

  useEffect(() => {
    const dur = 0.3;
    if (labelInnerRef.current) {
      gsap.killTweensOf(labelInnerRef.current);
      gsap.to(labelInnerRef.current, { yPercent: menuOpen ? -50 : 0, duration: dur, ease: 'power3.out' });
    }
    if (plusIconRef.current) {
      gsap.killTweensOf(plusIconRef.current);
      gsap.to(plusIconRef.current, { rotate: menuOpen ? 45 : 0, duration: dur, ease: 'power3.out' });
    }
  }, [menuOpen]);

  const closeMenu = useCallback(() => {
    if (!menuOpen && !isRendered) return;
    tlRef.current?.kill();
    setMenuOpen(false);
    const layers = [layerYellowRef.current, layerBlueRef.current, layerRedRef.current].filter(Boolean);
    if (layers.length > 0) gsap.set(layers, { autoAlpha: 0 });
    const tl = gsap.timeline({ onComplete: () => setIsRendered(false) });
    tlRef.current = tl;
    if (panelRef.current) tl.to(panelRef.current, { xPercent: 100, duration: 0.32, ease: 'power3.in' }, 0);
    if (overlayRef.current) tl.to(overlayRef.current, { opacity: 0, duration: 0.25, ease: 'power2.out' }, 0.04);
  }, [menuOpen, isRendered]);

  const openMenu = useCallback(() => {
    tlRef.current?.kill();
    setIsRendered(true);
    setMenuOpen(true);
  }, []);

  useEffect(() => {
    if (!isRendered || !menuOpen) return;
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    const layers = [layerYellowRef.current, layerBlueRef.current, layerRedRef.current].filter(Boolean);
    const links = linkInnerRefs.current.filter(Boolean);
    const tl = gsap.timeline();
    tlRef.current = tl;
    if (overlay) {
      gsap.set(overlay, { opacity: 0 });
      tl.to(overlay, { opacity: 1, duration: 0.26, ease: 'power2.out' }, 0);
    }
    if (layers.length) {
      gsap.set(layers, { xPercent: 100, autoAlpha: 1 });
      tl.to(layers, { xPercent: 0, duration: 0.42, stagger: 0.05, ease: 'power3.out' }, 0);
    }
    if (panel) {
      gsap.set(panel, { xPercent: 100 });
      tl.to(panel, { xPercent: 0, duration: 0.46, ease: 'power3.out' }, 0.14);
    }
    if (links.length) {
      gsap.set(links, { yPercent: 110, opacity: 0 });
      tl.to(links, { yPercent: 0, opacity: 1, duration: 0.4, stagger: 0.045, ease: 'power3.out' }, 0.24);
    }
    if (panelFooterRef.current) {
      gsap.set(panelFooterRef.current, { y: 18, opacity: 0 });
      tl.to(panelFooterRef.current, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.38);
    }
  }, [isRendered, menuOpen]);

  const navigateTab = (tab: TeamTab) => {
    soundEngine.playUiClick();
    setActiveTab(tab);
    const target = TEAM_TABS.find((t) => t.id === tab);
    if (target && window.location.pathname !== target.path) {
      window.history.pushState({}, '', target.path);
    }
    closeMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTeam = (team: AdminUser) => {
    soundEngine.playReactorActivation();
    setSelectedTeamId(team.id);
    window.sessionStorage.setItem('agentron_active_team_id', team.id);
    setLoginError(null);
  };

  const handleTeamCodeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const q = teamCodeInput.trim().toLowerCase();
    const found = users.find(
      (u) => u.teamCode.toLowerCase() === q || u.teamName.toLowerCase() === q
    );
    if (!found) {
      setLoginError('Team not found. Please check your Team Code or select your squad below.');
      return;
    }
    handleSelectTeam(found);
  };

  const publishedAnnouncements = useMemo(
    () => announcements.filter((a) => a.published),
    [announcements]
  );

  const visibleProblems = useMemo(
    () => problems.filter((p) => p.visibleToStudents),
    [problems]
  );

  const visiblePdfs = useMemo(
    () => problemPdfs.filter((p) => p.visibleToStudents),
    [problemPdfs]
  );

  const teamPptSubmissions = useMemo(
    () =>
      activeTeam
        ? pptSubmissions.filter(
            (s) =>
              s.teamCode.toLowerCase() === activeTeam.teamCode.toLowerCase() ||
              s.teamName.toLowerCase() === activeTeam.teamName.toLowerCase()
          )
        : [],
    [pptSubmissions, activeTeam]
  );

  const teamDriveSubmissions = useMemo(
    () =>
      activeTeam
        ? projectSubmissions.filter(
            (s) =>
              s.teamCode.toLowerCase() === activeTeam.teamCode.toLowerCase() ||
              s.teamName.toLowerCase() === activeTeam.teamName.toLowerCase()
          )
        : [],
    [projectSubmissions, activeTeam]
  );

  const teamQueries = useMemo(
    () =>
      activeTeam
        ? queries.filter(
            (q) => q.teamName.toLowerCase() === activeTeam.teamName.toLowerCase()
          )
        : [],
    [queries, activeTeam]
  );

  const allTeamMembers = useMemo(() => {
    if (!activeTeam) return [];
    const list = [
      { name: activeTeam.leadName, isLead: true },
      ...activeTeam.memberNames.map((m) => ({ name: m, isLead: false })),
    ];
    return list;
  }, [activeTeam]);

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column' }}>
      <style>{`
        .team-menu-layer,
        .team-menu-panel {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: clamp(320px, 29vw, 560px);
          max-width: 100vw;
          will-change: transform;
        }
        .team-menu-panel {
          background-color: #0B1733;
          background-image: radial-gradient(rgba(255, 255, 255, 0.085) 1.25px, transparent 1.25px);
          background-size: 11px 11px;
          border-left: 1px solid rgba(125, 211, 252, 0.16);
          box-shadow: -14px 0 42px rgba(2, 6, 23, 0.65);
        }
        @media (max-width: 640px) {
          .team-menu-layer,
          .team-menu-panel {
            width: 100vw;
          }
        }
        .team-comic-link {
          display: inline-flex;
          align-items: flex-start;
          gap: 0.45rem;
          background: transparent;
          border: none;
          text-align: left;
          color: #FFFFFF;
          cursor: pointer;
          padding: 0.25rem 0;
          transition: color 0.18s ease, transform 0.18s ease;
        }
        .team-comic-label {
          font-family: 'Bangers', 'Russo One', system-ui, sans-serif;
          font-size: clamp(2.1rem, 3.6vw, 3.35rem);
          line-height: 1.03;
          letter-spacing: 0.055em;
          text-transform: uppercase;
          display: inline-block;
          padding-right: 0.12em;
          transform: skewX(-6deg);
          text-shadow: 4px 4px 0 #020617;
        }
        .team-comic-num {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          font-weight: 800;
          line-height: 1;
          letter-spacing: 0.06em;
          color: #FFDD00;
          margin-top: 0.25rem;
          flex-shrink: 0;
          text-shadow: 2px 2px 0 #020617;
        }
        .team-comic-link:hover,
        .team-comic-link:focus-visible,
        .team-comic-link[data-active="true"] {
          color: #FFDD00;
        }
        .team-comic-link:hover {
          transform: translateX(6px);
        }
        .team-comic-pill-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.78rem 1.45rem;
          border-radius: 9999px;
          background: #DC2626;
          border: 2px solid #FFFFFF;
          box-shadow: 4px 4px 0 #020617;
          color: #FFFFFF;
          font-family: 'Bangers', 'Orbitron', system-ui, sans-serif;
          font-size: 1.35rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: transform 0.18s ease, background 0.18s ease;
        }
        .team-comic-pill-btn:hover {
          background: #EF4444;
          transform: translate(-2px, -2px);
        }
      `}</style>

      {/* Top Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgba(10, 21, 46, 0.92)',
          borderBottom: '1px solid rgba(56, 189, 248, 0.35)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.85rem',
            paddingBlock: '0.8rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <AgentronLogo />
            <div
              className="font-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.28rem 0.72rem',
                background: 'rgba(56, 189, 248, 0.18)',
                border: '1px solid rgba(56, 189, 248, 0.55)',
                color: '#7DD3FC',
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                clipPath: 'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)',
              }}
            >
              <Users size={13} />
              <span>TEAM MODULE{activeTeam ? ` // ${activeTeam.teamCode}` : ''}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {activeTeam && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTeamId('');
                  window.sessionStorage.removeItem('agentron_active_team_id');
                }}
                className="font-mono"
                style={{
                  padding: '0.42rem 0.78rem',
                  borderRadius: '8px',
                  background: 'rgba(250, 204, 21, 0.15)',
                  border: '1px solid rgba(250, 204, 21, 0.45)',
                  color: '#FACC15',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                SWITCH TEAM
              </button>
            )}

            {activeTeam && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  if (menuOpen) closeMenu();
                  else openMenu();
                }}
                onMouseEnter={() => soundEngine.playUiHover()}
                aria-expanded={menuOpen}
                style={{
                  position: 'relative',
                  zIndex: 95,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.48rem 1rem',
                  borderRadius: '9999px',
                  background: menuOpen ? '#FFFFFF' : 'rgba(13, 27, 56, 0.9)',
                  border: menuOpen ? '1px solid #FFFFFF' : '1px solid rgba(125, 211, 252, 0.45)',
                  color: menuOpen ? '#050814' : '#F8FAFC',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                }}
              >
                <span style={{ position: 'relative', display: 'inline-block', height: '1.2em', overflow: 'hidden', lineHeight: '1.2em' }}>
                  <span ref={labelInnerRef} style={{ display: 'flex', flexDirection: 'column', willChange: 'transform' }}>
                    <span>Menu</span>
                    <span>Close</span>
                  </span>
                </span>
                <span ref={plusIconRef} aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 0 }}>
                  <Plus size={16} strokeWidth={2.5} />
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Right-Side Comic Slidebar */}
      {isRendered && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 85, pointerEvents: 'auto' }}>
          <div
            ref={overlayRef}
            onClick={() => {
              soundEngine.playUiClick();
              closeMenu();
            }}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, background: 'rgba(0, 0, 0, 0.45)', willChange: 'opacity' }}
          />
          <div ref={layerYellowRef} aria-hidden="true" className="team-menu-layer" style={{ background: '#FFDD00', zIndex: 2 }} />
          <div ref={layerBlueRef} aria-hidden="true" className="team-menu-layer" style={{ background: '#2048CC', zIndex: 3 }} />
          <div ref={layerRedRef} aria-hidden="true" className="team-menu-layer" style={{ background: '#B0001E', zIndex: 4 }} />

          <nav ref={panelRef} aria-label="Team Module Navigation" className="team-menu-panel" style={{ zIndex: 5 }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', padding: '5.5rem 2rem 1.75rem 2.4rem', overflowY: 'auto' }}>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                {TEAM_TABS.map((tab, idx) => (
                  <li key={tab.id} style={{ overflow: 'hidden', padding: '0.25rem 0.4rem 0.2rem 0.15rem' }}>
                    <span
                      ref={(el) => {
                        linkInnerRefs.current[idx] = el;
                      }}
                      style={{ display: 'inline-block', transformOrigin: 'left bottom', willChange: 'transform, opacity' }}
                    >
                      <button
                        type="button"
                        onClick={() => navigateTab(tab.id)}
                        onMouseEnter={() => soundEngine.playUiHover()}
                        className="team-comic-link"
                        data-active={activeTab === tab.id}
                      >
                        <span className="team-comic-label">{tab.label}</span>
                        <span className="team-comic-num" aria-hidden="true">{tab.num}</span>
                      </button>
                    </span>
                  </li>
                ))}
              </ul>

              <div ref={panelFooterRef} style={{ paddingTop: '1.75rem', willChange: 'transform, opacity' }}>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    closeMenu();
                    onOpenHome();
                  }}
                  onMouseEnter={() => soundEngine.playUiHover()}
                  className="team-comic-pill-btn"
                >
                  <ArrowLeft size={18} strokeWidth={2.5} />
                  <span>MAIN DASHBOARD</span>
                </button>
              </div>
            </div>
          </nav>
        </div>
      )}

      <div className="container" style={{ marginTop: '1.75rem', paddingBottom: '4rem', flex: 1 }}>
        {/* TEAM SELECTION GATE */}
        {!activeTeam ? (
          <div style={{ maxWidth: '760px', marginInline: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div className="section-eyebrow" style={{ marginBottom: '0.65rem' }}>
                <Shield size={13} color="#38BDF8" />
                <span>SQUAD AUTHENTICATION</span>
              </div>
              <h1 className="font-display metallic-text" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 900 }}>
                ENTER YOUR <span className="gold-text">TEAM PORTAL</span>
              </h1>
              <p style={{ color: '#CBD5E1', fontSize: '0.92rem', marginTop: '0.35rem' }}>
                Enter your Team Code or Team Name (as registered in the Admin Panel) to view your squad, room/seat, announcements, problem statements, and submissions.
              </p>
            </div>

            <form
              onSubmit={handleTeamCodeLogin}
              style={{
                padding: '1.35rem',
                background: 'rgba(12, 24, 52, 0.9)',
                border: '1px solid rgba(56, 189, 248, 0.45)',
                clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <input
                style={{ ...inputStyle, flex: '1 1 240px' }}
                value={teamCodeInput}
                onChange={(e) => setTeamCodeInput(e.target.value)}
                placeholder="Enter Team Code (e.g. AG-101) or Team Name..."
              />
              <button
                type="submit"
                className="font-mono"
                style={{
                  padding: '0.65rem 1.25rem',
                  background: '#38BDF8',
                  color: '#05070B',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                OPEN TEAM PORTAL
              </button>
            </form>

            {loginError && (
              <div className="font-mono" style={{ color: '#FCA5A5', fontSize: '0.78rem', textAlign: 'center' }}>
                {loginError}
              </div>
            )}

            {/* Quick Select from Registered Teams */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div className="font-mono" style={{ fontSize: '0.7rem', color: '#94A3B8', letterSpacing: '0.1em' }}>
                REGISTERED TEAMS ({users.length})
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
                {users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectTeam(u)}
                    style={{
                      padding: '0.95rem 1rem',
                      background: 'rgba(12, 24, 52, 0.85)',
                      border: '1px solid rgba(56, 189, 248, 0.35)',
                      borderRadius: '10px',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div className="font-mono" style={{ fontSize: '0.65rem', color: '#FACC15', fontWeight: 700 }}>{u.teamCode}</div>
                    <div className="font-display" style={{ fontSize: '1rem', color: '#FFFFFF', fontWeight: 700 }}>{u.teamName}</div>
                    <div style={{ fontSize: '0.76rem', color: '#94A3B8' }}>Lead: {u.leadName}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : !activeTeam.accessEnabled ? (
          <div style={{ maxWidth: '580px', marginInline: 'auto', padding: '2rem', background: 'rgba(127, 29, 29, 0.35)', border: '1px solid #EF4444', borderRadius: '12px', textAlign: 'center' }}>
            <Lock size={32} color="#FCA5A5" style={{ marginInline: 'auto', marginBottom: '0.75rem' }} />
            <h2 className="font-display" style={{ color: '#FFFFFF', fontSize: '1.25rem' }}>TEAM ACCESS DISABLED</h2>
            <p style={{ color: '#FECACA', fontSize: '0.88rem', marginTop: '0.4rem' }}>
              Access for <strong>{activeTeam.teamName}</strong> ({activeTeam.teamCode}) is currently revoked by the Admin Panel.
            </p>
          </div>
        ) : (
          <main style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
            {/* TAB 1: TEAM DETAILS + ONE ANIMATED CHARACTER PER MEMBER */}
            {activeTab === 'details' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                {/* Team Summary Banner */}
                <div
                  style={{
                    padding: '1.35rem 1.5rem',
                    background: 'rgba(12, 24, 52, 0.9)',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div className="font-mono" style={{ fontSize: '0.68rem', color: '#FACC15', fontWeight: 800, letterSpacing: '0.14em' }}>
                      {activeTeam.teamCode} • {activeTeam.track}
                    </div>
                    <h1 className="font-display metallic-text" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 900 }}>
                      {activeTeam.teamName}
                    </h1>
                    <div style={{ fontSize: '0.86rem', color: '#CBD5E1', marginTop: '0.2rem' }}>
                      Team Lead: <strong style={{ color: '#4ADE80' }}>{activeTeam.leadName}</strong> • {activeTeam.teamCount} Members
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ padding: '0.75rem 1.1rem', background: 'rgba(8, 16, 36, 0.88)', border: '1px solid rgba(56, 189, 248, 0.45)', borderRadius: '10px' }}>
                      <div className="font-mono" style={{ fontSize: '0.6rem', color: '#94A3B8' }}>ROOM NUMBER</div>
                      <div className="font-display" style={{ fontSize: '1.05rem', color: '#38BDF8', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <MapPin size={15} />
                        <span>{activeTeam.room}</span>
                      </div>
                    </div>
                    <div style={{ padding: '0.75rem 1.1rem', background: 'rgba(8, 16, 36, 0.88)', border: '1px solid rgba(250, 204, 21, 0.45)', borderRadius: '10px' }}>
                      <div className="font-mono" style={{ fontSize: '0.6rem', color: '#94A3B8' }}>SEAT / DESK</div>
                      <div className="font-display" style={{ fontSize: '1.05rem', color: '#FACC15', fontWeight: 800 }}>
                        {activeTeam.desk}
                      </div>
                    </div>
                  </div>
                </div>

                {/* EACH MEMBER WITH ONE ANIMATED MARVEL CHARACTER */}
                <div>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: '#7DD3FC', fontWeight: 800, letterSpacing: '0.14em', marginBottom: '0.85rem' }}>
                    SQUAD ROSTER — ONE AVENGER AGENT PER MEMBER
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    {allTeamMembers.map((member, idx) => {
                      const char = MEMBER_CHARACTERS[idx % MEMBER_CHARACTERS.length];
                      return (
                        <motion.div
                          key={`${member.name}-${idx}`}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: idx * 0.08 }}
                          whileHover={{ y: -5, scale: 1.02 }}
                          style={{
                            padding: '1.15rem',
                            background: char.grad,
                            border: `1.5px solid ${char.accent}66`,
                            clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center',
                            gap: '0.55rem',
                          }}
                        >
                          <motion.img
                            src={char.src}
                            alt={char.hero}
                            animate={{ y: [0, -7, 0] }}
                            transition={{ duration: 3.4 + idx * 0.35, repeat: Infinity, ease: 'easeInOut' }}
                            style={{ width: '98px', height: '98px', objectFit: 'contain', filter: `drop-shadow(0 0 14px ${char.accent}66)` }}
                          />
                          <div className="font-mono" style={{ fontSize: '0.62rem', color: char.accent, fontWeight: 800, letterSpacing: '0.12em' }}>
                            {member.isLead ? 'TEAM LEAD' : `MEMBER 0${idx + 1}`} • {char.hero}
                          </div>
                          <div className="font-display" style={{ fontSize: '1.12rem', color: '#FFFFFF', fontWeight: 800 }}>
                            {member.name}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ANNOUNCEMENTS */}
            {activeTab === 'announcements' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="font-display" style={{ fontSize: '1.25rem', color: '#FACC15', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Bell size={20} />
                  <span>LIVE ANNOUNCEMENTS ({publishedAnnouncements.length})</span>
                </div>
                {publishedAnnouncements.map((item) => (
                  <div key={item.id} style={{ padding: '1.15rem 1.3rem', background: 'rgba(12, 24, 52, 0.88)', border: `1px solid ${item.accent}66`, borderRadius: '12px' }}>
                    <div className="font-mono" style={{ fontSize: '0.66rem', color: item.accent, fontWeight: 700, marginBottom: '0.3rem' }}>
                      {item.tag} • {item.meta}
                    </div>
                    <h3 className="font-display" style={{ fontSize: '1.08rem', color: '#FFFFFF', marginBottom: '0.3rem' }}>{item.title}</h3>
                    <p style={{ fontSize: '0.88rem', color: '#CBD5E1', lineHeight: 1.55 }}>{item.summary}</p>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: PROBLEM STATEMENTS + PDFs */}
            {activeTab === 'problems' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="font-display" style={{ fontSize: '1.25rem', color: '#FB7185', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileCode2 size={20} />
                    <span>PROBLEM STATEMENTS ({visibleProblems.length})</span>
                  </div>

                  {activeTeam.selectedProblemCode && (
                    <span className="font-mono" style={{ padding: '0.35rem 0.8rem', borderRadius: '8px', background: 'rgba(74,222,128,0.18)', border: '1px solid #4ADE80', color: '#4ADE80', fontSize: '0.72rem', fontWeight: 800 }}>
                      SELECTED BY TEAM: {activeTeam.selectedProblemCode}
                    </span>
                  )}
                </div>

                {!allowProblemSelection && (
                  <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.85rem 1rem', background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.45)', borderRadius: '8px', color: '#FCA5A5', fontSize: '0.78rem' }}>
                    <Lock size={15} />
                    <span>Problem Statement selection is currently DISABLED by Admin. You can view the statements, but cannot select one.</span>
                  </div>
                )}

                {visiblePdfs.length > 0 && (
                  <div style={{ padding: '1.15rem', background: 'rgba(12, 24, 52, 0.9)', border: '1px solid rgba(250, 204, 21, 0.45)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="font-display" style={{ fontSize: '1rem', color: '#FACC15', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <FileText size={17} />
                      <span>PROBLEM STATEMENTS PDFs ({visiblePdfs.length})</span>
                    </div>
                    {visiblePdfs.map((pdf) => {
                      const isOpen = openPdfId === pdf.id;
                      return (
                        <div key={pdf.id} style={{ padding: '0.85rem', background: 'rgba(8, 16, 36, 0.85)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                            <div>
                              <div className="font-display" style={{ color: '#FFFFFF', fontWeight: 700 }}>{pdf.title}</div>
                              <div className="font-mono" style={{ fontSize: '0.65rem', color: '#94A3B8' }}>{pdf.fileName}</div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                              <button type="button" onClick={() => setOpenPdfId(isOpen ? null : pdf.id)} className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0.7rem', borderRadius: '6px', background: isOpen ? '#38BDF8' : 'rgba(56,189,248,0.16)', border: '1px solid #38BDF8', color: isOpen ? '#05070B' : '#38BDF8', fontSize: '0.65rem', fontWeight: 800, cursor: 'pointer' }}>
                                <Eye size={12} />
                                <span>{isOpen ? 'HIDE PDF' : 'VIEW PDF'}</span>
                              </button>
                              <a href={pdf.dataUrl} download={pdf.fileName} className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0.7rem', borderRadius: '6px', background: 'rgba(250,204,21,0.16)', border: '1px solid #FACC15', color: '#FACC15', fontSize: '0.65rem', fontWeight: 800 }}>
                                <Download size={12} />
                                <span>DOWNLOAD</span>
                              </a>
                            </div>
                          </div>
                          {isOpen && (
                            <iframe src={pdf.dataUrl} title={pdf.title} style={{ width: '100%', height: '460px', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', background: '#0F172A' }} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                  {visibleProblems.map((ps) => {
                    const isSelected = activeTeam.selectedProblemId === ps.id;
                    return (
                      <div key={ps.id} style={{ padding: '1.2rem', background: 'rgba(12, 24, 52, 0.88)', border: `1.5px solid ${isSelected ? '#4ADE80' : 'rgba(251, 113, 133, 0.45)'}`, borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="font-mono" style={{ padding: '0.2rem 0.55rem', background: '#FB7185', color: '#05070B', borderRadius: '5px', fontSize: '0.68rem', fontWeight: 800 }}>{ps.code}</span>
                          <span className="font-mono" style={{ fontSize: '0.66rem', color: '#38BDF8', fontWeight: 700 }}>{ps.track} • {ps.difficulty.toUpperCase()}</span>
                        </div>
                        <h3 className="font-display" style={{ fontSize: '1.08rem', color: '#FFFFFF', fontWeight: 700 }}>{ps.title}</h3>
                        <p style={{ fontSize: '0.86rem', color: '#CBD5E1', lineHeight: 1.55 }}>{ps.description}</p>
                        <div className="font-mono" style={{ marginTop: 'auto', paddingTop: '0.55rem', borderTop: '1px solid rgba(148,163,184,0.2)', fontSize: '0.7rem', color: '#FACC15' }}>
                          DELIVERABLES: <span style={{ color: '#E2E8F0' }}>{ps.deliverables}</span>
                        </div>
                        <button
                          type="button"
                          disabled={!allowProblemSelection}
                          onClick={() => {
                            if (!allowProblemSelection) return;
                            soundEngine.playReactorActivation();
                            updateStore((prev) => ({
                              ...prev,
                              users: prev.users.map((u) =>
                                u.id === activeTeam.id
                                  ? { ...u, selectedProblemId: ps.id, selectedProblemCode: ps.code }
                                  : u
                              ),
                            }));
                          }}
                          className="font-mono"
                          style={{
                            marginTop: '0.45rem',
                            padding: '0.55rem 0.85rem',
                            borderRadius: '8px',
                            background: !allowProblemSelection
                              ? 'rgba(100, 116, 139, 0.25)'
                              : isSelected
                              ? '#4ADE80'
                              : '#38BDF8',
                            color: !allowProblemSelection ? '#94A3B8' : '#05070B',
                            border: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            cursor: !allowProblemSelection ? 'not-allowed' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.4rem',
                          }}
                        >
                          {!allowProblemSelection ? (
                            <>
                              <Lock size={13} />
                              <span>SELECTION DISABLED</span>
                            </>
                          ) : isSelected ? (
                            <>
                              <CheckCircle2 size={14} />
                              <span>SELECTED BY YOUR TEAM</span>
                            </>
                          ) : (
                            <span>SELECT PROBLEM STATEMENT</span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: SUBMISSION PORTAL (ONLY ACCESSIBLE WHEN ADMIN TOGGLES SETTINGS ON) */}
            {activeTab === 'submissions' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                {/* PPT SECTION */}
                <div style={{ padding: '1.25rem', background: 'rgba(12, 24, 52, 0.9)', border: `1px solid ${submissionControls.allowPptSubmission ? 'rgba(74, 222, 128, 0.5)' : 'rgba(239, 68, 68, 0.45)'}`, borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div className="font-display" style={{ fontSize: '1.08rem', color: '#FACC15', fontWeight: 800 }}>
                    01 // PPT SUBMISSION
                  </div>
                  {!submissionControls.allowPptSubmission ? (
                    <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', background: 'rgba(239,68,68,0.14)', borderRadius: '8px', color: '#FCA5A5', fontSize: '0.78rem' }}>
                      <Lock size={16} />
                      <span>PPT Submission is currently LOCKED. Admin must toggle it ON to access.</span>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!pptLinkInput.trim()) return;
                        soundEngine.playReactorActivation();
                        const item: PptSubmission = {
                          id: `ppt-${Date.now()}`,
                          teamCode: activeTeam.teamCode,
                          teamName: activeTeam.teamName,
                          pptLink: pptLinkInput.trim(),
                          submittedBy: activeTeam.leadName,
                          submittedAt: new Date().toISOString(),
                        };
                        updateStore((prev) => ({ ...prev, pptSubmissions: [item, ...prev.pptSubmissions] }));
                        setPptLinkInput('');
                        setSubNotice('PPT Link submitted successfully!');
                        window.setTimeout(() => setSubNotice(null), 3000);
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}
                    >
                      <input
                        required
                        type="url"
                        style={inputStyle}
                        value={pptLinkInput}
                        onChange={(e) => setPptLinkInput(e.target.value)}
                        placeholder="Paste your PPT Link (Google Slides / Canva / Drive)..."
                      />
                      <button type="submit" className="font-mono" style={{ padding: '0.65rem', background: '#FACC15', color: '#05070B', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                        SUBMIT PPT LINK
                      </button>
                    </form>
                  )}
                  {teamPptSubmissions.map((s) => (
                    <a key={s.id} href={s.pptLink} target="_blank" rel="noopener noreferrer" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#38BDF8' }}>
                      <Link2 size={13} />
                      <span>Submitted PPT Link</span>
                      <ExternalLink size={12} />
                    </a>
                  ))}
                </div>

                {/* DRIVE & GIT REPO SECTION */}
                <div style={{ padding: '1.25rem', background: 'rgba(12, 24, 52, 0.9)', border: `1px solid ${submissionControls.allowDriveGitSubmission ? 'rgba(192, 132, 252, 0.5)' : 'rgba(239, 68, 68, 0.45)'}`, borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div className="font-display" style={{ fontSize: '1.08rem', color: '#C084FC', fontWeight: 800 }}>
                    02 // DRIVE &amp; GIT REPO SUBMISSION
                  </div>
                  {!submissionControls.allowDriveGitSubmission ? (
                    <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', background: 'rgba(239,68,68,0.14)', borderRadius: '8px', color: '#FCA5A5', fontSize: '0.78rem' }}>
                      <Lock size={16} />
                      <span>Drive &amp; Git Repo Submission is currently LOCKED. Admin must toggle it ON to access.</span>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!driveLinkInput.trim() || !gitLinkInput.trim()) return;
                        soundEngine.playReactorActivation();
                        const item: ProjectSubmission = {
                          id: `proj-${Date.now()}`,
                          teamCode: activeTeam.teamCode,
                          teamName: activeTeam.teamName,
                          driveLink: driveLinkInput.trim(),
                          gitRepoLink: gitLinkInput.trim(),
                          submittedBy: activeTeam.leadName,
                          submittedAt: new Date().toISOString(),
                        };
                        updateStore((prev) => ({ ...prev, projectSubmissions: [item, ...prev.projectSubmissions] }));
                        setDriveLinkInput('');
                        setGitLinkInput('');
                        setSubNotice('Drive & Git Repo links submitted successfully!');
                        window.setTimeout(() => setSubNotice(null), 3000);
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}
                    >
                      <input required type="url" style={inputStyle} value={driveLinkInput} onChange={(e) => setDriveLinkInput(e.target.value)} placeholder="Paste Google Drive Link..." />
                      <input required type="url" style={inputStyle} value={gitLinkInput} onChange={(e) => setGitLinkInput(e.target.value)} placeholder="Paste GitHub Repo Link..." />
                      <button type="submit" className="font-mono" style={{ padding: '0.65rem', background: '#C084FC', color: '#05070B', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                        SUBMIT DRIVE &amp; GIT REPO
                      </button>
                    </form>
                  )}
                  {teamDriveSubmissions.map((s) => (
                    <div key={s.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <a href={s.driveLink} target="_blank" rel="noopener noreferrer" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#4ADE80' }}>
                        <Link2 size={13} />
                        <span>Submitted Google Drive Link</span>
                        <ExternalLink size={12} />
                      </a>
                      <a href={s.gitRepoLink} target="_blank" rel="noopener noreferrer" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#38BDF8' }}>
                        <FolderGit2 size={13} />
                        <span>Submitted GitHub Repo Link</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  ))}
                  {subNotice && (
                    <div className="font-mono" style={{ color: '#4ADE80', fontSize: '0.74rem' }}>
                      <Sparkles size={13} style={{ display: 'inline', marginRight: '0.3rem' }} />
                      {subNotice}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: QUERY TAB FOR RAISING QUERIES */}
            {activeTab === 'queries' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!queryMessage.trim()) return;
                    soundEngine.playReactorActivation();
                    const newQuery: TeamQuery = {
                      id: `q-${Date.now()}`,
                      teamName: activeTeam.teamName,
                      memberName: queryMember.trim() || activeTeam.leadName,
                      seatNumber: `${activeTeam.room} • ${activeTeam.desk}`,
                      category: queryCategory,
                      priority: queryPriority,
                      message: queryMessage.trim(),
                      status: 'Open',
                      createdAt: new Date().toISOString(),
                    };
                    updateStore((prev) => ({ ...prev, queries: [newQuery, ...prev.queries] }));
                    setQueryMessage('');
                    setQuerySentNotice(true);
                    window.setTimeout(() => setQuerySentNotice(false), 3000);
                  }}
                  style={{
                    padding: '1.25rem',
                    background: 'rgba(12, 24, 52, 0.9)',
                    border: '1px solid rgba(74, 222, 128, 0.45)',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.8rem',
                    height: 'fit-content',
                  }}
                >
                  <div className="font-display" style={{ fontSize: '1.05rem', color: '#4ADE80', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <MessageSquare size={18} />
                    <span>RAISE A QUERY ({activeTeam.teamName})</span>
                  </div>

                  <select style={inputStyle} value={queryMember} onChange={(e) => setQueryMember(e.target.value)}>
                    <option value="">Raised by: {activeTeam.leadName} (Lead)</option>
                    {allTeamMembers.map((m, i) => (
                      <option key={i} value={m.name}>{m.name}</option>
                    ))}
                  </select>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                    <select style={inputStyle} value={queryCategory} onChange={(e) => setQueryCategory(e.target.value as TeamQuery['category'])}>
                      <option value="Technical">Technical</option>
                      <option value="Wi-Fi & Power">Wi-Fi &amp; Power</option>
                      <option value="Mentor Request">Mentor Request</option>
                      <option value="Rules & Judging">Rules &amp; Judging</option>
                      <option value="Logistics">Logistics</option>
                    </select>
                    <select style={inputStyle} value={queryPriority} onChange={(e) => setQueryPriority(e.target.value as TeamQuery['priority'])}>
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <textarea
                    required
                    style={{ ...inputStyle, minHeight: '95px' }}
                    value={queryMessage}
                    onChange={(e) => setQueryMessage(e.target.value)}
                    placeholder="Describe your query or assistance needed..."
                  />

                  <button type="submit" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.68rem', background: '#4ADE80', color: '#05070B', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                    <Send size={15} />
                    <span>SUBMIT QUERY</span>
                  </button>

                  {querySentNotice && (
                    <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#4ADE80', fontSize: '0.75rem' }}>
                      <CheckCircle2 size={15} />
                      <span>Query sent to Admin Command!</span>
                    </div>
                  )}
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div className="font-mono" style={{ fontSize: '0.72rem', color: '#94A3B8', letterSpacing: '0.1em' }}>
                    YOUR TEAM&apos;S QUERIES ({teamQueries.length})
                  </div>
                  {teamQueries.length === 0 ? (
                    <div style={{ padding: '1.25rem', background: 'rgba(12, 24, 52, 0.8)', borderRadius: '10px', color: '#94A3B8', fontSize: '0.86rem' }}>
                      No queries raised by {activeTeam.teamName} yet.
                    </div>
                  ) : (
                    teamQueries.map((q) => (
                      <div key={q.id} style={{ padding: '1rem 1.15rem', background: 'rgba(12, 24, 52, 0.88)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '10px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                          <span className="font-mono" style={{ fontSize: '0.66rem', color: '#38BDF8', fontWeight: 700 }}>
                            {q.category} • by {q.memberName}
                          </span>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            {q.assignedTo && (
                              <span className="font-mono" style={{ fontSize: '0.62rem', color: '#7DD3FC', padding: '0.15rem 0.45rem', background: 'rgba(56,189,248,0.16)', borderRadius: '4px' }}>
                                ASSIGNED: {q.assignedTo}
                              </span>
                            )}
                            <span className="font-mono" style={{ fontSize: '0.62rem', color: q.status === 'Resolved' ? '#4ADE80' : '#FACC15', fontWeight: 800 }}>
                              {q.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <p style={{ fontSize: '0.88rem', color: '#F8FAFC' }}>{q.message}</p>
                        {q.adminReply && (
                          <div style={{ marginTop: '0.5rem', padding: '0.55rem 0.75rem', background: 'rgba(74,222,128,0.1)', borderLeft: '3px solid #4ADE80', borderRadius: '5px', fontSize: '0.82rem', color: '#DCFCE7' }}>
                            <strong>Admin Reply:</strong> {q.adminReply}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default TeamPage;
