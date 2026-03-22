"use client";

import { Bell, Search, Menu, LogOut, User as UserIcon, Settings, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { signOut } from "next-auth/react";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { ThemeToggle } from "./theme-toggle";
import { GlobalSearch } from "./global-search";

export function TopBar({ user }: { user?: { name: string; role: string; email?: string } }) {
    return (
        <header className="h-16 border-b border-border/40 bg-background/95 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6">
            <div className="flex items-center flex-1 gap-4">
                <Button variant="ghost" size="icon" className="md:hidden hover:bg-muted">
                    <Menu className="h-5 w-5 text-muted-foreground" />
                </Button>

                <GlobalSearch />
            </div>


            <div className="flex items-center gap-2">
                <ThemeToggle />

                {/* Notifications Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full transition-all">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background animate-pulse" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 p-2">
                        <DropdownMenuLabel className="font-bold text-foreground px-2 py-1.5">Latest Notifications</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="py-4 px-2 text-center text-muted-foreground text-sm italic">
                            No new notifications at the moment.
                        </div>
                        <DropdownMenuSeparator />
                        <Link href="/dashboard/activities" passHref>
                            <DropdownMenuItem className="justify-center text-primary font-semibold text-xs cursor-pointer hover:bg-primary/5">
                                View All Notifications
                            </DropdownMenuItem>
                        </Link>
                    </DropdownMenuContent>
                </DropdownMenu>

                <Separator orientation="vertical" className="h-6 opacity-30 mx-2" />

                {/* User Profile Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-3 cursor-pointer group hover:bg-muted/50 p-1.5 rounded-full transition-all pl-3 border border-transparent hover:border-border/50 active:scale-95">
                            <div className="flex flex-col items-end hidden sm:flex">
                                <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{user?.name || "User"}</span>
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{user?.role || "Role"}</span>
                            </div>
                            <Avatar className="h-9 w-9 border-2 border-background shadow-md transition-transform group-hover:scale-105 ring-2 ring-primary/5">
                                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                                    {user?.name?.substring(0, 2).toUpperCase() || "US"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 p-2 mt-2">
                        <div className="flex flex-col space-y-1 p-2">
                            <p className="text-sm font-bold text-foreground leading-none">{user?.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                        </div>
                        <DropdownMenuSeparator />
                            <>
                                <Link href="/dashboard/settings#profile" passHref>
                                    <DropdownMenuItem className="gap-2 cursor-pointer py-2 text-muted-foreground hover:text-foreground">
                                        <UserIcon className="w-4 h-4" />
                                        <span>My Profile</span>
                                    </DropdownMenuItem>
                                </Link>
                                <Link href="/dashboard/settings#general" passHref>
                                    <DropdownMenuItem className="gap-2 cursor-pointer py-2 text-muted-foreground hover:text-foreground">
                                        <Settings className="w-4 h-4" />
                                        <span>Account Settings</span>
                                    </DropdownMenuItem>
                                </Link>
                                <Link href="/dashboard/settings#security" passHref>
                                    <DropdownMenuItem className="gap-2 cursor-pointer py-2 text-muted-foreground hover:text-foreground">
                                        <Shield className="w-4 h-4" />
                                        <span>Security</span>
                                    </DropdownMenuItem>
                                </Link>
                                <DropdownMenuSeparator />
                            </>
                        <DropdownMenuItem
                            className="gap-2 cursor-pointer py-2 text-destructive focus:bg-destructive/10 focus:text-destructive font-bold"
                            onClick={() => signOut({ callbackUrl: "/digicrm/auth/signin" })}
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Sign out</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}

