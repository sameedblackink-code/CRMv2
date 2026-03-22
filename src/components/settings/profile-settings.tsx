"use client";

import { useState } from "react";
import { updateUserSettings } from "@/lib/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export function ProfileSettings({ initialUser }: { initialUser: any }) {
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState(initialUser?.name || "");
    const router = useRouter();

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const result = await updateUserSettings({ name });
        if (result.success) {
            router.refresh();
        }
        setLoading(false);
    };

    return (
        <Card className="shadow-sm border-border/60 bg-card/60 backdrop-blur-sm">
            <form onSubmit={handleSave}>
                <CardHeader>
                    <CardTitle>My Profile</CardTitle>
                    <CardDescription>Update your personal information and how others see you.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                        />
                    </div>
                    <div className="space-y-2 text-muted-foreground italic text-sm">
                        <Label>Email Address</Label>
                        <p>{initialUser?.email}</p>
                    </div>
                </CardContent>
                <CardFooter className="border-t border-border/50 px-6 py-4">
                    <Button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Save Profile"}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
