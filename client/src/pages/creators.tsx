import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import  VerificationBadge  from "@/components/ui/verification-badge";

// Define the shape of our Profile data from Supabase
interface Profile {
  id: string; // uuid
  wallet_address: string;
  username: string;
  display_name: string;
  bio?: string;
  avatar_url?: string;
  is_verified?: boolean;
  verification_tier?: 'blue' | 'gold';
  followers_count?: number; // Assumes you have this column
  created_at: string;
}

// --- Data Fetching Functions for Supabase ---

// Gets a list of profiles, sorted by a specific column
const getProfiles = async (orderBy: string, ascending: boolean, limit: number = 10): Promise<Profile[]> => {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order(orderBy, { ascending })
        .limit(limit);
    if (error) throw new Error(error.message);
    return data || [];
};

// Gets only verified profiles
const getVerifiedProfiles = async (): Promise<Profile[]> => {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_verified', true)
        .order('followers_count', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
};

// Gets the current user's profile and the IDs of people they follow
const getCurrentUserFollowing = async (userId: string) => {
    const { data, error } = await supabase
        .from('followers')
        .select('following_id')
        .eq('follower_id', userId);
    if (error) throw new Error(error.message);
    return data.map(item => item.following_id); // Return an array of IDs
};

// --- Main Component ---

export default function CreatorsPage() {
  const queryClient = useQueryClient();
  const { address } = useAccount();

  // First, get the current user's profile ID from their wallet address
  const { data: currentUserProfile } = useQuery({
    queryKey: ['profile', address],
    queryFn: async () => {
        if (!address) return null;
        const { data } = await supabase.from('profiles').select('id').eq('wallet_address', address).single();
        return data;
    },
    enabled: !!address,
  });
  const currentUserId = currentUserProfile?.id;

  // Fetch the list of user IDs that the current user is following
  const { data: followingIds = [] } = useQuery({
      queryKey: ['following', currentUserId],
      queryFn: () => getCurrentUserFollowing(currentUserId!),
      enabled: !!currentUserId,
  });

  // --- Queries for each Tab ---
  const { data: featuredCreators, isLoading: featuredLoading } = useQuery({
    queryKey: ['creators', 'featured'],
    queryFn: () => getProfiles('followers_count', false, 6), // Top 6 by followers
  });
  const { data: verifiedCreators, isLoading: verifiedLoading } = useQuery({
    queryKey: ['creators', 'verified'],
    queryFn: getVerifiedProfiles,
  });
  const { data: newCreators, isLoading: newLoading } = useQuery({
    queryKey: ['creators', 'new'],
    queryFn: () => getProfiles('created_at', false, 6), // Newest 6 creators
  });
  
  // --- Follow / Unfollow Mutations ---
  const followMutation = useMutation({
    mutationFn: (creatorId: string) => {
      if (!currentUserId) throw new Error("Not logged in");
      return supabase.from('followers').insert({ follower_id: currentUserId, following_id: creatorId });
    },
    onSuccess: () => {
      // Invalidate queries to refresh the following list and potentially follower counts
      queryClient.invalidateQueries({ queryKey: ['following', currentUserId] });
      queryClient.invalidateQueries({ queryKey: ['creators'] });
    }
  });

  const unfollowMutation = useMutation({
    mutationFn: (creatorId: string) => {
      if (!currentUserId) throw new Error("Not logged in");
      return supabase.from('followers').delete().match({ follower_id: currentUserId, following_id: creatorId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['following', currentUserId] });
      queryClient.invalidateQueries({ queryKey: ['creators'] });
    }
  });
  
  // A small, reusable component to render a list of creators
  const CreatorList = ({ creators, isLoading }: { creators: Profile[] | undefined, isLoading: boolean }) => {
    if (isLoading) {
      return Array.from({ length: 6 }).map((_, i) => (
        <Card key={i}><CardContent className="p-6"><Skeleton className="w-full h-48" /></CardContent></Card>
      ));
    }
    if (!creators || creators.length === 0) {
      return <div className="col-span-full text-center py-12"><p className="text-muted-foreground">No creators found.</p></div>;
    }
    return creators.map((creator) => {
      const isFollowing = followingIds.includes(creator.id);
      return (
        <Card key={creator.id} className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <Avatar className="w-20 h-20"><AvatarImage src={creator.avatar_url} /><AvatarFallback>{creator.display_name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
              <div className="space-y-1">
                <div className="flex items-center gap-2 justify-center">
                  <h4 className="font-semibold text-foreground">{creator.display_name}</h4>
                  <VerificationBadge isVerified={creator.is_verified} tier={creator.verification_tier} />
                </div>
                <p className="text-sm text-muted-foreground">@{creator.username}</p>
                <p className="text-xs text-muted-foreground">{(creator.followers_count || 0).toLocaleString()} followers</p>
              </div>
              <Button 
                className="w-full" 
                variant={isFollowing ? "secondary" : "outline"}
                onClick={() => isFollowing ? unfollowMutation.mutate(creator.id) : followMutation.mutate(creator.id)}
                disabled={followMutation.isPending || unfollowMutation.isPending || !currentUserId || currentUserId === creator.id}
              >
                {isFollowing ? "Following" : "Follow"}
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    });
  };

  return (
    <>
      {/* Header and Banner sections remain the same... */}
      <header>...</header>
      <main className="px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-6xl mx-auto space-y-8">
              {/* Banner cards... */}
              <Tabs defaultValue="featured" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="featured">Featured</TabsTrigger>
                      <TabsTrigger value="verified">Verified</TabsTrigger>
                      <TabsTrigger value="trending">Trending</TabsTrigger> {/* Note: Trending is same as featured for now */}
                      <TabsTrigger value="new">New</TabsTrigger>
                  </TabsList>

                  <TabsContent value="featured">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                          <CreatorList creators={featuredCreators} isLoading={featuredLoading} />
                      </div>
                  </TabsContent>
                  <TabsContent value="verified">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                           <CreatorList creators={verifiedCreators} isLoading={verifiedLoading} />
                      </div>
                  </TabsContent>
                  <TabsContent value="trending">
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                          <CreatorList creators={featuredCreators} isLoading={featuredLoading} />
                      </div>
                  </TabsContent>
                  <TabsContent value="new">
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                          <CreatorList creators={newCreators} isLoading={newLoading} />
                      </div>
                  </TabsContent>
              </Tabs>
          </div>
      </main>
    </>
  );
}
