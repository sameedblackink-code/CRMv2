"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Users,
    Briefcase,
    Building2,
    LayoutDashboard,
    Activity,
    Settings,
    ChevronDown,
    Building,
    BarChart2,
    ClipboardCheck,
    ArchiveX
} from "lucide-react";
import { cn } from "@/lib/utils";
import { switchWorkspace } from "@/lib/actions/workspaces";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const sidebarLinks = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Leads", href: "/dashboard/leads", icon: Users },
    { name: "Deals", href: "/dashboard/deals", icon: Briefcase },
    { name: "Onboarding", href: "/dashboard/onboarding", icon: ClipboardCheck },
    { name: "Lost Deals", href: "/dashboard/lost-deals", icon: ArchiveX },
    { name: "Organizations", href: "/dashboard/organizations", icon: Building2 },
    { name: "Performance", href: "/dashboard/performance", icon: BarChart2 },
    { name: "Activities", href: "/dashboard/activities", icon: Activity },
];

export function Sidebar({ role, workspaces = [], activeWorkspaceId }: { role?: string, workspaces?: any[], activeWorkspaceId?: string | null }) {
    const pathname = usePathname();

    const handleWorkspaceChange = async (id: string) => {
        const res = await switchWorkspace(id);
        if (res.success) {
            toast.success("Switched workspace");
            window.location.reload(); // Hard reload to clear all state
        } else {
            toast.error(res.error || "Failed to switch workspace");
        }
    };

    return (
        <aside className="w-[260px] border-r border-border bg-card flex flex-col h-screen fixed top-0 left-0 hidden md:flex z-50">
            <div className="h-16 flex items-center px-6 border-b border-border bg-card">
                <Link href="/dashboard" className="flex items-center gap-3 transition-opacity hover:opacity-80 group">
                    <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-[#006552] to-emerald-400 shadow-md shadow-emerald-500/20 overflow-hidden group-hover:shadow-emerald-500/40 transition-shadow duration-300">
                        <div className="absolute inset-0 bg-white/10 opacity-20 mix-blend-overlay"></div>
                        <svg className="w-4 h-4 text-white relative z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2L2 7l10 5 10-5-10-5Z" />
                            <path d="M2 17l10 5 10-5" />
                            <path d="M2 12l10 5 10-5" />
                        </svg>
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
                    </div>
                    <span className="text-xl font-bold tracking-tight text-foreground flex items-center">
                        Digi<span className="text-emerald-500">CRM</span>
                    </span>
                </Link>
            </div>

            <div className="flex-1 py-6 overflow-y-auto px-4 space-y-4">
                {workspaces.length > 0 && (
                    <div className="space-y-2 mb-6">
                        <div className="px-3 text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
                            Workspace
                        </div>
                        <Select value={activeWorkspaceId || ""} onValueChange={handleWorkspaceChange}>
                            <SelectTrigger className="w-full bg-muted/50 border-border hover:bg-muted/80 transition-colors">
                                <SelectValue placeholder="Select Workspace" />
                            </SelectTrigger>
                            <SelectContent>
                                {workspaces.map((ws: any) => (
                                    <SelectItem key={ws.id} value={ws.id}>
                                        <div className="flex items-center gap-2">
                                            <Building className="w-3.5 h-3.5 text-muted-foreground" />
                                            <span>{ws.name}</span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                <div>
                    <div className="mb-2 px-3 text-[11px] font-bold text-zinc-400 uppercase tracking-widest mt-4">
                        Main Menu
                    </div>
                    <nav className="space-y-1">
                        {sidebarLinks.map((link) => {
                            if (link.name === "Activities" && role === "REP") return null;

                            const Icon = link.icon;
                            const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/dashboard');

                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    prefetch={true}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group text-sm",
                                        isActive
                                            ? "bg-primary text-primary-foreground font-medium shadow-md shadow-primary/10"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
                                    )}
                                >
                                    <Icon className={cn("w-4 h-4 transition-colors", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground")} />
                                    <span>{link.name}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>

            <div className="p-4 border-t border-border bg-muted/30">
                <Link
                    href="/dashboard/settings"
                    prefetch={true}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors group"
                >
                    <Settings className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <span>Settings</span>
                </Link>
            </div>
        </aside>
    );
}

