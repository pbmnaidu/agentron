import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomCursor } from './components/CustomCursor';
import { AppView, Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './sections/About';
import { Sponsors } from './sections/Sponsors';
import { OrganizingClubs } from './sections/OrganizingClubs';
import { LocationMap } from './sections/LocationMap';
import { TimelinePage } from './pages/TimelinePage';
import { FaqsPage } from './pages/FaqsPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminPage } from './pages/AdminPage';
import { TeamPage } from './pages/TeamPage';
import { LoginPage } from './pages/LoginPage';
import { Footer } from './components/Footer';

const SpaceFlightBackground = lazy(() =>
  import('./components/SpaceFlightBackground')
);

gsap.registerPlugin(ScrollTrigger);

const SECTION_ORDER = [
  'home',
  'about',
  'sponsors',
  'organizing-clubs',
  'location',
];

const isAdminRoute = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/admin') ||
    window.location.hash.startsWith('#/admin') ||
    new URLSearchParams(window.location.search).get('admin') === '1'
  );
};

const isTeamRoute = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/team') ||
    window.location.hash.startsWith('#/team') ||
    new URLSearchParams(window.location.search).get('team') === '1'
  );
};

const isLoginRoute = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/login') ||
    window.location.hash.startsWith('#/login') ||
    new URLSearchParams(window.location.search).get('login') === '1'
  );
};

export const App: React.FC = () => {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminRoute());
  const [isTeam, setIsTeam] = useState<boolean>(() => isTeamRoute());
  const [isLogin, setIsLogin] = useState<boolean>(() => isLoginRoute());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [pendingSection, setPendingSection] = useState<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setIsAdmin(isAdminRoute());
      setIsTeam(isTeamRoute());
      setIsLogin(isLoginRoute());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const handleOpenStudentPortal = useCallback(() => {
    window.history.pushState({}, '', '/');
    setIsAdmin(false);
    setIsTeam(false);
    setIsLogin(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLogin = useCallback(() => {
    window.history.pushState({}, '', '/login');
    setIsAdmin(false);
    setIsTeam(false);
    setIsLogin(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLoginSuccess = useCallback(() => {
    window.history.pushState({}, '', '/team/details');
    setIsLogin(false);
    setIsAdmin(false);
    setIsTeam(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateHome = useCallback(
    (sectionId = 'home') => {
      if (activeView !== 'home') {
        setActiveView('home');
        setPendingSection(sectionId);
        return;
      }

      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [activeView]
  );

  const handleOpenRegister = useCallback(() => {
    setActiveView('register');
    setPendingSection(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenFaqs = useCallback(() => {
    setActiveView('faqs');
    setPendingSection(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenTimeline = useCallback(() => {
    setActiveView('timeline');
    setPendingSection(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (activeView !== 'home') return;

    if (pendingSection) {
      const targetId = pendingSection;
      setPendingSection(null);
      window.requestAnimationFrame(() => {
        if (targetId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    );

    SECTION_ORDER.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctx: gsap.Context | null = null;
    if (!prefersReduced) {
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.section-header').forEach((header) => {
          gsap.fromTo(
            header,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: header,
                start: 'top 84%',
                toggleActions: 'play none none reset',
              },
            }
          );
        });
      });
    }

    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, [activeView, pendingSection]);

  if (isAdmin) {
    return (
      <>
        <CustomCursor />
        <Suspense fallback={null}>
          <SpaceFlightBackground />
        </Suspense>
        <AdminPage onOpenStudentPortal={handleOpenStudentPortal} />
      </>
    );
  }

  if (isLogin) {
    return (
      <>
        <CustomCursor />
        <Suspense fallback={null}>
          <SpaceFlightBackground />
        </Suspense>
        <LoginPage onBackHome={handleOpenStudentPortal} onLoginSuccess={handleLoginSuccess} />
      </>
    );
  }

  if (isTeam) {
    return (
      <>
        <CustomCursor />
        <Suspense fallback={null}>
          <SpaceFlightBackground />
        </Suspense>
        <TeamPage onOpenHome={handleOpenStudentPortal} onRequireLogin={handleOpenLogin} />
      </>
    );
  }
  return (
    <>
      <CustomCursor />
      <Suspense fallback={null}>
        <SpaceFlightBackground />
      </Suspense>

      <Navbar
        activeView={activeView}
        activeSection={activeSection}
        onNavigateHome={handleNavigateHome}
        onOpenRegister={handleOpenLogin}
        onOpenFaqs={handleOpenFaqs}
        onOpenTimeline={handleOpenTimeline}
      />

      <main style={{ position: 'relative', zIndex: 1 }}>
        {activeView === 'register' ? (
          <RegisterPage onBackHome={() => handleNavigateHome('home')} />
        ) : activeView === 'timeline' ? (
          <TimelinePage onBackHome={() => handleNavigateHome('home')} />
        ) : activeView === 'faqs' ? (
          <FaqsPage
            onBackHome={() => handleNavigateHome('home')}
            onOpenRegister={handleOpenRegister}
          />
        ) : (
          <>
            <Hero onOpenRegister={handleOpenRegister} />
            <div className="section-divider" />
            <About />
            <div className="section-divider" />
            <Sponsors />
            <div className="section-divider" />
            <OrganizingClubs />
            <div className="section-divider" />
            <LocationMap />
          </>
        )}
      </main>

      <Footer
        onNavigateHome={handleNavigateHome}
        onOpenRegister={handleOpenRegister}
      />
    </>
  );
};

export default App;
