import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Download, Eye, FileCode2, FileText, FolderGit2, Lock, MapPin, MessageSquare, Send, Sparkles } from 'lucide-react';
import { PptSubmission, ProjectSubmission, TeamQuery, useAgentronStore } from '../data/adminStore';
import { soundEngine } from '../utils/soundEngine';

export const StudentLiveHub: React.FC = () => {
  const { problems, problemPdfs, users, queries, submissionControls, pptSubmissions, projectSubmissions, updateStore } = useAgentronStore();
  const [activeSubTab, setActiveSubTab] = useState<'problems' | 'seating' | 'submissions' | 'query'>('problems');
  const [seatSearch, setSeatSearch] = useState('');
  const [openStudentPdfId, setOpenStudentPdfId] = useState<string | null>(null);

  // Submission Portal student form states
  const [subTeamCode, setSubTeamCode] = useState('');
  const [subTeamName, setSubTeamName] = useState('');
  const [subBy, setSubBy] = useState('');
  const [pptLink, setPptLink] = useState('');
  const [driveLink, setDriveLink] = useState('');
  const [gitRepoLink, setGitRepoLink] = useState('');
  const [subSavedMsg, setSubSavedMsg] = useState<string | null>(null);

  // Query submission form
  const [teamName, setTeamName] = useState('');
  const [memberName, setMemberName] = useState('');
  const [seatNumber, setSeatNumber] = useState('');
  const [category, setCategory] = useState<TeamQuery['category']>('Technical');
  const [priority, setPriority] = useState<TeamQuery['priority']>('Normal');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const visibleProblems = useMemo(
    () => problems.filter((p) => p.visibleToStudents),
    [problems]
  );

  const visiblePdfs = useMemo(
    () => problemPdfs.filter((p) => p.visibleToStudents),
    [problemPdfs]
  );

  const filteredSeats = useMemo(() => {
    const q = seatSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.teamName.toLowerCase().includes(q) ||
        u.teamCode.toLowerCase().includes(q) ||
        u.room.toLowerCase().includes(q) ||
        u.desk.toLowerCase().includes(q) ||
        u.leadName.toLowerCase().includes(q)
    );
  }, [users, seatSearch]);

  const handleSubmitQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || !memberName.trim() || !message.trim()) return;
    soundEngine.playReactorActivation();

    const newQuery: TeamQuery = {
      id: `q-${Date.now()}`,
      teamName: teamName.trim(),
      memberName: memberName.trim(),
      seatNumber: seatNumber.trim().toUpperCase() || 'TBD',
      category,
      priority,
      message: message.trim(),
      status: 'Open',
      createdAt: new Date().toISOString(),
    };

    updateStore((prev) => ({
      ...prev,
      queries: [newQuery, ...prev.queries],
    }));

    setMessage('');
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <section id="live-missions" className="section-shell" style={{ paddingBlock: '3.25rem' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div className="section-eyebrow" style={{ marginBottom: '0.65rem' }}>
            <Sparkles size={13} color="#38BDF8" />
            <span>LIVE HACKATHON MISSION FEED</span>
          </div>
          <h2
            className="font-display metallic-text"
            style={{
              fontSize: 'clamp(1.5rem, 3vw, 2.25rem)',
              fontWeight: 900,
              letterSpacing: '0.05em',
            }}
          >
            PROBLEM STATEMENTS &amp; <span className="gold-text">TEAM DESK</span>
          </h2>
        </div>

        {/* Sub-navigation */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
          {[
            { id: 'problems' as const, label: `Problem Statements (${visibleProblems.length})`, icon: FileCode2, color: '#FB7185' },
            { id: 'seating' as const, label: `Team Seating (${users.length})`, icon: MapPin, color: '#38BDF8' },
            { id: 'submissions' as const, label: 'Submission Portal', icon: FolderGit2, color: '#C084FC' },
            { id: 'query' as const, label: 'Send Query to Command', icon: MessageSquare, color: '#4ADE80' },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveSubTab(tab.id);
                }}
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.6rem 1.05rem',
                  background: active ? tab.color : 'rgba(12, 24, 52, 0.85)',
                  color: active ? '#05070B' : '#E2E8F0',
                  border: `1px solid ${tab.color}`,
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                  clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
                }}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. VISIBLE PROBLEM STATEMENTS + PDF SECTION */}
        {activeSubTab === 'problems' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {visiblePdfs.length > 0 && (
              <div
                style={{
                  padding: '1.15rem 1.25rem',
                  background: 'rgba(12, 24, 52, 0.9)',
                  border: '1px solid rgba(250, 204, 21, 0.45)',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem',
                }}
              >
                <div className="font-display" style={{ fontSize: '1.05rem', color: '#FACC15', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <FileText size={18} />
                  <span>PROBLEM STATEMENTS PDFs ({visiblePdfs.length})</span>
                </div>
                {visiblePdfs.map((pdf) => {
                  const isOpen = openStudentPdfId === pdf.id;
                  return (
                    <div key={pdf.id} style={{ padding: '0.85rem 1rem', background: 'rgba(8, 16, 36, 0.85)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <div>
                          <div className="font-display" style={{ fontSize: '0.96rem', color: '#FFFFFF', fontWeight: 700 }}>{pdf.title}</div>
                          <div className="font-mono" style={{ fontSize: '0.66rem', color: '#94A3B8' }}>{pdf.fileName}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            onClick={() => setOpenStudentPdfId(isOpen ? null : pdf.id)}
                            className="font-mono"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.32rem 0.7rem', borderRadius: '6px', background: isOpen ? '#38BDF8' : 'rgba(56,189,248,0.16)', border: '1px solid #38BDF8', color: isOpen ? '#05070B' : '#38BDF8', fontSize: '0.66rem', fontWeight: 800, cursor: 'pointer' }}
                          >
                            <Eye size={12} />
                            <span>{isOpen ? 'HIDE PDF' : 'VIEW PDF'}</span>
                          </button>
                          <a
                            href={pdf.dataUrl}
                            download={pdf.fileName}
                            className="font-mono"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.32rem 0.7rem', borderRadius: '6px', background: 'rgba(250,204,21,0.16)', border: '1px solid #FACC15', color: '#FACC15', fontSize: '0.66rem', fontWeight: 800 }}
                          >
                            <Download size={12} />
                            <span>DOWNLOAD</span>
                          </a>
                        </div>
                      </div>
                      {isOpen && (
                        <iframe
                          src={pdf.dataUrl}
                          title={pdf.title}
                          style={{ width: '100%', height: '460px', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', background: '#0F172A' }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
            {visibleProblems.length === 0 ? (
              <div
                style={{
                  gridColumn: '1 / -1',
                  padding: '2rem',
                  textAlign: 'center',
                  background: 'rgba(12, 24, 52, 0.82)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '12px',
                  color: '#CBD5E1',
                }}
              >
                Problem statements will appear here as soon as the Command Center publishes them.
              </div>
            ) : (
              visibleProblems.map((ps) => (
                <motion.div
                  key={ps.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    padding: '1.25rem',
                    background: 'rgba(12, 24, 52, 0.88)',
                    border: '1px solid rgba(251, 113, 133, 0.45)',
                    clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="font-mono" style={{ padding: '0.2rem 0.55rem', background: '#FB7185', color: '#05070B', borderRadius: '5px', fontSize: '0.68rem', fontWeight: 800 }}>
                      {ps.code}
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.66rem', color: '#38BDF8', fontWeight: 700 }}>
                      {ps.track} • {ps.difficulty.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.08rem', color: '#FFFFFF', fontWeight: 700 }}>
                    {ps.title}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: '#CBD5E1', lineHeight: 1.55 }}>{ps.description}</p>
                  <div className="font-mono" style={{ marginTop: 'auto', paddingTop: '0.6rem', borderTop: '1px solid rgba(148, 163, 184, 0.2)', fontSize: '0.7rem', color: '#FACC15' }}>
                    DELIVERABLES: <span style={{ color: '#E2E8F0' }}>{ps.deliverables}</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
          </div>
        )}

        {/* 2. TEAM SEATING LOOKUP */}
        {activeSubTab === 'seating' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input
              value={seatSearch}
              onChange={(e) => setSeatSearch(e.target.value)}
              placeholder="Search your team name, team code (e.g. AG-101), or seat..."
              style={{
                maxWidth: '460px',
                marginInline: 'auto',
                width: '100%',
                padding: '0.65rem 0.9rem',
                background: 'rgba(8, 16, 36, 0.9)',
                border: '1px solid rgba(56, 189, 248, 0.45)',
                borderRadius: '8px',
                color: '#F8FAFC',
              }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.85rem' }}>
              {filteredSeats.map((u) => (
                <div
                  key={u.id}
                  style={{
                    padding: '1rem',
                    background: 'rgba(12, 24, 52, 0.86)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    borderRadius: '10px',
                  }}
                >
                  <div className="font-display" style={{ fontSize: '0.9rem', color: '#38BDF8', fontWeight: 800 }}>
                    {u.room} • {u.desk}
                  </div>
                  <div className="font-display" style={{ fontSize: '1.05rem', color: '#FFFFFF', marginTop: '0.2rem' }}>
                    {u.teamName}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#CBD5E1', marginTop: '0.25rem' }}>
                    Lead: {u.leadName}
                  </div>
                  <div className="font-mono" style={{ fontSize: '0.68rem', color: '#94A3B8', marginTop: '0.25rem' }}>
                    {u.teamCode} • {u.seatStatus.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. SUBMISSION PORTAL (CONTROLLED BY ADMIN TOGGLES) */}
        {activeSubTab === 'submissions' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {/* Section 1: PPT Link Submission */}
            <div style={{ padding: '1.25rem', background: 'rgba(12, 24, 52, 0.88)', border: `1px solid ${submissionControls.allowPptSubmission ? 'rgba(74,222,128,0.45)' : 'rgba(239,68,68,0.4)'}`, borderRadius: '12px' }}>
              <div className="font-display" style={{ fontSize: '1rem', color: '#FACC15', fontWeight: 800, marginBottom: '0.6rem' }}>
                01 // SUBMIT PPT LINK
              </div>
              {!submissionControls.allowPptSubmission ? (
                <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.9rem', background: 'rgba(239,68,68,0.14)', borderRadius: '8px', color: '#FCA5A5', fontSize: '0.76rem' }}>
                  <Lock size={15} />
                  <span>PPT submission window is currently closed by Admin.</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!subTeamName.trim() || !pptLink.trim()) return;
                    soundEngine.playReactorActivation();
                    const item: PptSubmission = {
                      id: `ppt-${Date.now()}`,
                      teamCode: subTeamCode.trim().toUpperCase() || 'AG-TEAM',
                      teamName: subTeamName.trim(),
                      pptLink: pptLink.trim(),
                      submittedBy: subBy.trim() || 'Team Lead',
                      submittedAt: new Date().toISOString(),
                    };
                    updateStore((prev) => ({ ...prev, pptSubmissions: [item, ...prev.pptSubmissions] }));
                    setPptLink('');
                    setSubSavedMsg('PPT Link submitted!');
                    window.setTimeout(() => setSubSavedMsg(null), 3000);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
                >
                  <input required value={subTeamCode} onChange={(e) => setSubTeamCode(e.target.value)} placeholder="Team Code (e.g. AG-101) *" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <input required value={subTeamName} onChange={(e) => setSubTeamName(e.target.value)} placeholder="Team Name *" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <input value={subBy} onChange={(e) => setSubBy(e.target.value)} placeholder="Submitted By (Name)" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <input required type="url" value={pptLink} onChange={(e) => setPptLink(e.target.value)} placeholder="PPT Link (Google Slides / Canva / Drive URL) *" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <button type="submit" className="font-mono" style={{ padding: '0.62rem', background: '#FACC15', color: '#05070B', border: 'none', borderRadius: '7px', fontWeight: 800, fontSize: '0.75rem', cursor: 'pointer' }}>
                    SUBMIT PPT LINK ({pptSubmissions.length} SUBMITTED)
                  </button>
                </form>
              )}
            </div>

            {/* Section 2: Drive & Git Repo Link Submission */}
            <div style={{ padding: '1.25rem', background: 'rgba(12, 24, 52, 0.88)', border: `1px solid ${submissionControls.allowDriveGitSubmission ? 'rgba(192,132,252,0.5)' : 'rgba(239,68,68,0.4)'}`, borderRadius: '12px' }}>
              <div className="font-display" style={{ fontSize: '1rem', color: '#C084FC', fontWeight: 800, marginBottom: '0.6rem' }}>
                02 // SUBMIT DRIVE &amp; GIT REPO LINKS
              </div>
              {!submissionControls.allowDriveGitSubmission ? (
                <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.9rem', background: 'rgba(239,68,68,0.14)', borderRadius: '8px', color: '#FCA5A5', fontSize: '0.76rem' }}>
                  <Lock size={15} />
                  <span>Drive &amp; Git Repo submission window is currently closed by Admin.</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!subTeamName.trim() || !driveLink.trim() || !gitRepoLink.trim()) return;
                    soundEngine.playReactorActivation();
                    const item: ProjectSubmission = {
                      id: `proj-${Date.now()}`,
                      teamCode: subTeamCode.trim().toUpperCase() || 'AG-TEAM',
                      teamName: subTeamName.trim(),
                      driveLink: driveLink.trim(),
                      gitRepoLink: gitRepoLink.trim(),
                      submittedBy: subBy.trim() || 'Team Lead',
                      submittedAt: new Date().toISOString(),
                    };
                    updateStore((prev) => ({ ...prev, projectSubmissions: [item, ...prev.projectSubmissions] }));
                    setDriveLink('');
                    setGitRepoLink('');
                    setSubSavedMsg('Drive & Git Repo links submitted!');
                    window.setTimeout(() => setSubSavedMsg(null), 3000);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
                >
                  <input required value={subTeamCode} onChange={(e) => setSubTeamCode(e.target.value)} placeholder="Team Code (e.g. AG-101) *" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <input required value={subTeamName} onChange={(e) => setSubTeamName(e.target.value)} placeholder="Team Name *" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <input required type="url" value={driveLink} onChange={(e) => setDriveLink(e.target.value)} placeholder="Google Drive Link *" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <input required type="url" value={gitRepoLink} onChange={(e) => setGitRepoLink(e.target.value)} placeholder="GitHub Repo Link *" style={{ padding: '0.55rem 0.75rem', background: 'rgba(8,16,36,0.9)', border: '1px solid rgba(56,189,248,0.35)', borderRadius: '7px', color: '#FFF' }} />
                  <button type="submit" className="font-mono" style={{ padding: '0.62rem', background: '#C084FC', color: '#05070B', border: 'none', borderRadius: '7px', fontWeight: 800, fontSize: '0.75rem', cursor: 'pointer' }}>
                    SUBMIT DRIVE &amp; GIT ({projectSubmissions.length} SUBMITTED)
                  </button>
                </form>
              )}
              {subSavedMsg && (
                <div className="font-mono" style={{ marginTop: '0.6rem', color: '#4ADE80', fontSize: '0.74rem' }}>
                  ✓ {subSavedMsg}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. SUBMIT QUERY TO ADMIN COMMAND */}
        {activeSubTab === 'query' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            <form
              onSubmit={handleSubmitQuery}
              style={{
                padding: '1.25rem',
                background: 'rgba(12, 24, 52, 0.88)',
                border: '1px solid rgba(74, 222, 128, 0.45)',
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.8rem',
              }}
            >
              <div className="font-display" style={{ fontSize: '1rem', color: '#4ADE80', fontWeight: 800 }}>
                SEND QUERY TO ADMIN COMMAND
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
                <input
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Team Name *"
                  style={{ padding: '0.6rem 0.8rem', background: 'rgba(8, 16, 36, 0.9)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', color: '#FFF' }}
                />
                <input
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Your Name *"
                  style={{ padding: '0.6rem 0.8rem', background: 'rgba(8, 16, 36, 0.9)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', color: '#FFF' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.7rem' }}>
                <input
                  value={seatNumber}
                  onChange={(e) => setSeatNumber(e.target.value)}
                  placeholder="Seat (e.g. A-01)"
                  style={{ padding: '0.6rem 0.8rem', background: 'rgba(8, 16, 36, 0.9)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', color: '#FFF' }}
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TeamQuery['category'])}
                  style={{ padding: '0.6rem 0.8rem', background: 'rgba(8, 16, 36, 0.9)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', color: '#FFF' }}
                >
                  <option value="Technical">Technical</option>
                  <option value="Wi-Fi & Power">Wi-Fi &amp; Power</option>
                  <option value="Mentor Request">Mentor Request</option>
                  <option value="Rules & Judging">Rules &amp; Judging</option>
                  <option value="Logistics">Logistics</option>
                </select>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TeamQuery['priority'])}
                  style={{ padding: '0.6rem 0.8rem', background: 'rgba(8, 16, 36, 0.9)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', color: '#FFF' }}
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your query or assistance needed..."
                style={{ minHeight: '90px', padding: '0.65rem 0.8rem', background: 'rgba(8, 16, 36, 0.9)', border: '1px solid rgba(56, 189, 248, 0.35)', borderRadius: '8px', color: '#FFF' }}
              />
              <button
                type="submit"
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  padding: '0.68rem 1rem',
                  background: '#4ADE80',
                  color: '#05070B',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 800,
                  fontSize: '0.76rem',
                  cursor: 'pointer',
                }}
              >
                <Send size={15} />
                <span>SUBMIT QUERY</span>
              </button>
              {submitted && (
                <div className="font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#4ADE80', fontSize: '0.75rem' }}>
                  <CheckCircle2 size={15} />
                  <span>Query transmitted to Admin Command!</span>
                </div>
              )}
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="font-mono" style={{ fontSize: '0.72rem', color: '#94A3B8', letterSpacing: '0.1em' }}>
                RECENT TEAM QUERIES &amp; ADMIN RESPONSES
              </div>
              {queries.slice(0, 4).map((q) => (
                <div
                  key={q.id}
                  style={{
                    padding: '0.9rem 1rem',
                    background: 'rgba(12, 24, 52, 0.82)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    borderRadius: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '0.3rem' }}>
                    <span className="font-display" style={{ color: '#FFFFFF', fontWeight: 700 }}>{q.teamName} ({q.seatNumber})</span>
                    <span className="font-mono" style={{ color: q.status === 'Resolved' ? '#4ADE80' : '#FACC15' }}>{q.status.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#CBD5E1' }}>{q.message}</div>
                  {q.adminReply && (
                    <div style={{ marginTop: '0.45rem', fontSize: '0.8rem', color: '#86EFAC' }}>
                      <strong>Command:</strong> {q.adminReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
