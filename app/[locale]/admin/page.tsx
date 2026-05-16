import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decodeJwt } from "jose";
import { getTranslations } from "next-intl/server";
import { AdminPageClient } from "./components/admin-page-client";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function AdminPage({ params }: Props) {
  const { locale } = await params;

  // Defense-in-depth: proxy.ts should have caught non-admins, but re-check here.
  const cookieStore = await cookies();
  const authToken = cookieStore.get("auth_token");

  if (!authToken?.value) {
    redirect(`/${locale}/login`);
  }

  try {
    const claims = decodeJwt(authToken.value);
    if (claims.role !== "admin") {
      redirect(`/${locale}/dashboard`);
    }
  } catch {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations({ locale, namespace: "admin" });
  const title = t("title");

  return <AdminPageClient title={title} />;
}
