import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { DEFAULT_VERIFIED_RESOURCES, VerifiedResource } from '../data/sahaayiData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { safeFetchJson } from '../utils/safeJson';

interface AnalyticsSummary {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  avgLatencyMs: number;
  byFeature: Record<string, number>;
  byCategory: Record<string, number>;
  byLanguage: Record<string, number>;
  geminiConfigured: boolean;
  uptimeSeconds: number;
}

interface ReportRecord {
  id: string;
  reporterUid: string;
  reportType: string;
  targetTitle: string;
  details: string;
  status: 'open' | 'reviewed' | 'resolved';
  adminNote?: string;
}

interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  active: boolean;
}

interface AdminUserRecord {
  uid: string;
  displayName: string;
  email: string;
  role: string;
  preferredLanguage: string;
}

interface AuditLogRecord {
  id: string;
  adminEmail: string;
  action: string;
  target: string;
  createdAt?: { seconds?: number };
}

interface AdminDashboardViewProps {
  onShowToast: (msg: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onShowToast }) => {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState<'overview' | 'resources' | 'reports' | 'announcements' | 'users'>('overview');
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [resources, setResources] = useState<VerifiedResource[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // Resource form
  const [resName, setResName] = useState('');
  const [resCategory, setResCategory] = useState<VerifiedResource['category']>('Women Support');
  const [resContact, setResContact] = useState('');
  const [resActionType, setResActionType] = useState<VerifiedResource['actionType']>('tel');
  const [resWebsite, setResWebsite] = useState('');
  const [resHours, setResHours] = useState('24×7 Toll-Free');
  const [resLocation, setResLocation] = useState('Pan-India');
  const [resDesc, setResDesc] = useState('');
  const [resVerifiedBy, setResVerifiedBy] = useState('Admin Verification');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');

  const fetchAnalytics = useCallback(async () => {
    try {
      const { ok, data } = await safeFetchJson<AnalyticsSummary>('/api/analytics/summary');
      if (ok && data && typeof data.totalRequests === 'number') {
        setAnalytics(data);
      }
    } catch {
      // ignore non-JSON or transient error
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    void fetchAnalytics();

    const unsubRes = onSnapshot(
      collection(db, 'resources'),
      (snap) => {
        setResources(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VerifiedResource, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'resources')
    );

    const unsubReports = onSnapshot(
      query(collection(db, 'reports'), orderBy('createdAt', 'desc')),
      (snap) => {
        setReports(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReportRecord, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
    );

    const unsubAnn = onSnapshot(
      query(collection(db, 'announcements'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAnnouncements(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementRecord, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'announcements')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setUsers(snap.docs.map((d) => d.data() as AdminUserRecord));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubAudit = onSnapshot(
      query(collection(db, 'admin_audit_logs'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAuditLogs(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogRecord, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admin_audit_logs')
    );

    return () => {
      unsubRes();
      unsubReports();
      unsubAnn();
      unsubUsers();
      unsubAudit();
    };
  }, [isAdmin, fetchAnalytics]);

  const logAudit = async (action: string, target: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'admin_audit_logs'), {
        adminUid: user.uid,
        adminEmail: user.email || 'admin',
        action,
        target,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'admin_audit_logs');
    }
  };

  if (!isAdmin) {
    return (
      <div className="w-full max-w-3xl mx-auto px-gutter py-space-xl">
        <div className="p-space-xl rounded-2xl bg-error-container text-on-error-container text-center space-y-3">
          <span className="material-symbols-outlined text-[40px]">gpp_bad</span>
          <h1 className="font-headline-md text-headline-md font-bold">
            Administrator Access Required
          </h1>
          <p className="font-body-sm text-body-sm">
            This management console is restricted to verified AI Sahaayi administrators.
          </p>
        </div>
      </div>
    );
  }

  const handleSeedResources = async () => {
    try {
      for (const r of DEFAULT_VERIFIED_RESOURCES) {
        const { id, ...rest } = r;
        await setDoc(doc(db, 'resources', id), {
          ...rest,
          updatedAt: serverTimestamp(),
        });
      }
      await logAudit('SEED_RESOURCES', `${DEFAULT_VERIFIED_RESOURCES.length} default helplines`);
      onShowToast('Seeded verified resources to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'resources');
    }
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName.trim() || !resContact.trim()) return;
    try {
      await addDoc(collection(db, 'resources'), {
        name: resName.trim(),
        category: resCategory,
        contact: resContact.trim(),
        actionType: resActionType,
        ...(resWebsite.trim() ? { website: resWebsite.trim() } : {}),
        hours: resHours.trim() || '24×7',
        location: resLocation.trim() || 'Pan-India',
        description: resDesc.trim() || 'Verified support resource.',
        verifiedBy: resVerifiedBy.trim() || 'Admin Team',
        lastVerified: new Date().toISOString().slice(0, 10),
        updatedAt: serverTimestamp(),
      });
      await logAudit('CREATE_RESOURCE', resName.trim());
      setResName('');
      setResContact('');
      setResWebsite('');
      setResDesc('');
      onShowToast('Verified resource added to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'resources');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMsg.trim() || !user) return;
    try {
      await addDoc(collection(db, 'announcements'), {
        title: annTitle.trim(),
        message: annMsg.trim(),
        active: true,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      await logAudit('PUBLISH_ANNOUNCEMENT', annTitle.trim());
      setAnnTitle('');
      setAnnMsg('');
      onShowToast('Announcement published live.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'announcements');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Admin Header */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-label-sm text-label-sm text-primary-fixed font-bold uppercase">
            Secured Admin Console • {user?.email}
          </span>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            AI Sahaayi 2.0 Admin Dashboard
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">
            Real runtime telemetry, verified directory CRUD, user report triage, and live platform announcements.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchAnalytics()}
          className="px-4 py-2 rounded-xl bg-surface-lowest text-primary font-label-sm text-label-sm font-bold"
        >
          Refresh Live Metrics
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview' as const, label: 'Overview & Health' },
          { id: 'resources' as const, label: `Resources (${resources.length})` },
          { id: 'reports' as const, label: `Reports (${reports.filter((r) => r.status === 'open').length} open)` },
          { id: 'announcements' as const, label: `Announcements (${announcements.length})` },
          { id: 'users' as const, label: `Users (${users.length}) & Audit Logs` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl font-label-md text-label-md font-semibold ${
              tab === item.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-space-md">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="font-label-sm text-label-sm text-on-surface-variant">Registered Users</div>
              <div className="font-headline-md text-headline-md font-extrabold text-primary tabular-nums mt-1">
                {users.length}
              </div>
            </div>
            <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="font-label-sm text-label-sm text-on-surface-variant">AI Requests (Runtime)</div>
              <div className="font-headline-md text-headline-md font-extrabold text-primary tabular-nums mt-1">
                {analytics?.totalRequests ?? 0}
              </div>
              <div className="font-label-sm text-label-sm text-secondary">
                {analytics?.successfulRequests ?? 0} ok · {analytics?.failedRequests ?? 0} errors
              </div>
            </div>
            <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="font-label-sm text-label-sm text-on-surface-variant">Avg AI Latency</div>
              <div className="font-headline-md text-headline-md font-extrabold text-primary tabular-nums mt-1">
                {analytics?.avgLatencyMs ?? 0} ms
              </div>
            </div>
            <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm">
              <div className="font-label-sm text-label-sm text-on-surface-variant">System Status</div>
              <div className="font-title-md text-title-md font-bold text-primary mt-1">
                {analytics?.geminiConfigured ? 'Gemini Ready' : 'AI Activation Pending'}
              </div>
              <div className="font-label-sm text-label-sm text-on-surface-variant">
                Uptime: {analytics?.uptimeSeconds ?? 0}s
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-2">
              <h3 className="font-title-md text-title-md font-bold text-primary">
                Feature Usage Counts
              </h3>
              {analytics && Object.keys(analytics.byFeature).length > 0 ? (
                Object.entries(analytics.byFeature).map(([k, v]) => (
                  <div key={k} className="flex justify-between font-body-sm text-body-sm">
                    <span>{k}</span>
                    <strong className="tabular-nums text-primary">{v}</strong>
                  </div>
                ))
              ) : (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  No AI requests recorded in this server runtime yet.
                </p>
              )}
            </div>

            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-2">
              <h3 className="font-title-md text-title-md font-bold text-primary">
                Language Distribution (Runtime)
              </h3>
              {analytics && Object.keys(analytics.byLanguage).length > 0 ? (
                Object.entries(analytics.byLanguage).map(([k, v]) => (
                  <div key={k} className="flex justify-between font-body-sm text-body-sm">
                    <span className="uppercase">{k}</span>
                    <strong className="tabular-nums text-primary">{v}</strong>
                  </div>
                ))
              ) : (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Language usage appears here once users query AI endpoints.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RESOURCES TAB */}
      {tab === 'resources' && (
        <div className="space-y-space-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title-md text-title-md font-bold text-primary">
              Firestore Verified Directory Management
            </h2>
            <button
              type="button"
              onClick={() => void handleSeedResources()}
              className="px-4 py-2 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
            >
              Seed Default Directory ({DEFAULT_VERIFIED_RESOURCES.length})
            </button>
          </div>

          <form
            onSubmit={handleCreateResource}
            className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            <input
              required
              type="text"
              value={resName}
              onChange={(e) => setResName(e.target.value)}
              placeholder="Resource Name"
              className="px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <select
              value={resCategory}
              onChange={(e) => setResCategory(e.target.value as VerifiedResource['category'])}
              className="px-3 py-2 rounded-xl bg-surface-container-low font-label-sm text-label-sm"
            >
              <option value="Women Support">Women Support</option>
              <option value="Emergency & Crisis">Emergency &amp; Crisis</option>
              <option value="Cyber Safety">Cyber Safety</option>
              <option value="Mental Wellbeing">Mental Wellbeing</option>
              <option value="Student Support">Student Support</option>
              <option value="Legal & Govt">Legal &amp; Govt</option>
              <option value="Grants & Startups">Grants &amp; Startups</option>
            </select>
            <input
              required
              type="text"
              value={resContact}
              onChange={(e) => setResContact(e.target.value)}
              placeholder="Phone number or Portal URL"
              className="px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <select
              value={resActionType}
              onChange={(e) => setResActionType(e.target.value as VerifiedResource['actionType'])}
              className="px-3 py-2 rounded-xl bg-surface-container-low font-label-sm text-label-sm"
            >
              <option value="tel">Phone (Call Now)</option>
              <option value="url">Website URL</option>
              <option value="desk">Campus Desk</option>
            </select>
            <input
              type="text"
              value={resWebsite}
              onChange={(e) => setResWebsite(e.target.value)}
              placeholder="Official Website (optional)"
              className="px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <input
              type="text"
              value={resHours}
              onChange={(e) => setResHours(e.target.value)}
              placeholder="Hours (e.g., 24×7 Toll-Free)"
              className="px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <input
              type="text"
              value={resLocation}
              onChange={(e) => setResLocation(e.target.value)}
              placeholder="Region (e.g., Tamil Nadu / Pan-India)"
              className="px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <input
              type="text"
              value={resVerifiedBy}
              onChange={(e) => setResVerifiedBy(e.target.value)}
              placeholder="Verified Attribution"
              className="md:col-span-2 px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <textarea
              rows={2}
              value={resDesc}
              onChange={(e) => setResDesc(e.target.value)}
              placeholder="Description"
              className="md:col-span-3 px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold"
            >
              + Add Verified Resource
            </button>
          </form>

          <div className="space-y-2">
            {resources.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-title-md text-title-md font-bold text-primary">
                    {r.name} ({r.contact})
                  </div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant">
                    {r.category} • {r.location} • Verified {r.lastVerified}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await updateDoc(doc(db, 'resources', r.id), {
                          lastVerified: new Date().toISOString().slice(0, 10),
                          updatedAt: serverTimestamp(),
                        });
                        await logAudit('VERIFY_RESOURCE', r.name);
                        onShowToast(`Marked "${r.name}" verified today.`);
                      } catch (err) {
                        handleFirestoreError(err, OperationType.UPDATE, `resources/${r.id}`);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
                  >
                    Re-verify Today
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteDoc(doc(db, 'resources', r.id));
                        await logAudit('DELETE_RESOURCE', r.name);
                        onShowToast('Resource deleted.');
                      } catch (err) {
                        handleFirestoreError(err, OperationType.DELETE, `resources/${r.id}`);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REPORTS TAB */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest text-center font-body-sm text-body-sm text-on-surface-variant">
              No reports submitted yet.
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-label-sm text-label-sm">
                    <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-bold uppercase">
                      {rep.reportType}
                    </span>
                    <span className="font-bold text-secondary uppercase">{rep.status}</span>
                  </div>
                  <div className="font-title-md text-title-md font-bold text-primary">
                    {rep.targetTitle}
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant whitespace-pre-wrap">
                    {rep.details}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {(['reviewed', 'resolved'] as const).map((nextStatus) => (
                    <button
                      key={nextStatus}
                      type="button"
                      onClick={async () => {
                        try {
                          await updateDoc(doc(db, 'reports', rep.id), {
                            status: nextStatus,
                            adminNote: `Updated by ${user?.email}`,
                            updatedAt: serverTimestamp(),
                          });
                          await logAudit(`REPORT_${nextStatus.toUpperCase()}`, rep.targetTitle);
                          onShowToast(`Report marked ${nextStatus}.`);
                        } catch (err) {
                          handleFirestoreError(err, OperationType.UPDATE, `reports/${rep.id}`);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary hover:text-on-primary text-primary font-label-sm text-label-sm font-semibold capitalize"
                    >
                      Mark {nextStatus}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ANNOUNCEMENTS TAB */}
      {tab === 'announcements' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateAnnouncement}
            className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-3"
          >
            <h2 className="font-title-md text-title-md font-bold text-primary">
              Publish Live Platform Announcement
            </h2>
            <input
              required
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement Title (e.g., Campus Placement Bootcamps Open)"
              className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <textarea
              required
              rows={2}
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Short banner message..."
              className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold"
            >
              Publish Announcement
            </button>
          </form>

          <div className="space-y-2">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-title-md text-title-md font-bold text-primary">{a.title}</div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">{a.message}</div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await updateDoc(doc(db, 'announcements', a.id), { active: !a.active });
                        await logAudit('TOGGLE_ANNOUNCEMENT', a.title);
                      } catch (err) {
                        handleFirestoreError(err, OperationType.UPDATE, `announcements/${a.id}`);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
                  >
                    {a.active ? 'Active (Pause)' : 'Paused (Activate)'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteDoc(doc(db, 'announcements', a.id));
                        await logAudit('DELETE_ANNOUNCEMENT', a.title);
                      } catch (err) {
                        handleFirestoreError(err, OperationType.DELETE, `announcements/${a.id}`);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS & AUDIT LOGS TAB */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-md">
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-2">
            <h3 className="font-title-md text-title-md font-bold text-primary">
              Registered Accounts ({users.length})
            </h3>
            {users.map((u) => (
              <div key={u.uid} className="p-3 rounded-xl bg-surface-container-low flex justify-between gap-2">
                <div>
                  <div className="font-label-md text-label-md font-bold text-primary">{u.displayName}</div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant">{u.email}</div>
                </div>
                <span className="px-2 py-0.5 h-fit rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold uppercase">
                  {u.role} · {u.preferredLanguage}
                </span>
              </div>
            ))}
          </div>

          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-2">
            <h3 className="font-title-md text-title-md font-bold text-primary">
              Admin Audit Logs ({auditLogs.length})
            </h3>
            {auditLogs.slice(0, 20).map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-surface-container-low font-body-sm text-body-sm">
                <div className="font-bold text-primary">{log.action}</div>
                <div className="text-on-surface-variant">
                  {log.target} · by {log.adminEmail}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
