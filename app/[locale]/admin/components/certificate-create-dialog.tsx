"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateCertificate } from "@/hooks/queries/use-certificates";
import type { Certificate } from "@/types/certificate";

const createCertSchema = z.object({
  company_name: z.string().min(1),
  site_name: z.string().min(1),
  location: z.string().min(1),
  issue_date: z.string().min(1),
  expiry_date: z.string().min(1),
  certification_body: z.string().min(1),
  scope_statement: z.string().min(1),
  verification_message: z.string().min(1),
  company_user_id: z.string().optional(),
});

type FormValues = z.infer<typeof createCertSchema>;

interface Props {
  existingCerts: Certificate[];
  onCreated: () => void;
  children: React.ReactNode;
}

function generateCertId(existing: Certificate[]): string {
  const year = new Date().getFullYear();
  const prefix = `HPDC-ESG-${year}-`;
  let maxNum = 0;
  for (const c of existing) {
    if (c.certificateId.startsWith(prefix)) {
      const num = parseInt(c.certificateId.slice(prefix.length), 10);
      if (!isNaN(num) && num > maxNum) maxNum = num;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, "0")}`;
}

export function CertificateCreateDialog({ existingCerts, onCreated, children }: Props) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("admin");
  const createCert = useCreateCertificate();

  const form = useForm<FormValues>({
    resolver: zodResolver(createCertSchema),
    defaultValues: {
      company_name: "",
      site_name: "",
      location: "",
      issue_date: new Date().toISOString().split("T")[0],
      expiry_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
        .toISOString()
        .split("T")[0],
      certification_body: "HPDC",
      scope_statement: "Environmental, Social, and Governance compliance according to HPDC framework.",
      verification_message: "This certificate is officially verified by HPDC.",
      company_user_id: "",
    },
  });

  const [previewId, setPreviewId] = useState<string>("");

  const handleOpenChange = (val: boolean) => {
    setOpen(val);
    if (val) {
      setPreviewId(generateCertId(existingCerts));
    }
  };

  const onSubmit = (values: FormValues) => {
    const company_user_id =
      values.company_user_id && values.company_user_id.trim() !== ""
        ? parseInt(values.company_user_id, 10)
        : null;

    createCert.mutate(
      {
        ...values,
        status: "valid",
        company_user_id: isNaN(company_user_id as number) ? null : company_user_id,
      },
      {
        onSuccess: (cert) => {
          toast.success(`${t("certificates.dialog.submit")} — ${cert.certificateId}`);
          setOpen(false);
          form.reset();
          onCreated();
        },
        onError: (err) => {
          toast.error(err.message || "Error creating certificate");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("certificates.dialog.title")}</DialogTitle>
        </DialogHeader>

        {/* Generated cert-id preview (read-only; BE generates the real one) */}
        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
          <span className="text-sm text-muted-foreground shrink-0">{t("certificates.dialog.certId")}:</span>
          <code className="flex-1 font-mono text-sm text-foreground">{previewId}</code>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => setPreviewId(generateCertId(existingCerts))}
            title={t("certificates.dialog.generate")}
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="company_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("certificates.dialog.companyName")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="site_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("certificates.dialog.siteName")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("certificates.dialog.location")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="certification_body"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("certificates.dialog.certBody")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="issue_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("certificates.dialog.issueDate")}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expiry_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("certificates.dialog.expiryDate")}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company_user_id"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>{t("certificates.dialog.companyUserId")}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="123"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="verification_message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("certificates.dialog.verificationMsg")}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="scope_statement"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("certificates.dialog.scope")}</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                {t("certificates.dialog.cancel")}
              </Button>
              <Button type="submit" disabled={createCert.isPending}>
                {createCert.isPending ? "..." : t("certificates.dialog.submit")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
