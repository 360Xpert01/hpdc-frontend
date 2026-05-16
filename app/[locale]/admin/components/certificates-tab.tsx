"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  FileText,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { useCertificateList, useCertificateStats, useUpdateCertificate } from "@/hooks/queries/use-certificates";
import { CertificateCreateDialog } from "./certificate-create-dialog";
import type { Certificate } from "@/types/certificate";

type CertStatus = "valid" | "expired" | "suspended";

function StatusBadge({ status }: { status: string }) {
  if (status === "valid") {
    return <Badge className="bg-primary text-primary-foreground hover:bg-primary/90">Valid</Badge>;
  }
  if (status === "expired") {
    return <Badge variant="destructive">Expired</Badge>;
  }
  if (status === "suspended") {
    return <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary/90">Suspended</Badge>;
  }
  return <Badge variant="outline">{status}</Badge>;
}

function StatusSelectCell({ cert }: { cert: Certificate }) {
  const [pending, setPending] = useState(false);
  const updateCert = useUpdateCertificate(cert.certificateId);

  const handleChange = (newStatus: CertStatus) => {
    if (newStatus === cert.status) return;
    setPending(true);
    updateCert.mutate(
      { status: newStatus },
      {
        onSuccess: () => {
          toast.success(`Status updated to "${newStatus}"`);
        },
        onError: (err) => {
          toast.error(err.message || "Error updating status");
        },
        onSettled: () => setPending(false),
      }
    );
  };

  return (
    <Select
      value={cert.status}
      onValueChange={(val) => handleChange(val as CertStatus)}
      disabled={pending}
    >
      <SelectTrigger className="h-8 w-32 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="valid">Valid</SelectItem>
        <SelectItem value="expired">Expired</SelectItem>
        <SelectItem value="suspended">Suspended</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function CertificatesTab() {
  const t = useTranslations("admin");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  const { data: statsData, isLoading: statsLoading } = useCertificateStats();
  const { data: certsData, isLoading: certsLoading, refetch } = useCertificateList({
    page,
    limit: 20,
    q: debouncedSearch || undefined,
  });

  const certs = certsData?.data ?? [];
  const pagination = certsData?.pagination;

  return (
    <div className="space-y-6">
      {/* Stat tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <FileText className="w-4 h-4" />
              {t("certificates.stats.total")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "—" : statsData?.total ?? 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              {t("certificates.stats.valid")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {statsLoading ? "—" : statsData?.valid ?? 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-destructive flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              {t("certificates.stats.expired")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {statsLoading ? "—" : statsData?.expired ?? 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-secondary flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              {t("certificates.stats.suspended")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">
              {statsLoading ? "—" : statsData?.suspended ?? 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <CardTitle>{t("certificates.title")}</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative w-60">
                <Search className="w-4 h-4 absolute start-3 top-2.5 text-muted-foreground" />
                <Input
                  placeholder={t("certificates.search")}
                  className="ps-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <CertificateCreateDialog existingCerts={certs} onCreated={() => refetch()}>
                <Button size="sm">
                  <Plus className="w-4 h-4 me-1.5" />
                  {t("certificates.newCert")}
                </Button>
              </CertificateCreateDialog>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {certsLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading…</div>
          ) : certs.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              {t("certificates.noResults")}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("certificates.table.certId")}</TableHead>
                  <TableHead>{t("certificates.table.company")}</TableHead>
                  <TableHead>{t("certificates.table.status")}</TableHead>
                  <TableHead>{t("certificates.table.issued")}</TableHead>
                  <TableHead>{t("certificates.table.expiry")}</TableHead>
                  <TableHead className="text-end">{t("certificates.table.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {certs.map((cert) => (
                  <TableRow key={cert.id}>
                    <TableCell className="font-mono font-medium text-xs">
                      {cert.certificateId}
                    </TableCell>
                    <TableCell>{cert.companyName}</TableCell>
                    <TableCell>
                      <StatusBadge status={cert.status} />
                    </TableCell>
                    <TableCell className="text-sm">{cert.issueDate}</TableCell>
                    <TableCell className="text-sm">{cert.expiryDate}</TableCell>
                    <TableCell className="text-end">
                      <StatusSelectCell cert={cert} />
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
