import {
  Award,
  BookOpen,
  Building2,
  ChartColumn,
  ClipboardCheck,
  Compass,
  GraduationCap,
  House,
  Mail,
  MessageCircleQuestionMark,
  LayoutDashboard,
  ScrollText,
  Settings,
  Sparkles,
  UserRoundCheck,
  Users,
  UsersRound,
} from "lucide-react";

import type { NavItem } from "@/components/navigation/nav-types";
import type { Role } from "@/lib/auth/role-guards";

/** Every role has settings. The sidebar keeps them at the bottom, above the person's own details. */
export const getSettingsItem = (role: Role): NavItem => ({
  label: "Settings",
  href: role === "tenant_admin" ? "/admin/settings" : "/settings",
  icon: Settings,
});

export const ROLE_NAVIGATION: Record<Role, readonly NavItem[]> = {
  platform_admin: [
    { label: "Overview", href: "/admin/overview", icon: LayoutDashboard },
    { label: "Organizations", shortLabel: "Customers", href: "/organizations", icon: Building2, group: "Customers" },
    { label: "Audit log", shortLabel: "Audit", href: "/audit", icon: ScrollText, group: "Platform" },
    { label: "Email log", shortLabel: "Emails", href: "/email-log", icon: Mail, group: "Platform" },
  ],
  tenant_admin: [
    { label: "Overview", href: "/admin/overview", icon: LayoutDashboard },
    { label: "Assign Course", shortLabel: "Assign", href: "/admin/enrollments", icon: UserRoundCheck, group: "Training" },
    { label: "Completion report", shortLabel: "Report", href: "/admin/analytics", icon: ChartColumn, group: "Training" },
    { label: "Certificate templates", shortLabel: "Certificates", href: "/certificate-templates", icon: Award, group: "Training" },
    { label: "People", href: "/admin/people", icon: Users, group: "Organization" },
    { label: "Audit log", href: "/audit", icon: ScrollText, group: "Organization" },
    { label: "Email log", shortLabel: "Emails", href: "/email-log", icon: Mail, group: "Organization" },
  ],
  author: [
    { label: "Courses", href: "/courses", icon: BookOpen, related: ["/editor"], group: "Create" },
    { label: "AI Studio", href: "/ai-studio", icon: Sparkles, group: "Create" },
  ],
  reviewer: [
    { label: "Dashboard", href: "/review-dashboard", icon: LayoutDashboard },
    { label: "Review queue", shortLabel: "Review", href: "/review", icon: ClipboardCheck, group: "Review" },
    { label: "Courses", href: "/courses", icon: BookOpen, group: "Review" },
  ],
  manager: [
    { label: "Team dashboard", shortLabel: "Team", href: "/reports", icon: LayoutDashboard, group: "Team" },
    { label: "Cohorts", href: "/cohorts", icon: UsersRound, group: "Team" },
    { label: "Queries", href: "/queries", icon: MessageCircleQuestionMark, group: "Team" },
    { label: "Certificate templates", shortLabel: "Certificates", href: "/certificate-templates", icon: Award, group: "Team" },
  ],
  learner: [
    { label: "Home", href: "/home", icon: House },
    { label: "My learning", shortLabel: "Learning", href: "/my-learning", icon: GraduationCap, related: ["/player", "/quiz"], group: "Learn" },
    { label: "Catalog", href: "/catalog", icon: Compass, group: "Learn" },
    { label: "Queries", href: "/my-queries", icon: MessageCircleQuestionMark, group: "Learn" },
    { label: "Certificates", href: "/certificates", icon: Award, group: "Achievements" },
  ],
};
