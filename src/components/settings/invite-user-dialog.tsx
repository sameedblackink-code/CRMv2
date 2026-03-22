"use client";

import { useState } from "react";
import { createUser } from "@/lib/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { UserPlus, Loader2, Plus, X, Building2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";

interface WorkspaceAssignment {
    workspaceId: string;
    role: "ADMIN" | "MANAGER" | "REP";
}

export function InviteUserDialog({ workspaces }: { workspaces: any[] }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [assignments, setAssignments] = useState<WorkspaceAssignment[]>([]);
    
    // Temp state for new assignment
    const [tempWsId, setTempWsId] = useState<string>("");
    const [tempRole, setTempRole] = useState<"ADMIN" | "MANAGER" | "REP">("REP");

    const router = useRouter();

    const addAssignment = () => {
        if (!tempWsId) return;
        if (assignments.find(a => a.workspaceId === tempWsId)) {
            setError("Workspace already added");
            return;
        }
        setAssignments([...assignments, { workspaceId: tempWsId, role: tempRole }]);
        setTempWsId("");
        setTempRole("REP");
        setError(null);
    };

    const removeAssignment = (workspaceId: string) => {
        setAssignments(assignments.filter(a => a.workspaceId !== workspaceId));
    };

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(event.currentTarget);
        const email = formData.get("email") as string;

        const result = await createUser({ 
            email, 
            workspaceAssignments: assignments 
        });

        if (result.success) {
            setOpen(false);
            router.refresh();
        } else {
            setError(result.error || "Failed to create user");
        }
        setLoading(false);
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                    <UserPlus className="w-4 h-4" />
                    Invite User
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Invite Team Member</DialogTitle>
                        <DialogDescription>
                            Invite a user via email. They will set their name upon their first login.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        {error && (
                            <div className="p-3 text-xs bg-red-50 border border-red-100 text-red-600 rounded-lg">
                                {error}
                            </div>
                        )}
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" name="email" type="email" placeholder="john@example.com" required />
                        </div>

                        <Separator className="my-2" />

                        <div className="space-y-3">
                            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <Building2 className="w-3 h-3" /> Workspace Assignments
                            </Label>
                            
                            {/* Assignment List */}
                            <div className="space-y-2">
                                {assignments.map((a) => {
                                    const ws = workspaces.find(w => w.id === a.workspaceId);
                                    return (
                                        <div key={a.workspaceId} className="flex items-center justify-between p-2 rounded-lg bg-primary/5 border border-primary/10 animate-in fade-in slide-in-from-left-2 duration-300">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-sm font-semibold">{ws?.name || "Unknown Workspace"}</span>
                                                <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">{a.role}</span>
                                            </div>
                                            <Button 
                                                type="button" 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => removeAssignment(a.workspaceId)}
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Add Assignment UI */}
                            <div className="flex gap-2 items-end bg-muted/30 p-3 rounded-xl border border-dashed border-border">
                                <div className="flex-1 space-y-1.5">
                                    <Label className="text-[10px] font-bold text-muted-foreground ml-1">Workspace</Label>
                                    <Select value={tempWsId} onValueChange={setTempWsId}>
                                        <SelectTrigger className="h-9 text-xs bg-background">
                                            <SelectValue placeholder="Select workspace" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {workspaces.filter(ws => !assignments.some(a => a.workspaceId === ws.id)).map(ws => (
                                                <SelectItem key={ws.id} value={ws.id}>{ws.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-[100px] space-y-1.5">
                                    <Label className="text-[10px] font-bold text-muted-foreground ml-1">Role</Label>
                                    <Select value={tempRole} onValueChange={(v:any) => setTempRole(v)}>
                                        <SelectTrigger className="h-9 text-xs bg-background">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="REP">Rep</SelectItem>
                                            <SelectItem value="MANAGER">Manager</SelectItem>
                                            <SelectItem value="ADMIN">Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button 
                                    type="button" 
                                    size="icon" 
                                    className="h-9 w-9 shrink-0 shadow-sm"
                                    onClick={addAssignment}
                                    disabled={!tempWsId}
                                >
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="px-8 shadow-md hover:shadow-lg transition-all font-bold">
                            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
                            Send Invitation
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
