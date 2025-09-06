import { useAccount } from "wagmi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Function to create a new profile in Supabase
const createProfile = async ({ wallet_address, username, display_name }: {
    wallet_address: string;
    username: string;
    display_name: string;
}) => {
    const { data, error } = await supabase
        .from('profiles')
        .insert({ wallet_address, username, display_name })
        .select()
        .single();

    if (error) {
        // Check if the error is due to a unique constraint violation (username already taken)
        if (error.code === '23505') { 
            throw new Error(`Username "@${username}" is already taken.`);
        }
        throw new Error(error.message);
    }
    return data;
};

// A component for the profile registration form
function RegisterProfileForm() {
    const { address } = useAccount();
    const queryClient = useQueryClient();
    const [username, setUsername] = useState("");
    const [displayName, setDisplayName] = useState("");

    const createProfileMutation = useMutation({
        mutationFn: createProfile,
        onSuccess: () => {
            alert("Profile created successfully!");
            // Invalidate the profile query to open the gate and let the user in
            queryClient.invalidateQueries({ queryKey: ['profile', address] });
        },
        onError: (error) => {
            alert(`Error: ${error.message}`);
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!address) return;
        createProfileMutation.mutate({
            wallet_address: address,
            username: username.toLowerCase(),
            display_name: displayName,
        });
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl text-center">Create Your Profile</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="username">Unique Username</Label>
                            <Input
                                id="username"
                                placeholder="@username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="displayName">Display Name</Label>
                            <Input
                                id="displayName"
                                placeholder="Your display name"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                required
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={createProfileMutation.isPending}>
                            {createProfileMutation.isPending ? "Creating Profile..." : "Create Profile"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

// The main Gatekeeper component (Off-Chain Version)
export default function UserSetupGate({ children }: { children: React.ReactNode }) {
    const { address, isConnected } = useAccount();

    // Check if a profile for this wallet address already exists in Supabase
    const { data: profile, isLoading } = useQuery({
        queryKey: ['profile', address],
        queryFn: async () => {
            if (!address) return null;
            const { data } = await supabase.from('profiles').select('id').eq('wallet_address', address).single();
            return data;
        },
        enabled: !!address,
    });

    if (!isConnected) {
        return <div>Connecting to wallet...</div>;
    }

    if (isLoading) {
        return <div>Checking profile registry...</div>;
    }

    // If no profile exists, force the user to register
    if (!profile) {
        return <RegisterProfileForm />;
    }

    // If a profile exists, allow the user into the app
    return <>{children}</>;
}
