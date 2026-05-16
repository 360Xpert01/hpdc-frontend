"use client";

import { useEffect } from "react";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { AdminTabs } from "./admin-tabs";

interface Props {
  title: string;
}

export function AdminPageClient({ title }: Props) {
  const { setLayoutType } = useLayout();

  useEffect(() => {
    setLayoutType("dashboard");
  }, [setLayoutType]);

  return (
    <DynamicLayout>
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">{title}</h1>
          <p className="text-muted-foreground mt-1">HPDC ESG Certificate Platform</p>
        </div>
        <AdminTabs />
      </div>
    </DynamicLayout>
  );
}
