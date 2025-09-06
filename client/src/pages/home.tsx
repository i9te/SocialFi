import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import VerificationBadge from "@/components/ui/verification-badge";
import { Link } from 'react-router-dom';

// Import the new function
import { supabase } from "@/lib/supabaseClient";

// Define the shape of our data. A Post now includes nested Profile info.
interface PostWithAuthor {
  id: number;
  content: string;
  created_at: string;
  user_id: string;
  // This profile data will be joined and returned by our database function
  profiles: {
    username: string;
    display_name: string;
    avatar_url?: string;
    is_verified?: boolean;
    verification_tier?: 'blue' | 'gold';
  };
}

// --- Reusable Child Components ---
// Component for the "Create Post" form
function PostComposer({ currentUserId, currentUserAvatar }: { currentUserId: string, currentUserAvatar?: string }) {
    const [content, setContent] = useState("");
    const queryClient = useQueryClient();
    const createPostMutation = useMutation({
        mutationFn: (newPost: { content: string, user_id: string }) => {
            if (!supabase) throw new Error("Supabase client is not available.");
            return supabase.from('posts').insert(newPost);
        },
        onSuccess: () => {
            setContent("");
            queryClient.invalidateQueries({ queryKey: ['feed'] });
        },
        onError: (error) => {
            alert(`Could not create post: ${error.message}`);
        }
    });
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;
        createPostMutation.mutate({ content, user_id: currentUserId });
    };
    return (
        <Card>
            <CardContent className="p-4">
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex gap-4">
                         <Avatar>
                            <AvatarImage src={currentUserAvatar} />
                            <AvatarFallback>?</AvatarFallback>
                        </Avatar>
                        <Textarea
                            placeholder="What's happening?"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="flex-1 border-none focus:ring-0"
                        />
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit" disabled={!content.trim() || createPostMutation.isPending}>
                            {createPostMutation.isPending ? "Posting..." : "Post"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

// Component to display a single post card in the feed
function PostCard({ post }: { post: PostWithAuthor }) {
    return (
        <Card>
            <CardContent className="p-4 flex gap-4">
                <Avatar>
                    <AvatarImage src={post.profiles.avatar_url} />
                    <AvatarFallback>{post.profiles.display_name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="font-bold">{post.profiles.display_name}</span>
                        <VerificationBadge isVerified={post.profiles.is_verified} tier={post.profiles.verification_tier} />
                        <Link to={`/${post.profiles.username}`}>
                            <span className="text-sm text-muted-foreground hover:underline">@{post.profiles.username}</span>
                        </Link>
                        <span className="text-sm text-muted-foreground">&middot;</span>
                        <span className="text-sm text-muted-foreground">{new Date(post.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="whitespace-pre-wrap">{post.content}</p>
                </div>
            </CardContent>
        </Card>
    );
}

// --- Main Page Component ---
export default function HomePage() {
    const { address } = useAccount();

  // Get the current user's full profile to get their ID and avatar
  const { data: currentUserProfile } = useQuery({
    queryKey: ['profile', address],
    queryFn: async () => {
        if (!address || !supabase) return null;
        const { data } = await supabase.from('profiles').select('*').eq('wallet_address', address).single();
        return data;
    },
    enabled: !!address && !!supabase, // Add a check for supabase
  });
  const currentUserId = currentUserProfile?.id;
  
  // Fetch the user's feed using a custom Supabase RPC function
  const { data: feed, isLoading: isFeedLoading } = useQuery({
    queryKey: ['feed', currentUserId],
    queryFn: async () => {
        if (!currentUserId || !supabase) return [];
        const { data, error } = await supabase.rpc('get_feed_for_user', { requestor_id: currentUserId });
        if (error) throw new Error(error.message);
        return data as PostWithAuthor[];
    },
    enabled: !!currentUserId && !!supabase, // Add a check for supabase
  });

  return (
    <>
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
          <div className="flex h-16 items-center px-4 sm:px-6 lg:px-8">
              <h1 className="text-xl font-semibold text-foreground">Home</h1>
          </div>
      </header>
      <main className="px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-2xl mx-auto space-y-6">
              {currentUserId && <PostComposer currentUserId={currentUserId} currentUserAvatar={currentUserProfile?.avatar_url} />}
              {isFeedLoading && (
                  Array.from({ length: 5 }).map((_, i) => (
                      <Card key={i}><CardContent className="p-4"><Skeleton className="w-full h-24" /></CardContent></Card>
                  ))
              )}
              {feed && feed.length > 0 ? (
                  feed.map((post) => <PostCard key={post.id} post={post} />)
              ) : !isFeedLoading ? (
                  <div className="text-center py-12">
                      <h3 className="text-lg font-semibold">Your Feed is Empty</h3>
                      <p className="text-muted-foreground">Follow creators to see their posts here, or create your first post!</p>
                  </div>
              ) : null}
          </div>
      </main>
    </>
  );
}
