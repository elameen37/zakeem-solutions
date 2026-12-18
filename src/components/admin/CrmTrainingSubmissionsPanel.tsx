import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, ExternalLink, Loader2 } from "lucide-react";
import {
  TRAINING_CRM_CONTACT_ROLE_LABELS,
  TrainingApplicationRecord,
} from "@/types/training";
import { getTrainingApplicationsForCrmContext } from "@/lib/trainingService";

interface CrmTrainingSubmissionsPanelProps {
  organizationId?: string;
  contactId?: string;
}

/**
 * Displays associated IT Training submissions inside authorized CRM
 * Organization and Contact detail drawers.
 */
export const CrmTrainingSubmissionsPanel: React.FC<CrmTrainingSubmissionsPanelProps> = ({
  organizationId,
  contactId,
}) => {
  const [applications, setApplications] = useState<TrainingApplicationRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!organizationId && !contactId) {
      setApplications([]);
      return;
    }

    let mounted = true;
    setIsLoading(true);
    getTrainingApplicationsForCrmContext({ organizationId, contactId })
      .then((res) => {
        if (mounted && res.success) {
          setApplications(res.data);
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [organizationId, contactId]);

  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#081c38]/40 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <GraduationCap className="w-4 h-4 text-[#e57804]" />
          <span>Associated IT Training Submissions</span>
        </div>
        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
          {applications.length} linked
        </span>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 py-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e57804]" />
          <span>Loading training submissions...</span>
        </div>
      ) : applications.length === 0 ? (
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 italic">
          No IT Training submissions linked yet.
        </p>
      ) : (
        <div className="space-y-2">
          {applications.map((app) => (
            <div
              key={app.applicationReference}
              className="p-3 rounded-lg bg-white dark:bg-[#06152b] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                  <span>{app.applicationReference}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] uppercase bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                    {app.status.replace("_", " ")}
                  </span>
                  {app.crmContactRole && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-purple-500/15 text-purple-700 dark:text-purple-300">
                      {TRAINING_CRM_CONTACT_ROLE_LABELS[app.crmContactRole]}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                  {app.course} • {app.trainingMode === "onsite" ? "Onsite" : "Online"}
                  {app.studentId ? ` • ID: ${app.studentId}` : ""}
                </div>
              </div>
              <Link
                to={`/admin/training?ref=${encodeURIComponent(app.applicationReference)}`}
                className="inline-flex items-center gap-1 text-[11px] text-[#e57804] hover:underline shrink-0"
              >
                <span>Open</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
