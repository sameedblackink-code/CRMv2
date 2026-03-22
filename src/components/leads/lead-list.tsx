"use client";

import { useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useConfirm } from "@/components/providers/confirm-dialog-provider";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    SortingState,
} from "@tanstack/react-table";
import { Lead } from "@prisma/client";
import { convertLeadToDeal } from "@/lib/actions/crm";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Sparkles, TrendingUp, TrendingDown, Minus, ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EditLeadDialog } from "./edit-lead-dialog";
import { SendMessageDialog } from "./send-message-dialog";
import { AssignLeadDialog } from "./assign-lead-dialog";
import { deleteLead, deleteLeads } from "@/lib/actions/leads";
import { LeadSheet } from "./lead-sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, ShieldAlert, Search, FilterX, Building } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { DatePickerWithRange } from "@/components/ui/date-picker-with-range";
import { isWithinInterval, startOfDay, endOfDay } from "date-fns";


interface LeadListProps {
    data: (Lead & { 
        organization?: { id: string; name: string } | null;
        owner?: { id: string; name: string | null; email: string | null } | null;
        createdBy?: { id: string; name: string | null; email: string | null } | null;
    })[];
    organizations: { id: string; name: string }[];
    suggestions?: { services: string[]; sources: string[] };
}

export function LeadList({ data, organizations, suggestions }: LeadListProps) {
    const { data: session } = useSession();
    const { confirm } = useConfirm();
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [sorting, setSorting] = useState<SortingState>([]);

    const isManagerOrAdmin = session?.user && ["ADMIN", "MANAGER"].includes((session.user as any).role);

    const allSources = suggestions?.sources || [];
    
    // Formatting helper for legacy codes
    const formatSource = (source: string) => {
        const defaultLabels: Record<string, string> = {
            MANUAL: "Manual",
            IMPORT: "Import",
            META_ADS: "Meta Ads",
            PPC: "PPC",
            SEO: "SEO",
            WP_SYNC: "WP Sync",
            TEST: "Test"
        };
        return defaultLabels[source] || source;
    };

    // --- Filter States ---
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [sourceFilter, setSourceFilter] = useState<string>("ALL");
    const [dateRange, setDateRange] = useState<{ from: Date | undefined; to?: Date | undefined } | undefined>();

    // --- Filter Logic ---
    const filteredData = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return data.filter((lead) => {
            const matchesSearch =
                (lead.firstName || "").toLowerCase().includes(query) ||
                (lead.lastName || "").toLowerCase().includes(query) ||
                (lead.email || "").toLowerCase().includes(query) ||
                (lead.phone || "").includes(query);

            const matchesStatus = statusFilter === "ALL" || lead.status === statusFilter;
            const matchesSource = sourceFilter === "ALL" || (lead as any).source === sourceFilter;

            let matchesDate = true;
            if (dateRange?.from) {
                const leadDate = new Date(lead.createdAt);
                if (dateRange.to) {
                    matchesDate = isWithinInterval(leadDate, {
                        start: startOfDay(dateRange.from),
                        end: endOfDay(dateRange.to)
                    });
                } else {
                    matchesDate = isWithinInterval(leadDate, {
                        start: startOfDay(dateRange.from),
                        end: endOfDay(dateRange.from)
                    });
                }
            }

            return matchesSearch && matchesStatus && matchesSource && matchesDate;
        });
    }, [data, searchQuery, statusFilter, sourceFilter, dateRange]);

    const toggleAll = () => {
        if (selectedIds.size === filteredData.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredData.map(lead => lead.id)));
        }
    };

    const toggleLead = (id: string) => {
        const next = new Set(selectedIds);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        setSelectedIds(next);
    };

    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        const isConfirmed = await confirm({
            title: "Delete Leads",
            description: `Are you sure you want to delete ${selectedIds.size} leads? This cannot be undone.`,
            variant: "destructive",
            confirmText: "Delete All"
        });
        if (!isConfirmed) return;

        setLoadingId("bulk_delete");
        const res = await deleteLeads(Array.from(selectedIds));
        if (res.success) {
            setSelectedIds(new Set());
            toast.success(`Successfully deleted ${res.count} leads.`);
        } else {
            toast.error(res.error || "Failed to delete leads.");
        }
        setLoadingId(null);
    };

    const columns: ColumnDef<Lead>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={selectedIds.size === filteredData.length && filteredData.length > 0}
                    onCheckedChange={toggleAll}
                    aria-label="Select all"
                    className="translate-y-[2px] border-border"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={selectedIds.has(row.original.id)}
                    onCheckedChange={() => toggleLead(row.original.id)}
                    aria-label="Select row"
                    className="translate-y-[2px] border-border"
                    onClick={(e) => e.stopPropagation()}
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            id: "createdAt",
            accessorKey: "createdAt",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="text-[11px] font-black uppercase tracking-wider p-0 hover:bg-transparent"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Date
                        {column.getIsSorted() === "asc" ? (
                            <ChevronUp className="ml-2 h-3 w-3" />
                        ) : column.getIsSorted() === "desc" ? (
                            <ChevronDown className="ml-2 h-3 w-3" />
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
                        )}
                    </Button>
                );
            },
            cell: ({ row }) => {
                const date = new Date(row.original.createdAt);
                return (
                    <div className="text-sm text-muted-foreground font-medium">
                        {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                );
            },
        },
        {
            id: "name",
            accessorKey: "firstName",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="text-[11px] font-black uppercase tracking-wider p-0 hover:bg-transparent"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Name
                        {column.getIsSorted() === "asc" ? (
                            <ChevronUp className="ml-2 h-3 w-3" />
                        ) : column.getIsSorted() === "desc" ? (
                            <ChevronDown className="ml-2 h-3 w-3" />
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
                        )}
                    </Button>
                );
            },
            cell: ({ row }) => {
                const lead = row.original;
                return (
                    <div className="font-medium text-foreground">
                        {lead.firstName} {lead.lastName}
                    </div>
                );
            },
        },
        {
            accessorKey: "service",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="text-[11px] font-black uppercase tracking-wider p-0 hover:bg-transparent"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Service
                        {column.getIsSorted() === "asc" ? (
                            <ChevronUp className="ml-2 h-3 w-3" />
                        ) : column.getIsSorted() === "desc" ? (
                            <ChevronDown className="ml-2 h-3 w-3" />
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
                        )}
                    </Button>
                );
            },
            cell: ({ row }) => {
                const service = (row.original as any).service;
                return service || <span className="text-muted-foreground italic text-xs">-</span>;
            }
        },
        {
            accessorKey: "source",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="text-[11px] font-black uppercase tracking-wider p-0 hover:bg-transparent"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Source
                        {column.getIsSorted() === "asc" ? (
                            <ChevronUp className="ml-2 h-3 w-3" />
                        ) : column.getIsSorted() === "desc" ? (
                            <ChevronDown className="ml-2 h-3 w-3" />
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
                        )}
                    </Button>
                );
            },
            cell: ({ row }) => {
                const source = (row.original as any).source || "MANUAL";
                const sourceColors: Record<string, string> = {
                    META_ADS: "bg-blue-50 text-blue-700 border-blue-200",
                    IMPORT: "bg-muted text-foreground border-border",
                    MANUAL: "bg-emerald-50 text-emerald-700 border-emerald-200",
                    WP_SYNC: "bg-purple-50 text-purple-700 border-purple-200",
                    PPC: "bg-orange-50 text-orange-700 border-orange-200",
                    SEO: "bg-indigo-50 text-indigo-700 border-indigo-200",
                };
                return (
                    <Badge variant="outline" className={`font-semibold text-[10px] tracking-tight ${sourceColors[source] || sourceColors.MANUAL}`}>
                        {source.replace("_", " ")}
                    </Badge>
                );
            }
        },
        {
            accessorKey: "status",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="text-[11px] font-black uppercase tracking-wider p-0 hover:bg-transparent"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Status
                        {column.getIsSorted() === "asc" ? (
                            <ChevronUp className="ml-2 h-3 w-3" />
                        ) : column.getIsSorted() === "desc" ? (
                            <ChevronDown className="ml-2 h-3 w-3" />
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
                        )}
                    </Button>
                );
            },
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                const colorMap: Record<string, string> = {
                    NEW: "bg-blue-100 text-blue-800",
                    CONTACTED: "bg-yellow-100 text-yellow-800",
                    QUALIFIED: "bg-purple-100 text-purple-800",
                    CONVERTED: "bg-green-100 text-green-800",
                };
                return (
                    <Badge className={colorMap[status] || "bg-gray-100 text-gray-800"}>
                        {status}
                    </Badge>
                );
            },
        },
        ...(isManagerOrAdmin ? [{
            id: "assignee",
            accessorKey: "owner.name",
            header: ({ column }: any) => {
                return (
                    <Button
                        variant="ghost"
                        className="text-[11px] font-black uppercase tracking-wider p-0 hover:bg-transparent"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Assigned To
                        {column.getIsSorted() === "asc" ? (
                            <ChevronUp className="ml-2 h-3 w-3" />
                        ) : column.getIsSorted() === "desc" ? (
                            <ChevronDown className="ml-2 h-3 w-3" />
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
                        )}
                    </Button>
                );
            },
            cell: ({ row }: any) => {
                const owner = row.original.owner;
                return (
                    <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-[9px] bg-primary/10 text-primary font-bold">
                                {owner?.name?.substring(0, 2).toUpperCase() || "UN"}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-xs font-medium text-foreground">{owner?.name || "Unassigned"}</span>
                    </div>
                );
            }
        }] : []),
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => {
                const lead = row.original;
                const isConverted = lead.status === "CONVERTED";

                const handleConvert = async () => {
                    const isConfirmed = await confirm({
                        title: "Convert to Deal",
                        description: "Are you sure you want to convert this lead? This action cannot be undone.",
                        confirmText: "Convert Lead"
                    });
                    if (!isConfirmed) return;
                    
                    setLoadingId(lead.id);
                    const result = await convertLeadToDeal(lead.id);
                    if (result?.success) {
                        toast.success(`${lead.firstName} successfully converted to a Deal!`);
                    } else {
                        toast.error(result?.error || "Conversion failed.");
                    }
                    setLoadingId(null);
                };

                return (
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <SendMessageDialog leadId={lead.id} phone={lead.phone} firstName={lead.firstName} compact />
                        <Button
                            size="sm"
                            variant="secondary"
                            className="h-8 px-2.5 text-[11px] font-bold"
                            onClick={handleConvert}
                            disabled={isConverted || loadingId === `convert_${lead.id}`}
                        >
                            {loadingId === `convert_${lead.id}` ? "..." : "Convert"}
                        </Button>
                        {isManagerOrAdmin && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                        <span className="sr-only">Open menu</span>
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <EditLeadDialog lead={lead} organizations={organizations} suggestions={suggestions} />
                                    {isManagerOrAdmin && <AssignLeadDialog lead={lead} />}
                                    {session?.user && (session.user as any).role === "ADMIN" && (
                                        <DropdownMenuItem
                                            className="text-red-600 focus:bg-red-50 focus:text-red-600 cursor-pointer"
                                            onClick={async () => {
                                                const isConfirmed = await confirm({
                                                    title: "Delete Lead",
                                                    description: "Are you sure you want to delete this lead? This cannot be undone.",
                                                    variant: "destructive",
                                                    confirmText: "Delete"
                                                });
                                                if (isConfirmed) {
                                                    setLoadingId(`delete_${lead.id}`);
                                                    const res = await deleteLead(lead.id);
                                                    if (res.success) {
                                                        toast.success("Lead deleted successfully.");
                                                    } else {
                                                        toast.error(res.error || "Failed to delete lead.");
                                                    }
                                                    setLoadingId(null);
                                                }
                                            }}
                                            disabled={loadingId === `delete_${lead.id}`}
                                        >
                                            {loadingId === `delete_${lead.id}` ? "Deleting..." : "Delete"}
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                );
            },
        },
    ];

    const table = useReactTable({
        data: filteredData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onSortingChange: setSorting,
        state: {
            sorting,
        },
        initialState: {
            pagination: {
                pageSize: 15, // Set to 15 per user's request
            },
            sorting: [
                { id: "createdAt", desc: true }
            ]
        },
    });

    return (
        <div className="flex flex-col gap-4">
            {/* Filter Toolbar */}
            <div className="flex flex-col md:flex-row gap-3 items-center bg-card p-4 rounded-xl border border-border shadow-sm transition-all duration-300">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, email, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-muted border-border focus:bg-background transition-all h-10 rounded-lg"
                    />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full md:w-[140px] bg-muted border-border h-10 rounded-lg font-medium text-foreground">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Status</SelectItem>
                            <SelectItem value="NEW">New</SelectItem>
                            <SelectItem value="CONVERTED">Converted</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={sourceFilter} onValueChange={setSourceFilter}>
                        <SelectTrigger className="w-full md:w-[140px] bg-muted border-border h-10 rounded-lg font-medium text-foreground">
                            <SelectValue placeholder="Source" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Sources</SelectItem>
                            {allSources.map((s) => (
                                <SelectItem key={s} value={s}>{formatSource(s)}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <div className="relative">
                        <DatePickerWithRange date={dateRange} setDate={setDateRange} />
                    </div>

                    {(searchQuery || statusFilter !== "ALL" || sourceFilter !== "ALL" || dateRange) && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                setSearchQuery("");
                                setStatusFilter("ALL");
                                setSourceFilter("ALL");
                                setDateRange(undefined);
                            }}
                            className="text-muted-foreground hover:text-foreground h-10 w-10 shrink-0"
                            title="Clear all filters"
                        >
                            <FilterX className="w-4 h-4" />
                        </Button>
                    )}
                </div>
            </div>

            {selectedIds.size > 0 && (
                <div className="mb-4 p-3 bg-primary text-primary-foreground rounded-lg flex items-center justify-between animate-in slide-in-from-top-2 duration-300 shadow-xl border border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-1.5 rounded-md">
                            <ShieldAlert className="w-4 h-4 text-emerald-400" />
                        </div>
                        <span className="text-sm font-medium">
                            <span className="font-bold text-emerald-400">{selectedIds.size}</span> leads selected
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary-foreground/70 hover:text-primary-foreground hover:bg-white/10"
                            onClick={() => setSelectedIds(new Set())}
                        >
                            Deselect all
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            className="bg-red-500 hover:bg-red-600 shadow-sm"
                            onClick={handleBulkDelete}
                            disabled={loadingId === "bulk_delete"}
                        >
                            {loadingId === "bulk_delete" ? "Deleting..." : (
                                <>
                                    <Trash2 className="w-3.5 h-3.5 mr-2" />
                                    Delete Selection
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            )}

            <div className="rounded-xl border border-border bg-card shadow-sm overflow-x-auto custom-scrollbar">
                <Table>
                    <TableHeader className="bg-muted/30">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent border-border">
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="h-11 px-4 text-[11px] font-black uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    className="cursor-pointer hover:bg-muted/50 transition-colors border-border group"
                                    onClick={() => setSelectedLead(row.original)}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="px-4 py-2.5 text-[13px] whitespace-nowrap align-middle">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    No leads found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between px-2 py-4">
                <div className="flex-1 text-sm text-muted-foreground">
                    Showing {table.getRowModel().rows.length} of {filteredData.length} leads.
                </div>
                <div className="flex items-center space-x-6 lg:space-x-8">
                    <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium">Rows per page</p>
                        <Select
                            value={`${table.getState().pagination.pageSize}`}
                            onValueChange={(value) => table.setPageSize(Number(value))}
                        >
                            <SelectTrigger className="h-8 w-[70px]">
                                <SelectValue placeholder={table.getState().pagination.pageSize} />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[15, 30, 50, 100].map((pageSize) => (
                                    <SelectItem key={pageSize} value={`${pageSize}`}>
                                        {pageSize}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex w-[100px] items-center justify-center text-sm font-medium">
                        Page {table.getState().pagination.pageIndex + 1} of{" "}
                        {table.getPageCount() || 1}
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            className="h-8 w-8 p-0"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            <span className="sr-only">Go to previous page</span>
                            {"<"}
                        </Button>
                        <Button
                            variant="outline"
                            className="h-8 w-8 p-0"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            <span className="sr-only">Go to next page</span>
                            {">"}
                        </Button>
                    </div>
                </div>
            </div>

            <LeadSheet
                lead={selectedLead}
                isOpen={!!selectedLead}
                onClose={() => setSelectedLead(null)}
            />
        </div>
    );
}
