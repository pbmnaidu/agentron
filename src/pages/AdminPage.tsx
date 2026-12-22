import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import * as XLSX from 'xlsx';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Link2,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Send,
  Shield,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { AgentronLogo } from '../components/AgentronLogo';
import { AdminCharacterTab, AdminTabCharacter } from '../components/AdminTabCharacter';
import {
  AdminAnnouncement,
  AdminUser,
  AVAILABLE_PAGES,
  PagePermission,
  ProblemDifficulty,
  ProblemPdfDocument,
  ProblemStatement,
  QueryStatus,
  SeatStatus,
  TeamSeat,
  UserRole,
  useAgentronStore,
} from '../data/adminStore';
import { soundEngine } from '../utils/soundEngine';

export type AdminTab = Exclude<AdminCharacterTab, 'seating'>;

interface AdminPageProps {
  onOpenStudentPortal: () => void;
}

const TABS: {
  id: AdminTab;
  path: string;
  num: string;
  label: string;
  sub: string;
  icon: typeof Bell;
  accent: string;
}[] = [
  { id: 'dashboard', path: '/admin/dashboard', num: '01', label: 'Admin Dashboard', sub: 'LIVE TELEMETRY', icon: LayoutDashboard, accent: '#38BDF8' },
  { id: 'announcements', path: '/admin/announcements', num: '02', label: 'Announcements', sub: 'THOR DISPATCH', icon: Bell, accent: '#FACC15' },
  { id: 'problems', path: '/admin/problems', num: '03', label: 'Problem Statements', sub: 'STUDENT MISSIONS', icon: FileCode2, accent: '#FB7185' },
  { id: 'users', path: '/admin/users', num: '04', label: 'Teams & Seating Access', sub: 'MEMBERS • ROOM • DESK', icon: Users, accent: '#38BDF8' },
  { id: 'submissions', path: '/admin/submissions', num: '05', label: 'Submission Portal', sub: 'PPT • DRIVE • GIT', icon: FolderGit2, accent: '#C084FC' },
  { id: 'queries', path: '/admin/queries', num: '06', label: 'Query Portal', sub: 'TEAM QUERIES', icon: MessageSquare, accent: '#4ADE80' },
];

const SEAT_STATUSES: SeatStatus[] = ['Checked-In', 'Assigned', 'Pending', 'Flagged'];

function getTabFromUrl(): AdminTab {
  if (typeof window === 'undefined') return 'dashboard';
  const seg = window.location.pathname.replace(/^\/admin\/?/, '').split('/')[0];
  const hashSeg = window.location.hash.replace(/^#\/admin\/?/, '').split('/')[0];
  const candidate = seg || hashSeg;
  if (candidate === 'seating') return 'users';
  const match = TABS.find((t) => t.id === candidate);
  return match ? match.id : 'dashboard';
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

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-mono)',
  fontSize: '0.64rem',
  fontWeight: 700,
  letterSpacing: '0.12em',
  color: '#94A3B8',
  marginBottom: '0.32rem',
  textTransform: 'uppercase',
};

