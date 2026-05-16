"use client";

import { useTranslations } from "next-intl";
import { FileText, Users, ClipboardList } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CertificatesTab } from "./certificates-tab";
import { UsersTab } from "./users-tab";
import { ApplicationsTab } from "./applications-tab";

export function AdminTabs() {
  const t = useTranslations("admin");

  return (
    <Tabs defaultValue="certificates" className="space-y-6">
      <TabsList className="bg-muted/50 p-1">
        <TabsTrigger value="certificates" className="data-[state=active]:bg-background">
          <FileText className="w-4 h-4 me-2" />
          {t("tabs.certificates")}
        </TabsTrigger>
        <TabsTrigger value="users" className="data-[state=active]:bg-background">
          <Users className="w-4 h-4 me-2" />
          {t("tabs.users")}
        </TabsTrigger>
        <TabsTrigger value="applications" className="data-[state=active]:bg-background">
          <ClipboardList className="w-4 h-4 me-2" />
          {t("tabs.applications")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="certificates">
        <CertificatesTab />
      </TabsContent>
      <TabsContent value="users">
        <UsersTab />
      </TabsContent>
      <TabsContent value="applications">
        <ApplicationsTab />
      </TabsContent>
    </Tabs>
  );
}
