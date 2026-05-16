"use client";

import { useTranslations } from "next-intl";
import {
  Send,
  ClipboardList,
  Clock,
  Search,
  CheckCircle2,
  Award,
  XCircle,
} from "lucide-react";
import type { ApplicationStage } from "@/types/application";

const STAGES: {
  key: ApplicationStage;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "submitted", icon: Send },
  { key: "under_review", icon: ClipboardList },
  { key: "assessment_scheduled", icon: Clock },
  { key: "assessment_done", icon: Search },
  { key: "approved", icon: CheckCircle2 },
  { key: "certificate_issued", icon: Award },
];

const STAGE_IDX: Record<string, number> = Object.fromEntries(
  STAGES.map((s, i) => [s.key, i])
);

interface StageTrackerProps {
  stage: ApplicationStage;
  stageNotes?: string | null;
}

export function StageTracker({ stage, stageNotes }: StageTrackerProps) {
  const t = useTranslations("dashboard.stage");
  const st = useTranslations("dashboard.stageTracker");
  const currentIdx = STAGE_IDX[stage] ?? -1;
  const isRejected = stage === "rejected";

  if (isRejected) {
    return (
      <div className="p-6 rounded-2xl border-2 border-destructive/30 bg-destructive/5 text-center">
        <XCircle className="w-12 h-12 text-destructive mx-auto mb-3" />
        <p className="text-lg font-bold text-destructive">{t("rejected")}</p>
        <p className="text-sm text-muted-foreground mt-1">
          {t("rejected")}
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-start justify-between gap-1">
        {STAGES.map((s, i) => {
          const Icon = s.icon;
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <div
              key={s.key}
              className="flex-1 flex flex-col items-center gap-2 relative"
            >
              {i < STAGES.length - 1 && (
                <div
                  className={`absolute top-5 start-1/2 w-full h-0.5 transition-all duration-500 ${
                    done ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
              <div
                className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  done
                    ? "bg-primary border-primary text-primary-foreground"
                    : active
                      ? "bg-background border-primary text-primary shadow-lg ring-4 ring-primary/10"
                      : "bg-background border-border text-muted-foreground"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span
                className={`text-[10px] md:text-xs font-medium text-center leading-tight px-1 ${
                  active
                    ? "text-primary font-bold"
                    : done
                      ? "text-primary"
                      : "text-muted-foreground"
                }`}
              >
                {t(s.key as any)}
              </span>
            </div>
          );
        })}
      </div>

      {stageNotes && (
        <div className="mt-4 rounded-md border border-border bg-muted/40 p-3">
          <p className="text-xs font-medium text-muted-foreground">{st("stageNotesLabel")}</p>
          <p className="mt-1 text-sm text-foreground whitespace-pre-wrap">{stageNotes}</p>
        </div>
      )}
    </div>
  );
}

export function getStageBadgeClass(stage: ApplicationStage): string {
  const map: Record<ApplicationStage, string> = {
    submitted:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    under_review:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    assessment_scheduled:
      "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    assessment_done:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
    approved:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    certificate_issued:
      "bg-emerald-100 text-emerald-800 font-bold dark:bg-emerald-900/30 dark:text-emerald-300",
    rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  };
  return map[stage] ?? "bg-muted text-muted-foreground";
}
