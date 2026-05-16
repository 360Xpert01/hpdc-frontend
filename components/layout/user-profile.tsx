"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { logger } from "@/logger/logger";
import { useAuth } from "@/hooks/use-auth";
import { useAppDispatch } from "@/redux/store";
import { logoutUser } from "@/redux/slices/login-slice";
import { cn } from "@/lib/tailwindUtils/utils";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserIcon, SettingsIcon, HelpIcon, LogoutIcon } from "@/lib/icons/icons";

interface UserProfileProps {
  className?: string;
}

const getUserInitials = (name?: string, email?: string): string => {
  if (name) {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  }
  if (email) return email.substring(0, 2).toUpperCase();
  return "U";
};

export function UserProfile({ className }: UserProfileProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const t = useTranslations("layout.profile");
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return null;

  const anyUser = user as any;
  const userInitials = getUserInitials(
    anyUser?.name ?? anyUser?.company_name,
    anyUser?.email
  );

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await dispatch(logoutUser()).unwrap();
      logger.info({ email: (user as any)?.email }, "User logged out");
      router.push("/login");
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "Logout failed"
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleProfileClick = () => router.push("/dashboard");
  const handleSettingsClick = () => router.push("/dashboard");
  const handleHelpClick = () => router.push("/about");

  return (
    <div className={cn("inline-flex items-center", className)}>
      <DropdownMenu>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "relative rounded-full transition-all duration-200 ease-in-out",
                    "hover:ring-2 hover:ring-primary/20 hover:ring-offset-2 hover:ring-offset-background",
                    "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 focus:ring-offset-background",
                    "active:scale-95",
                    className
                  )}
                  aria-label={t("clickForOptions")}
                >
                  <Avatar className="h-9 w-9 border-2 border-border/50 shadow-sm">
                    {anyUser?.avatar && (
                      <AvatarImage
                        src={anyUser.avatar}
                        alt={anyUser.name ?? anyUser.email ?? "User avatar"}
                        className="object-cover"
                      />
                    )}
                    <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-slate-700 to-slate-600 text-white dark:from-slate-600 dark:to-slate-500 border-0">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
            </TooltipTrigger>

            <TooltipContent side="bottom" align="center">
              <p className="text-sm">
                {anyUser?.name ?? anyUser?.email} • {t("clickForOptions")}
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <DropdownMenuContent className="w-64 p-2" align="end" forceMount>
          <DropdownMenuLabel className="font-normal p-3 pb-2">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10 border border-border/50">
                {anyUser?.avatar && (
                  <AvatarImage
                    src={anyUser.avatar}
                    alt={anyUser.name ?? anyUser.email ?? "User avatar"}
                    className="object-cover"
                  />
                )}
                <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-slate-700 to-slate-600 text-white dark:from-slate-600 dark:to-slate-500">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col space-y-1 flex-1 min-w-0">
                <p className="text-sm font-medium leading-none truncate">
                  {anyUser?.name ?? anyUser?.company_name ?? "User"}
                </p>
                <p className="text-xs leading-none text-muted-foreground truncate">
                  {anyUser?.email}
                </p>
              </div>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleProfileClick}
            className="cursor-pointer rounded-md mx-1 py-2.5 px-3 transition-colors hover:bg-accent/50"
          >
            <UserIcon className="mr-3 h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{t("profile")}</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={handleSettingsClick}
            className="cursor-pointer rounded-md mx-1 py-2.5 px-3 transition-colors hover:bg-accent/50"
          >
            <SettingsIcon className="mr-3 h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{t("settings")}</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={handleHelpClick}
            className="cursor-pointer rounded-md mx-1 py-2.5 px-3 transition-colors hover:bg-accent/50"
          >
            <HelpIcon className="mr-3 h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{t("help")}</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="my-2" />

          <DropdownMenuItem
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="cursor-pointer rounded-md mx-1 py-2.5 px-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 focus:text-red-700 focus:bg-red-50 dark:focus:bg-red-900/20 transition-colors"
          >
            <LogoutIcon className="mr-3 h-4 w-4" />
            <span className="font-medium">{isLoggingOut ? t("loggingOut") : t("logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default UserProfile;
