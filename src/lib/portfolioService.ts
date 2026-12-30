import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CAPABILITIES,
  EXPERIENCE,
  PORTFOLIO_PROFILE,
  PROJECTS,
  SOCIAL_LINKS,
  type Capability,
  type ExperienceEntry,
  type ProjectCaseStudy,
  type SocialLink,
} from '../data/portfolio';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export type ProfileData = typeof PORTFOLIO_PROFILE;
export interface StoredProject extends ProjectCaseStudy {
  order: number;
}
export interface StoredCapability extends Capability {
  id: string;
  order: number;
}
export interface StoredExperience extends ExperienceEntry {
  order: number;
}
export interface StoredSocialLink extends SocialLink {
  id: string;
  order: number;
}

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (cleaned && ID_PATTERN.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed.slice(0, 300);
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 300);
  throw new Error('URLs must start with https://, http://, or /');
}

function clamp(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Sign in with your verified admin Google account to save changes.');
  }
  return uid;
}

export function toProfilePayload(profile: ProfileData, uid: string) {
  return {
    wordmark: clamp(profile.wordmark, 40) || 'Inan',
    fullName: clamp(profile.fullName, 80) || 'Ashfak Inan',
    greeting: clamp(profile.greeting, 80) || "Hi, I'm Inan.",
    kicker: clamp(profile.kicker, 140) || 'Independent Product Designer',
    roles: profile.roles.map((r) => clamp(r, 80)).filter(Boolean).slice(0, 10),
    heroLead: clamp(profile.heroLead, 500) || 'Building digital products.',
    portraitSrc: sanitizeUrl(profile.portraitSrc) || '/assets/aistudio/blue_blazer_pic_for_portfolio_d523c6e5.jpeg',
    portraitAlt: clamp(profile.portraitAlt, 200) || 'Portrait',
    portraitCaption: clamp(profile.portraitCaption, 80) || 'Ashfak Inan',
    portraitSubcaption: clamp(profile.portraitSubcaption, 100) || 'Design · Web',
    availability: clamp(profile.availability, 120) || 'Available',
    location: clamp(profile.location, 120) || 'Chattogram, Bangladesh',
    email: clamp(profile.email, 120) || 'ashfakinan26@gmail.com',
    whatsappNumber: clamp(profile.whatsappNumber, 30) || '8801898930499',
    whatsappDisplay: clamp(profile.whatsappDisplay, 40) || '+880 1898-930499',
    whatsappUrl: sanitizeUrl(profile.whatsappUrl) || 'https://wa.me/8801898930499',
    whatsappPrefill: clamp(profile.whatsappPrefill, 300),
    nivantoUrl: sanitizeUrl(profile.nivantoUrl),
    copyrightYear: clamp(profile.copyrightYear, 10) || '2026',
    aboutHeadline: clamp(profile.aboutHeadline, 180) || 'About',
    aboutParagraphs: profile.aboutParagraphs.map((p) => clamp(p, 600)).filter(Boolean).slice(0, 6),
    aboutStats: profile.aboutStats
      .map((s) => ({ value: clamp(s.value, 20), label: clamp(s.label, 120) }))
      .filter((s) => s.value && s.label)
      .slice(0, 6),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
}

export function toProjectPayload(project: StoredProject, uid: string) {
  const safeId = sanitizeId(project.id, 'project');
  const liveUrl = project.liveUrl ? sanitizeUrl(project.liveUrl) : '';
  const payload: Record<string, unknown> = {
    id: safeId,
    order: Math.max(0, Math.min(999, Math.round(project.order))),
    index: clamp(project.index, 10) || '01',
    title: clamp(project.title, 120) || 'Untitled Project',
    doorLabel: clamp(project.doorLabel, 40) || 'Project',
    discipline: clamp(project.discipline, 80) || 'Web',
    year: clamp(project.year, 10) || '2026',
    role: clamp(project.role, 120) || 'Designer & Developer',
    client: clamp(project.client, 120) || 'Client',
    tagline: clamp(project.tagline, 280) || 'Case study',
    doorSummary: clamp(project.doorSummary, 500) || 'Project overview',
    accent: project.accent === 'amber' ? 'amber' : 'blue',
    problem: clamp(project.problem, 800) || 'Problem statement',
    built: clamp(project.built, 800) || 'Built solution',
    result: clamp(project.result, 500) || 'Live result',
    deliverables: project.deliverables.map((d) => clamp(d, 200)).filter(Boolean).slice(0, 10),
    stack: project.stack.map((s) => clamp(s, 80)).filter(Boolean).slice(0, 15),
    metrics: project.metrics
      .map((m) => ({ value: clamp(m.value, 24), label: clamp(m.label, 120) }))
      .filter((m) => m.value && m.label)
      .slice(0, 6),
    screens: project.screens.slice(0, 6).map((sc) => ({
      id: sanitizeId(sc.id || 'screen', 'screen'),
      eyebrow: clamp(sc.eyebrow, 80),
      title: clamp(sc.title, 140),
      description: clamp(sc.description, 400),
      variant: sc.variant,
      highlights: sc.highlights.map((h) => clamp(h, 200)).filter(Boolean).slice(0, 6),
    })),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  if (liveUrl) payload.liveUrl = liveUrl;
  if (project.liveLabel?.trim()) payload.liveLabel = clamp(project.liveLabel, 120);
  return { id: safeId, payload };
}

export async function saveProfile(profile: ProfileData): Promise<void> {
  const uid = requireUid();
  const path = 'portfolio_config/profile';
  try {
    await setDoc(doc(db, 'portfolio_config', 'profile'), toProfilePayload(profile, uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveProject(project: StoredProject): Promise<string> {
  const uid = requireUid();
  const { id, payload } = toProjectPayload(project, uid);
  const path = `projects/${id}`;
  try {
    await setDoc(doc(db, 'projects', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeProject(id: string): Promise<void> {
  requireUid();
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCapability(cap: StoredCapability): Promise<string> {
  const uid = requireUid();
  const id = sanitizeId(cap.id, 'cap');
  const path = `capabilities/${id}`;
  try {
    await setDoc(doc(db, 'capabilities', id), {
      id,
      order: Math.max(0, Math.min(999, Math.round(cap.order))),
      index: clamp(cap.index, 10) || '01',
      title: clamp(cap.title, 120) || 'Discipline',
      summary: clamp(cap.summary, 500) || 'Summary',
      deliverables: clamp(cap.deliverables, 240) || 'Deliverables',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeCapability(id: string): Promise<void> {
  requireUid();
  const path = `capabilities/${id}`;
  try {
    await deleteDoc(doc(db, 'capabilities', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveExperience(entry: StoredExperience): Promise<string> {
  const uid = requireUid();
  const id = sanitizeId(entry.id, 'exp');
  const path = `experience/${id}`;
  try {
    await setDoc(doc(db, 'experience', id), {
      id,
      order: Math.max(0, Math.min(999, Math.round(entry.order))),
      year: clamp(entry.year, 10) || '2026',
      period: clamp(entry.period, 60) || '2025 — Present',
      role: clamp(entry.role, 120) || 'Role',
      organization: clamp(entry.organization, 120) || 'Organization',
      location: clamp(entry.location, 120) || 'Chattogram, Bangladesh',
      summary: clamp(entry.summary, 600) || 'Summary',
      focus: entry.focus.map((f) => clamp(f, 60)).filter(Boolean).slice(0, 10),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeExperience(id: string): Promise<void> {
  requireUid();
  const path = `experience/${id}`;
  try {
    await deleteDoc(doc(db, 'experience', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveSocialLink(link: StoredSocialLink): Promise<string> {
  const uid = requireUid();
  const id = sanitizeId(link.id, 'link');
  const path = `social_links/${id}`;
  try {
    await setDoc(doc(db, 'social_links', id), {
      id,
      order: Math.max(0, Math.min(999, Math.round(link.order))),
      label: clamp(link.label, 80) || 'Link',
      href: sanitizeUrl(link.href) || 'https://example.com',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeSocialLink(id: string): Promise<void> {
  requireUid();
  const path = `social_links/${id}`;
  try {
    await deleteDoc(doc(db, 'social_links', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/**
 * Explicit one-click seed triggered only by the verified admin from the Admin Panel.
 * Writes all current default portfolio records to Firestore in a single atomic batch.
 */
export async function seedDefaultPortfolioToFirestore(): Promise<void> {
  const uid = requireUid();
  const batch = writeBatch(db);

  batch.set(doc(db, 'portfolio_config', 'profile'), toProfilePayload(PORTFOLIO_PROFILE, uid));

  PROJECTS.forEach((project, idx) => {
    const { id, payload } = toProjectPayload({ ...project, order: idx }, uid);
    batch.set(doc(db, 'projects', id), payload);
  });

  CAPABILITIES.forEach((cap, idx) => {
    const id = `cap-${cap.index}`;
    batch.set(doc(db, 'capabilities', id), {
      id,
      order: idx,
      index: cap.index,
      title: cap.title,
      summary: cap.summary,
      deliverables: cap.deliverables,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  EXPERIENCE.forEach((exp, idx) => {
    const id = sanitizeId(exp.id, 'exp');
    batch.set(doc(db, 'experience', id), {
      id,
      order: idx,
      year: exp.year,
      period: exp.period,
      role: exp.role,
      organization: exp.organization,
      location: exp.location,
      summary: exp.summary,
      focus: exp.focus,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  SOCIAL_LINKS.forEach((link, idx) => {
    const id = sanitizeId(link.label, `link-${idx}`);
    batch.set(doc(db, 'social_links', id), {
      id,
      order: idx,
      label: link.label,
      href: link.href,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_seed_portfolio');
  }
}
