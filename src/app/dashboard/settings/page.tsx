import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
    Settings2,
    Globe,
    Palette,
    Users,
    Puzzle,
    MessageSquare,
    ShieldCheck,
    Database,
    Zap,
    Briefcase,
    User as UserIcon,
    Fingerprint,
    Building2,
    Download
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { ThemeSwitcher } from "@/components/settings/theme-switcher";
import { TeamManagement } from "@/components/settings/team-management";
import { WorkflowBuilder } from "@/components/settings/workflow-builder";
import { IntegrationsTab } from "@/components/settings/integrations-tab";
import { WorkspaceManagement } from "@/components/settings/workspace-management";
import { DataExportSettings } from "@/components/settings/data-export";
import { SecuritySettings } from "@/components/settings/security-settings";
import { getUsers } from "@/lib/actions/users";
import { getIntegrations } from "@/lib/actions/integrations";
import { getWorkspaces } from "@/lib/actions/workspaces";
import { getEffectiveRole } from "@/lib/permissions";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
    const session = await getServerSession(authOptions);
    const user = await prisma.user.findUnique({
        where: { email: session?.user?.email || "" }
    });
    
    const isSuperAdmin = user?.email === (process.env.SUPER_ADMIN_EMAIL || "admin@crm.com");

    if (!user) {
        redirect("/dashboard");
    }

    const effectiveRole = await getEffectiveRole(user);
    const isWorkspaceAdminOrManager = effectiveRole === "ADMIN" || effectiveRole === "MANAGER";
    const isWorkspaceAdmin = effectiveRole === "ADMIN";

    const [teamUsers, intRes, allWorkspaces] = await Promise.all([
        getUsers(),
        getIntegrations(),
        getWorkspaces()
    ]);
    const initialIntegrations = intRes.success ? (intRes.integrations || []) : [];

    // Filter workspaces to ONLY those where this user is an ADMIN
    const adminWorkspaces = allWorkspaces.filter(ws => 
        ws.members.some((m: any) => m.userId === user.id && m.role === "ADMIN")
    );

    return (
        <div className="flex-1 space-y-6 max-w-[1200px] mx-auto pb-10 animate-in fade-in duration-500">
            <div className="flex flex-col space-y-2 pb-4 border-b border-border/50">
                <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
                    <Settings2 className="w-8 h-8 text-primary" />
                    System Settings
                </h2>
                <p className="text-muted-foreground">
                    Master control panel for your CRM. Manage company localization, user roles, profile settings, and system-wide integrations.
                </p>
            </div>

            <Tabs defaultValue="profile" className="w-full">
                <div className="flex flex-col md:flex-row gap-8">
                    <TabsList className="flex flex-col h-auto bg-transparent p-0 w-full md:w-64 space-y-1 items-start justify-start border-r border-border pr-4">
                        {isWorkspaceAdmin && (
                            <TabsTrigger
                                value="general"
                                className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                            >
                                <Briefcase className="w-4 h-4" /> Company & General
                            </TabsTrigger>
                        )}
                        <TabsTrigger
                            value="profile"
                            className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                        >
                            <UserIcon className="w-4 h-4" /> My Profile
                        </TabsTrigger>
                        <TabsTrigger
                            value="appearance"
                            className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                        >
                            <Palette className="w-4 h-4" /> Theme & Layout
                        </TabsTrigger>
                        {isWorkspaceAdmin && (
                            <>
                                <TabsTrigger
                                    value="team"
                                    className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <Users className="w-4 h-4" /> Team & Permissions
                                </TabsTrigger>
                                <TabsTrigger
                                    value="workspaces"
                                    className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <Building2 className="w-4 h-4" /> Workspaces
                                </TabsTrigger>
                                <TabsTrigger
                                    value="integrations"
                                    className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <Puzzle className="w-4 h-4" /> Integrations
                                </TabsTrigger>
                                <TabsTrigger
                                    value="workflows"
                                    className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <Zap className="w-4 h-4" /> Automations
                                </TabsTrigger>
                                <TabsTrigger
                                    value="export"
                                    className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                                >
                                    <Download className="w-4 h-4" /> Data Export
                                </TabsTrigger>
                            </>
                        )}
                        <TabsTrigger
                            value="security"
                            className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md transition-all rounded-lg text-muted-foreground hover:text-foreground"
                        >
                            <ShieldCheck className="w-4 h-4" /> Security
                        </TabsTrigger>
                        {isWorkspaceAdmin && (
                            <TabsTrigger
                                value="database"
                                className="w-full justify-start gap-2 px-4 py-2.5 data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground data-[state=active]:shadow-md transition-all rounded-lg font-semibold text-muted-foreground hover:text-foreground"
                            >
                                <Database className="w-4 h-4" /> Danger Zone
                            </TabsTrigger>
                        )}
                    </TabsList>


                    <div className="flex-1 min-w-0">
                        {/* GENERAL TAB */}
                        {isWorkspaceAdmin && (
                            <TabsContent value="general" className="mt-0 space-y-6">
                                <Card className="shadow-sm border-border/60 bg-card/60 backdrop-blur-sm">
                                    <CardHeader>
                                        <CardTitle>Company Details</CardTitle>
                                        <CardDescription>Update your company profile and information.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="companyName">Company Name</Label>
                                                <Input id="companyName" defaultValue="DigiCRM Automation" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="industry">Industry</Label>
                                                <Select defaultValue="saas">
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select industry" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="saas">Technology / SaaS</SelectItem>
                                                        <SelectItem value="marketing">Marketing Agency</SelectItem>
                                                        <SelectItem value="realestate">Real Estate</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="website">Primary Website URL</Label>
                                            <Input id="website" defaultValue="https://digicarehouse.com" type="url" />
                                        </div>
                                    </CardContent>
                                    <CardFooter className="border-t border-border/50 px-6 py-4">
                                        <Button size="sm">Save General Settings</Button>
                                    </CardFooter>
                                </Card>

                                <Card className="shadow-sm border-border/60 bg-card/60 backdrop-blur-sm">
                                    <CardHeader>
                                        <CardTitle>Localization</CardTitle>
                                        <CardDescription>Manage currency, timezones, and language settings.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="timezone">System Timezone</Label>
                                                <Select defaultValue="pk">
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select timezone" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="pk">Pakistan Standard Time (PKT)</SelectItem>
                                                        <SelectItem value="us">US Eastern Time (EST)</SelectItem>
                                                        <SelectItem value="utc">UTC / Greenwich</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="currency">Base Currency</Label>
                                                <Select defaultValue="usd">
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select currency" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="usd">USD ($)</SelectItem>
                                                        <SelectItem value="eur">EUR (€)</SelectItem>
                                                        <SelectItem value="pkr">PKR (₨)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        )}

                        {/* PROFILE TAB (FUNCTIONAL) */}
                        <TabsContent value="profile" className="mt-0">
                            <ProfileSettings initialUser={user} />
                        </TabsContent>

                        {/* APPEARANCE TAB (FUNCTIONAL) */}
                        <TabsContent value="appearance" className="mt-0 space-y-6">
                            <Card className="shadow-sm border-border/60 bg-card/60 backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle>Theme & Visuals</CardTitle>
                                    <CardDescription>Personalize your workspace appearance.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="space-y-3">
                                        <Label>Select Theme</Label>
                                        <ThemeSwitcher />
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Condensed View</Label>
                                            <p className="text-sm text-muted-foreground">Show more data in tables with less padding.</p>
                                        </div>
                                        <Switch />
                                    </div>
                                </CardContent>
                                <CardFooter className="border-t border-border/50 px-6 py-4">
                                    <Button size="sm">Apply Layout Changes</Button>
                                </CardFooter>
                            </Card>
                        </TabsContent>

                        {/* TEAM & PERMISSIONS TAB (FUNCTIONAL + MATRIX) */}
                        <TabsContent value="team" className="mt-0 space-y-6">
                            <TeamManagement users={teamUsers} workspaces={adminWorkspaces} />

                            {isSuperAdmin && (
                                <Card className="shadow-sm border-border/60 bg-card/60 backdrop-blur-sm overflow-hidden mt-6">
                                    <CardHeader>
                                        <CardTitle>Global Role Permissions</CardTitle>
                                        <CardDescription>Configure granular access control for system-wide roles.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-0">
                                        <div className="border-t border-border">
                                            <div className="grid grid-cols-4 bg-muted/50 p-4 font-bold text-[11px] text-muted-foreground uppercase tracking-wider">
                                                <div className="col-span-1">Module Access</div>
                                                <div className="text-center">Rep</div>
                                                <div className="text-center">Manager</div>
                                                <div className="text-center px-4">Admin</div>
                                            </div>
                                            <div className="divide-y divide-border/50">
                                                {[
                                                    { name: "View All Company Leads", rep: false, mgr: true },
                                                    { name: "Bulk Import Records", rep: false, mgr: true },
                                                    { name: "Delete CRM Entities", rep: false, mgr: false },
                                                    { name: "Export Financial Reports", rep: false, mgr: true },
                                                    { name: "Manage System Settings", rep: false, mgr: false },
                                                ].map((feature, idx) => (
                                                    <div key={idx} className="grid grid-cols-4 p-4 items-center text-sm hover:bg-muted/30 transition-colors">
                                                        <div className="col-span-1 font-medium text-foreground">{feature.name}</div>
                                                        <div className="flex justify-center"><Switch defaultChecked={feature.rep} /></div>
                                                        <div className="flex justify-center"><Switch defaultChecked={feature.mgr} /></div>
                                                        <div className="flex justify-center px-4"><Switch checked disabled /></div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </CardContent>
                                    <CardFooter className="border-t border-border/50 px-6 py-4">
                                        <Button variant="outline" size="sm">Restore Defaults</Button>
                                    </CardFooter>
                                </Card>
                            )}
                        </TabsContent>

                        {/* WORKSPACES TAB (FUNCTIONAL) */}
                        <TabsContent value="workspaces" className="mt-0 space-y-6">
                            <WorkspaceManagement workspaces={adminWorkspaces} allUsers={teamUsers} />
                        </TabsContent>

                        {/* INTEGRATIONS TAB (DYNAMIC COMPONENT) */}
                        <TabsContent value="integrations" className="mt-0">
                            <IntegrationsTab initialIntegrations={initialIntegrations} />
                        </TabsContent>

                        {/* WORKFLOWS TAB (FUNCTIONAL) */}
                        <TabsContent value="workflows" className="mt-0">
                            <WorkflowBuilder />
                        </TabsContent>

                        {/* EXPORT TAB (NEW) */}
                        <TabsContent value="export" className="mt-0">
                            <DataExportSettings workspaces={adminWorkspaces} />
                        </TabsContent>

                        {/* SECURITY TAB */}
                        <TabsContent value="security" className="mt-0 space-y-6">
                            <SecuritySettings user={user} />
                        </TabsContent>

                        {/* DANGER ZONE TAB */}
                        {isWorkspaceAdmin && (
                            <TabsContent value="database" className="mt-0 space-y-6">
                                <Card className="border-red-900/50 bg-red-950/10 shadow-sm">
                                    <CardHeader>
                                        <CardTitle className="text-red-500 font-black tracking-tight flex items-center gap-2 italic">
                                            CRITICAL SYSTEM DANGER ZONE
                                        </CardTitle>
                                        <CardDescription className="text-red-400 font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                                            These actions are final. No backups can restore this data once purged.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-5 border border-red-900/50 bg-card rounded-xl shadow-sm">
                                            <div>
                                                <h4 className="font-bold text-foreground">Erase all Lead & Activity Data</h4>
                                                <p className="text-xs text-muted-foreground max-w-sm mt-1 leading-relaxed">Permanently wipe all records from the PostgreSQL database while keeping user accounts.</p>
                                            </div>
                                            <Button variant="destructive" className="font-bold shadow-md shadow-red-900/20 px-8">Purge Data</Button>
                                        </div>
                                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-5 border border-red-900/50 bg-card rounded-xl shadow-sm">
                                            <div>
                                                <h4 className="font-bold text-red-500">Decommission Entire Workspace</h4>
                                                <p className="text-xs text-muted-foreground max-w-sm mt-1 leading-relaxed">Terminate all licenses, users, and cloud storage associated with this workspace.</p>
                                            </div>
                                            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 font-bold px-8">Explode Instance</Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        )}
                    </div>
                </div>
            </Tabs>
        </div>
    );
}
