import { useEffect, useState } from 'react';
import { AnnouncementItem, EVENT_CONFIG } from './eventConfig';

export interface AdminAnnouncement extends AnnouncementItem {
  published: boolean;
  createdAt: string;
}

export type SeatStatus = 'Checked-In' | 'Assigned' | 'Pending' | 'Flagged';

export interface TeamSeat {
  id: string;
  teamCode: string;
  teamName: string;
  membersCount: number;
  leaderName: string;
  zone: 'Stark Wing A' | 'Gamma Bay B' | 'Asgard Hall C' | 'Ultron Lab D';
  seatNumber: string;
  track: string;
  status: SeatStatus;
}

export type QueryStatus = 'Open' | 'In Progress' | 'Resolved';
export type QueryPriority = 'High' | 'Normal' | 'Urgent';

export interface TeamQuery {
  id: string;
  teamName: string;
  memberName: string;
  seatNumber: string;
  category: 'Technical' | 'Wi-Fi & Power' | 'Mentor Request' | 'Rules & Judging' | 'Logistics';
  priority: QueryPriority;
  message: string;
  status: QueryStatus;
  assignedTo?: string;
  adminReply?: string;
  createdAt: string;
}

export type ProblemDifficulty = 'Standard' | 'Hardcore' | 'Boss Level';

export interface ProblemStatement {
  id: string;
  code: string;
  title: string;
  track: string;
  difficulty: ProblemDifficulty;
  description: string;
  deliverables: string;
  resourceLink?: string;
  pdfDataUrl?: string;
  pdfFileName?: string;
  visibleToStudents: boolean;
  createdAt: string;
}

export interface ProblemPdfDocument {
  id: string;
  title: string;
  fileName: string;
  dataUrl: string;
  visibleToStudents: boolean;
  uploadedAt: string;
}

export interface SubmissionControls {
  allowPptSubmission: boolean;
  allowDriveGitSubmission: boolean;
}

export interface PptSubmission {
  id: string;
  teamCode: string;
  teamName: string;
  pptLink: string;
  submittedBy: string;
  submittedAt: string;
}

export interface ProjectSubmission {
  id: string;
  teamCode: string;
  teamName: string;
  driveLink: string;
  gitRepoLink: string;
  submittedBy: string;
  submittedAt: string;
}

export type UserRole = 'Team Lead' | 'Member' | 'Coordinator';

export const AVAILABLE_PAGES = [
  'Announcements',
  'Problem Statements',
  'Team Seating',
  'Submission Portal',
  'Query Desk',
] as const;

export type PagePermission = (typeof AVAILABLE_PAGES)[number];

export interface AdminUser {
  id: string;
  teamCode: string;
  teamName: string;
  teamCount: number;
  leadName: string;
  memberNames: string[];
  memberEmails?: string[];
  room: string;
  desk: string;
  seatStatus: SeatStatus;
  track: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  allowedPages: PagePermission[];
  accessEnabled: boolean;
  selectedProblemId?: string;
  selectedProblemCode?: string;
  createdAt: string;
}

export interface Organizer {
  id: string;
  name: string;
  role: string;
  phone: string;
  department: string;
}

export interface AgentronLiveState {
  announcements: AdminAnnouncement[];
  seats: TeamSeat[];
  queries: TeamQuery[];
  problems: ProblemStatement[];
  problemPdfs: ProblemPdfDocument[];
  allowProblemSelection: boolean;
  submissionControls: SubmissionControls;
  pptSubmissions: PptSubmission[];
  projectSubmissions: ProjectSubmission[];
  users: AdminUser[];
  organizers: Organizer[];
}

const STORAGE_KEY = 'agentron_command_center_v1';
const CHANNEL_NAME = 'agentron_command_sync';