export const AdminPage: React.FC<AdminPageProps> = ({ onOpenStudentPortal }) => {
  const {
    announcements,
    queries,
    problems,
    problemPdfs,
    allowProblemSelection,
    submissionControls,
    pptSubmissions,
    projectSubmissions,
    users,
    organizers,
    updateStore,
  } = useAgentronStore();

  const [activeTab, setActiveTab] = useState<AdminTab>(() => getTabFromUrl());
  const [selectedPortal, setSelectedPortal] = useState<'ppt' | 'drive' | null>(null);

  // Right-side slidebar drawer state & GSAP refs (matching Navbar.tsx)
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

  useEffect(() => {
    const syncTab = () => setActiveTab(getTabFromUrl());
    window.addEventListener('popstate', syncTab);
    window.addEventListener('hashchange', syncTab);
    return () => {
      window.removeEventListener('popstate', syncTab);
      window.removeEventListener('hashchange', syncTab);
    };
  }, []);

  const navigateTab = (tab: AdminTab) => {
    soundEngine.playUiClick();
    setActiveTab(tab);
    const target = TABS.find((t) => t.id === tab);
    if (target && window.location.pathname !== target.path) {
      window.history.pushState({}, '', target.path);
    }
    closeMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Organizers Form (Dashboard) ---
  const [orgName, setOrgName] = useState('');
  const [orgRole, setOrgRole] = useState('Student Coordinator');
  const [orgPhone, setOrgPhone] = useState('');
  const [orgDept, setOrgDept] = useState('CSE (Artificial Intelligence)');

  // --- Announcements Form ---
  const [annTag, setAnnTag] = useState('LIVE DISPATCH // NEW');
  const [annTitle, setAnnTitle] = useState('');
  const [annSummary, setAnnSummary] = useState('');
  const [annMeta, setAnnMeta] = useState('ALL TEAMS • COMMAND');
  const [annAccent, setAnnAccent] = useState('#38BDF8');

  // --- Queries Filters ---
  const [queryFilter, setQueryFilter] = useState<'ALL' | QueryStatus>('ALL');
  const [querySearch, setQuerySearch] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [assignDrafts, setAssignDrafts] = useState<Record<string, string>>({});

  // --- Problem Statements Form ---
  const [psCode, setPsCode] = useState('');
  const [psTitle, setPsTitle] = useState('');
  const [psTrack, setPsTrack] = useState('Multi-Agent Systems');
  const [psDifficulty, setPsDifficulty] = useState<ProblemDifficulty>('Hardcore');
  const [psDesc, setPsDesc] = useState('');
  const [psDeliverables, setPsDeliverables] = useState('');
  const [psResource, setPsResource] = useState('');
  const [psVisible, setPsVisible] = useState(true);
  const psImportInputRef = useRef<HTMLInputElement | null>(null);
  const psPdfInputRef = useRef<HTMLInputElement | null>(null);
  const [psImportStatus, setPsImportStatus] = useState<string | null>(null);
  const [pdfTitleInput, setPdfTitleInput] = useState('');
  const [activePdfPreviewId, setActivePdfPreviewId] = useState<string | null>(null);

  // --- Combined Teams, Seating & Access ---
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [roomFilter, setRoomFilter] = useState('ALL');
  const [uTeamCode, setUTeamCode] = useState('');
  const [uTeamName, setUTeamName] = useState('');
  const [uTeamCount, setUTeamCount] = useState<number>(4);
  const [uLeadName, setULeadName] = useState('');
  const [uMember2, setUMember2] = useState('');
  const [uMember2Email, setUMember2Email] = useState('');
  const [uMember2Phone, setUMember2Phone] = useState('');
  const [uMember3, setUMember3] = useState('');
  const [uMember3Email, setUMember3Email] = useState('');
  const [uMember3Phone, setUMember3Phone] = useState('');
  const [uMember4, setUMember4] = useState('');
  const [uMember4Email, setUMember4Email] = useState('');
  const [uMember4Phone, setUMember4Phone] = useState('');
  const [uRoom, setURoom] = useState('Room 301 (Stark Wing A)');
  const [uDesk, setUDesk] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uAllowedPages, setUAllowedPages] = useState<PagePermission[]>([...AVAILABLE_PAGES]);

  // --- Announcements Handlers ---
  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annSummary.trim()) return;
    soundEngine.playReactorActivation();
    const item: AdminAnnouncement = {
      id: `ann-${Date.now()}`,
      tag: annTag.trim() || 'COMMAND DISPATCH',
      title: annTitle.trim(),
      summary: annSummary.trim(),
      meta: annMeta.trim() || 'AGENTRON LIVE',
      accent: annAccent,
      published: true,
      createdAt: new Date().toISOString(),
    };
    updateStore((prev) => ({ ...prev, announcements: [item, ...prev.announcements] }));
    setAnnTitle('');
    setAnnSummary('');
  };

  // --- Query Handlers ---
  const filteredQueries = useMemo(() => {
    const s = querySearch.trim().toLowerCase();
    return queries.filter((q) => {
      const statusOk = queryFilter === 'ALL' || q.status === queryFilter;
      const searchOk =
        !s ||
        q.teamName.toLowerCase().includes(s) ||
        q.memberName.toLowerCase().includes(s) ||
        q.message.toLowerCase().includes(s) ||
        q.category.toLowerCase().includes(s);
      return statusOk && searchOk;
    });
  }, [queries, queryFilter, querySearch]);

  // --- Problem Handlers ---
  const handleAddProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!psTitle.trim() || !psDesc.trim()) return;
    soundEngine.playReactorActivation();
    const nextNum = String(problems.length + 1).padStart(2, '0');
    const newProblem: ProblemStatement = {
      id: `ps-${Date.now()}`,
      code: psCode.trim().toUpperCase() || `PS-${nextNum}`,
      title: psTitle.trim(),
      track: psTrack.trim() || 'Agentic AI',
      difficulty: psDifficulty,
      description: psDesc.trim(),
      deliverables: psDeliverables.trim() || 'Working prototype, architecture diagram & live demo.',
      resourceLink: psResource.trim() || undefined,
      visibleToStudents: psVisible,
      createdAt: new Date().toISOString(),
    };
    updateStore((prev) => ({ ...prev, problems: [newProblem, ...prev.problems] }));
    setPsCode('');
    setPsTitle('');
    setPsDesc('');
    setPsDeliverables('');
    setPsResource('');
  };

  const handleImportProblemStatements = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    try {
      if (ext === 'pdf') {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ''));
          reader.onerror = () => reject(new Error('Failed to read PDF'));
          reader.readAsDataURL(file);
        });
        const newPdf: ProblemPdfDocument = {
          id: `pdf-${Date.now()}`,
          title: file.name.replace(/\.pdf$/i, ''),
          fileName: file.name,
          dataUrl,
          visibleToStudents: true,
          uploadedAt: new Date().toISOString(),
        };
        soundEngine.playReactorActivation();
        updateStore((prev) => ({ ...prev, problemPdfs: [newPdf, ...prev.problemPdfs] }));
        setActivePdfPreviewId(newPdf.id);
        setPsImportStatus(`Imported PDF "${file.name}" into the Problem Statements PDF section.`);
      } else if (ext === 'json') {
        const text = await file.text();
        const parsed = JSON.parse(text) as Record<string, unknown>[];
        if (!Array.isArray(parsed)) throw new Error('Invalid JSON');
        const imported: ProblemStatement[] = parsed.map((row, idx) => ({
          id: `ps-imp-${Date.now()}-${idx}`,
          code: String(row.code ?? `PS-${String(problems.length + idx + 1).padStart(2, '0')}`),
          title: String(row.title ?? `Problem Statement ${idx + 1}`),
          track: String(row.track ?? 'Agentic AI'),
          difficulty: (['Standard', 'Hardcore', 'Boss Level'].includes(String(row.difficulty))
            ? String(row.difficulty)
            : 'Hardcore') as ProblemDifficulty,
          description: String(row.description ?? ''),
          deliverables: String(row.deliverables ?? 'Working prototype & demo.'),
          resourceLink: row.resourceLink ? String(row.resourceLink) : undefined,
          visibleToStudents: true,
          createdAt: new Date().toISOString(),
        }));
        soundEngine.playReactorActivation();
        updateStore((prev) => ({ ...prev, problems: [...imported, ...prev.problems] }));
        setPsImportStatus(`Imported ${imported.length} problem statement(s) from "${file.name}".`);
      } else {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const firstSheet = wb.SheetNames[0];
        if (!firstSheet) return;
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[firstSheet], { defval: '' });
        const imported: ProblemStatement[] = rows
          .map((row, idx): ProblemStatement | null => {
            const getVal = (keys: string[]) => {
              for (const k of Object.keys(row)) {
                const norm = k.trim().toLowerCase();
                if (keys.some((target) => norm.includes(target))) {
                  return String(row[k] ?? '').trim();
                }
              }
              return '';
            };
            const title = getVal(['title', 'problem', 'statement', 'name']);
            const desc = getVal(['description', 'desc', 'details', 'summary']);
            if (!title && !desc) return null;
            const diffRaw = getVal(['difficulty', 'level']).toLowerCase();
            const difficulty: ProblemDifficulty = diffRaw.includes('boss')
              ? 'Boss Level'
              : diffRaw.includes('stand')
              ? 'Standard'
              : 'Hardcore';
            return {
              id: `ps-xl-${Date.now()}-${idx}`,
              code: getVal(['code', 'id']) || `PS-${String(problems.length + idx + 1).padStart(2, '0')}`,
              title: title || `Problem Statement ${idx + 1}`,
              track: getVal(['track', 'domain']) || 'Agentic AI',
              difficulty,
              description: desc || title,
              deliverables: getVal(['deliverable', 'output']) || 'Working prototype, architecture & live demo.',
              resourceLink: getVal(['resource', 'link', 'url']) || undefined,
              visibleToStudents: true,
              createdAt: new Date().toISOString(),
            };
          })
          .filter((x): x is ProblemStatement => x !== null);

        if (imported.length > 0) {
          soundEngine.playReactorActivation();
          updateStore((prev) => ({ ...prev, problems: [...imported, ...prev.problems] }));
          setPsImportStatus(`Imported ${imported.length} problem statement(s) from "${file.name}".`);
        } else {
          setPsImportStatus(`No valid problem rows found in "${file.name}".`);
        }
      }
    } catch {
      setPsImportStatus(`Failed to import "${file.name}". Supported: .xlsx, .xls, .csv, .json, .pdf`);
    } finally {
      e.target.value = '';
    }
  };

  const handleUploadProblemPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Failed to read PDF'));
        reader.readAsDataURL(file);
      });
      const newPdf: ProblemPdfDocument = {
        id: `pdf-${Date.now()}`,
        title: pdfTitleInput.trim() || file.name.replace(/\.pdf$/i, ''),
        fileName: file.name,
        dataUrl,
        visibleToStudents: true,
        uploadedAt: new Date().toISOString(),
      };
      soundEngine.playReactorActivation();
      updateStore((prev) => ({ ...prev, problemPdfs: [newPdf, ...prev.problemPdfs] }));
      setPdfTitleInput('');
      setActivePdfPreviewId(newPdf.id);
    } finally {
      e.target.value = '';
    }
  };

  // --- Submission Portal Export Handlers ---
  const exportPptSubmissions = () => {
    soundEngine.playUiClick();
    const rows = pptSubmissions.map((s) => ({
      'Team Code': s.teamCode,
      'Team Name': s.teamName,
      'Submitted By': s.submittedBy,
      'PPT Link': s.pptLink,
      'Submitted At': s.submittedAt,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'PPT Submissions');
    XLSX.writeFile(wb, 'agentron-ppt-submissions.xlsx');
  };

  const exportDriveGitSubmissions = () => {
    soundEngine.playUiClick();
    const rows = projectSubmissions.map((s) => ({
      'Team Code': s.teamCode,
      'Team Name': s.teamName,
      'Submitted By': s.submittedBy,
      'Google Drive Link': s.driveLink,
      'GitHub Repo Link': s.gitRepoLink,
      'Submitted At': s.submittedAt,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Drive & Git Submissions');
    XLSX.writeFile(wb, 'agentron-drive-git-submissions.xlsx');
  };

  // --- Combined Teams, Seating & Access Handlers ---
  const toggleFormPagePerm = (perm: PagePermission) => {
    setUAllowedPages((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const syncSeatFromUser = (u: AdminUser): TeamSeat => ({
    id: `seat-${u.id}`,
    teamCode: u.teamCode,
    teamName: u.teamName,
    membersCount: u.teamCount,
    leaderName: u.leadName,
    zone: 'Stark Wing A',
    seatNumber: `${u.room} • ${u.desk}`,
    track: u.track,
    status: u.seatStatus,
  });

  const handleAddManualTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uTeamName.trim() || !uLeadName.trim()) return;
    soundEngine.playReactorActivation();

    const memberSlots = [
      { name: uMember2.trim(), email: uMember2Email.trim().toLowerCase() },
      { name: uMember3.trim(), email: uMember3Email.trim().toLowerCase() },
      { name: uMember4.trim(), email: uMember4Email.trim().toLowerCase() },
    ].slice(0, Math.max(0, uTeamCount - 1));

    const remainingPool = memberSlots.map((m) => m.name).filter(Boolean);
    const remainingEmails = memberSlots.map((m) => m.email).filter(Boolean);

    const newUser: AdminUser = {
      id: `usr-${Date.now()}`,
      teamCode: uTeamCode.trim().toUpperCase() || `AG-${100 + users.length + 1}`,
      teamName: uTeamName.trim(),
      teamCount: uTeamCount,
      leadName: uLeadName.trim(),
      memberNames: remainingPool,
      memberEmails: remainingEmails,
      room: uRoom.trim() || 'Room 301',
      desk: uDesk.trim().toUpperCase() || `Desk ${users.length + 1}`,
      seatStatus: 'Assigned',
      track: 'Agentic AI',
      name: uLeadName.trim(),
      email: uEmail.trim().toLowerCase() || 'lead@gmail.com',
      phone: uPhone.trim() || '-',
      role: 'Team Lead',
      allowedPages: uAllowedPages,
      accessEnabled: true,
      createdAt: new Date().toISOString(),
    };

    updateStore((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      seats: [syncSeatFromUser(newUser), ...prev.seats],
    }));

    setUTeamCode('');
    setUTeamName('');
    setULeadName('');
    setUMember2('');
    setUMember2Email('');
    setUMember2Phone('');
    setUMember3('');
    setUMember3Email('');
    setUMember3Phone('');
    setUMember4('');
    setUMember4Email('');
    setUMember4Phone('');
    setUDesk('');
    setUEmail('');
    setUPhone('');
  };

  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.SheetNames[0];
      if (!firstSheet) return;
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[firstSheet], { defval: '' });

      const imported: AdminUser[] = rows
        .map((row, idx): AdminUser | null => {
          const getVal = (keys: string[]) => {
            for (const k of Object.keys(row)) {
              const norm = k.trim().toLowerCase();
              if (keys.some((target) => norm.includes(target))) {
                return String(row[k] ?? '').trim();
              }
            }
            return '';
          };
          const team = getVal(['team name', 'team', 'squad']);
          const lead = getVal(['lead', 'leader', 'name', 'student']);
          if (!team && !lead) return null;

          const countRaw = Number(getVal(['count', 'size', 'members count']));
          const members = [
            getVal(['member 2', 'member2', 'm2']),
            getVal(['member 3', 'member3', 'm3']),
            getVal(['member 4', 'member4', 'm4']),
          ].filter(Boolean);
          const teamCount = Number.isFinite(countRaw) && countRaw >= 1 ? Math.min(4, countRaw) : Math.max(2, members.length + 1);

          const roleRaw = getVal(['role']).toLowerCase();
          const role: UserRole =
            roleRaw.includes('coord') ? 'Coordinator' : roleRaw.includes('member') ? 'Member' : 'Team Lead';

          return {
            id: `usr-xl-${Date.now()}-${idx}`,
            teamCode: getVal(['code', 'team id', 'id']) || `AG-${200 + idx}`,
            teamName: team || `Team ${idx + 1}`,
            teamCount,
            leadName: lead || 'Team Lead',
            memberNames: members.slice(0, Math.max(0, teamCount - 1)),
            room: getVal(['room', 'hall', 'wing']) || 'Room 301',
            desk: getVal(['desk', 'seat', 'table']) || `Desk ${idx + 1}`,
            seatStatus: 'Assigned',
            track: getVal(['track']) || 'Agentic AI',
            name: lead || 'Team Lead',
            email: getVal(['email', 'mail']) || 'team@viit.ac.in',
            phone: getVal(['phone', 'mobile', 'contact']) || '-',
            role,
            allowedPages: [...AVAILABLE_PAGES],
            accessEnabled: true,
            createdAt: new Date().toISOString(),
          };
        })
        .filter((x): x is AdminUser => x !== null);

      if (imported.length > 0) {
        soundEngine.playReactorActivation();
        updateStore((prev) => ({
          ...prev,
          users: [...imported, ...prev.users],
          seats: [...imported.map(syncSeatFromUser), ...prev.seats],
        }));
        setImportStatus(`Imported ${imported.length} team(s) with seating & access from "${file.name}"`);
      } else {
        setImportStatus(`No valid rows found in "${file.name}".`);
      }
    } catch {
      setImportStatus(`Failed to parse "${file.name}". Please upload a valid .xlsx, .xls, or .csv file.`);
    } finally {
      e.target.value = '';
    }
  };

  const toggleUserAccess = (id: string) => {
    soundEngine.playUiClick();
    updateStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, accessEnabled: !u.accessEnabled } : u)),
    }));
  };

  const cycleTeamSeatStatus = (id: string) => {
    soundEngine.playUiClick();
    updateStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== id) return u;
        const nextStatus = SEAT_STATUSES[(SEAT_STATUSES.indexOf(u.seatStatus) + 1) % SEAT_STATUSES.length];
        return { ...u, seatStatus: nextStatus };
      }),
    }));
  };

  const toggleUserPagePermission = (id: string, page: PagePermission) => {
    soundEngine.playUiClick();
    updateStore((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== id) return u;
        const has = u.allowedPages.includes(page);
        return {
          ...u,
          allowedPages: has ? u.allowedPages.filter((p) => p !== page) : [...u.allowedPages, page],
        };
      }),
    }));
  };

  const uniqueRooms = useMemo(() => {
    const set = new Set(users.map((u) => u.room).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      const roomOk = roomFilter === 'ALL' || u.room === roomFilter;
      const searchOk =
        !q ||
        u.teamName.toLowerCase().includes(q) ||
        u.teamCode.toLowerCase().includes(q) ||
        u.leadName.toLowerCase().includes(q) ||
        u.memberNames.some((m) => m.toLowerCase().includes(q)) ||
        u.room.toLowerCase().includes(q) ||
        u.desk.toLowerCase().includes(q);
      return roomOk && searchOk;
    });
  }, [users, userSearch, roomFilter]);

  const remainingMemberSlots = Math.max(0, Math.min(3, uTeamCount - 1));

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column' }}>
      <style>{`
        .admin-menu-layer,
        .admin-menu-panel {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: clamp(320px, 29vw, 560px);
          max-width: 100vw;
          will-change: transform;
        }
        .admin-menu-panel {
          background-color: #0B1733;
          background-image: radial-gradient(rgba(255, 255, 255, 0.085) 1.25px, transparent 1.25px);
          background-size: 11px 11px;
          border-left: 1px solid rgba(125, 211, 252, 0.16);
          box-shadow: -14px 0 42px rgba(2, 6, 23, 0.65);
        }
        @media (max-width: 640px) {
          .admin-menu-layer,
          .admin-menu-panel {
            width: 100vw;
          }
        }
        .admin-comic-link {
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
        .admin-comic-label {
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
        .admin-comic-num {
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
        .admin-comic-link:hover,
        .admin-comic-link:focus-visible,
        .admin-comic-link[data-active="true"] {
          color: #FFDD00;
        }
        .admin-comic-link:hover {
          transform: translateX(6px);
        }
        .admin-comic-pill-btn {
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
        .admin-comic-pill-btn:hover {
          background: #EF4444;
          transform: translate(-2px, -2px);
        }
      `}</style>

      {/* Top Command Bar */}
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
                background: 'rgba(239, 68, 68, 0.18)',
                border: '1px solid rgba(239, 68, 68, 0.55)',
                color: '#FCA5A5',
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                clipPath: 'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)',
              }}
            >
              <Shield size={13} />
              <span>ADMIN COMMAND PANEL</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.68rem', color: '#4ADE80' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ADE80', boxShadow: '0 0 10px #4ADE80' }} />
              LIVE SYNC
            </span>

            {/* TOP-RIGHT MENU+ BUTTON (MATCHING MAIN DASHBOARD) */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                if (menuOpen) closeMenu();
                else openMenu();
              }}
              onMouseEnter={() => soundEngine.playUiHover()}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close admin menu' : 'Open admin menu'}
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
                boxShadow: '0 6px 20px rgba(0,0,0,0.4)',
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
          </div>
        </div>
      </header>

      {/* RIGHT-SIDE SLIDE-OUT COMIC DRAWER MENU */}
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
          <div ref={layerYellowRef} aria-hidden="true" className="admin-menu-layer" style={{ background: '#FFDD00', zIndex: 2 }} />
          <div ref={layerBlueRef} aria-hidden="true" className="admin-menu-layer" style={{ background: '#2048CC', zIndex: 3 }} />
          <div ref={layerRedRef} aria-hidden="true" className="admin-menu-layer" style={{ background: '#B0001E', zIndex: 4 }} />

          <nav ref={panelRef} aria-label="Admin Navigation" className="admin-menu-panel" style={{ zIndex: 5 }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', padding: '5.5rem 2rem 1.75rem 2.4rem', overflowY: 'auto' }}>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                {TABS.map((tab, idx) => {
                  const active = activeTab === tab.id;
                  return (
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
                          className="admin-comic-link"
                          data-active={active}
                        >
                          <span className="admin-comic-label">{tab.label}</span>
                          <span className="admin-comic-num" aria-hidden="true">{tab.num}</span>
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div ref={panelFooterRef} style={{ paddingTop: '1.75rem', willChange: 'transform, opacity' }}>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    closeMenu();
                    onOpenStudentPortal();
                  }}
                  onMouseEnter={() => soundEngine.playUiHover()}
                  className="admin-comic-pill-btn"
                >
                  <ArrowLeft size={18} strokeWidth={2.5} />
                  <span>STUDENT PORTAL</span>
                </button>
              </div>
            </div>
          </nav>
        </div>
      )}

      {/* Main Content (Full Width, Right-Side Slidebar Controlled by Menu+) */}
      <div className="container" style={{ marginTop: '1.5rem', paddingBottom: '4rem', flex: 1 }}>
        <main style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0 }}>
            <AdminTabCharacter tab={activeTab} />

            {/* PAGE 1: ADMIN DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  {[
                    {
                      label: 'TOTAL USERS / TEAMS',
                      value: users.length,
                      sub: `${users.reduce((sum, u) => sum + (u.teamCount || 1), 0)} total members registered`,
                      color: '#38BDF8',
                      tab: 'users' as AdminTab,
                    },
                    {
                      label: 'PPT SUBMISSIONS',
                      value: pptSubmissions.length,
                      sub: submissionControls.allowPptSubmission ? 'Submission window OPEN' : 'Submission window CLOSED',
                      color: '#FACC15',
                      tab: 'submissions' as AdminTab,
                    },
                    {
                      label: 'DRIVE SUBMISSIONS',
                      value: projectSubmissions.length,
                      sub: submissionControls.allowDriveGitSubmission ? 'Drive & Git window OPEN' : 'Drive & Git window CLOSED',
                      color: '#C084FC',
                      tab: 'submissions' as AdminTab,
                    },
                    {
                      label: 'TOTAL QUERIES',
                      value: queries.length,
                      sub: `${queries.filter((q) => q.status === 'Open').length} Open • ${queries.filter((q) => q.status === 'Resolved').length} Resolved`,
                      color: '#4ADE80',
                      tab: 'queries' as AdminTab,
                    },
                  ].map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => navigateTab(card.tab)}
                      style={{
                        padding: '1.35rem',
                        background: 'rgba(12, 24, 52, 0.9)',
                        border: `1.5px solid ${card.color}66`,
                        boxShadow: `0 12px 28px rgba(0, 0, 0, 0.4), inset 0 0 22px ${card.color}14`,
                        clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem',
                      }}
                    >
                      <div className="font-mono" style={{ fontSize: '0.68rem', color: card.color, fontWeight: 800, letterSpacing: '0.14em' }}>
                        {card.label}
                      </div>
                      <div className="font-display" style={{ fontSize: '2.6rem', color: '#FFFFFF', fontWeight: 900, lineHeight: 1.05 }}>
                        {card.value}
                      </div>
                      <div className="font-mono" style={{ fontSize: '0.7rem', color: '#CBD5E1' }}>
                        {card.sub}
                      </div>
                    </button>
                  ))}
                </div>

                {/* ORGANIZERS DETAILS SECTION (SHOWN IN QUERY ASSIGNMENT) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!orgName.trim()) return;
                      soundEngine.playReactorActivation();
                      updateStore((prev) => ({
                        ...prev,
                        organizers: [
                          {
                            id: `org-${Date.now()}`,
                            name: orgName.trim(),
                            role: orgRole.trim() || 'Organizer',
                            phone: orgPhone.trim() || '-',
                            department: orgDept.trim() || 'AGENTRON Crew',
                          },
                          ...prev.organizers,
                        ],
                      }));
                      setOrgName('');
                      setOrgPhone('');
                    }}
                    style={{
                      padding: '1.25rem',
                      background: 'rgba(12, 24, 52, 0.9)',
                      border: '1px solid rgba(56, 189, 248, 0.45)',
                      clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.8rem',
                      height: 'fit-content',
                    }}
                  >
                    <div className="font-display" style={{ fontSize: '1rem', color: '#38BDF8', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <UserPlus size={17} />
                      <span>ADD ORGANIZER DETAILS</span>
                    </div>
                    <div>
                      <label style={labelStyle}>Organizer Name *</label>
                      <input style={inputStyle} required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="e.g. K. Rahul" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
                      <div>
                        <label style={labelStyle}>Role</label>
                        <select style={inputStyle} value={orgRole} onChange={(e) => setOrgRole(e.target.value)}>
                          <option value="Student Coordinator">Student Coordinator</option>
                          <option value="Faculty Coordinator">Faculty Coordinator</option>
                          <option value="Tech Mentor">Tech Mentor</option>
                          <option value="Volunteer Lead">Volunteer Lead</option>
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Phone</label>
                        <input style={inputStyle} value={orgPhone} onChange={(e) => setOrgPhone(e.target.value)} placeholder="9876543210" />
                      </div>
                    </div>
                    <div>
                      <label style={labelStyle}>Department / Wing</label>
                      <input style={inputStyle} value={orgDept} onChange={(e) => setOrgDept(e.target.value)} placeholder="CSE (Artificial Intelligence)" />
                    </div>
                    <button type="submit" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.68rem', background: '#38BDF8', color: '#05070B', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                      <Plus size={15} />
                      <span>ADD ORGANIZER</span>
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="font-mono" style={{ fontSize: '0.72rem', color: '#FACC15', fontWeight: 800, letterSpacing: '0.12em' }}>
                      ACTIVE ORGANIZERS ({organizers.length}) — AVAILABLE IN QUERY PORTAL
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem' }}>
                      {organizers.map((org) => (
                        <div key={org.id} style={{ padding: '0.9rem 1rem', background: 'rgba(12, 24, 52, 0.86)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="font-mono" style={{ fontSize: '0.62rem', color: '#FACC15', fontWeight: 700 }}>{org.role.toUpperCase()}</span>
                            <button
                              type="button"
                              onClick={() => updateStore((prev) => ({ ...prev, organizers: prev.organizers.filter((o) => o.id !== org.id) }))}
                              style={{ padding: '0.2rem 0.38rem', borderRadius: '5px', background: 'rgba(239,68,68,0.16)', border: '1px solid rgba(239,68,68,0.4)', color: '#FCA5A5', cursor: 'pointer' }}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <div className="font-display" style={{ fontSize: '0.98rem', color: '#FFFFFF', fontWeight: 700 }}>{org.name}</div>
                          <div className="font-mono" style={{ fontSize: '0.66rem', color: '#94A3B8' }}>{org.phone} • {org.department}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PAGE 2: ANNOUNCEMENTS */}
            {activeTab === 'announcements' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                <form
                  onSubmit={handleAddAnnouncement}
                  style={{
                    padding: '1.25rem',
                    background: 'rgba(12, 24, 52, 0.88)',
                    border: '1px solid rgba(250, 204, 21, 0.45)',
                    clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    height: 'fit-content',
                  }}
                >
                  <div className="font-display" style={{ fontSize: '1rem', fontWeight: 800, color: '#FACC15', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Sparkles size={17} />
                    <span>BROADCAST ANNOUNCEMENT</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
                    <div>
                      <label style={labelStyle}>Dispatch Tag</label>
                      <input style={inputStyle} value={annTag} onChange={(e) => setAnnTag(e.target.value)} />
                    </div>
                    <div>
                      <label style={labelStyle}>Meta Pill</label>
                      <input style={inputStyle} value={annMeta} onChange={(e) => setAnnMeta(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Headline Title *</label>
                    <input style={inputStyle} required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="e.g. PPT Review Round 1 Starts at 11 PM" />
                  </div>
                  <div>
                    <label style={labelStyle}>Announcement Details *</label>
                    <textarea style={{ ...inputStyle, minHeight: '90px' }} required value={annSummary} onChange={(e) => setAnnSummary(e.target.value)} placeholder="Full message for all teams..." />
                  </div>
                  <div>
                    <label style={labelStyle}>Accent Color</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {['#38BDF8', '#FACC15', '#EF4444', '#4ADE80', '#A855F7'].map((col) => (
                        <button key={col} type="button" onClick={() => setAnnAccent(col)} style={{ width: '26px', height: '26px', borderRadius: '6px', background: col, border: annAccent === col ? '2.5px solid #FFF' : '1px solid rgba(255,255,255,0.2)', cursor: 'pointer' }} />
                      ))}
                    </div>
                  </div>
                  <button type="submit" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.7rem', background: '#FACC15', color: '#05070B', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                    <Plus size={15} />
                    <span>PUBLISH ANNOUNCEMENT</span>
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {announcements.map((item) => (
                    <div key={item.id} style={{ padding: '1rem 1.2rem', background: 'rgba(12, 24, 52, 0.85)', border: `1px solid ${item.published ? `${item.accent}66` : 'rgba(148,163,184,0.25)'}`, borderRadius: '12px', opacity: item.published ? 1 : 0.65 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                        <span className="font-mono" style={{ fontSize: '0.65rem', color: item.accent, fontWeight: 700 }}>{item.tag} • {item.meta}</span>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            onClick={() => updateStore((prev) => ({ ...prev, announcements: prev.announcements.map((a) => (a.id === item.id ? { ...a, published: !a.published } : a)) }))}
                            className="font-mono"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.55rem', borderRadius: '6px', background: item.published ? 'rgba(74,222,128,0.18)' : 'rgba(148,163,184,0.15)', border: `1px solid ${item.published ? '#4ADE80' : '#64748B'}`, color: item.published ? '#4ADE80' : '#CBD5E1', fontSize: '0.62rem', fontWeight: 700, cursor: 'pointer' }}
                          >
                            {item.published ? <Eye size={12} /> : <EyeOff size={12} />}
                            <span>{item.published ? 'PUBLISHED' : 'HIDDEN'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStore((prev) => ({ ...prev, announcements: prev.announcements.filter((a) => a.id !== item.id) }))}
                            style={{ padding: '0.25rem 0.45rem', borderRadius: '6px', background: 'rgba(239,68,68,0.16)', border: '1px solid rgba(239,68,68,0.45)', color: '#FCA5A5', cursor: 'pointer' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-display" style={{ fontSize: '1rem', color: '#FFF', marginBottom: '0.25rem' }}>{item.title}</h3>
                      <p style={{ fontSize: '0.85rem', color: '#CBD5E1' }}>{item.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PAGE 2: QUERY INFORMATION */}
            {activeTab === 'queries' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ position: 'relative', flex: '1 1 240px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                    <input style={{ ...inputStyle, paddingLeft: '2.2rem' }} value={querySearch} onChange={(e) => setQuerySearch(e.target.value)} placeholder="Search team queries..." />
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {(['ALL', 'Open', 'In Progress', 'Resolved'] as const).map((st) => (
                      <button key={st} type="button" onClick={() => setQueryFilter(st)} className="font-mono" style={{ padding: '0.4rem 0.75rem', borderRadius: '7px', background: queryFilter === st ? '#4ADE80' : 'rgba(12,24,52,0.85)', color: queryFilter === st ? '#05070B' : '#CBD5E1', border: '1px solid rgba(74,222,128,0.4)', fontSize: '0.66rem', fontWeight: 700, cursor: 'pointer' }}>
                        {st.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredQueries.map((q) => {
                  const statusColor = q.status === 'Resolved' ? '#4ADE80' : q.status === 'In Progress' ? '#FACC15' : '#EF4444';
                  return (
                    <div key={q.id} style={{ padding: '1.1rem 1.25rem', background: 'rgba(12, 24, 52, 0.88)', border: `1px solid ${statusColor}55`, borderRadius: '12px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                          <span className="font-display" style={{ fontSize: '1rem', color: '#FFF', fontWeight: 700 }}>{q.teamName}</span>
                          <span className="font-mono" style={{ fontSize: '0.65rem', color: '#38BDF8', padding: '0.16rem 0.5rem', background: 'rgba(56,189,248,0.14)', borderRadius: '5px' }}>SEAT {q.seatNumber}</span>
                          <span className="font-mono" style={{ fontSize: '0.65rem', color: '#CBD5E1' }}>by {q.memberName} • {q.category}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          {q.assignedTo && (
                            <span className="font-mono" style={{ fontSize: '0.62rem', fontWeight: 800, padding: '0.2rem 0.55rem', borderRadius: '5px', background: 'rgba(56,189,248,0.18)', border: '1px solid #38BDF8', color: '#7DD3FC' }}>
                              ASSIGNED TO: {q.assignedTo.toUpperCase()}
                            </span>
                          )}
                          <span className="font-mono" style={{ fontSize: '0.62rem', fontWeight: 800, padding: '0.2rem 0.55rem', borderRadius: '5px', background: `${statusColor}22`, border: `1px solid ${statusColor}`, color: statusColor }}>{q.status.toUpperCase()}</span>
                          <button type="button" onClick={() => updateStore((prev) => ({ ...prev, queries: prev.queries.filter((x) => x.id !== q.id) }))} style={{ padding: '0.25rem 0.45rem', borderRadius: '6px', background: 'rgba(239,68,68,0.16)', border: '1px solid rgba(239,68,68,0.4)', color: '#FCA5A5', cursor: 'pointer' }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.9rem', color: '#F8FAFC', marginBottom: '0.7rem' }}>{q.message}</p>
                      {q.adminReply && (
                        <div style={{ padding: '0.6rem 0.85rem', background: 'rgba(74,222,128,0.1)', borderLeft: '3px solid #4ADE80', borderRadius: '6px', marginBottom: '0.7rem', fontSize: '0.84rem', color: '#DCFCE7' }}>
                          <strong className="font-mono" style={{ fontSize: '0.66rem', color: '#4ADE80' }}>ADMIN REPLY: </strong>{q.adminReply}
                        </div>
                      )}

                      {/* Assign Organizer / Team Member to Resolve */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
                        <select
                          style={{ ...inputStyle, flex: '1 1 220px', padding: '0.44rem 0.75rem' }}
                          value={assignDrafts[q.id] ?? q.assignedTo ?? ''}
                          onChange={(e) => setAssignDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        >
                          <option value="">-- Select Organizer to Resolve --</option>
                          {organizers.map((org) => (
                            <option key={org.id} value={org.name}>
                              {org.name} ({org.role})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const assignee = (assignDrafts[q.id] ?? q.assignedTo ?? '').trim();
                            if (!assignee) return;
                            soundEngine.playUiClick();
                            updateStore((prev) => ({
                              ...prev,
                              queries: prev.queries.map((x) =>
                                x.id === q.id
                                  ? { ...x, assignedTo: assignee, status: x.status === 'Open' ? 'In Progress' : x.status }
                                  : x
                              ),
                            }));
                          }}
                          className="font-mono"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.46rem 0.85rem', borderRadius: '7px', background: '#38BDF8', color: '#05070B', border: 'none', fontSize: '0.68rem', fontWeight: 800, cursor: 'pointer' }}
                        >
                          <UserPlus size={13} />
                          <span>ASSIGN TO RESOLVE</span>
                        </button>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <input
                          style={{ ...inputStyle, flex: '1 1 220px', padding: '0.48rem 0.75rem' }}
                          value={replyDrafts[q.id] ?? ''}
                          onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder="Write response to team member..."
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const reply = (replyDrafts[q.id] ?? '').trim();
                            if (!reply) return;
                            soundEngine.playReactorActivation();
                            updateStore((prev) => ({
                              ...prev,
                              queries: prev.queries.map((x) => (x.id === q.id ? { ...x, adminReply: reply, status: 'Resolved' } : x)),
                            }));
                            setReplyDrafts((prev) => ({ ...prev, [q.id]: '' }));
                          }}
                          className="font-mono"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 0.85rem', borderRadius: '7px', background: '#4ADE80', color: '#05070B', border: 'none', fontSize: '0.68rem', fontWeight: 800, cursor: 'pointer' }}
                        >
                          <Send size={13} />
                          <span>REPLY &amp; RESOLVE</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* PAGE 3: PROBLEM STATEMENTS POSTING + IMPORT + PDF SECTION */}
            {activeTab === 'problems' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* IMPORT PROBLEM STATEMENTS BAR */}
                <div
                  style={{
                    padding: '1.05rem 1.25rem',
                    background: 'rgba(12, 24, 52, 0.9)',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.85rem',
                  }}
                >
                  <div>
                    <div className="font-display" style={{ fontSize: '1rem', color: '#38BDF8', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Upload size={17} />
                      <span>IMPORT PROBLEM STATEMENTS</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>
                      Import from Excel/CSV (`.xlsx`, `.xls`, `.csv`), `.json`, or a `.pdf` problem booklet.
                    </div>
                    {psImportStatus && (
                      <div className="font-mono" style={{ fontSize: '0.72rem', color: '#FACC15', marginTop: '0.35rem' }}>
                        {psImportStatus}
                      </div>
                    )}
                  </div>

                  <div>
                    <input
                      ref={psImportInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv,.json,.pdf"
                      onChange={handleImportProblemStatements}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playEnergyCharge();
                        updateStore((prev) => ({
                          ...prev,
                          allowProblemSelection: !prev.allowProblemSelection,
                        }));
                      }}
                      className="font-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        padding: '0.62rem 1.05rem',
                        background: allowProblemSelection ? '#4ADE80' : '#EF4444',
                        color: allowProblemSelection ? '#05070B' : '#FFFFFF',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 800,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                      }}
                    >
                      {allowProblemSelection ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                      <span>{allowProblemSelection ? 'STUDENT SELECTION: ENABLED' : 'STUDENT SELECTION: DISABLED'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => psImportInputRef.current?.click()}
                      className="font-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        padding: '0.62rem 1.05rem',
                        background: '#38BDF8',
                        color: '#05070B',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 800,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                      }}
                    >
                      <Upload size={15} />
                      <span>IMPORT PROBLEM STATEMENTS</span>
                    </button>
                  </div>
                </div>

                {/* PDF SECTION: UPLOAD & INLINE PDF VIEWER */}
                <section
                  style={{
                    padding: '1.2rem 1.25rem',
                    background: 'rgba(12, 24, 52, 0.9)',
                    border: '1px solid rgba(250, 204, 21, 0.45)',
                    clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.95rem',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem' }}>
                    <div>
                      <div className="font-mono" style={{ fontSize: '0.64rem', color: '#FACC15', letterSpacing: '0.14em', fontWeight: 700 }}>
                        PDF SECTION // PROBLEM STATEMENTS DOCUMENT
                      </div>
                      <h3 className="font-display" style={{ fontSize: '1.08rem', color: '#FFFFFF', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <FileText size={18} color="#FACC15" />
                        <span>Problem Statements PDFs ({problemPdfs.length})</span>
                      </h3>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
                      <input
                        style={{ ...inputStyle, width: '210px', padding: '0.5rem 0.75rem' }}
                        value={pdfTitleInput}
                        onChange={(e) => setPdfTitleInput(e.target.value)}
                        placeholder="PDF Title (optional)"
                      />
                      <input
                        ref={psPdfInputRef}
                        type="file"
                        accept=".pdf"
                        onChange={handleUploadProblemPdf}
                        style={{ display: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => psPdfInputRef.current?.click()}
                        className="font-mono"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: '0.55rem 0.95rem',
                          background: '#FACC15',
                          color: '#05070B',
                          border: 'none',
                          borderRadius: '8px',
                          fontWeight: 800,
                          fontSize: '0.74rem',
                          cursor: 'pointer',
                        }}
                      >
                        <Upload size={14} />
                        <span>UPLOAD PDF</span>
                      </button>
                    </div>
                  </div>

                  {problemPdfs.length === 0 ? (
                    <div className="font-mono" style={{ fontSize: '0.76rem', color: '#94A3B8', padding: '0.75rem', background: 'rgba(8, 16, 36, 0.75)', borderRadius: '8px' }}>
                      No PDF uploaded yet. Click &ldquo;UPLOAD PDF&rdquo; to attach a problem statements PDF and preview it right here.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                      {problemPdfs.map((pdf) => {
                        const isPreviewOpen = activePdfPreviewId === pdf.id;
                        return (
                          <div
                            key={pdf.id}
                            style={{
                              padding: '0.9rem 1rem',
                              background: 'rgba(8, 16, 36, 0.86)',
                              border: `1px solid ${pdf.visibleToStudents ? 'rgba(74, 222, 128, 0.45)' : 'rgba(148, 163, 184, 0.3)'}`,
                              borderRadius: '10px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.75rem',
                            }}
                          >
                            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                              <div>
                                <div className="font-display" style={{ fontSize: '0.98rem', color: '#FFFFFF', fontWeight: 700 }}>
                                  {pdf.title}
                                </div>
                                <div className="font-mono" style={{ fontSize: '0.66rem', color: '#94A3B8' }}>
                                  {pdf.fileName}
                                </div>
                              </div>

                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => setActivePdfPreviewId(isPreviewOpen ? null : pdf.id)}
                                  className="font-mono"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    padding: '0.28rem 0.65rem',
                                    borderRadius: '6px',
                                    background: isPreviewOpen ? '#38BDF8' : 'rgba(56, 189, 248, 0.16)',
                                    border: '1px solid #38BDF8',
                                    color: isPreviewOpen ? '#05070B' : '#38BDF8',
                                    fontSize: '0.64rem',
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Eye size={12} />
                                  <span>{isPreviewOpen ? 'HIDE PDF' : 'SHOW PDF'}</span>
                                </button>

                                <a
                                  href={pdf.dataUrl}
                                  download={pdf.fileName}
                                  className="font-mono"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    padding: '0.28rem 0.65rem',
                                    borderRadius: '6px',
                                    background: 'rgba(250, 204, 21, 0.16)',
                                    border: '1px solid #FACC15',
                                    color: '#FACC15',
                                    fontSize: '0.64rem',
                                    fontWeight: 800,
                                  }}
                                >
                                  <Download size={12} />
                                  <span>DOWNLOAD</span>
                                </a>

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateStore((prev) => ({
                                      ...prev,
                                      problemPdfs: prev.problemPdfs.map((p) =>
                                        p.id === pdf.id ? { ...p, visibleToStudents: !p.visibleToStudents } : p
                                      ),
                                    }))
                                  }
                                  className="font-mono"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    padding: '0.28rem 0.65rem',
                                    borderRadius: '6px',
                                    background: pdf.visibleToStudents ? 'rgba(74, 222, 128, 0.18)' : 'rgba(148, 163, 184, 0.16)',
                                    border: `1px solid ${pdf.visibleToStudents ? '#4ADE80' : '#64748B'}`,
                                    color: pdf.visibleToStudents ? '#4ADE80' : '#CBD5E1',
                                    fontSize: '0.64rem',
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {pdf.visibleToStudents ? <CheckCircle2 size={12} /> : <EyeOff size={12} />}
                                  <span>{pdf.visibleToStudents ? 'VISIBLE TO STUDENTS' : 'HIDDEN'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateStore((prev) => ({
                                      ...prev,
                                      problemPdfs: prev.problemPdfs.filter((p) => p.id !== pdf.id),
                                    }))
                                  }
                                  style={{
                                    padding: '0.28rem 0.45rem',
                                    borderRadius: '6px',
                                    background: 'rgba(239, 68, 68, 0.16)',
                                    border: '1px solid rgba(239, 68, 68, 0.4)',
                                    color: '#FCA5A5',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>

                            {isPreviewOpen && (
                              <iframe
                                src={pdf.dataUrl}
                                title={pdf.title}
                                style={{
                                  width: '100%',
                                  height: '460px',
                                  border: '1px solid rgba(56, 189, 248, 0.35)',
                                  borderRadius: '8px',
                                  background: '#0F172A',
                                }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                <form onSubmit={handleAddProblem} style={{ padding: '1.25rem', background: 'rgba(12, 24, 52, 0.88)', border: '1px solid rgba(251, 113, 133, 0.45)', clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)', display: 'flex', flexDirection: 'column', gap: '0.8rem', height: 'fit-content' }}>
                  <div className="font-display" style={{ fontSize: '1rem', fontWeight: 800, color: '#FB7185' }}>POST PROBLEM STATEMENT</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
                    <div>
                      <label style={labelStyle}>Code</label>
                      <input style={inputStyle} value={psCode} onChange={(e) => setPsCode(e.target.value)} placeholder="PS-03" />
                    </div>
                    <div>
                      <label style={labelStyle}>Difficulty</label>
                      <select style={inputStyle} value={psDifficulty} onChange={(e) => setPsDifficulty(e.target.value as ProblemDifficulty)}>
                        <option value="Standard">Standard</option>
                        <option value="Hardcore">Hardcore</option>
                        <option value="Boss Level">Boss Level</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Title *</label>
                    <input style={inputStyle} required value={psTitle} onChange={(e) => setPsTitle(e.target.value)} placeholder="Problem statement title" />
                  </div>
                  <div>
                    <label style={labelStyle}>Track</label>
                    <input style={inputStyle} value={psTrack} onChange={(e) => setPsTrack(e.target.value)} />
                  </div>
                  <div>
                    <label style={labelStyle}>Description *</label>
                    <textarea style={{ ...inputStyle, minHeight: '88px' }} required value={psDesc} onChange={(e) => setPsDesc(e.target.value)} placeholder="Challenge description..." />
                  </div>
                  <div>
                    <label style={labelStyle}>Deliverables</label>
                    <input style={inputStyle} value={psDeliverables} onChange={(e) => setPsDeliverables(e.target.value)} placeholder="Prototype, repo, demo..." />
                  </div>
                  <div>
                    <label style={labelStyle}>Resource URL</label>
                    <input style={inputStyle} value={psResource} onChange={(e) => setPsResource(e.target.value)} placeholder="https://..." />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: '#E2E8F0', cursor: 'pointer' }}>
                    <input type="checkbox" checked={psVisible} onChange={(e) => setPsVisible(e.target.checked)} style={{ accentColor: '#4ADE80' }} />
                    <span>Visible to all students immediately</span>
                  </label>
                  <button type="submit" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', padding: '0.7rem', background: '#FB7185', color: '#05070B', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                    <Plus size={15} />
                    <span>POST PROBLEM STATEMENT</span>
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {problems.map((ps) => (
                    <div key={ps.id} style={{ padding: '1.1rem 1.2rem', background: 'rgba(12, 24, 52, 0.88)', border: `1px solid ${ps.visibleToStudents ? 'rgba(74,222,128,0.55)' : 'rgba(148,163,184,0.3)'}`, borderRadius: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span className="font-mono" style={{ padding: '0.18rem 0.5rem', background: '#FB7185', color: '#05070B', borderRadius: '5px', fontSize: '0.66rem', fontWeight: 800 }}>{ps.code}</span>
                          <span className="font-mono" style={{ fontSize: '0.66rem', color: '#38BDF8', fontWeight: 700 }}>{ps.track} • {ps.difficulty.toUpperCase()}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            onClick={() => updateStore((prev) => ({ ...prev, problems: prev.problems.map((p) => (p.id === ps.id ? { ...p, visibleToStudents: !p.visibleToStudents } : p)) }))}
                            className="font-mono"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.26rem 0.6rem', borderRadius: '6px', background: ps.visibleToStudents ? 'rgba(74,222,128,0.18)' : 'rgba(148,163,184,0.16)', border: `1px solid ${ps.visibleToStudents ? '#4ADE80' : '#64748B'}`, color: ps.visibleToStudents ? '#4ADE80' : '#CBD5E1', fontSize: '0.62rem', fontWeight: 800, cursor: 'pointer' }}
                          >
                            {ps.visibleToStudents ? <CheckCircle2 size={12} /> : <EyeOff size={12} />}
                            <span>{ps.visibleToStudents ? 'VISIBLE TO STUDENTS' : 'HIDDEN'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStore((prev) => ({ ...prev, problems: prev.problems.filter((p) => p.id !== ps.id) }))}
                            style={{ padding: '0.26rem 0.45rem', borderRadius: '6px', background: 'rgba(239,68,68,0.16)', border: '1px solid rgba(239,68,68,0.4)', color: '#FCA5A5', cursor: 'pointer' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-display" style={{ fontSize: '1.04rem', color: '#FFF', marginBottom: '0.3rem' }}>{ps.title}</h3>
                      <p style={{ fontSize: '0.85rem', color: '#CBD5E1', marginBottom: '0.45rem' }}>{ps.description}</p>
                      <div className="font-mono" style={{ fontSize: '0.68rem', color: '#FACC15' }}>DELIVERABLES: <span style={{ color: '#E2E8F0' }}>{ps.deliverables}</span></div>
                    </div>
                  ))}
                </div>
                </div>
              </div>
            )}

            {/* PAGE 4: SUBMISSION PORTAL (2 CARDS FIRST -> CLICK TO VIEW DETAILS + EXPORT) */}
            {activeTab === 'submissions' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                {/* TWO TOP SELECTION CARDS: PPT & DRIVE */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.1rem' }}>
                  {/* CARD 1: PPT */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSelectedPortal('ppt');
                    }}
                    style={{
                      padding: '1.4rem',
                      background: selectedPortal === 'ppt'
                        ? 'linear-gradient(145deg, rgba(250, 204, 21, 0.24), rgba(12, 24, 52, 0.95))'
                        : 'rgba(12, 24, 52, 0.88)',
                      border: selectedPortal === 'ppt' ? '2px solid #FACC15' : '1px solid rgba(250, 204, 21, 0.4)',
                      boxShadow: selectedPortal === 'ppt' ? '0 0 26px rgba(250, 204, 21, 0.28)' : 'none',
                      clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.6rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span className="font-mono" style={{ fontSize: '0.68rem', color: '#FACC15', fontWeight: 800, letterSpacing: '0.14em' }}>
                        PORTAL 01 // PPT DECKS
                      </span>
                      <span className="font-mono" style={{ padding: '0.2rem 0.55rem', borderRadius: '6px', background: submissionControls.allowPptSubmission ? 'rgba(74,222,128,0.2)' : 'rgba(239,68,68,0.2)', color: submissionControls.allowPptSubmission ? '#4ADE80' : '#FCA5A5', fontSize: '0.62rem', fontWeight: 800 }}>
                        {submissionControls.allowPptSubmission ? 'OPEN' : 'CLOSED'}
                      </span>
                    </div>
                    <div className="font-display" style={{ fontSize: '1.35rem', color: '#FFFFFF', fontWeight: 900 }}>
                      PPT Submissions
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>
                      {pptSubmissions.length} team PPT link(s) received • Click to manage &amp; export
                    </div>
                  </button>

                  {/* CARD 2: DRIVE & GIT REPO */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSelectedPortal('drive');
                    }}
                    style={{
                      padding: '1.4rem',
                      background: selectedPortal === 'drive'
                        ? 'linear-gradient(145deg, rgba(192, 132, 252, 0.24), rgba(12, 24, 52, 0.95))'
                        : 'rgba(12, 24, 52, 0.88)',
                      border: selectedPortal === 'drive' ? '2px solid #C084FC' : '1px solid rgba(192, 132, 252, 0.4)',
                      boxShadow: selectedPortal === 'drive' ? '0 0 26px rgba(192, 132, 252, 0.28)' : 'none',
                      clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.6rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span className="font-mono" style={{ fontSize: '0.68rem', color: '#C084FC', fontWeight: 800, letterSpacing: '0.14em' }}>
                        PORTAL 02 // DRIVE &amp; GIT
                      </span>
                      <span className="font-mono" style={{ padding: '0.2rem 0.55rem', borderRadius: '6px', background: submissionControls.allowDriveGitSubmission ? 'rgba(74,222,128,0.2)' : 'rgba(239,68,68,0.2)', color: submissionControls.allowDriveGitSubmission ? '#4ADE80' : '#FCA5A5', fontSize: '0.62rem', fontWeight: 800 }}>
                        {submissionControls.allowDriveGitSubmission ? 'OPEN' : 'CLOSED'}
                      </span>
                    </div>
                    <div className="font-display" style={{ fontSize: '1.35rem', color: '#FFFFFF', fontWeight: 900 }}>
                      Drive &amp; Git Repo
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>
                      {projectSubmissions.length} team Drive/Git link(s) received • Click to manage &amp; export
                    </div>
                  </button>
                </div>

                {/* SELECTED SECTION 1: PPT DETAILS + TOGGLE + EXPORT */}
                {selectedPortal === 'ppt' && (
                  <section
                    style={{
                      padding: '1.25rem',
                      background: 'rgba(12, 24, 52, 0.9)',
                      border: `1px solid ${submissionControls.allowPptSubmission ? 'rgba(74, 222, 128, 0.5)' : 'rgba(239, 68, 68, 0.45)'}`,
                      clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', paddingBottom: '0.9rem', borderBottom: '1px solid rgba(148,163,184,0.2)', marginBottom: '1rem' }}>
                      <div>
                        <div className="font-mono" style={{ fontSize: '0.64rem', color: '#FACC15', letterSpacing: '0.14em', fontWeight: 700 }}>
                          SECTION 01 // PPT SUBMISSION DETAILS
                        </div>
                        <h3 className="font-display" style={{ fontSize: '1.12rem', color: '#FFFFFF', fontWeight: 800 }}>
                          All Team PPT Links ({pptSubmissions.length})
                        </h3>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                        <button
                          type="button"
                          onClick={exportPptSubmissions}
                          className="font-mono"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            padding: '0.52rem 0.95rem',
                            borderRadius: '8px',
                            background: '#38BDF8',
                            color: '#05070B',
                            border: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          <Download size={15} />
                          <span>EXPORT PPT (.XLSX)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playEnergyCharge();
                            updateStore((prev) => ({
                              ...prev,
                              submissionControls: {
                                ...prev.submissionControls,
                                allowPptSubmission: !prev.submissionControls.allowPptSubmission,
                              },
                            }));
                          }}
                          className="font-mono"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            padding: '0.52rem 0.95rem',
                            borderRadius: '8px',
                            background: submissionControls.allowPptSubmission ? '#4ADE80' : '#EF4444',
                            color: submissionControls.allowPptSubmission ? '#05070B' : '#FFFFFF',
                            border: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {submissionControls.allowPptSubmission ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                          <span>{submissionControls.allowPptSubmission ? 'PPT SUBMISSION: ON' : 'PPT SUBMISSION: OFF'}</span>
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.8rem' }}>
                      {pptSubmissions.map((sub) => (
                        <div key={sub.id} style={{ padding: '0.9rem 1rem', background: 'rgba(8, 16, 36, 0.85)', border: '1px solid rgba(56,189,248,0.3)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="font-mono" style={{ fontSize: '0.66rem', color: '#FACC15', fontWeight: 700 }}>{sub.teamCode}</span>
                            <span className="font-mono" style={{ fontSize: '0.62rem', color: '#94A3B8' }}>{sub.submittedBy}</span>
                          </div>
                          <div className="font-display" style={{ fontSize: '0.98rem', color: '#FFFFFF', fontWeight: 700 }}>{sub.teamName}</div>
                          <a href={sub.pptLink} target="_blank" rel="noopener noreferrer" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#38BDF8', wordBreak: 'break-all' }}>
                            <Link2 size={13} />
                            <span>Open PPT Link</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* SELECTED SECTION 2: DRIVE & GIT DETAILS + TOGGLE + EXPORT */}
                {selectedPortal === 'drive' && (
                  <section
                    style={{
                      padding: '1.25rem',
                      background: 'rgba(12, 24, 52, 0.9)',
                      border: `1px solid ${submissionControls.allowDriveGitSubmission ? 'rgba(192, 132, 252, 0.55)' : 'rgba(239, 68, 68, 0.45)'}`,
                      clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', paddingBottom: '0.9rem', borderBottom: '1px solid rgba(148,163,184,0.2)', marginBottom: '1rem' }}>
                      <div>
                        <div className="font-mono" style={{ fontSize: '0.64rem', color: '#C084FC', letterSpacing: '0.14em', fontWeight: 700 }}>
                          SECTION 02 // DRIVE &amp; GIT REPO DETAILS
                        </div>
                        <h3 className="font-display" style={{ fontSize: '1.12rem', color: '#FFFFFF', fontWeight: 800 }}>
                          All Team Drive &amp; Git Repo Links ({projectSubmissions.length})
                        </h3>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                        <button
                          type="button"
                          onClick={exportDriveGitSubmissions}
                          className="font-mono"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            padding: '0.52rem 0.95rem',
                            borderRadius: '8px',
                            background: '#38BDF8',
                            color: '#05070B',
                            border: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          <Download size={15} />
                          <span>EXPORT DRIVE &amp; GIT (.XLSX)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playEnergyCharge();
                            updateStore((prev) => ({
                              ...prev,
                              submissionControls: {
                                ...prev.submissionControls,
                                allowDriveGitSubmission: !prev.submissionControls.allowDriveGitSubmission,
                              },
                            }));
                          }}
                          className="font-mono"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            padding: '0.52rem 0.95rem',
                            borderRadius: '8px',
                            background: submissionControls.allowDriveGitSubmission ? '#C084FC' : '#EF4444',
                            color: submissionControls.allowDriveGitSubmission ? '#05070B' : '#FFFFFF',
                            border: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {submissionControls.allowDriveGitSubmission ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                          <span>{submissionControls.allowDriveGitSubmission ? 'DRIVE & GIT: ON' : 'DRIVE & GIT: OFF'}</span>
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.8rem' }}>
                      {projectSubmissions.map((sub) => (
                        <div key={sub.id} style={{ padding: '0.9rem 1rem', background: 'rgba(8, 16, 36, 0.85)', border: '1px solid rgba(192,132,252,0.35)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="font-mono" style={{ fontSize: '0.66rem', color: '#C084FC', fontWeight: 700 }}>{sub.teamCode}</span>
                            <span className="font-mono" style={{ fontSize: '0.62rem', color: '#94A3B8' }}>{sub.submittedBy}</span>
                          </div>
                          <div className="font-display" style={{ fontSize: '0.98rem', color: '#FFFFFF', fontWeight: 700 }}>{sub.teamName}</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                            <a href={sub.driveLink} target="_blank" rel="noopener noreferrer" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#4ADE80' }}>
                              <Link2 size={13} />
                              <span>Google Drive Link</span>
                              <ExternalLink size={12} />
                            </a>
                            <a href={sub.gitRepoLink} target="_blank" rel="noopener noreferrer" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#38BDF8' }}>
                              <FolderGit2 size={13} />
                              <span>GitHub Repo Link</span>
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* PAGE 5: COMBINED TEAMS, SEATING (ROOM & DESK) & USER ACCESS */}
            {activeTab === 'users' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Excel Import Bar */}
                <div
                  style={{
                    padding: '1.1rem 1.25rem',
                    background: 'rgba(12, 24, 52, 0.9)',
                    border: '1px solid rgba(74, 222, 128, 0.45)',
                    clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.85rem',
                  }}
                >
                  <div>
                    <div className="font-display" style={{ fontSize: '1rem', color: '#4ADE80', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <FileSpreadsheet size={18} />
                      <span>IMPORT TEAMS &amp; SEATING FROM EXCEL / CSV</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>
                      Supports `.xlsx`, `.xls`, `.csv` with Team Code, Team Name, Count, Lead Name, Member 2/3/4, Room, Desk, Email &amp; Phone.
                    </div>
                    {importStatus && (
                      <div className="font-mono" style={{ fontSize: '0.72rem', color: '#FACC15', marginTop: '0.35rem' }}>
                        {importStatus}
                      </div>
                    )}
                  </div>

                  <div>
                    <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleExcelImport} style={{ display: 'none' }} />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="font-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.65rem 1.1rem',
                        background: '#4ADE80',
                        color: '#05070B',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 800,
                        fontSize: '0.76rem',
                        cursor: 'pointer',
                      }}
                    >
                      <Upload size={15} />
                      <span>IMPORT EXCEL SHEET</span>
                    </button>
                  </div>
                </div>

                {/* Manual Entering Section (Team Name, Lead, Dynamic Remaining Members, Room, Desk, Page Access) */}
                <form
                  onSubmit={handleAddManualTeam}
                  style={{
                    padding: '1.25rem',
                    background: 'rgba(12, 24, 52, 0.88)',
                    border: '1px solid rgba(56, 189, 248, 0.4)',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                  }}
                >
                  <div className="font-display" style={{ fontSize: '1rem', color: '#38BDF8', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <UserPlus size={17} />
                    <span>MANUAL TEAM, SEATING &amp; ACCESS ENTRY</span>
                  </div>

                  {/* STEP 1: TEAM IDENTITY */}
                  <div style={{ padding: '0.85rem', background: 'rgba(8, 16, 36, 0.55)', border: '1px solid rgba(56, 189, 248, 0.22)', borderRadius: '10px' }}>
                    <div className="font-mono" style={{ fontSize: '0.64rem', color: '#38BDF8', fontWeight: 800, letterSpacing: '0.12em', marginBottom: '0.6rem' }}>
                      01 // TEAM DETAILS
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                      <div>
                        <label style={labelStyle}>Team Code</label>
                        <input style={inputStyle} value={uTeamCode} onChange={(e) => setUTeamCode(e.target.value)} placeholder="AG-108" />
                      </div>
                      <div>
                        <label style={labelStyle}>Team Name *</label>
                        <input style={inputStyle} required value={uTeamName} onChange={(e) => setUTeamName(e.target.value)} placeholder="Avengers AI" />
                      </div>
                      <div>
                        <label style={labelStyle}>Team Count (2–4)</label>
                        <select style={inputStyle} value={uTeamCount} onChange={(e) => setUTeamCount(Number(e.target.value))}>
                          <option value={2}>2 Members (Lead + 1)</option>
                          <option value={3}>3 Members (Lead + 2)</option>
                          <option value={4}>4 Members (Lead + 3)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* STEP 2: TEAM LEAD DETAILS */}
                  <div style={{ padding: '0.85rem', background: 'rgba(8, 16, 36, 0.55)', border: '1px solid rgba(74, 222, 128, 0.28)', borderRadius: '10px' }}>
                    <div className="font-mono" style={{ fontSize: '0.64rem', color: '#4ADE80', fontWeight: 800, letterSpacing: '0.12em', marginBottom: '0.6rem' }}>
                      02 // TEAM LEAD DETAILS (GMAIL REQUIRED FOR SUBMISSION ACCESS)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.75rem' }}>
                      <div>
                        <label style={labelStyle}>Team Lead Name *</label>
                        <input style={inputStyle} required value={uLeadName} onChange={(e) => setULeadName(e.target.value)} placeholder="Lead Full Name" />
                      </div>
                      <div>
                        <label style={labelStyle}>Team Lead Gmail *</label>
                        <input style={inputStyle} required type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} placeholder="lead@gmail.com" />
                      </div>
                      <div>
                        <label style={labelStyle}>Team Lead Phone</label>
                        <input style={inputStyle} value={uPhone} onChange={(e) => setUPhone(e.target.value)} placeholder="9876543210" />
                      </div>
                    </div>
                  </div>

                  {/* STEP 3: REMAINING TEAM MEMBERS DETAILS */}
                  <div style={{ padding: '0.85rem', background: 'rgba(8, 16, 36, 0.55)', border: '1px solid rgba(250, 204, 21, 0.25)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div className="font-mono" style={{ fontSize: '0.64rem', color: '#FACC15', fontWeight: 800, letterSpacing: '0.12em' }}>
                      03 // REMAINING TEAM MEMBERS ({remainingMemberSlots} MEMBER{remainingMemberSlots > 1 ? 'S' : ''})
                    </div>

                    {remainingMemberSlots >= 1 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.7rem' }}>
                        <div>
                          <label style={labelStyle}>Member 2 Name</label>
                          <input style={inputStyle} value={uMember2} onChange={(e) => setUMember2(e.target.value)} placeholder="Member 2 Name" />
                        </div>
                        <div>
                          <label style={labelStyle}>Member 2 Gmail</label>
                          <input style={inputStyle} type="email" value={uMember2Email} onChange={(e) => setUMember2Email(e.target.value)} placeholder="member2@gmail.com" />
                        </div>
                        <div>
                          <label style={labelStyle}>Member 2 Phone</label>
                          <input style={inputStyle} value={uMember2Phone} onChange={(e) => setUMember2Phone(e.target.value)} placeholder="9876543211" />
                        </div>
                      </div>
                    )}

                    {remainingMemberSlots >= 2 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.7rem' }}>
                        <div>
                          <label style={labelStyle}>Member 3 Name</label>
                          <input style={inputStyle} value={uMember3} onChange={(e) => setUMember3(e.target.value)} placeholder="Member 3 Name" />
                        </div>
                        <div>
                          <label style={labelStyle}>Member 3 Gmail</label>
                          <input style={inputStyle} type="email" value={uMember3Email} onChange={(e) => setUMember3Email(e.target.value)} placeholder="member3@gmail.com" />
                        </div>
                        <div>
                          <label style={labelStyle}>Member 3 Phone</label>
                          <input style={inputStyle} value={uMember3Phone} onChange={(e) => setUMember3Phone(e.target.value)} placeholder="9876543212" />
                        </div>
                      </div>
                    )}

                    {remainingMemberSlots >= 3 && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.7rem' }}>
                        <div>
                          <label style={labelStyle}>Member 4 Name</label>
                          <input style={inputStyle} value={uMember4} onChange={(e) => setUMember4(e.target.value)} placeholder="Member 4 Name" />
                        </div>
                        <div>
                          <label style={labelStyle}>Member 4 Gmail</label>
                          <input style={inputStyle} type="email" value={uMember4Email} onChange={(e) => setUMember4Email(e.target.value)} placeholder="member4@gmail.com" />
                        </div>
                        <div>
                          <label style={labelStyle}>Member 4 Phone</label>
                          <input style={inputStyle} value={uMember4Phone} onChange={(e) => setUMember4Phone(e.target.value)} placeholder="9876543213" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* STEP 4: ASSIGNED ROOM & DESK */}
                  <div style={{ padding: '0.85rem', background: 'rgba(8, 16, 36, 0.55)', border: '1px solid rgba(192, 132, 252, 0.28)', borderRadius: '10px' }}>
                    <div className="font-mono" style={{ fontSize: '0.64rem', color: '#C084FC', fontWeight: 800, letterSpacing: '0.12em', marginBottom: '0.6rem' }}>
                      04 // ASSIGNED ROOM &amp; DESK
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      <div>
                        <label style={labelStyle}>Assigned Room *</label>
                        <input style={inputStyle} required value={uRoom} onChange={(e) => setURoom(e.target.value)} placeholder="Room 301 (Stark Wing A)" />
                      </div>
                      <div>
                        <label style={labelStyle}>Assigned Desk *</label>
                        <input style={inputStyle} required value={uDesk} onChange={(e) => setUDesk(e.target.value)} placeholder="Desk A-08" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Grant Team Lead Access to Respected Pages</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {AVAILABLE_PAGES.map((page) => {
                        const checked = uAllowedPages.includes(page);
                        return (
                          <button
                            key={page}
                            type="button"
                            onClick={() => toggleFormPagePerm(page)}
                            className="font-mono"
                            style={{
                              padding: '0.35rem 0.72rem',
                              borderRadius: '6px',
                              background: checked ? 'rgba(74, 222, 128, 0.2)' : 'rgba(8, 16, 36, 0.8)',
                              border: `1px solid ${checked ? '#4ADE80' : 'rgba(148,163,184,0.3)'}`,
                              color: checked ? '#4ADE80' : '#94A3B8',
                              fontSize: '0.66rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {checked ? '✓ ' : '+ '}{page}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <button type="submit" className="font-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.1rem', background: '#38BDF8', color: '#05070B', border: 'none', borderRadius: '8px', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}>
                      <Plus size={15} />
                      <span>ADD TEAM, SEAT &amp; ACCESS</span>
                    </button>
                  </div>
                </form>

                {/* Search & Room Filters */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ position: 'relative', flex: '1 1 240px' }}>
                    <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                    <input style={{ ...inputStyle, paddingLeft: '2.2rem' }} value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search team name, lead, member, room, or desk..." />
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {uniqueRooms.map((rm) => (
                      <button key={rm} type="button" onClick={() => setRoomFilter(rm)} className="font-mono" style={{ padding: '0.38rem 0.7rem', borderRadius: '7px', background: roomFilter === rm ? '#38BDF8' : 'rgba(12,24,52,0.85)', color: roomFilter === rm ? '#05070B' : '#CBD5E1', border: '1px solid rgba(56,189,248,0.35)', fontSize: '0.64rem', fontWeight: 700, cursor: 'pointer' }}>
                        {rm}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Unified Teams, Seating & Access Cards */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {filteredUsers.map((u) => {
                    const seatColor = u.seatStatus === 'Checked-In' ? '#4ADE80' : u.seatStatus === 'Assigned' ? '#38BDF8' : u.seatStatus === 'Flagged' ? '#EF4444' : '#FACC15';
                    return (
                      <div
                        key={u.id}
                        style={{
                          padding: '1.05rem 1.2rem',
                          background: 'rgba(12, 24, 52, 0.88)',
                          border: `1px solid ${u.accessEnabled ? 'rgba(56, 189, 248, 0.45)' : 'rgba(239, 68, 68, 0.4)'}`,
                          borderRadius: '12px',
                          opacity: u.accessEnabled ? 1 : 0.7,
                        }}
                      >
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.55rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                            <span className="font-mono" style={{ padding: '0.18rem 0.5rem', background: '#38BDF8', color: '#05070B', borderRadius: '5px', fontSize: '0.66rem', fontWeight: 800 }}>
                              {u.teamCode}
                            </span>
                            <span className="font-display" style={{ fontSize: '1.06rem', color: '#FFFFFF', fontWeight: 800 }}>
                              {u.teamName}
                            </span>
                            <span className="font-mono" style={{ fontSize: '0.66rem', color: '#FACC15', padding: '0.16rem 0.5rem', background: 'rgba(250,204,21,0.14)', borderRadius: '5px' }}>
                              <MapPin size={11} style={{ display: 'inline', marginRight: '0.25rem' }} />
                              {u.room} • {u.desk}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => cycleTeamSeatStatus(u.id)}
                              className="font-mono"
                              style={{ padding: '0.26rem 0.6rem', borderRadius: '6px', background: `${seatColor}20`, border: `1px solid ${seatColor}`, color: seatColor, fontSize: '0.62rem', fontWeight: 800, cursor: 'pointer' }}
                            >
                              {u.seatStatus.toUpperCase()} ↻
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleUserAccess(u.id)}
                              className="font-mono"
                              style={{
                                padding: '0.26rem 0.62rem',
                                borderRadius: '6px',
                                background: u.accessEnabled ? 'rgba(74, 222, 128, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                border: `1px solid ${u.accessEnabled ? '#4ADE80' : '#EF4444'}`,
                                color: u.accessEnabled ? '#4ADE80' : '#FCA5A5',
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                              }}
                            >
                              {u.accessEnabled ? 'ACCESS: GRANTED' : 'ACCESS: REVOKED'}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStore((prev) => ({ ...prev, users: prev.users.filter((x) => x.id !== u.id) }))}
                              style={{ padding: '0.26rem 0.45rem', borderRadius: '6px', background: 'rgba(239,68,68,0.16)', border: '1px solid rgba(239,68,68,0.4)', color: '#FCA5A5', cursor: 'pointer' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {/* Team Lead & Remaining Members */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.82rem', color: '#E2E8F0', marginBottom: '0.45rem' }}>
                          <span>
                            <strong style={{ color: '#4ADE80' }}>Lead:</strong> {u.leadName}
                          </span>
                          <span>
                            <strong style={{ color: '#7DD3FC' }}>Members ({u.teamCount}):</strong>{' '}
                            {u.memberNames.length > 0 ? u.memberNames.join(', ') : 'Solo / Pending'}
                          </span>
                        </div>

                        <div className="font-mono" style={{ fontSize: '0.66rem', color: '#94A3B8', marginBottom: '0.55rem' }}>
                          {u.email} • {u.phone}
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                          <span className="font-mono" style={{ fontSize: '0.62rem', color: '#CBD5E1', marginRight: '0.25rem' }}>PAGE ACCESS:</span>
                          {AVAILABLE_PAGES.map((page) => {
                            const has = u.allowedPages.includes(page);
                            return (
                              <button
                                key={page}
                                type="button"
                                onClick={() => toggleUserPagePermission(u.id, page)}
                                className="font-mono"
                                style={{
                                  padding: '0.24rem 0.55rem',
                                  borderRadius: '5px',
                                  background: has ? 'rgba(56, 189, 248, 0.2)' : 'rgba(8, 16, 36, 0.75)',
                                  border: `1px solid ${has ? '#38BDF8' : 'rgba(148,163,184,0.25)'}`,
                                  color: has ? '#7DD3FC' : '#64748B',
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                {has ? '✓ ' : ''}{page}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </main>
      </div>
    </div>
  );
};

export default AdminPage;
