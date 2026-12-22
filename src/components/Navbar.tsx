import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Plus, UserPlus } from 'lucide-react';
import { AgentronLogo } from './AgentronLogo';
import { soundEngine } from '../utils/soundEngine';

export type AppView = 'home' | 'register' | 'faqs' | 'timeline';

interface NavbarProps {
  activeView: AppView;
  activeSection: string;
  onNavigateHome: (sectionId?: string) => void;
  onOpenRegister: () => void;
  onOpenFaqs: () => void;
  onOpenTimeline: () => void;
}

const HOME_NAV_ITEMS = [
  { id: 'home', label: 'HOME', num: '01' },
  { id: 'timeline', label: 'TIMELINE', num: '02' },
  { id: 'faqs', label: 'FAQS', num: '03' },
];

const MENU_PANEL_ID = 'agentron-slide-menu';

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  activeSection,
  onNavigateHome,
  onOpenRegister,
  onOpenFaqs,
  onOpenTimeline,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const layerYellowRef = useRef<HTMLDivElement | null>(null);
  const layerBlueRef = useRef<HTMLDivElement | null>(null);
  const layerRedRef = useRef<HTMLDivElement | null>(null);
  const linkInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const panelRegisterRef = useRef<HTMLDivElement | null>(null);
  const labelInnerRef = useRef<HTMLSpanElement | null>(null);
  const plusIconRef = useRef<HTMLSpanElement | null>(null);
  const headerRegisterRef = useRef<HTMLButtonElement | null>(null);

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock page scroll (both html & body) while menu is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [menuOpen]);

  // Animate toggle button label roll ("Menu" -> "Close"), "+" -> "×", color change, and header Register pill visibility
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const dur = reduced ? 0.12 : 0.32;

    if (labelInnerRef.current) {
      gsap.killTweensOf(labelInnerRef.current);
      gsap.to(labelInnerRef.current, {
        yPercent: menuOpen ? -50 : 0,
        duration: dur,
        ease: 'power3.out',
      });
    }
    if (plusIconRef.current) {
      gsap.killTweensOf(plusIconRef.current);
      gsap.to(plusIconRef.current, {
        rotate: menuOpen ? 45 : 0,
        duration: dur,
        ease: 'power3.out',
      });
    }
    if (headerRegisterRef.current) {
      gsap.killTweensOf(headerRegisterRef.current);
      gsap.to(headerRegisterRef.current, {
        opacity: menuOpen ? 0 : 1,
        scale: menuOpen ? 0.9 : 1,
        duration: reduced ? 0.12 : 0.22,
        ease: 'power2.out',
        pointerEvents: menuOpen ? 'none' : 'auto',
      });
    }
  }, [menuOpen, prefersReducedMotion]);

  // Close menu with GSAP (~0.35s, no staggered reverse, no color layers showing again)
  const closeMenu = useCallback(
    (restoreFocus = true) => {
      if (!menuOpen && !isRendered) return;
      tlRef.current?.kill();
      setMenuOpen(false);

      const overlay = overlayRef.current;
      const panel = panelRef.current;
      const layers = [layerYellowRef.current, layerBlueRef.current, layerRedRef.current].filter(
        Boolean
      );

      // Hide trailing color layers immediately so they never show during close
      if (layers.length > 0) {
        gsap.set(layers, { autoAlpha: 0 });
      }

      if (prefersReducedMotion()) {
        const tl = gsap.timeline({
          onComplete: () => {
            setIsRendered(false);
            if (restoreFocus) toggleBtnRef.current?.focus();
          },
        });
        tlRef.current = tl;
        tl.to([overlay, panel].filter(Boolean), {
          opacity: 0,
          duration: 0.18,
          ease: 'power1.out',
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setIsRendered(false);
          if (restoreFocus) toggleBtnRef.current?.focus();
        },
      });
      tlRef.current = tl;

      if (overlay) {
        tl.to(overlay, { opacity: 0, duration: 0.12, ease: 'power2.out' }, 0);
      }
      if (panel) {
        tl.to(
          panel,
          { xPercent: 100, duration: 0.26, ease: 'power3.in' },
          0.08
        );
      }
    },
    [menuOpen, isRendered, prefersReducedMotion]
  );

  // Open animation (~1.1s total, 3 staggered color stripes then navy panel, then masked link reveal)
  useEffect(() => {
    if (!menuOpen || !isRendered) return;
    tlRef.current?.kill();

    const overlay = overlayRef.current;
    const panel = panelRef.current;
    const yLayer = layerYellowRef.current;
    const bLayer = layerBlueRef.current;
    const rLayer = layerRedRef.current;
    const links = linkInnerRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
    const regBtn = panelRegisterRef.current;

    if (prefersReducedMotion()) {
      gsap.set([yLayer, bLayer, rLayer].filter(Boolean), { autoAlpha: 0 });
      gsap.set(panel, { xPercent: 0, opacity: 0 });
      gsap.set(overlay, { opacity: 0 });
      gsap.set(links, { yPercent: 0, rotate: 0, opacity: 1 });
      if (regBtn) gsap.set(regBtn, { y: 0, opacity: 1 });

      const tl = gsap.timeline();
      tlRef.current = tl;
      tl.to([overlay, panel].filter(Boolean), {
        opacity: 1,
        duration: 0.22,
        ease: 'power1.out',
      });
      return;
    }

    // Initial off-screen states
    gsap.set(overlay, { opacity: 0 });
    gsap.set([yLayer, bLayer, rLayer].filter(Boolean), {
      xPercent: 100,
      autoAlpha: 1,
    });
    gsap.set(panel, { xPercent: 100, opacity: 1 });
    gsap.set(links, { yPercent: 118, rotate: 3.5, opacity: 0 });
    if (regBtn) gsap.set(regBtn, { y: 24, opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tlRef.current = tl;

    // 1. Three solid color layers sweep in from the right, 70ms apart
    tl.to(yLayer, { xPercent: 0, duration: 0.56 }, 0)
      .to(bLayer, { xPercent: 0, duration: 0.56 }, 0.07)
      .to(rLayer, { xPercent: 0, duration: 0.56 }, 0.14)
      // 2. Navy panel follows and covers them (leaving trailing stripes visible on its left edge during sweep)
      .to(panel, { xPercent: 0, duration: 0.62 }, 0.21)
      // 3. Dimming overlay fades in during the sweep
      .to(overlay, { opacity: 1, duration: 0.42, ease: 'power2.out' }, 0.02)
      // 4. Links rise from behind clipping mask, staggered 80ms with slight rotation straightening
      .to(
        links,
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 0.44,
          stagger: 0.08,
          ease: 'power3.out',
        },
        0.58
      );

    // 5. Bottom Register button fades and slides up while links reveal
    if (regBtn) {
      tl.to(
        regBtn,
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          ease: 'power3.out',
        },
        0.74
      );
    }

    return () => {
      tl.kill();
    };
  }, [menuOpen, isRendered, prefersReducedMotion]);

  // Escape key & focus trap while open
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playUiClick();
        closeMenu(true);
        return;
      }

      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      const toggle = toggleBtnRef.current;
      if (!panel) return;

      const panelFocusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      const focusables = toggle ? [toggle, ...panelFocusables] : panelFocusables;
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (active === first || !focusables.includes(active as HTMLElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !focusables.includes(active as HTMLElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, closeMenu]);

  // Clean up any running timeline on unmount
  useEffect(() => () => {
    tlRef.current?.kill();
  }, []);

  const handleToggleMenu = () => {
    soundEngine.playUiClick();
    if (menuOpen) {
      closeMenu(true);
    } else {
      tlRef.current?.kill();
      setIsRendered(true);
      setMenuOpen(true);
    }
  };

  const handleHomeNavClick = (id: string) => {
    soundEngine.playUiClick();
    if (menuOpen || isRendered) closeMenu(false);
    if (id === 'faqs') {
      onOpenFaqs();
      return;
    }
    if (id === 'timeline') {
      onOpenTimeline();
      return;
    }
    onNavigateHome(id);
  };

  const handleRegisterClick = () => {
    soundEngine.playUiClick();
    if (menuOpen || isRendered) closeMenu(false);
    onOpenRegister();
  };

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 90,
          height: 'var(--nav-height)',
          background: scrolled && !menuOpen ? 'rgba(11, 24, 52, 0.86)' : 'transparent',
          backdropFilter: scrolled && !menuOpen ? 'blur(14px)' : 'none',
          WebkitBackdropFilter: scrolled && !menuOpen ? 'blur(14px)' : 'none',
          borderBottom:
            scrolled && !menuOpen
              ? '1px solid rgba(125, 211, 252, 0.16)'
              : '1px solid transparent',
          boxShadow: scrolled && !menuOpen ? '0 8px 26px rgba(6, 12, 28, 0.42)' : 'none',
          transition: 'background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
        }}
      >
        <div
          className="container"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          {/* Left Corner: Brand Mark (hidden at top of transparent home hero, appears with scrolled navbar or on other pages) */}
          {(() => {
            const showBrandLogo = scrolled || activeView !== 'home' || activeSection !== 'home';
            return (
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  handleHomeNavClick('home');
                }}
                aria-label="AGENTRON Home"
                aria-hidden={!showBrandLogo}
                tabIndex={showBrandLogo ? 0 : -1}
                style={{
                  flexShrink: 0,
                  opacity: showBrandLogo ? (menuOpen ? 0.65 : 1) : 0,
                  transform: showBrandLogo ? 'translateY(0)' : 'translateY(-6px)',
                  pointerEvents: showBrandLogo ? 'auto' : 'none',
                  transition: 'opacity 0.25s ease, transform 0.25s ease',
                }}
              >
                <AgentronLogo size="sm" />
              </a>
            );
          })()}

          {/* Right Corner: Red Register Pill + Dark Navy Menu + Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              marginLeft: 'auto',
              position: 'relative',
              zIndex: 110,
            }}
          >
            <button
              ref={headerRegisterRef}
              type="button"
              onClick={handleRegisterClick}
              onMouseEnter={() => soundEngine.playUiHover()}
              className="nav-register-btn"
              aria-hidden={menuOpen}
              tabIndex={menuOpen ? -1 : 0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.38rem',
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                fontWeight: 700,
                borderRadius: '9999px',
                color: '#FFFFFF',
                background: activeView === 'register' ? '#0284C7' : '#DC2626',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                boxShadow: '0 4px 14px rgba(8, 15, 36, 0.38)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                willChange: 'transform, opacity',
              }}
            >
              <UserPlus size={14} />
              <span>Register</span>
            </button>

            <button
              ref={toggleBtnRef}
              type="button"
              onClick={handleToggleMenu}
              onMouseEnter={() => soundEngine.playUiHover()}
              aria-expanded={menuOpen}
              aria-controls={MENU_PANEL_ID}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="nav-menu-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
                fontWeight: 700,
                borderRadius: '9999px',
                color: menuOpen ? '#7DD3FC' : '#FFFFFF',
                background: '#0B1733',
                border: menuOpen
                  ? '1px solid rgba(125, 211, 252, 0.55)'
                  : '1px solid rgba(255, 255, 255, 0.28)',
                boxShadow: '0 4px 14px rgba(6, 12, 28, 0.42)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'color 0.24s ease, border-color 0.24s ease',
              }}
            >
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  height: '1.25em',
                  lineHeight: '1.25em',
                  overflow: 'hidden',
                  verticalAlign: 'middle',
                }}
              >
                <span
                  ref={labelInnerRef}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    willChange: 'transform',
                  }}
                >
                  <span>Menu</span>
                  <span>Close</span>
                </span>
              </span>
              <span
                ref={plusIconRef}
                aria-hidden="true"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 0,
                  willChange: 'transform',
                }}
              >
                <Plus size={16} strokeWidth={2.5} />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-in Animated Drawer Menu */}
      {isRendered && (
        <div
          className="agentron-menu-root"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            pointerEvents: 'auto',
          }}
        >
          {/* Dimmed Backdrop Overlay (~45% black) */}
          <div
            ref={overlayRef}
            onClick={() => {
              soundEngine.playUiClick();
              closeMenu(true);
            }}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.45)',
              willChange: 'opacity',
            }}
          />

          {/* Three Sweeping Color Layers behind the Navy Panel */}
          <div
            ref={layerYellowRef}
            aria-hidden="true"
            className="agentron-menu-layer"
            style={{ background: '#FFDD00', zIndex: 2 }}
          />
          <div
            ref={layerBlueRef}
            aria-hidden="true"
            className="agentron-menu-layer"
            style={{ background: '#2048CC', zIndex: 3 }}
          />
          <div
            ref={layerRedRef}
            aria-hidden="true"
            className="agentron-menu-layer"
            style={{ background: '#B0001E', zIndex: 4 }}
          />

          {/* Dark Navy Halftone Panel */}
          <nav
            id={MENU_PANEL_ID}
            ref={panelRef}
            aria-label="Primary Navigation"
            className="agentron-menu-panel"
            style={{
              zIndex: 5,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
                padding: 'calc(var(--nav-height) + 1rem) 2rem 1.75rem 2.4rem',
                overflow: 'hidden',
              }}
            >
              {/* Stacked Bangers Comic Links */}
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.15rem',
                }}
              >
                {HOME_NAV_ITEMS.map((item, idx) => {
                  const isActive =
                    item.id === 'faqs'
                      ? activeView === 'faqs'
                      : item.id === 'timeline'
                      ? activeView === 'timeline'
                      : activeView === 'home';
                  return (
                    <li
                      key={item.id}
                      style={{
                        overflow: 'hidden',
                        padding: '0.28rem 0.5rem 0.22rem 0.15rem',
                      }}
                    >
                      <span
                        ref={(el) => {
                          linkInnerRefs.current[idx] = el;
                        }}
                        style={{
                          display: 'inline-block',
                          transformOrigin: 'left bottom',
                          willChange: 'transform, opacity',
                        }}
                      >
                        <a
                          href={`#${item.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            handleHomeNavClick(item.id);
                          }}
                          onMouseEnter={() => soundEngine.playUiHover()}
                          className="agentron-menu-link"
                          data-active={isActive}
                        >
                          <span className="agentron-menu-label">{item.label}</span>
                          <span className="agentron-menu-num" aria-hidden="true">{item.num}</span>
                        </a>
                      </span>
                    </li>
                  );
                })}
              </ul>

              {/* Bottom Left Red REGISTER NOW Button */}
              <div ref={panelRegisterRef} style={{ paddingTop: '1.75rem', willChange: 'transform, opacity' }}>
                <button
                  type="button"
                  onClick={handleRegisterClick}
                  onMouseEnter={() => soundEngine.playUiHover()}
                  className="agentron-menu-register"
                >
                  <UserPlus size={18} strokeWidth={2.4} />
                  <span>REGISTER NOW</span>
                </button>
              </div>
            </div>
          </nav>
        </div>
      )}

      <style>{`
        .nav-register-btn {
          font-size: 0.84rem;
          padding: 0.48rem 1rem;
        }
        .nav-menu-pill {
          font-size: 0.84rem;
          padding: 0.48rem 1rem;
        }
        @media (max-width: 440px) {
          .nav-register-btn,
          .nav-menu-pill {
            font-size: 0.78rem;
            padding: 0.42rem 0.78rem;
          }
        }
        .agentron-menu-layer,
        .agentron-menu-panel {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: clamp(320px, 29vw, 560px);
          max-width: 100vw;
          will-change: transform;
        }
        .agentron-menu-panel {
          background-color: #0B1733;
          background-image: radial-gradient(rgba(255, 255, 255, 0.085) 1.25px, transparent 1.25px);
          background-size: 11px 11px;
          border-left: 1px solid rgba(125, 211, 252, 0.16);
          box-shadow: -14px 0 42px rgba(2, 6, 23, 0.65);
        }
        @media (max-width: 640px) {
          .agentron-menu-layer,
          .agentron-menu-panel {
            width: 100vw;
          }
        }
        .agentron-menu-link {
          display: inline-flex;
          align-items: flex-start;
          gap: 0.45rem;
          text-decoration: none;
          color: #FFFFFF;
          cursor: pointer;
          transition: color 0.18s ease, transform 0.18s ease;
        }
        .agentron-menu-label {
          font-family: 'Bangers', 'Russo One', system-ui, sans-serif;
          font-size: clamp(1.9rem, 3.1vw, 2.85rem);
          line-height: 1.05;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          display: inline-block;
          padding-right: 0.12em;
          transform: skewX(-6deg);
          text-shadow: 3px 3px 0 #020617;
        }
        .agentron-menu-num {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.76rem;
          font-weight: 800;
          line-height: 1;
          letter-spacing: 0.06em;
          color: #FFDD00;
          margin-top: 0.2rem;
          flex-shrink: 0;
          text-shadow: 2px 2px 0 #020617;
        }
        .agentron-menu-link:hover,
        .agentron-menu-link:focus-visible,
        .agentron-menu-link[data-active="true"] {
          color: #FFDD00;
        }
        .agentron-menu-link:hover {
          transform: translateX(6px);
        }
        .agentron-menu-register {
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
          font-size: 1.12rem;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          cursor: pointer;
          transition: transform 0.18s ease, background 0.18s ease;
        }
        .agentron-menu-register:hover {
          background: #EF4444;
          transform: translate(-2px, -2px);
        }
      `}</style>
    </>
  );
};
