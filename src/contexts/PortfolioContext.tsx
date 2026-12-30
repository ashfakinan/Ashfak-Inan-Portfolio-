import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
} from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CAPABILITIES,
  EXPERIENCE,
  PORTFOLIO_PROFILE,
  PROJECTS,
  SOCIAL_LINKS,
} from '../data/portfolio';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  ProfileData,
  StoredCapability,
  StoredExperience,
  StoredProject,
  StoredSocialLink,
} from '../lib/portfolioService';

const DEFAULT_PROJECTS: StoredProject[] = PROJECTS.map((p, idx) => ({
  ...p,
  order: idx,
}));

const DEFAULT_CAPABILITIES: StoredCapability[] = CAPABILITIES.map((c, idx) => ({
  ...c,
  id: `cap-${c.index}`,
  order: idx,
}));

const DEFAULT_EXPERIENCE: StoredExperience[] = EXPERIENCE.map((e, idx) => ({
  ...e,
  order: idx,
}));

const DEFAULT_SOCIAL_LINKS: StoredSocialLink[] = SOCIAL_LINKS.map((s, idx) => ({
  ...s,
  id: s.label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  order: idx,
}));

interface PortfolioContextValue {
  profile: ProfileData;
  projects: StoredProject[];
  capabilities: StoredCapability[];
  experience: StoredExperience[];
  socialLinks: StoredSocialLink[];
  hasCloudData: boolean;
  firebaseUser: User | null;
  authReady: boolean;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  profile: PORTFOLIO_PROFILE,
  projects: DEFAULT_PROJECTS,
  capabilities: DEFAULT_CAPABILITIES,
  experience: DEFAULT_EXPERIENCE,
  socialLinks: DEFAULT_SOCIAL_LINKS,
  hasCloudData: false,
  firebaseUser: null,
  authReady: false,
});

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>(PORTFOLIO_PROFILE);
  const [projects, setProjects] = useState<StoredProject[]>(DEFAULT_PROJECTS);
  const [capabilities, setCapabilities] = useState<StoredCapability[]>(DEFAULT_CAPABILITIES);
  const [experience, setExperience] = useState<StoredExperience[]>(DEFAULT_EXPERIENCE);
  const [socialLinks, setSocialLinks] = useState<StoredSocialLink[]>(DEFAULT_SOCIAL_LINKS);
  const [hasProfileDoc, setHasProfileDoc] = useState(false);
  const [hasProjectDocs, setHasProjectDocs] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsubProfile = onSnapshot(
      doc(db, 'portfolio_config', 'profile'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setHasProfileDoc(true);
          setProfile({
            ...PORTFOLIO_PROFILE,
            wordmark: data.wordmark ?? PORTFOLIO_PROFILE.wordmark,
            fullName: data.fullName ?? PORTFOLIO_PROFILE.fullName,
            greeting: data.greeting ?? PORTFOLIO_PROFILE.greeting,
            kicker: data.kicker ?? PORTFOLIO_PROFILE.kicker,
            roles: Array.isArray(data.roles) && data.roles.length ? data.roles : PORTFOLIO_PROFILE.roles,
            heroLead: data.heroLead ?? PORTFOLIO_PROFILE.heroLead,
            portraitSrc: data.portraitSrc ?? PORTFOLIO_PROFILE.portraitSrc,
            portraitAlt: data.portraitAlt ?? PORTFOLIO_PROFILE.portraitAlt,
            portraitCaption: data.portraitCaption ?? PORTFOLIO_PROFILE.portraitCaption,
            portraitSubcaption: data.portraitSubcaption ?? PORTFOLIO_PROFILE.portraitSubcaption,
            availability: data.availability ?? PORTFOLIO_PROFILE.availability,
            location: data.location ?? PORTFOLIO_PROFILE.location,
            email: data.email ?? PORTFOLIO_PROFILE.email,
            whatsappNumber: data.whatsappNumber ?? PORTFOLIO_PROFILE.whatsappNumber,
            whatsappDisplay: data.whatsappDisplay ?? PORTFOLIO_PROFILE.whatsappDisplay,
            whatsappUrl: data.whatsappUrl ?? PORTFOLIO_PROFILE.whatsappUrl,
            whatsappPrefill: data.whatsappPrefill ?? PORTFOLIO_PROFILE.whatsappPrefill,
            nivantoUrl: data.nivantoUrl ?? PORTFOLIO_PROFILE.nivantoUrl,
            copyrightYear: data.copyrightYear ?? PORTFOLIO_PROFILE.copyrightYear,
            aboutHeadline: data.aboutHeadline ?? PORTFOLIO_PROFILE.aboutHeadline,
            aboutParagraphs:
              Array.isArray(data.aboutParagraphs) && data.aboutParagraphs.length
                ? data.aboutParagraphs
                : PORTFOLIO_PROFILE.aboutParagraphs,
            aboutStats:
              Array.isArray(data.aboutStats) && data.aboutStats.length
                ? data.aboutStats
                : PORTFOLIO_PROFILE.aboutStats,
          });
        } else {
          setHasProfileDoc(false);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, 'portfolio_config/profile');
        } catch {
          // Graceful fallback keeps public site visible even if Firestore is unavailable
        }
      }
    );

    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          setHasProjectDocs(true);
          const list = snap.docs
            .map((d) => ({ ...(d.data() as StoredProject), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          setProjects(list);
        } else {
          setHasProjectDocs(false);
          setProjects(DEFAULT_PROJECTS);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'projects');
        } catch {
          // Fallback to bundled projects
        }
      }
    );

    const unsubCaps = onSnapshot(
      query(collection(db, 'capabilities'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ ...(d.data() as StoredCapability), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          setCapabilities(list);
        } else {
          setCapabilities(DEFAULT_CAPABILITIES);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'capabilities');
        } catch {
          // Fallback
        }
      }
    );

    const unsubExp = onSnapshot(
      query(collection(db, 'experience'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ ...(d.data() as StoredExperience), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          setExperience(list);
        } else {
          setExperience(DEFAULT_EXPERIENCE);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'experience');
        } catch {
          // Fallback
        }
      }
    );

    const unsubLinks = onSnapshot(
      query(collection(db, 'social_links'), limit(50)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ ...(d.data() as StoredSocialLink), id: d.id }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          setSocialLinks(list);
        } else {
          setSocialLinks(DEFAULT_SOCIAL_LINKS);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'social_links');
        } catch {
          // Fallback
        }
      }
    );

    return () => {
      unsubProfile();
      unsubProjects();
      unsubCaps();
      unsubExp();
      unsubLinks();
    };
  }, []);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      profile,
      projects,
      capabilities,
      experience,
      socialLinks,
      hasCloudData: hasProfileDoc || hasProjectDocs,
      firebaseUser,
      authReady,
    }),
    [profile, projects, capabilities, experience, socialLinks, hasProfileDoc, hasProjectDocs, firebaseUser, authReady]
  );

  return (
    <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  return useContext(PortfolioContext);
}
