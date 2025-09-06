import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { getSupabaseClient } from "@/lib/supabaseClient";
import PostCard from "@/components/social/post-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PostWithAuthor, Profile } from "@/types";

// --- Data Fetching Functions for Supabase ---

// 1. Get trending posts (top 20 most liked)
const getTrendingPosts = async (): Promise<PostWithAuthor[]> => {
    const { data, error } = await supabase
        .from('posts')
        .select(`*, profiles:users(*)`)
        .order('likes_count', { ascending: false })
        .limit(20);
    if (error) throw new Error(error.message);
    return data as any || [];
};

// 2. Get recommended users to follow
const getRecommendedUsers = async (currentUserId?: string, followingIds?: string[]): Promise<Profile[]> => {
    if (!currentUserId || !followingIds) return [];
    // Exclude users we already follow and ourselves
    const excludeIds = [...followingIds, currentUserId];

    const { data, error } = await supabase
        .from('users')
        .select('*')
        .not('id', 'in', `(${excludeIds.join(',')})`)
        .order('followers_count', { ascending: false })
        .limit(5);

    if (error) throw new Error(error.message);
    return data || [];
};

// --- Main Component ---

export default function ExplorePage() {
    const { address } = useAccount();
    const queryClient = useQueryClient();

    // Get current user's profile to know their ID
    const { data: currentUserProfile } = useQuery({
        queryKey: ['currentUserProfile', address],
        queryFn: async () => {
            if (!address) return null;
            const { data } = await supabase.from('users').select('id').eq('wallet_address', address).single();
            return data;
        },
        enabled: !!address,
    });
    const currentUserId = currentUserProfile?.id;

    // Get the list of IDs the current user follows
    const { data: followingIds = [] } = useQuery({
        queryKey: ['following', currentUserId],
        queryFn: async () => {
            if (!currentUserId) return [];
            const { data } = await supabase.from('follows').select('following_id').eq('follower_id', currentUserId);
            return data?.map(item => item.following_id) || [];
        },
        enabled: !!currentUserId,
    });
    
    // --- Queries for Page Content ---
    const { data: trendingPosts, isLoading: postsLoading } = useQuery({
        queryKey: ['posts', 'trending'],
        queryFn: getTrendingPosts,
    });

    const { data: recommendedUsers, isLoading: usersLoading } = useQuery({
        queryKey: ['users', 'recommended', followingIds],
        queryFn: () => getRecommendedUsers(currentUserId, followingIds),
        enabled: !!currentUserId,
    });
    
    const { data: platformStats, isLoading: statsLoading } = useQuery({
        queryKey: ['platformStats'],
        queryFn: async () => {
            const { data, error } = await supabase.rpc('get_platform_stats');
            if (error) throw new Error(error.message);
            return data;
        },
    });

    // Follow/Unfollow mutations (can be extracted to a custom hook later)
    const followMutation = useMutation({ /* ... logic from CreatorsPage ... */ });
    // ...etc

    return (
        <>
            <header> {/* ... Your Header Component ... */} </header>
            <main className="px-4 sm:px-6 lg:px-8 py-6">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content - Trending Posts */}
                        <div className="lg:col-span-2 space-y-6">
                            <h2 className="text-2xl font-bold text-foreground">Trending Posts</h2>
                            <div className="space-y-6">
                                {postsLoading ? (
                                    Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
                                ) : trendingPosts && trendingPosts.length > 0 ? (
                                    trendingPosts.map((post) => <PostCard key={post.id} post={post} />)
                                ) : (
                                    <p className="text-center py-12 text-muted-foreground">No trending posts right now.</p>
                                )}
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Who to Follow */}
                            <Card>
                                <CardHeader><CardTitle>Who to Follow</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                    {usersLoading ? (
                                        Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
                                    ) : recommendedUsers?.map((user) => (
                                        <div key={user.id} className="flex items-center space-x-3">
                                            <Avatar className="w-10 h-10"><AvatarImage src={user.avatar || undefined} /><AvatarFallback>{user.display_name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
                                            <div className="flex-1 min-w-0"><p className="font-medium text-foreground truncate">{user.display_name}</p><p className="text-sm text-muted-foreground truncate">@{user.username}</p></div>
                                            <Button size="sm" variant="outline">Follow</Button>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Platform Stats */}
                            <Card>
                                <CardHeader><CardTitle>Platform Stats</CardTitle></CardHeader>
                                <CardContent className="space-y-3">
                                    {statsLoading ? <Skeleton className="h-24 w-full" /> : (
                                        <>
                                            <div className="flex items-center justify-between"><span className="text-muted-foreground">Total Users</span><span className="font-semibold">{platformStats?.total_users?.toLocaleString()}</span></div>
                                            <div className="flex items-center justify-between"><span className="text-muted-foreground">Total Posts</span><span className="font-semibold">{platformStats?.total_posts?.toLocaleString()}</span></div>
                                            <div className="flex items-center justify-between"><span className="text-muted-foreground">Total Likes</span><span className="font-semibold">{platformStats?.total_likes?.toLocaleString()}</span></div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                             {/* Trending Topics (Static for now) */}
                            <Card>
                                <CardHeader><CardTitle>Trending Topics</CardTitle></CardHeader>
                                <CardContent className="space-y-3">
                                    <p className="text-sm text-muted-foreground">Note: Hashtag trending is a complex feature planned for a future version.</p>
                                    <div className="flex items-center justify-between"><span className="font-medium">#SocialFi</span><span className="text-sm text-muted-foreground">Coming Soon</span></div>
                                    <div className="flex items-center justify-between"><span className="font-medium">#Crypto</span><span className="text-sm text-muted-foreground">Coming Soon</span></div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}

