import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import type { ProjectCaseStudy } from './data/portfolio';
import { PortfolioProvider } from './contexts/PortfolioContext';
import { ADMIN_ROUTE_SLUG } from './lib/firebase';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Navbar } from './components/Navbar';
import { HeroScene } from './components/HeroScene';
import { AboutScene } from './components/AboutScene';
import { DoorsScene } from './components/DoorsScene';
import { JourneyScene } from './components/JourneyScene';
import { ContactScene } from './components/ContactScene';
import { CaseStudyRoom } from './components/CaseStudyRoom';
import { MarqueeDivider } from './components/MarqueeDivider';
import { AdminPortal } from './components/AdminPortal';

function isAdminPath(): boolean {
  try {
    const decoded = decodeURIComponent(window.location.pathname).replace(/\/+$/, '');
    return decoded.toLowerCase() === `/${ADMIN_ROUTE_SLUG.toLowerCase()}`;
  } catch {
    return false;
  }
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#1C2440] p-8 text-center text-[#F8F6F2]">
          <h1 className="font-display text-2xl font-extrabold">Something went wrong</h1>
          <p className="mt-3 max-w-md text-sm text-[#9FB2D9]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary-tactile mt-6 cursor-pointer rounded-xl px-6 py-3 text-sm font-semibold"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PortfolioApp() {
  const [adminRoute, setAdminRoute] = useState<boolean>(isAdminPath);
  const [openingProjectId, setOpeningProjectId] = useState<string | null>(null);
  const [portalAccent, setPortalAccent] = useState<'amber' | 'blue' | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(null);
  const [prefilledTopic, setPrefilledTopic] = useState<string | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onPopState = () => setAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const handleExitAdmin = useCallback(() => {
    window.history.pushState({}, '', '/');
    setAdminRoute(false);
  }, []);

  const handleSelectProject = useCallback((project: ProjectCaseStudy) => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);

    setOpeningProjectId(project.id);
    setPortalAccent(project.accent);

    openTimerRef.current = window.setTimeout(() => {
      setActiveProject(project);
    }, 340);

    flashTimerRef.current = window.setTimeout(() => {
      setPortalAccent(null);
    }, 680);
  }, []);

  const handleCloseProject = useCallback(() => {
    setActiveProject(null);
    window.setTimeout(() => {
      setOpeningProjectId(null);
    }, 220);
  }, []);

  const handleSwitchProject = useCallback((project: ProjectCaseStudy) => {
    setOpeningProjectId(project.id);
    setActiveProject(project);
  }, []);

  const handleDiscussProject = useCallback((projectTitle: string) => {
    setActiveProject(null);
    setOpeningProjectId(null);
    setPrefilledTopic(projectTitle);
    window.setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 260);
  }, []);

  if (adminRoute) {
    return (
      <div className="relative min-h-screen bg-[#1C2440] text-[#F8F6F2]">
        <AmbientBackdrop />
        <AdminPortal onExit={handleExitAdmin} />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#1C2440] text-[#F8F6F2]">
      <AmbientBackdrop />
      <Navbar />

      <main>
        <HeroScene />
        <MarqueeDivider />
        <AboutScene />
        <DoorsScene
          openingProjectId={openingProjectId}
          onSelectProject={handleSelectProject}
        />
        <MarqueeDivider />
        <JourneyScene />
      </main>

      <ContactScene prefilledTopic={prefilledTopic} />

      <AnimatePresence>
        {portalAccent && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: [0, 0.72, 0], scale: [0.72, 1.35, 1.65] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none fixed inset-0 z-[45] ${
              portalAccent === 'amber'
                ? 'bg-[radial-gradient(circle_at_50%_55%,rgba(232,144,10,0.48),rgba(28,36,64,0.88)_58%,#1C2440_100%)]'
                : 'bg-[radial-gradient(circle_at_50%_55%,rgba(110,155,224,0.48),rgba(28,36,64,0.88)_58%,#1C2440_100%)]'
            }`}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeProject && (
          <CaseStudyRoom
            key="case-study-room"
            project={activeProject}
            onClose={handleCloseProject}
            onSwitchProject={handleSwitchProject}
            onDiscussProject={handleDiscussProject}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <PortfolioProvider>
          <PortfolioApp />
        </PortfolioProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