const DEFAULT_STATE: AgentronLiveState = {
  announcements: EVENT_CONFIG.announcements.map((item) => ({
    ...item,
    published: true,
    createdAt: '2026-12-22T09:00:00+05:30',
  })),
  seats: [
    {
      id: 'seat-1',
      teamCode: 'AG-101',
      teamName: 'Stark Protocol',
      membersCount: 4,
      leaderName: 'Aarav Sharma',
      zone: 'Stark Wing A',
      seatNumber: 'A-01',
      track: 'Autonomous Tool-Use Agents',
      status: 'Checked-In',
    },
    {
      id: 'seat-2',
      teamCode: 'AG-102',
      teamName: 'Gamma Grid',
      membersCount: 3,
      leaderName: 'Priya Nair',
      zone: 'Gamma Bay B',
      seatNumber: 'B-04',
      track: 'Distributed Multi-Agent Compute',
      status: 'Checked-In',
    },
    {
      id: 'seat-3',
      teamCode: 'AG-103',
      teamName: 'MindStone Ops',
      membersCount: 4,
      leaderName: 'Rohan Verma',
      zone: 'Asgard Hall C',
      seatNumber: 'C-07',
      track: 'Planning & Symbolic Guardrails',
      status: 'Assigned',
    },
    {
      id: 'seat-4',
      teamCode: 'AG-104',
      teamName: 'Apex Automators',
      membersCount: 2,
      leaderName: 'Sneha Reddy',
      zone: 'Ultron Lab D',
      seatNumber: 'D-02',
      track: 'Self-Healing DevOps Agents',
      status: 'Pending',
    },
  ],
  queries: [
    {
      id: 'q-101',
      teamName: 'Stark Protocol',
      memberName: 'Aarav Sharma',
      seatNumber: 'A-01',
      category: 'Wi-Fi & Power',
      priority: 'High',
      message: 'Need an extra 4-socket extension board at Table A-01 for our local GPU laptop.',
      status: 'Open',
      createdAt: '2026-12-22T19:45:00+05:30',
    },
    {
      id: 'q-102',
      teamName: 'Gamma Grid',
      memberName: 'Priya Nair',
      seatNumber: 'B-04',
      category: 'Mentor Request',
      priority: 'Normal',
      message: 'Requesting an AI architecture mentor to review our multi-agent memory graph.',
      status: 'In Progress',
      adminReply: 'Mentor assigned — arriving at Gamma Bay B-04 in 10 mins.',
      createdAt: '2026-12-22T19:20:00+05:30',
    },
    {
      id: 'q-103',
      teamName: 'MindStone Ops',
      memberName: 'Rohan Verma',
      seatNumber: 'C-07',
      category: 'Rules & Judging',
      priority: 'Normal',
      message: 'Are pre-trained open-weight models like Llama/Qwen allowed for local inference?',
      status: 'Resolved',
      adminReply: 'Yes! Open-weight models are fully permitted as long as your agentic orchestration is built during the 24h sprint.',
      createdAt: '2026-12-22T18:50:00+05:30',
    },
  ],
  problems: [
    {
      id: 'ps-01',
      code: 'PS-01',
      title: 'Autonomous Campus Incident & Resource Orchestrator',
      track: 'Multi-Agent Systems',
      difficulty: 'Hardcore',
      description:
        'Design a multi-agent AI system that monitors live campus/hackathon telemetry, triages incoming student requests, allocates mentors or hardware resources, and executes automated follow-ups with human-in-the-loop escalation.',
      deliverables: 'Working agentic workflow, tool-calling trace logs, live web dashboard & 3-min demo.',
      visibleToStudents: true,
      createdAt: '2026-12-22T18:00:00+05:30',
    },
    {
      id: 'ps-02',
      code: 'PS-02',
      title: 'Self-Healing Codebase & CI/CD Sentinel',
      track: 'Developer Agents',
      difficulty: 'Boss Level',
      description:
        'Build an autonomous engineering agent that detects failing builds or runtime regressions, reproduces the bug in a sandbox, proposes a verified patch, and opens a tested diff with zero human intervention.',
      deliverables: 'Repo-aware agent pipeline, automated test verification, and live patch demonstration.',
      visibleToStudents: true,
      createdAt: '2026-12-22T18:15:00+05:30',
    },
  ],
  problemPdfs: [],
  allowProblemSelection: true,
  submissionControls: {
    allowPptSubmission: true,
    allowDriveGitSubmission: true,
  },
  pptSubmissions: [
    {
      id: 'ppt-1',
      teamCode: 'AG-101',
      teamName: 'Stark Protocol',
      pptLink: 'https://docs.google.com/presentation/d/example-stark-protocol',
      submittedBy: 'Aarav Sharma',
      submittedAt: '2026-12-22T19:30:00+05:30',
    },
    {
      id: 'ppt-2',
      teamCode: 'AG-102',
      teamName: 'Gamma Grid',
      pptLink: 'https://docs.google.com/presentation/d/example-gamma-grid',
      submittedBy: 'Priya Nair',
      submittedAt: '2026-12-22T19:45:00+05:30',
    },
  ],
  projectSubmissions: [
    {
      id: 'proj-1',
      teamCode: 'AG-101',
      teamName: 'Stark Protocol',
      driveLink: 'https://drive.google.com/drive/folders/example-stark-protocol',
      gitRepoLink: 'https://github.com/agentron-teams/stark-protocol',
      submittedBy: 'Aarav Sharma',
      submittedAt: '2026-12-22T20:10:00+05:30',
    },
  ],
  users: [
    {
      id: 'usr-1',
      teamCode: 'AG-101',
      teamName: 'Stark Protocol',
      teamCount: 4,
      leadName: 'Aarav Sharma',
      memberNames: ['Riya Mehta', 'Karthik Rao', 'Ananya Das'],
      memberEmails: ['riya.mehta@gmail.com', 'karthik.rao@gmail.com', 'ananya.das@gmail.com'],
      room: 'Room 301 (Stark Wing A)',
      desk: 'Desk A-01',
      seatStatus: 'Checked-In',
      track: 'Autonomous Tool-Use Agents',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@gmail.com',
      phone: '9876543210',
      role: 'Team Lead',
      allowedPages: ['Announcements', 'Problem Statements', 'Team Seating', 'Submission Portal', 'Query Desk'],
      accessEnabled: true,
      createdAt: '2026-12-22T17:00:00+05:30',
    },
    {
      id: 'usr-2',
      teamCode: 'AG-102',
      teamName: 'Gamma Grid',
      teamCount: 3,
      leadName: 'Priya Nair',
      memberNames: ['Vikram Joshi', 'Meera Iyer'],
      memberEmails: ['vikram.joshi@gmail.com', 'meera.iyer@gmail.com'],
      room: 'Room 302 (Gamma Bay B)',
      desk: 'Desk B-04',
      seatStatus: 'Assigned',
      track: 'Distributed Multi-Agent Compute',
      name: 'Priya Nair',
      email: 'priya.nair@gmail.com',
      phone: '9876543211',
      role: 'Team Lead',
      allowedPages: ['Announcements', 'Problem Statements', 'Submission Portal', 'Query Desk'],
      accessEnabled: true,
      createdAt: '2026-12-22T17:15:00+05:30',
    },
  ],
  organizers: EVENT_CONFIG.contacts.map((c) => ({
    id: c.id,
    name: c.name,
    role: c.category,
    phone: c.phone,
    department: c.designation,
  })),
};

