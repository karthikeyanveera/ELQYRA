import { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  Inbox,
  Briefcase,
  Sparkles,
  Clock,
  Database,
  Loader2
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import {
  verifyAdminAccess,
  fetchAdminDashboard,
  updateInquiryStatus,
  deleteInquiry,
  updateCareerStatus,
  deleteCareerApplication
} from '../services/api';
import { ELQYRA_CONFIG } from '../config/elqyraConfig';

const SESSION_KEY = 'elqyra_admin_access_key';
const INQUIRY_STATUSES = ['New', 'Contacted', 'Proposal Sent', 'Closed'];
const CAREER_STATUSES = ['Received', 'Shortlisted', 'Interview', 'Selected', 'Archived'];

export default function AdminDashboard({ onShowToast }) {
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [verifiedKey, setVerifiedKey] = useState(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [authLoading, setAuthLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [activeTab, setActiveTab] = useState('inquiries');
  const [dashboard, setDashboard] = useState({
    dbConnected: false,
    stats: {
      totalInquiries: 0,
      newLeads: 0,
      totalApplications: 0,
      pendingReview: 0
    },
    inquiries: [],
    careers: []
  });

  const loadDashboard = useCallback(
    async (key) => {
      if (!key) return;
      setLoadingData(true);
      try {
        const data = await fetchAdminDashboard(key);
        setDashboard({
          dbConnected: Boolean(data.dbConnected),
          stats: data.stats || {
            totalInquiries: 0,
            newLeads: 0,
            totalApplications: 0,
            pendingReview: 0
          },
          inquiries: data.inquiries || [],
          careers: data.careers || []
        });
      } catch (error) {
        if (
          error.message.toLowerCase().includes('invalid') ||
          error.message.toLowerCase().includes('required')
        ) {
          sessionStorage.removeItem(SESSION_KEY);
          setVerifiedKey('');
        }
        onShowToast({
          type: 'error',
          title: 'Dashboard Load Failed',
          message: error.message
        });
      } finally {
        setLoadingData(false);
      }
    },
    [onShowToast]
  );

  useEffect(() => {
    if (verifiedKey) {
      loadDashboard(verifiedKey);
    }
  }, [verifiedKey, loadDashboard]);

  async function handleUnlock(event) {
    event.preventDefault();
    const trimmed = adminKeyInput.trim();
    if (!trimmed) {
      onShowToast({
        type: 'error',
        title: 'Access Key Required',
        message: 'Please enter your ADMIN_ACCESS_KEY.'
      });
      return;
    }

    setAuthLoading(true);
    try {
      await verifyAdminAccess(trimmed);
      sessionStorage.setItem(SESSION_KEY, trimmed);
      setVerifiedKey(trimmed);
      setAdminKeyInput('');
      onShowToast({
        title: 'Founder Portal Unlocked',
        message: 'Authenticated successfully.'
      });
    } catch (error) {
      onShowToast({
        type: 'error',
        title: 'Authentication Failed',
        message: error.message
      });
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLock() {
    sessionStorage.removeItem(SESSION_KEY);
    setVerifiedKey('');
    onShowToast({
      type: 'info',
      title: 'Session Closed',
      message: 'Founder Portal locked.'
    });
  }

  async function handleInquiryStatusChange(id, status) {
    try {
      await updateInquiryStatus(verifiedKey, id, status);
      onShowToast({
        title: 'Inquiry Updated',
        message: `Status changed to ${status}.`
      });
      loadDashboard(verifiedKey);
    } catch (error) {
      onShowToast({
        type: 'error',
        title: 'Update Failed',
        message: error.message
      });
    }
  }

  async function handleDeleteInquiry(id, referenceId) {
    try {
      await deleteInquiry(verifiedKey, id);
      onShowToast({
        title: 'Inquiry Deleted',
        message: `${referenceId} removed.`
      });
      loadDashboard(verifiedKey);
    } catch (error) {
      onShowToast({
        type: 'error',
        title: 'Delete Failed',
        message: error.message
      });
    }
  }

  async function handleCareerStatusChange(id, status) {
    try {
      await updateCareerStatus(verifiedKey, id, status);
      onShowToast({
        title: 'Application Updated',
        message: `Status changed to ${status}.`
      });
      loadDashboard(verifiedKey);
    } catch (error) {
      onShowToast({
        type: 'error',
        title: 'Update Failed',
        message: error.message
      });
    }
  }

  async function handleDeleteCareer(id, referenceId) {
    try {
      await deleteCareerApplication(verifiedKey, id);
      onShowToast({
        title: 'Application Deleted',
        message: `${referenceId} removed.`
      });
      loadDashboard(verifiedKey);
    } catch (error) {
      onShowToast({
        type: 'error',
        title: 'Delete Failed',
        message: error.message
      });
    }
  }

  if (!verifiedKey) {
    return (
      <div>
        <PageHeader
          breadcrumb="Founder Portal"
          badge="Protected Management Desk"
          badgeIcon={Lock}
          title="Founder Lead & Applicant Inbox"
          subtitle={`Sign in with your configured ADMIN_ACCESS_KEY to manage client inquiries, campus requests, and career applications for ${ELQYRA_CONFIG.companyName}.`}
        />
        <div className="elqyra-section-spread py-14">
          <div className="mx-auto flex max-w-md flex-col justify-center px-4 sm:px-6">
          <div className="elqyra-card p-8 shadow-elevated">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF9F7] text-[#008B74] border border-[#DCE8E6]">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="mt-5 font-heading text-xl font-extrabold text-[#12171A]">
              Authenticate Access
            </h2>
            <p className="mt-2 text-sm text-[#4A585D]">
              Enter your configured <strong className="text-[#12171A]">ADMIN_ACCESS_KEY</strong>.
            </p>

            <form onSubmit={handleUnlock} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-access-key" className="elqyra-label">
                  Admin Access Key
                </label>
                <input
                  id="admin-access-key"
                  type="password"
                  value={adminKeyInput}
                  onChange={(e) => setAdminKeyInput(e.target.value)}
                  placeholder="Enter access key"
                  className="elqyra-input"
                  autoComplete="current-password"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="elqyra-btn-primary w-full py-3"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Unlock Founder Portal
              </button>
            </form>
          </div>
        </div>
        </div>
      </div>
    );
  }

  const KPI_CARDS = [
    {
      label: 'Total Inquiries',
      value: dashboard.stats.totalInquiries,
      icon: Inbox
    },
    {
      label: 'New Leads',
      value: dashboard.stats.newLeads,
      icon: Sparkles
    },
    {
      label: 'Job Applications',
      value: dashboard.stats.totalApplications,
      icon: Briefcase
    },
    {
      label: 'Pending Review',
      value: dashboard.stats.pendingReview,
      icon: Clock
    }
  ];

  return (
    <div>
      <PageHeader
        breadcrumb="Founder Portal"
        badge={
          dashboard.dbConnected
            ? 'Connected to MongoDB'
            : 'In-Memory Fallback Mode (Configure MONGODB_URI for persistence)'
        }
        badgeIcon={Database}
        title="Founder Lead & Applicant Inbox"
        subtitle="Review incoming project proposals, campus training configurations, and job applications."
        actions={
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadDashboard(verifiedKey)}
              disabled={loadingData}
              className="elqyra-btn-secondary py-2 px-4 text-xs sm:text-sm"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="elqyra-btn-secondary py-2 px-4 text-xs sm:text-sm"
            >
              <LogOut className="w-4 h-4" />
              Lock Portal
            </button>
          </div>
        }
      />

      <section className="elqyra-section-spread py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {KPI_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="elqyra-card p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4A585D]">
                      {card.label}
                    </p>
                    <p className="mt-2 font-heading text-3xl font-extrabold text-[#12171A]">
                      {card.value}
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE8E6] bg-[#EFF9F7] text-[#008B74]">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-2.5" role="tablist" aria-label="Inbox sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'inquiries'}
              onClick={() => setActiveTab('inquiries')}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                activeTab === 'inquiries'
                  ? 'border-[#008B74] bg-[#008B74] text-white shadow-sm'
                  : 'border-[#DCE8E6] bg-white text-[#4A585D] hover:text-[#12171A]'
              }`}
            >
              Client & Campus Inquiries ({dashboard.inquiries.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'careers'}
              onClick={() => setActiveTab('careers')}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                activeTab === 'careers'
                  ? 'border-[#008B74] bg-[#008B74] text-white shadow-sm'
                  : 'border-[#DCE8E6] bg-white text-[#4A585D] hover:text-[#12171A]'
              }`}
            >
              Career Applications ({dashboard.careers.length})
            </button>
          </div>

          <div className="mt-6 elqyra-card overflow-hidden">
            {activeTab === 'inquiries' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#DCE8E6] bg-[#EFF9F7]/65 text-xs font-semibold uppercase tracking-wider text-[#054E41]">
                    <tr>
                      <th className="px-5 py-3.5">Reference</th>
                      <th className="px-5 py-3.5">Client / Org</th>
                      <th className="px-5 py-3.5">Inquiry & Scope</th>
                      <th className="px-5 py-3.5">Channel</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE8E6]">
                    {dashboard.inquiries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#4A585D]">
                          No inquiries recorded yet. Submissions from the Contact page appear here.
                        </td>
                      </tr>
                    ) : (
                      dashboard.inquiries.map((item) => (
                        <tr key={item._id} className="hover:bg-[#F7FAFA]">
                          <td className="px-5 py-4 align-top whitespace-nowrap">
                            <span className="font-heading font-bold text-[#008B74]">
                              {item.referenceId}
                            </span>
                            <p className="mt-1 text-xs text-[#4A585D]">
                              {new Date(item.createdAt).toLocaleDateString('en-IN')}
                            </p>
                          </td>
                          <td className="px-5 py-4 align-top">
                            <p className="font-semibold text-[#12171A]">{item.fullName}</p>
                            {item.organization && (
                              <p className="text-xs text-[#054E41]">{item.organization}</p>
                            )}
                            <p className="mt-1 text-xs text-[#4A585D]">{item.email}</p>
                            <p className="text-xs text-[#4A585D]">{item.phone}</p>
                          </td>
                          <td className="px-5 py-4 align-top max-w-md">
                            <p className="font-medium text-[#12171A]">{item.inquiryType}</p>
                            {item.budgetOrBatch && (
                              <p className="mt-0.5 text-xs font-semibold text-[#008B74]">
                                {item.budgetOrBatch}
                              </p>
                            )}
                            <p className="mt-1.5 text-xs text-[#4A585D] whitespace-pre-line">
                              {item.requirements}
                            </p>
                          </td>
                          <td className="px-5 py-4 align-top text-xs text-[#4A585D] whitespace-nowrap">
                            {item.preferredChannel || 'Direct Portal'}
                          </td>
                          <td className="px-5 py-4 align-top">
                            <select
                              aria-label={`Status for ${item.referenceId}`}
                              value={item.status}
                              onChange={(e) => handleInquiryStatusChange(item._id, e.target.value)}
                              className="rounded-xl border border-[#DCE8E6] bg-white px-3 py-1.5 text-xs font-semibold text-[#12171A] focus:border-[#008B74] focus:outline-none"
                            >
                              {INQUIRY_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-4 align-top text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(item._id, item.referenceId)}
                              aria-label={`Delete ${item.referenceId}`}
                              className="inline-flex items-center justify-center rounded-xl border border-[#DCE8E6] p-2 text-[#4A585D] hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#DCE8E6] bg-[#EFF9F7]/65 text-xs font-semibold uppercase tracking-wider text-[#054E41]">
                    <tr>
                      <th className="px-5 py-3.5">Reference</th>
                      <th className="px-5 py-3.5">Candidate</th>
                      <th className="px-5 py-3.5">Role & Portfolio</th>
                      <th className="px-5 py-3.5">Channel</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE8E6]">
                    {dashboard.careers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#4A585D]">
                          No job applications recorded yet. Submissions from Careers appear here.
                        </td>
                      </tr>
                    ) : (
                      dashboard.careers.map((item) => (
                        <tr key={item._id} className="hover:bg-[#F7FAFA]">
                          <td className="px-5 py-4 align-top whitespace-nowrap">
                            <span className="font-heading font-bold text-[#008B74]">
                              {item.referenceId}
                            </span>
                            <p className="mt-1 text-xs text-[#4A585D]">
                              {new Date(item.createdAt).toLocaleDateString('en-IN')}
                            </p>
                          </td>
                          <td className="px-5 py-4 align-top">
                            <p className="font-semibold text-[#12171A]">{item.fullName}</p>
                            <p className="mt-1 text-xs text-[#4A585D]">{item.email}</p>
                            <p className="text-xs text-[#4A585D]">{item.phone}</p>
                          </td>
                          <td className="px-5 py-4 align-top max-w-md">
                            <p className="font-medium text-[#12171A]">{item.role}</p>
                            {item.portfolioUrl && (
                              <a
                                href={item.portfolioUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-0.5 inline-block text-xs font-medium text-[#008B74] hover:underline break-all"
                              >
                                {item.portfolioUrl}
                              </a>
                            )}
                            {item.coverNote && (
                              <p className="mt-1.5 text-xs text-[#4A585D] whitespace-pre-line">
                                {item.coverNote}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4 align-top text-xs text-[#4A585D] whitespace-nowrap">
                            {item.preferredChannel || 'Direct Portal'}
                          </td>
                          <td className="px-5 py-4 align-top">
                            <select
                              aria-label={`Status for ${item.referenceId}`}
                              value={item.status}
                              onChange={(e) => handleCareerStatusChange(item._id, e.target.value)}
                              className="rounded-xl border border-[#DCE8E6] bg-white px-3 py-1.5 text-xs font-semibold text-[#12171A] focus:border-[#008B74] focus:outline-none"
                            >
                              {CAREER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-4 align-top text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteCareer(item._id, item.referenceId)}
                              aria-label={`Delete ${item.referenceId}`}
                              className="inline-flex items-center justify-center rounded-xl border border-[#DCE8E6] p-2 text-[#4A585D] hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
