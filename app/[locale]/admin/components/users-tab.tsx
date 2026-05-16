"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Search, Shield, ChevronLeft, ChevronRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { useAdminUsersList, useUpdateUserRole } from "@/hooks/queries/use-admin-users";
import { useAuth } from "@/hooks/use-auth";

export function UsersTab() {
  const t = useTranslations("admin");
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const updateRole = useUpdateUserRole();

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

  const { data: usersData, isLoading } = useAdminUsersList({
    page,
    limit: 20,
    q: debouncedSearch || undefined,
  });

  const users = usersData?.data ?? [];
  const pagination = usersData?.pagination;

  const handleRoleToggle = (userId: number, currentRole: "admin" | "company") => {
    const newRole = currentRole === "admin" ? "company" : "admin";
    updateRole.mutate(
      { userId, payload: { role: newRole } },
      {
        onSuccess: () => {
          toast.success(`Role updated to ${newRole}`);
        },
        onError: (err) => {
          toast.error(err.message || "Error updating role");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <CardTitle>{t("users.title")}</CardTitle>
            <div className="relative w-60">
              <Search className="w-4 h-4 absolute start-3 top-2.5 text-muted-foreground" />
              <Input
                placeholder={t("users.search")}
                className="ps-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading…</div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              {t("users.noResults")}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("users.table.email")}</TableHead>
                  <TableHead>{t("users.table.company")}</TableHead>
                  <TableHead>{t("users.table.role")}</TableHead>
                  <TableHead>{t("users.table.accountType")}</TableHead>
                  <TableHead>{t("users.table.joined")}</TableHead>
                  <TableHead className="text-end">{t("users.table.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => {
                  const isCurrentUser = currentUser?.id === u.id;
                  const isAdmin = u.role === "admin";
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.email}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {u.company_name ?? "—"}
                      </TableCell>
                      <TableCell>
                        {isAdmin ? (
                          <Badge className="bg-primary/15 text-primary border-primary/30 flex w-fit items-center gap-1">
                            <Shield className="w-3 h-3" />
                            Admin
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="capitalize">
                            {u.role}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm capitalize">
                        {u.account_type ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {u.created_at ? u.created_at.slice(0, 10) : "—"}
                      </TableCell>
                      <TableCell className="text-end">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isCurrentUser || updateRole.isPending}
                          onClick={() =>
                            handleRoleToggle(u.id, u.role as "admin" | "company")
                          }
                          title={
                            isCurrentUser ? "Cannot change your own role" : undefined
                          }
                        >
                          {isAdmin ? t("users.revokeAdmin") : t("users.promoteAdmin")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
