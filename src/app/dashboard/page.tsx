import Link from "next/link";
import { OverviewCharts } from "@/components/dashboard/overview-charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Activity, Target, CheckCircle2, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getScopeWhere, getEffectiveRole } from "@/lib/permissions";
import { DashboardControls } from "@/components/dashboard/dashboard-controls";
import { AiReportDialog } from "@/components/dashboard/ai-report-dialog";
import { subMonths, startOfMonth, endOfMonth, format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: { searchParams: { period?: string } }) {
    const session = await getServerSession(authOptions);
    const user = await prisma.user.findUnique({ where: { email: session?.user?.email || "" } });
    const effectiveRole = await getEffectiveRole(user);
    const scopeWhere = getScopeWhere(effectiveRole, user?.id as string, (user as any)?.activeWorkspaceId);

    // Resolve the selected period into a start date
    const periodParam = searchParams?.period || "6m";
    const now = new Date();
    const periodMonths = periodParam === "3m" ? 3 : periodParam === "12m" ? 12 : 6;
    const periodStart = startOfMonth(subMonths(now, periodMonths - 1));
    const periodFilter = { gte: periodStart };


    // 1. Core Metrics — all run concurrently
    const [
        totalLeads,
        convertedLeads,
        wonDealsReq,
        activeDeals,
        totalActivities,
        dealsByStage,
        allDeals
    ] = await Promise.all([
        prisma.lead.count({ where: { ...scopeWhere, createdAt: periodFilter } }),
        prisma.lead.count({ where: { status: "CONVERTED", ...scopeWhere, createdAt: periodFilter } }),
        prisma.deal.aggregate({
            _sum: { value: true },
            where: {
                OR: [
                    { stage: "WON", ...scopeWhere },
                    { customStage: "ONBOARDED", ...scopeWhere }
                ]
            }
        }),
        prisma.deal.count({
            where: { stage: { notIn: ["WON", "LOST"] }, ...scopeWhere, createdAt: periodFilter }
        }),
        prisma.activity.count({
            where: { 
                ...getScopeWhere(effectiveRole, user?.id as string, (user as any)?.activeWorkspaceId, "userId"),
                createdAt: periodFilter
            }
        }),
        prisma.deal.groupBy({
            by: ["stage"],
            _count: { id: true },
            _sum: { value: true },
            where: { ...scopeWhere, createdAt: periodFilter }
        }),
        // Fetch all deals for real monthly aggregation
        prisma.deal.findMany({
            where: { ...scopeWhere, updatedAt: periodFilter },
            select: { value: true, stage: true, customStage: true, createdAt: true, updatedAt: true }
        })
    ]);

    // 2. Real Monthly Revenue Trend
    const monthlyTrend = Array.from({ length: periodMonths }, (_, i) => {
        const monthDate = subMonths(now, (periodMonths - 1) - i);
        const start = startOfMonth(monthDate);
        const end = endOfMonth(monthDate);
        const label = format(monthDate, "MMM");

        const monthDeals = allDeals.filter(d => {
            const date = new Date(d.updatedAt);
            return date >= start && date <= end;
        });

        const won = monthDeals
            .filter(d => d.stage === "WON" || (d as any).customStage === "ONBOARDED")
            .reduce((sum, d) => sum + (d.value || 0), 0);

        const pipeline = monthDeals
            .filter(d => !["WON", "LOST"].includes(d.stage))
            .reduce((sum, d) => sum + (d.value || 0), 0);

        return { name: label, won, pipeline };
    });

    // 3. Funnel Data (real)
    const funnelData = [
        { name: "Qualification", value: dealsByStage.find(d => d.stage === "QUALIFICATION")?._count.id || 0, amount: dealsByStage.find(d => d.stage === "QUALIFICATION")?._sum.value || 0 },
        { name: "Proposal", value: dealsByStage.find(d => d.stage === "PROPOSAL")?._count.id || 0, amount: dealsByStage.find(d => d.stage === "PROPOSAL")?._sum.value || 0 },
        { name: "Negotiation", value: dealsByStage.find(d => d.stage === "NEGOTIATION")?._count.id || 0, amount: dealsByStage.find(d => d.stage === "NEGOTIATION")?._sum.value || 0 },
        { name: "Closed Won", value: dealsByStage.find(d => d.stage === "WON")?._count.id || 0, amount: dealsByStage.find(d => d.stage === "WON")?._sum.value || 0 }
    ];

    // 4. Computed Stats
    const totalWon = wonDealsReq._sum.value || 0;
    const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : "0.0";
    const totalPipelineValue = allDeals.filter(d => !["WON", "LOST"].includes(d.stage)).reduce((s, d) => s + (d.value || 0), 0);
    const negotiationDeals = dealsByStage.find(d => d.stage === "NEGOTIATION")?._count.id || 0;
    const stalledDeals = dealsByStage.filter(d => (d as any).stage === "NEGOTIATION").length;

    const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);

    return (
        <div className="flex-1 space-y-8 animate-in fade-in duration-700 pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-4 border-b border-border/40">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
                        Executive Dashboard
                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors border-none text-[11px] uppercase tracking-wider font-bold py-1 px-3 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-2" />
                            Live Data
                        </span>
                    </h2>
                    <p className="text-[15px] font-medium text-muted-foreground mt-1 max-w-2xl">Real-time aggregate overview of your sales velocity, pipeline value, and AI-predicted trajectories.</p>
                </div>
                <div className="flex items-center gap-3">
                    <DashboardControls />
                    <AiReportDialog
                        metrics={{
                            totalWon,
                            activeDeals,
                            conversionRate: parseFloat(conversionRate),
                            totalActivities,
                            totalLeads,
                            convertedLeads,
                            totalPipelineValue,
                            negotiationDeals,
                            funnelData,
                        }}
                    />
                </div>
            </div>

            {/* Stat Cards — each one is a clickable Link */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {/* Card 1: Revenue */}
                <Link href="/dashboard/deals?view=forecast" className="block group">
                    <Card className="relative overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(16,185,129,0.15)] border-border/60 bg-card transition-all duration-500 rounded-3xl transform hover:-translate-y-1 cursor-pointer">
                        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-500" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                            <CardTitle className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Total Captured Revenue</CardTitle>
                            <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-[12px] group-hover:scale-110 transition-transform duration-300 shadow-sm border border-emerald-500/20">
                                <Target className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="relative z-10">
                            <div className="text-4xl font-extrabold tracking-tight text-foreground drop-shadow-sm">{formatCurrency(totalWon)}</div>
                            <div className="mt-4 flex items-center gap-1.5 text-[13px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 w-fit px-3 py-1 rounded-[8px] border border-emerald-500/20 shadow-sm">
                                <TrendingUp className="h-3.5 w-3.5" />
                                {totalWon > 0 ? `${formatCurrency(totalWon)} Won & Onboarded` : "No closed deals yet"}
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* Card 2: Active Deals */}
                <Link href="/dashboard/deals" className="block group">
                    <Card className="relative overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(59,130,246,0.15)] border-border/60 bg-card transition-all duration-500 rounded-3xl transform hover:-translate-y-1 cursor-pointer">
                        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                            <CardTitle className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Active Deals</CardTitle>
                            <div className="bg-blue-500/10 text-blue-600 dark:text-blue-400 p-2.5 rounded-[12px] group-hover:scale-110 transition-transform duration-300 shadow-sm border border-blue-500/20">
                                <Briefcase className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="relative z-10">
                            <div className="text-4xl font-extrabold tracking-tight text-foreground drop-shadow-sm">{activeDeals}</div>
                            <div className="mt-4 flex items-center gap-1.5 text-[13px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 w-fit px-3 py-1 rounded-[8px] border border-blue-500/20 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                {formatCurrency(totalPipelineValue)} Pipeline Value
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* Card 3: Conversion Rate */}
                <Link href="/dashboard/leads" className="block group">
                    <Card className="relative overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(168,85,247,0.15)] border-border/60 bg-card transition-all duration-500 rounded-3xl transform hover:-translate-y-1 cursor-pointer">
                        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all duration-500" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                            <CardTitle className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Conversion Rate</CardTitle>
                            <div className="bg-purple-500/10 text-purple-600 dark:text-purple-400 p-2.5 rounded-[12px] group-hover:scale-110 transition-transform duration-300 shadow-sm border border-purple-500/20">
                                <CheckCircle2 className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="relative z-10">
                            <div className="text-4xl font-extrabold tracking-tight text-foreground drop-shadow-sm">{conversionRate}%</div>
                            <div className="mt-4 flex items-center gap-1.5 text-[13px] font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 w-fit px-3 py-1 rounded-[8px] border border-purple-500/20 shadow-sm">
                                <TrendingUp className="h-3.5 w-3.5" />
                                {convertedLeads} of {totalLeads} leads converted
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* Card 4: Activities */}
                <Link href="/dashboard/activities" className="block group">
                    <Card className="relative overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] border-border/60 bg-card transition-all duration-500 rounded-3xl transform hover:-translate-y-1 cursor-pointer">
                        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-500" />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                            <CardTitle className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Activities Logged</CardTitle>
                            <div className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 p-2.5 rounded-[12px] group-hover:scale-110 transition-transform duration-300 shadow-sm border border-indigo-500/20">
                                <Activity className="h-4 w-4" />
                            </div>
                        </CardHeader>
                        <CardContent className="relative z-10">
                            <div className="text-4xl font-extrabold tracking-tight text-foreground drop-shadow-sm">{totalActivities}</div>
                            <div className="mt-4 flex items-center gap-1.5 text-[13px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 w-fit px-3 py-1 rounded-[8px] border border-indigo-500/20 shadow-sm">
                                Cross-channel interactions
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            {/* Charts */}
            <OverviewCharts trendData={monthlyTrend} funnelData={funnelData} />
        </div>
    );
}