function normalizeUser(raw: Partial<AdminUser>, idx: number): AdminUser {
  const lead = raw.leadName || raw.name || 'Team Lead';
  return {
    id: raw.id || `usr-${idx}`,
    teamCode: raw.teamCode || `AG-${100 + idx}`,
    teamName: raw.teamName || `Team ${idx + 1}`,
    teamCount: typeof raw.teamCount === 'number' && raw.teamCount >= 1 ? raw.teamCount : 4,
    leadName: lead,
    memberNames: Array.isArray(raw.memberNames) ? raw.memberNames : [],
    memberEmails: Array.isArray(raw.memberEmails) ? raw.memberEmails : [],
    room: raw.room || 'Room 301',
    desk: raw.desk || `Desk ${idx + 1}`,
    seatStatus: raw.seatStatus || 'Assigned',
    track: raw.track || 'Agentic AI',
    name: raw.name || lead,
    email: raw.email || 'team@viit.ac.in',
    phone: raw.phone || '-',
    role: raw.role || 'Team Lead',
    allowedPages: Array.isArray(raw.allowedPages) ? raw.allowedPages : [...AVAILABLE_PAGES],
    accessEnabled: typeof raw.accessEnabled === 'boolean' ? raw.accessEnabled : true,
    selectedProblemId: raw.selectedProblemId,
    selectedProblemCode: raw.selectedProblemCode,
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

function readStore(): AgentronLiveState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
      return DEFAULT_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<AgentronLiveState>;
    return {
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : DEFAULT_STATE.announcements,
      seats: Array.isArray(parsed.seats) ? parsed.seats : DEFAULT_STATE.seats,
      queries: Array.isArray(parsed.queries) ? parsed.queries : DEFAULT_STATE.queries,
      problems: Array.isArray(parsed.problems) ? parsed.problems : DEFAULT_STATE.problems,
      problemPdfs: Array.isArray(parsed.problemPdfs) ? parsed.problemPdfs : DEFAULT_STATE.problemPdfs,
      allowProblemSelection: typeof parsed.allowProblemSelection === 'boolean' ? parsed.allowProblemSelection : DEFAULT_STATE.allowProblemSelection,
      submissionControls: parsed.submissionControls ?? DEFAULT_STATE.submissionControls,
      pptSubmissions: Array.isArray(parsed.pptSubmissions) ? parsed.pptSubmissions : DEFAULT_STATE.pptSubmissions,
      projectSubmissions: Array.isArray(parsed.projectSubmissions) ? parsed.projectSubmissions : DEFAULT_STATE.projectSubmissions,
      users: Array.isArray(parsed.users) ? parsed.users.map(normalizeUser) : DEFAULT_STATE.users,
      organizers: Array.isArray(parsed.organizers) ? parsed.organizers : DEFAULT_STATE.organizers,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function broadcastUpdate(next: AgentronLiveState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('agentron-store-updated', { detail: next }));
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(next);
      ch.close();
    }
  } catch {
    // ignore storage quota errors
  }
}

export function updateAgentronStore(
  updater: (prev: AgentronLiveState) => AgentronLiveState
): AgentronLiveState {
  const prev = readStore();
  const next = updater(prev);
  broadcastUpdate(next);
  return next;
}

export function useAgentronStore() {
  const [state, setState] = useState<AgentronLiveState>(() => readStore());

  useEffect(() => {
    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent<AgentronLiveState>).detail;
      if (detail) setState(detail);
      else setState(readStore());
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setState(readStore());
      }
    };

    window.addEventListener('agentron-store-updated', handleCustom);
    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (msg) => {
        if (msg.data) setState(msg.data as AgentronLiveState);
      };
    }

    return () => {
      window.removeEventListener('agentron-store-updated', handleCustom);
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, []);

  return {
    ...state,
    updateStore: updateAgentronStore,
  };
}
