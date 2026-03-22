"use client";

import { useState } from "react";
import {
    Plus,
    ArrowRight,
    Zap,
    MessageCircle,
    Mail,
    MoreVertical,
    Clock,
    Play
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const MOCK_WORKFLOWS = [
    {
        id: "wf_1",
        name: "Welcome New Leads",
        trigger: "Lead Stage: NEW",
        action: "Send WhatsApp Template",
        status: "active",
        createdAt: "2 days ago",
    },
    {
        id: "wf_2",
        name: "Deal Won Celebration",
        trigger: "Deal Stage: WON",
        action: "Send Email to Team",
        status: "active",
        createdAt: "1 week ago",
    },
    {
        id: "wf_3",
        name: "Idle Deal Reminder (Rotting)",
        trigger: "Deal Stage: Unchanged for 30 Days",
        action: "Create Action Task for Rep",
        status: "paused",
        createdAt: "2 weeks ago",
    }
];

export function WorkflowBuilder() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
                        <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                        Active Automations
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        Build "If This, Then That" rules to run your sales engine while you sleep.
                    </p>
                </div>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
                    <Plus className="w-4 h-4 mr-2" />
                    New Workflow
                </Button>
            </div>

            <div className="grid gap-4">
                {MOCK_WORKFLOWS.map((wf) => (
                    <Card key={wf.id} className={`shadow-sm border-border/60 overflow-hidden group transition-all hover:shadow-md ${wf.status === 'paused' ? 'opacity-70 bg-muted/50' : 'bg-card'}`}>
                        <div className="p-5 flex items-center justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                    <h4 className="font-semibold text-foreground">{wf.name}</h4>
                                    <Badge variant={wf.status === 'active' ? "default" : "secondary"} className={wf.status === 'active' ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 shadow-none border-none font-medium" : ""}>
                                        {wf.status === 'active' ? "Active" : "Paused"}
                                    </Badge>
                                </div>

                                <div className="flex items-center gap-4 text-sm bg-muted w-max px-4 py-2 border border-border/50 rounded-md">
                                    <div className="flex items-center gap-2 font-medium text-foreground">
                                        <div className="w-6 h-6 rounded bg-amber-500/10 text-amber-600 flex flex-col justify-center items-center">
                                            <Zap className="w-3.5 h-3.5" />
                                        </div>
                                        {wf.trigger}
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-muted-foreground/50" />
                                    <div className="flex items-center gap-2 font-medium text-blue-500">
                                        <div className="w-6 h-6 rounded bg-blue-500/10 text-blue-600 flex flex-col justify-center items-center">
                                            {wf.action.includes('WhatsApp') ? <MessageCircle className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                                        </div>
                                        {wf.action}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 pl-6 border-l border-border/50">
                                <div className="hidden sm:block text-right">
                                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Last Run</div>
                                    <div className="text-sm text-foreground flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-muted-foreground" /> 2 hours ago</div>
                                </div>
                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                                    <MoreVertical className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <Card className="border-dashed border-2 border-border bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer text-center p-10 flex flex-col items-center justify-center">
                <div className="w-12 h-12 bg-background rounded-full shadow-sm border border-border flex items-center justify-center mb-4">
                    <Plus className="w-6 h-6 text-muted-foreground" />
                </div>
                <h4 className="font-semibold text-foreground mb-1">Create Custom Trigger</h4>
                <p className="text-sm text-muted-foreground max-w-sm">
                    Connect actions between Leads, Organizations, Deals, and external integrations.
                </p>
            </Card>
        </div>
    );
}
