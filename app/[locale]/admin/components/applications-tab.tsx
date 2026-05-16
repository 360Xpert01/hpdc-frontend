"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  useAdminApplicationsList,
  useUpdateApplicationStage,
} from "@/hooks/queries/use-admin-applications";
import type { Application, ApplicationStage } from "@/types/application";

// ─── Stage logic ─────────────────────────────────────────────────────────────

const STAGE_ORDER: ApplicationStage[] = [
  "submitted",
  "under_review",
  "assessment_scheduled",
  "assessment_done",
  "approved",
  "certificate_issued",
];
const TERMINAL: ApplicationStage[] = ["certificate_issued", "rejected"];

function allowedNextStages(currentStage: ApplicationStage): ApplicationStage[] {
  if (TERMINAL.includes(currentStage)) return [];
  const idx = STAGE_ORDER.indexOf(currentStage);
  const forward =
    idx >= 0 && idx + 1 < STAGE_ORDER.length ? [STAGE_ORDER[idx + 1]] : [];
  return [...forward, "rejected"];
}

// ─── Stage badge ─────────────────────────────────────────────────────────────

function StageBadge({ stage }: { stage: ApplicationStage }) {
  const colors: Record<ApplicationStage, string> = {
    submitted: "bg-muted text-muted-foreground",
    under_review: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    assessment_scheduled: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    assessment_done: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
    approved: "bg-primary/15 text-primary",
    certificate_issued: "bg-primary/20 text-primary font-semibold",
    rejected: "bg-destructive/15 text-destructive",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[stage] ?? ""}`}
    >
      {stage.replace(/_/g, " ")}
    </span>
  );
}

// ─── Advance-stage dialog per row ─────────────────────────────────────────────

function AdvanceStageDialog({ application }: { application: Application }) {
  const t = useTranslations("admin");
  const [open, setOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState<ApplicationStage | "">("");
  const [notes, setNotes] = useState("");
  const updateStage = useUpdateApplicationStage();

  const next = allowedNextStages(application.stage);
  if (next.length === 0) return null;

  const handleSubmit = () => {
    if (!selectedStage) return;
    updateStage.mutate(
      {
        applicationId: application.id,
        payload: { stage: selectedStage, stageNotes: notes || undefined },
      },
      {
        onSuccess: () => {
          toast.success(`Stage updated to "${selectedStage}"`);
          setOpen(false);
          setSelectedStage("");
          setNotes("");
        },
        onError: (err) => {
          toast.error(err.message || "Error updating stage");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {t("applications.advanceStage")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("applications.advanceStage")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="text-sm text-muted-foreground">
            {application.application_number} — {application.company_name}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Next Stage</label>
            <Select
              value={selectedStage}
              onValueChange={(v) => setSelectedStage(v as ApplicationStage)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select next stage…" />
              </SelectTrigger>
              <SelectContent>
                {next.map((s) => (
                  <SelectItem key={s} value={s}>
                    {t(`applications.stages.${s}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">{t("applications.stageNotes")}</label>
            <Textarea
              rows={3}
              placeholder={t("applications.stageNotesPlaceholder")}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={!selectedStage || updateStage.isPending}
              onClick={handleSubmit}
            >
              {t("applications.updateStage")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── ApplicationsTab ──────────────────────────────────────────────────────────

const ALL_STAGES: ApplicationStage[] = [
  "submitted",
  "under_review",
  "assessment_scheduled",
  "assessment_done",
  "approved",
  "certificate_issued",
  "rejected",
];

export function ApplicationsTab() {
  const t = useTranslations("admin");
  const [stageFilter, setStageFilter] = useState<ApplicationStage | "all">("all");
  const [page, setPage] = useState(1);

  const { data: appsData, isLoading } = useAdminApplicationsList({
    page,
    limit: 20,
    stage: stageFilter === "all" ? undefined : stageFilter,
  });

  const applications = appsData?.data ?? [];
  const pagination = appsData?.pagination;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <CardTitle>{t("applications.title")}</CardTitle>
            <div className="w-52">
              <Select
                value={stageFilter}
                onValueChange={(v) => {
                  setStageFilter(v as ApplicationStage | "all");
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("applications.filterStage")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("applications.allStages")}</SelectItem>
                  {ALL_STAGES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {t(`applications.stages.${s}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading…</div>
          ) : applications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              {t("applications.noResults")}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("applications.table.appNumber")}</TableHead>
                  <TableHead>{t("applications.table.company")}</TableHead>
                  <TableHead>{t("applications.table.contact")}</TableHead>
                  <TableHead>{t("applications.table.stage")}</TableHead>
                  <TableHead>{t("applications.table.submitted")}</TableHead>
                  <TableHead className="text-end">{t("applications.table.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-mono font-medium text-xs">
                      {app.application_number}
                    </TableCell>
                    <TableCell>{app.company_name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {app.contact_name}
                    </TableCell>
                    <TableCell>
                      <StageBadge stage={app.stage} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {app.created_at ? app.created_at.slice(0, 10) : "—"}
                    </TableCell>
                    <TableCell className="text-end">
                      <AdvanceStageDialog application={app} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 p-4 border-t">
              <span className="text-sm text-muted-foreground me-2">
                {page} / {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
