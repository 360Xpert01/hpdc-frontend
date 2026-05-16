import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button/button";
import { AlertCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("common");

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
      <Card className="max-w-md w-full text-center shadow-xl border-border">
        <CardContent className="py-12 space-y-6">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto bg-destructive/10">
            <AlertCircle className="w-10 h-10 text-destructive" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-primary mb-2">404</h1>
            <h2 className="text-xl font-bold text-foreground mb-3">{t("notFound")}</h2>
            <p className="text-muted-foreground text-sm">{t("notFoundDesc")}</p>
          </div>
          <Link href="/">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              {t("backHome")}
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
