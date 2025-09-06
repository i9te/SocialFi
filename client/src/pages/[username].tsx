import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import PostCard from "@/components/social/post-card"; 
import  VerificationBadge  from "@/components/ui/verification-badge";
import type { PostWithAuthor, Profile } from "@/types"; // Asumsi Anda punya file types.ts

// --- Fungsi Pengambilan Data dari Supabase ---

const getProfileByUsername = async (username: string): Promise<Profile | null> => {
    if (!username) return null;
    const { data, error } = await supabase.from('users').select('*').eq('username', username).single();
    if (error) {
        // Jika tidak ditemukan, kembalikan null, jangan lempar error
        if (error.code === 'PGRST116') return null;
        throw new Error(error.message);
    }
    return data;
};

const getPostsByAuthorId = async (authorId: string): Promise<PostWithAuthor[]> => {
    if (!authorId) return [];
    const { data, error } = await supabase
        .from('posts')
        .select(`
            id, content, created_at, author_id,
            profiles:users (
                username, display_name, avatar, is_verified, verification_tier
            )
        `)
        .eq('author_id', authorId)
        .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data as any;
};


export default function UserProfilePage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { username } = router.query;
    const { address: walletAddress } = useAccount();

    const { data: currentUserProfile } = useQuery({
        queryKey: ['currentUserProfile', walletAddress],
        queryFn: async () => {
            if (!walletAddress) return null;
            const { data } = await supabase.from('users').select('id, following_count').eq('wallet_address', walletAddress).single();
            return data;
        },
        enabled: !!walletAddress,
    });
    const currentUserId = currentUserProfile?.id;
    
    const { data: profile, isLoading: isProfileLoading } = useQuery({
        queryKey: ['profile', username],
        queryFn: () => getProfileByUsername(username as string),
        enabled: !!username,
    });

    const { data: userPosts, isLoading: postsLoading } = useQuery({
        queryKey: ['posts', profile?.id],
        queryFn: () => getPostsByAuthorId(profile!.id),
        enabled: !!profile,
    });
    
    const { data: followingIds = [] } = useQuery({
        queryKey: ['following', currentUserId],
        queryFn: async () => {
            if (!currentUserId) return [];
            const { data } = await supabase.from('follows').select('following_id').eq('follower_id', currentUserId);
            return data?.map(item => item.following_id) || [];
        },
        enabled: !!currentUserId,
    });

    const followMutation = useMutation({
        mutationFn: (creatorId: string) => {
            if (!currentUserId) throw new Error("User not logged in");
            return supabase.from('follows').insert({ follower_id: currentUserId, following_id: creatorId });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['following', currentUserId] });
            queryClient.invalidateQueries({ queryKey: ['profile', username] }); // Refresh data profil untuk update follower count
        }
    });

    const unfollowMutation = useMutation({
        mutationFn: (creatorId: string) => {
            if (!currentUserId) throw new Error("User not logged in");
            return supabase.from('follows').delete().match({ follower_id: currentUserId, following_id: creatorId });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['following', currentUserId] });
            queryClient.invalidateQueries({ queryKey: ['profile', username] });
        }
    });

    if (isProfileLoading) {
        return <div className="text-center p-8">Loading profile...</div>;
    }

    if (!profile) {
        return <div className="text-center p-8">Sorry, this profile could not be found.</div>;
    }
    
    const isOwnProfile = currentUserId === profile.id;
    const isFollowing = followingIds.includes(profile.id);
    const followInProgress = followMutation.isPending || unfollowMutation.isPending;

    return (
        <>
            <header className="sticky top-0 z-40 glass-effect border-b border-border">
                <div className="flex h-16 items-center px-4 sm:px-6 lg:px-8">
                    <h1 className="text-xl font-semibold text-foreground">{profile.display_name}'s Profile</h1>
                </div>
            </header>
            <main className="px-4 sm:px-6 lg:px-8 py-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="bg-muted h-32 rounded-lg mb-6 relative">
                                <div className="absolute -bottom-12 left-6">
                                    <Avatar className="w-24 h-24 border-4 border-card">
                                        <AvatarImage src={profile.avatar || undefined} />
                                        <AvatarFallback className="text-3xl">{profile.display_name.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="absolute top-4 right-4">
                                    {isOwnProfile ? (
                                        <Button variant="outline">Edit Profile</Button>
                                    ) : (
                                        <Button 
                                            variant={isFollowing ? "secondary" : "default"}
                                            onClick={() => isFollowing ? unfollowMutation.mutate(profile.id) : followMutation.mutate(profile.id)}
                                            disabled={followInProgress}
                                        >
                                            {followInProgress ? "..." : (isFollowing ? "Following" : "Follow")}
                                        </Button>
                                    )}
                                </div>
                            </div>
                            
                            <div className="mt-16 pt-2 space-y-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h2 className="text-2xl font-bold text-foreground">{profile.display_name}</h2>
                                        <VerificationBadge isVerified={profile.is_verified} tier={profile.verification_tier} />
                                    </div>
                                    <p className="text-muted-foreground">@{profile.username}</p>
                                </div>
                                
                                {profile.bio && <p className="text-foreground">{profile.bio}</p>}
                                
                                <div className="flex gap-6 text-sm">
                                    <div><span className="font-semibold">{profile.following_count || 0}</span><span className="text-muted-foreground ml-1">Following</span></div>
                                    <div><span className="font-semibold">{profile.followers_count || 0}</span><span className="text-muted-foreground ml-1">Followers</span></div>
                                </div>
                                
                                <div className="flex items-center text-sm text-muted-foreground">
                                    <span>Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Tabs defaultValue="posts">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="posts">Posts</TabsTrigger>
                            <TabsTrigger value="likes" disabled>Likes</TabsTrigger>
                            <TabsTrigger value="media" disabled>Media</TabsTrigger>
                            <TabsTrigger value="nfts" disabled>NFTs</TabsTrigger>
                        </TabsList>

                        <TabsContent value="posts" className="space-y-6">
                            {postsLoading ? <Skeleton className="h-24 w-full" /> : userPosts && userPosts.length > 0 ? (
                                userPosts.map((post) => (
                                    <PostCard key={post.id} post={post} />
                                ))
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">This user hasn't posted anything yet.</div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </>
    );
}
