"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { exportCrmData } from "@/lib/actions/export";
import { toast } from "sonner";
import { Download, FileSpreadsheet, ShieldAlert, Filter } from "lucide-react";

export function DataExportSettings({ workspaces }: { workspaces: any[] }) {
    const [loading, setLoading] = useState(false);
    const [selectedWorkspace, setSelectedWorkspace] = useState<string>("all");
    const [exportType, setExportType] = useState<"LEAD" | "ORGANIZATION">("LEAD");

    const handleExport = async () => {
        setLoading(true);
        try {
            const res = await exportCrmData(exportType, selectedWorkspace);

            if (res.success && res.csv) {
                // Create a blob and download it
                const blob = new Blob([res.csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.setAttribute('href', url);
                link.setAttribute('download', `${exportType.toLowerCase()}s_export_${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                toast.success(`Exported ${res.count} ${exportType.toLowerCase()}s successfully.`);
            } else if (res.success && res.count === 0) {
                toast.info("No records found for the selected criteria.");
            } else {
                toast.error(res.error || "Failed to export data.");
            }
        } catch (error) {
            toast.error("An error occurred during export.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="shadow-sm border-border/60 bg-card/60 backdrop-blur-sm border-2 border-primary/10">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-xl flex items-center gap-2">
                            <Download className="w-5 h-5 text-primary" />
                            Data Export (Super Admin Only)
                        </CardTitle>
                        <CardDescription>Export CRM data to CSV with workspace isolation.</CardDescription>
                    </div>
                    <div className="bg-primary/10 px-3 py-1 rounded-full flex items-center gap-1.5 border border-primary/20">
                        <ShieldAlert className="w-3.5 h-3.5 text-primary" />
                        <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Restricted</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Export Type Selection */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            Data Type
                        </label>
                        <Select value={exportType} onValueChange={(val: any) => setExportType(val)}>
                            <SelectTrigger className="bg-background/50 border-border/50">
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="LEAD">Leads</SelectItem>
                                <SelectItem value="ORGANIZATION">Organizations</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Workspace Selection */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                            Workspace Isolation
                        </label>
                        <Select value={selectedWorkspace} onValueChange={setSelectedWorkspace}>
                            <SelectTrigger className="bg-background/50 border-border/50">
                                <SelectValue placeholder="All Workspaces" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Workspaces (Combined)</SelectItem>
                                {workspaces.map((ws) => (
                                    <SelectItem key={ws.id} value={ws.id}>
                                        {ws.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="bg-muted/30 p-4 rounded-lg border border-border/40 flex items-start gap-3">
                    <div className="mt-0.5">
                        <FileSpreadsheet className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-medium">Export Preview</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Generating a CSV file containing all matching {exportType.toLowerCase()} records.
                            Workspace isolation ensures you only export data from the selected scope.
                        </p>
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <Button
                        onClick={handleExport}
                        disabled={loading}
                        className="gap-2 px-8"
                        size="lg"
                    >
                        {loading ? (
                            "Preparing Export..."
                        ) : (
                            <>
                                <Download className="w-4 h-4" />
                                Download CSV
                            </>
                        )}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
