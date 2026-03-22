"use client";

import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InviteUserDialog } from "./invite-user-dialog";
import { deleteUser } from "@/lib/actions/users";
import { adminDisableUser2FA } from "@/lib/actions/2fa";
import { useSession } from "next-auth/react";
import { useConfirm } from "@/components/providers/confirm-dialog-provider";
import { Trash2, Loader2, UserCog, ShieldOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { UserWorkspacesDialog } from "./user-workspaces-dialog";

export function TeamManagement({ users, workspaces }: { users: any[], workspaces: any[] }) {
    const { data: session } = useSession();
    const { confirm } = useConfirm();
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const router = useRouter();

    const selectedUser = users.find(u => u.id === selectedUserId);

    const handleDeleteUser = async (userId: string) => {
        const isConfirmed = await confirm({
            title: "Delete User",
            description: "Are you sure you want to delete this user? This cannot be undone.",
            variant: "destructive",
            confirmText: "Delete"
        });
        if (!isConfirmed) return;
        
        setLoadingId(userId);
        const result = await deleteUser(userId);
        if (result.success) {
            router.refresh();
        } else {
            alert(result.error || "Failed to delete user");
        }
        setLoadingId(null);
    };

    const handleDisable2FA = async (userId: string, userName: string) => {
        const isConfirmed = await confirm({
            title: "Disable 2FA",
            description: `Are you sure you want to disable Two-Factor Authentication for ${userName}? They will be able to log in with just their password.`,
            variant: "destructive",
            confirmText: "Disable 2FA"
        });
        if (!isConfirmed) return;
        
        setLoadingId(`2fa-${userId}`);
        const result = await adminDisableUser2FA(userId);
        if (result.success) {
            toast.success("2FA successfully disabled for user.");
            router.refresh();
        } else {
            toast.error(result.error || "Failed to disable 2FA");
        }
        setLoadingId(null);
    };

    return (
        <Card className="shadow-sm border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <UserCog className="w-5 h-5 text-muted-foreground" />
                        Team Users
                    </CardTitle>
                    <CardDescription>Manage active users and their system-wide roles.</CardDescription>
                </div>
                <InviteUserDialog workspaces={workspaces} />
            </CardHeader>
            <CardContent>
                <div className="rounded-xl border border-border overflow-hidden text-sm bg-card shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/80 border-b border-border">
                                <TableHead className="font-bold text-muted-foreground h-11 px-6">User</TableHead>
                                <TableHead className="font-bold text-muted-foreground h-11">Roles</TableHead>
                                <TableHead className="font-bold text-muted-foreground h-11 text-center">Security</TableHead>
                                <TableHead className="text-right font-bold text-muted-foreground h-11 px-6">Manage</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-border/50">
                            {users.map((user) => {
                                const isSelf = session?.user?.email === user.email;
                                return (
                                    <TableRow key={user.id} className="items-center group hover:bg-muted/50 transition-colors">
                                        <TableCell className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                                    {user.name || "Unnamed"} {isSelf && "(You)"}
                                                </span>
                                                <span className="text-xs text-muted-foreground font-medium">{user.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setSelectedUserId(user.id)}
                                                className="h-8 text-[11px] font-bold uppercase tracking-wider bg-background shadow-none"
                                            >
                                                Manage Roles
                                            </Button>
                                        </TableCell>
                                        <TableCell className="py-4 text-center">
                                            {user.isTwoFactorEnabled ? (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleDisable2FA(user.id, user.name || "User")}
                                                    disabled={loadingId === `2fa-${user.id}` || isSelf} // Self disabled if they want to use their own settings pane
                                                    className="h-8 text-[11px] font-bold tracking-wider border-orange-500/30 text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-950/30 bg-transparent shadow-none"
                                                >
                                                    {loadingId === `2fa-${user.id}` ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <ShieldOff className="w-3.5 h-3.5 mr-1.5" />}
                                                    Turn Off 2FA
                                                </Button>
                                            ) : (
                                                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/50">Not Setup</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right px-6 py-4">
                                            {!isSelf && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="w-8 h-8 p-0 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-none"
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    disabled={loadingId === user.id}
                                                >
                                                    {loadingId === user.id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="w-4 h-4" />
                                                    )}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
                
                <UserWorkspacesDialog
                    user={selectedUser}
                    workspaces={workspaces}
                    open={!!selectedUserId}
                    onOpenChange={(open: boolean) => !open && setSelectedUserId(null)}
                />
            </CardContent>
        </Card>
    );
}
