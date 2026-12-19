import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquarePlus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Mail,
  Trash2,
  ExternalLink,
  Info,
} from "lucide-react";
import { SEO } from "@/components/seo/SEO";
import { AdminNav } from "@/components/admin/AdminNav";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  FEEDBACK_CATEGORIES,
  WebsiteFeedbackRecord,
  FeedbackDeliveryStatus,
  fetchAdminFeedbackSubmissions,
  deleteAdminFeedbackSubmission,
} from "@/lib/feedbackService";
import { cn } from "@/lib/utils";

const STATUS_BADGE_MAP: Record<
  FeedbackDeliveryStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  delivered: {
    label: "Delivered",
    className:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  partial: {
    label: "Partial",
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
    icon: <AlertTriangle className="w-3 h-3" />,
  },
  queued: {
    label: "Queued",
    className:
      "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30",
    icon: <Clock className="w-3 h-3" />,
  },
  failed: {
    label: "Failed",
    className:
      "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
    icon: <XCircle className="w-3 h-3" />,
  },
};

export const AdminFeedbackPage: React.FC = () => {
  const [records, setRecords] = useState<WebsiteFeedbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAdminFeedbackSubmissions();
    if (res.error) {
      setError(res.error);
    } else {
      setRecords(res.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleDelete = async (record: WebsiteFeedbackRecord) => {
    const confirmed = window.confirm(
      `Remove feedback delivery log ${record.referenceId}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(record.id);
    const res = await deleteAdminFeedbackSubmission(record.id);
    if (res.success) {
      setRecords((prev) => prev.filter((item) => item.id !== record.id));
    } else if (res.error) {
      setError(res.error);
    }
    setDeletingId(null);
  };

  const stats = useMemo(() => {
    const total = records.length;
    const delivered = records.filter((r) => r.deliveryStatus === "delivered").length;
    const partialOrQueued = records.filter(
      (r) => r.deliveryStatus === "partial" || r.deliveryStatus === "queued"
    ).length;
    const failed = records.filter((r) => r.deliveryStatus === "failed").length;
    return { total, delivered, partialOrQueued, failed };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (categoryFilter !== "all" && rec.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "all" && rec.deliveryStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.referenceId.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q) ||
        (rec.pageContext || "").toLowerCase().includes(q) ||
        (rec.errorSummary || "").toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, categoryFilter, statusFilter]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#030d1c] py-8 px-4 sm:px-6 lg:px-8">
      <SEO title="Website Feedback | Zakeem Solutions Admin" noindex={true} />

      <div className="max-w-7xl mx-auto space-y-6">
        <AdminNav activeDesk="feedback" />

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#e57804]/10 border border-[#e57804]/20 text-[#e57804]">
                <MessageSquarePlus className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono uppercase tracking-widest text-[#e57804] font-semibold">
                Visitor Experience & Telemetry
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Website Feedback Desk
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Monitor public website feedback submissions, category trends, and transactional email delivery status.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={loadFeedback}
              disabled={loading}
              leftIcon={<RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Privacy & Delivery Context Notice */}
        <div className="rounded-2xl border border-sky-500/25 bg-sky-500/5 dark:bg-sky-500/10 p-4 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Full visitor feedback messages and reply addresses are delivered directly to{" "}
            <strong className="text-slate-900 dark:text-white">info@zakeemsolutions.com</strong>.
            This desk tracks privacy-safe submission references, categories, page context, and email delivery confirmations.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#06152b]/70 p-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Submissions
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#06152b]/70 p-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Delivered
            </p>
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              {stats.delivered}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#06152b]/70 p-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Partial / Queued
            </p>
            <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
              {stats.partialOrQueued}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#06152b]/70 p-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Failed
            </p>
            <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
              {stats.failed}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#06152b]/70 p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference ID, category, page route, or status notes..."
              aria-label="Search feedback records"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
          >
            <option value="all">All Categories</option>
            {FEEDBACK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by delivery status"
            className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#081c38] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#e57804]"
          >
            <option value="all">All Delivery Statuses</option>
            <option value="delivered">Delivered</option>
            <option value="partial">Partial</option>
            <option value="queued">Queued</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between gap-3"
          >
            <span>{error}</span>
            <Button variant="ghost" size="sm" onClick={loadFeedback}>
              Retry
            </Button>
          </div>
        )}

        {/* Submissions Table */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#06152b]/70 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs font-mono text-slate-500 dark:text-slate-400">
              Loading website feedback submissions...
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <MessageSquarePlus className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {records.length === 0
                  ? "No feedback submissions recorded yet"
                  : "No submissions match your current filters"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {records.length === 0
                  ? "When visitors submit feedback through the floating website widget, delivery metadata will appear here automatically."
                  : "Try clearing your search query or switching the category/status filter."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#081c38]/80 text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-4">Reference</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Page Context</th>
                    <th className="py-3.5 px-4">Delivery</th>
                    <th className="py-3.5 px-4">Email Checks</th>
                    <th className="py-3.5 px-4">Submitted</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 text-xs">
                  {filteredRecords.map((rec) => {
                    const badge =
                      STATUS_BADGE_MAP[rec.deliveryStatus] || STATUS_BADGE_MAP.queued;
                    return (
                      <tr
                        key={rec.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          {rec.referenceId}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge
                            variant="outline"
                            className="border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200"
                          >
                            {rec.category}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono">
                          {rec.pageContext ? (
                            <span className="inline-flex items-center gap-1">
                              <span>{rec.pageContext}</span>
                              {rec.pageContext.startsWith("/") && (
                                <a
                                  href={rec.pageContext}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Open ${rec.pageContext}`}
                                  className="text-slate-400 hover:text-[#e57804]"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border",
                              badge.className
                            )}
                          >
                            {badge.icon}
                            <span>{badge.label}</span>
                          </span>
                          {rec.errorSummary && (
                            <p className="text-[11px] text-rose-500 dark:text-rose-400 mt-1 max-w-xs truncate" title={rec.errorSummary}>
                              {rec.errorSummary}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3 text-[11px]">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1",
                                rec.internalDelivered
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-slate-400"
                              )}
                              title="Internal delivery to info@zakeemsolutions.com"
                            >
                              <Mail className="w-3 h-3" />
                              <span>Team: {rec.internalDelivered ? "Yes" : "No"}</span>
                            </span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1",
                                rec.acknowledgementDelivered
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-slate-400"
                              )}
                              title="Automatic acknowledgement to sender"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Ack: {rec.acknowledgementDelivered ? "Yes" : "No"}</span>
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono">
                          {new Date(rec.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleDelete(rec)}
                            disabled={deletingId === rec.id}
                            aria-label={`Delete feedback log ${rec.referenceId}`}
                            className="p-2 min-w-[36px] min-h-[36px] rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminFeedbackPage;
