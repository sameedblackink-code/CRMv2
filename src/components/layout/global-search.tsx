"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Command } from "cmdk";
import { Search, Users, Briefcase, Building2, Terminal } from "lucide-react";
import { globalSearch } from "@/lib/actions/search";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function GlobalSearch() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<{
        leads: any[];
        deals: any[];
        organizations: any[];
    }>({ leads: [], deals: [], organizations: [] });
    const router = useRouter();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((o) => !o);
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        if (!query || query.length < 2) {
            setResults({ leads: [], deals: [], organizations: [] });
            return;
        }
        setLoading(true);
        const timer = setTimeout(async () => {
            const data = await globalSearch(query);
            setResults(data);
            setLoading(false);
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    return (
        <div className="w-full max-w-md relative hidden sm:block group">
            {/* The trigger input */}
            <div
                onClick={() => setOpen(true)}
                className="cursor-pointer w-full h-9 pl-9 pr-4 rounded-lg bg-muted/50 border border-border/60 hover:border-ring transition-all flex items-center justify-between group"
            >
                <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <span className="text-sm text-muted-foreground">Search leads, deals, organizations...</span>
                </div>
                <div className="px-1.5 py-0.5 rounded-md bg-muted border border-border text-[10px] font-bold text-muted-foreground shadow-sm">
                    Ctrl K
                </div>
            </div>

            {/* Render CMDK inside our own styled dialog overlay using Portal so it escapes TopBar clipping */}
            {open && typeof document !== "undefined" && createPortal(
                <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm" onClick={() => setOpen(false)}>
                    <div
                        className="fixed left-[50%] top-[12vh] z-[101] max-w-[600px] w-full translate-x-[-50%] overflow-hidden rounded-xl border border-border shadow-2xl shadow-black/40"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* We use the custom cmkd styling standard classes so we can just style it directly here */}
                        <Command
                            className="flex h-full w-full flex-col bg-card/95 backdrop-blur-md"
                            shouldFilter={false} // Since we do server filtering
                            label="Global Command Menu"
                            onKeyDown={(e) => {
                                if (e.key === "Escape") setOpen(false);
                            }}
                        >
                            <div className="flex items-center border-b border-border px-3">
                                <Search className="mr-2 h-4 w-4 shrink-0 opacity-50 text-foreground" />
                                <Command.Input
                                    autoFocus
                                    placeholder="Type a command or search for anything..."
                                    value={query}
                                    onValueChange={setQuery}
                                    className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 text-foreground"
                                />
                                {loading && (
                                    <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin ml-2"></div>
                                )}
                            </div>

                            <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden p-2 custom-scrollbar">
                                {!loading && results.leads.length === 0 && results.deals.length === 0 && results.organizations.length === 0 && query.length >= 2 && (
                                    <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
                                        No results found for "{query}".
                                    </Command.Empty>
                                )}

                                {results.leads.length > 0 && (
                                    <Command.Group heading={<span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Leads</span>} className="mt-2 mb-3">
                                        {results.leads.map((lead) => (
                                            <Command.Item
                                                key={`lead-${lead.id}`}
                                                value={`lead-${lead.id}`}
                                                onSelect={() => {
                                                    setOpen(false);
                                                    router.push("/dashboard/leads");
                                                }}
                                                className={cn(
                                                    "relative flex cursor-default select-none items-center rounded-sm px-2 py-2 text-sm outline-none",
                                                    "aria-selected:bg-muted aria-selected:text-foreground hover:bg-muted transition-colors"
                                                )}
                                            >
                                                <Users className="mr-3 h-4 w-4 text-emerald-500" />
                                                <div className="flex flex-col">
                                                    <span className="font-semibold">{lead.firstName} {lead.lastName}</span>
                                                    {lead.email && <span className="text-[10px] text-muted-foreground">{lead.email}</span>}
                                                </div>
                                            </Command.Item>
                                        ))}
                                    </Command.Group>
                                )}

                                {results.deals.length > 0 && (
                                    <Command.Group heading={<span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Deals</span>} className="mb-3">
                                        {results.deals.map((deal) => (
                                            <Command.Item
                                                key={`deal-${deal.id}`}
                                                value={`deal-${deal.id}`}
                                                onSelect={() => {
                                                    setOpen(false);
                                                    router.push("/dashboard/deals");
                                                }}
                                                className={cn(
                                                    "relative flex cursor-default select-none items-center rounded-sm px-2 py-2 text-sm outline-none",
                                                    "aria-selected:bg-muted aria-selected:text-foreground hover:bg-muted transition-colors"
                                                )}
                                            >
                                                <Briefcase className="mr-3 h-4 w-4 text-blue-500" />
                                                <div className="flex flex-col">
                                                    <span className="font-semibold">{deal.title}</span>
                                                    <span className="text-[10px] text-emerald-400 opacity-80">${deal.value}</span>
                                                </div>
                                            </Command.Item>
                                        ))}
                                    </Command.Group>
                                )}

                                {results.organizations.length > 0 && (
                                    <Command.Group heading={<span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Organizations</span>}>
                                        {results.organizations.map((org) => (
                                            <Command.Item
                                                key={`org-${org.id}`}
                                                value={`org-${org.id}`}
                                                onSelect={() => {
                                                    setOpen(false);
                                                    router.push("/dashboard/organizations");
                                                }}
                                                className={cn(
                                                    "relative flex cursor-default select-none items-center rounded-sm px-2 py-2 text-sm outline-none",
                                                    "aria-selected:bg-muted aria-selected:text-foreground hover:bg-muted transition-colors"
                                                )}
                                            >
                                                <Building2 className="mr-3 h-4 w-4 text-purple-500" />
                                                <div className="flex flex-col">
                                                    <span className="font-semibold">{org.name}</span>
                                                </div>
                                            </Command.Item>
                                        ))}
                                    </Command.Group>
                                )}
                            </Command.List>
                            <div className="flex items-center gap-2 p-3 border-t border-border/50 bg-muted/20">
                                <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium uppercase min-w-0">
                                    <kbd className="px-1.5 py-0.5 bg-muted border border-border shadow-sm rounded-sm font-sans mx-1">↑</kbd>
                                    <kbd className="px-1.5 py-0.5 bg-muted border border-border shadow-sm rounded-sm font-sans mr-2 text-center">↓</kbd>
                                    Navigate
                                </span>
                                <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium uppercase ml-2">
                                    <kbd className="px-1.5 py-0.5 bg-muted border border-border shadow-sm rounded-sm font-sans mx-1">ESC</kbd>
                                    Close
                                </span>
                            </div>
                        </Command>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
