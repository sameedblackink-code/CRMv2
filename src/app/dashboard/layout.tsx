import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getWorkspaces } from "@/lib/actions/workspaces";

import { BrowserNotifications } from "@/components/notifications/browser-notifications";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
        redirect("/auth/signin");
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        // workspaceMemberships include is no longer needed as we will derive membership from the fetched workspaces
    });

    if (!user) {
        redirect("/auth/signin");
    }

    const workspaces = await getWorkspaces();
    const activeWorkspaceId = (user as any).activeWorkspaceId;

    // Find the user's role in the current active workspace by searching through the already fetched workspaces
    const currentWorkspace = workspaces.find((ws: any) => ws.id === activeWorkspaceId);
    const workspaceMembership = currentWorkspace?.members.find((m: any) => m.userId === user.id);

    // The "effective role" is the workspace-specific role, falling back to global role if not found
    const effectiveRole = workspaceMembership?.role || user.role;

    return (
        <div className="flex bg-background min-h-screen text-foreground selection:bg-primary/20">
            <BrowserNotifications />
            <Sidebar role={effectiveRole} workspaces={workspaces} activeWorkspaceId={activeWorkspaceId} />
            <main className="flex-1 md:ml-[260px] flex flex-col h-screen overflow-hidden">
                <TopBar user={{ name: user.name || "User", role: effectiveRole, email: user.email as string }} />

                <div className="flex-1 p-4 md:p-6 lg:p-10 overflow-y-auto flex flex-col">
                    <div className="max-w-[1600px] w-full mx-auto flex-1 pb-16">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
