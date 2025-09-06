import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Profile } from "@/types";

export default function SettingsPage() {
    const { address } = useAccount();
    const queryClient = useQueryClient();

    const [displayName, setDisplayName] = useState('');
    const [bio, setBio] = useState('');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    // Fetch the current user's profile to pre-fill the form
    const { data: currentUserProfile, isLoading } = useQuery<Profile | null>({
        queryKey: ['currentUserProfile', address],
        queryFn: async () => {
            if (!address) return null;
            const { data } = await supabase.from('users').select('*').eq('wallet_address', address).single();
            return data;
        },
        enabled: !!address,
    });
    const currentUserId = currentUserProfile?.id;

    // Pre-fill the form once the user's data is loaded
    useEffect(() => {
        if (currentUserProfile) {
            setDisplayName(currentUserProfile.display_name);
            setBio(currentUserProfile.bio || '');
            setAvatarPreview(currentUserProfile.avatar || null);
        }
    }, [currentUserProfile]);

    // Mutation to update the profile
    const updateProfileMutation = useMutation({
        mutationFn: async ({ displayName, bio, avatarUrl }: { displayName: string, bio: string, avatarUrl?: string }) => {
            if (!currentUserId) throw new Error("User not found");

            let avatarUpdate = avatarUrl ? { avatar: avatarUrl } : {};

            const { error } = await supabase
                .from('users')
                .update({ display_name: displayName, bio, ...avatarUpdate, updated_at: new Date().toISOString() })
                .eq('id', currentUserId);

            if (error) throw error;
        },
        onSuccess: () => {
            alert("Profile updated successfully!");
            queryClient.invalidateQueries({ queryKey: ['currentUserProfile', address] });
        },
        onError: (error) => {
            alert(`Failed to update profile: ${error.message}`);
        }
    });

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        let newAvatarUrl = currentUserProfile?.avatar;

        // Step 1: If a new avatar file is selected, upload it first
        if (avatarFile && currentUserId) {
            const fileExt = avatarFile.name.split('.').pop();
            const filePath = `${currentUserId}/avatar.${fileExt}`;

            // Upload to Supabase Storage, overwriting any existing file
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, avatarFile, { upsert: true });

            if (uploadError) {
                alert(`Error uploading avatar: ${uploadError.message}`);
                return;
            }

            // Get the public URL of the newly uploaded file
            const { data: urlData } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);
            
            newAvatarUrl = `${urlData.publicUrl}?t=${new Date().getTime()}`; // Add timestamp to prevent caching issues
        }

        // Step 2: Update the profile with new text and the new avatar URL
        updateProfileMutation.mutate({
            displayName,
            bio,
            avatarUrl: newAvatarUrl
        });
    };

    if (isLoading) {
        return <div>Loading your profile...</div>;
    }

    return (
        <>
            <header> {/* ... Your Header Component ... */} </header>
            <main className="px-4 sm:px-6 lg:px-8 py-6">
                <div className="max-w-2xl mx-auto">
                    <Card>
                        <CardHeader><CardTitle>Edit Your Profile</CardTitle></CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="flex flex-col items-center space-y-4">
                                    <Avatar className="w-24 h-24">
                                        <AvatarImage src={avatarPreview || undefined} />
                                        <AvatarFallback>{displayName.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <Input id="avatar-upload" type="file" accept="image/png, image/jpeg" onChange={handleFileChange} />
                                </div>
                                <div>
                                    <Label htmlFor="displayName">Display Name</Label>
                                    <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                                </div>
                                <div>
                                    <Label htmlFor="bio">Bio</Label>
                                    <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us about yourself..." />
                                </div>
                                <Button type="submit" className="w-full" disabled={updateProfileMutation.isPending}>
                                    {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </>
    );
}
