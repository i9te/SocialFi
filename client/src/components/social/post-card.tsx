import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import VerificationBadge from "@/components/ui/verification-badge";
import { useToast } from "@/hooks/use-toast";
import type { Post } from "@shared/schema";
import { getSupabaseClient } from "@/lib/supabaseClient";

// Tipe data untuk pengguna, sesuaikan dengan skema tabel users kamu
interface UserProfile {
  id: string;
  display_name: string;
  username: string;
  avatar_url: string;
  is_verified: boolean;
  verification_tier: 'blue' | 'gold' | null;
}

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUser = async () => {
      if (!post.authorId) return;

      const { data, error } = await supabase
        .from('profiles') // Ganti 'profiles' dengan nama tabel pengguna kamu di Supabase
        .select(`
          id,
          display_name,
          username,
          avatar_url,
          is_verified,
          verification_tier
        `)
        .eq('id', post.authorId)
        .single();

      if (error) {
        console.error('Error fetching user data:', error.message);
      } else {
        setUser(data);
      }
    };

    fetchUser();
  }, [post.authorId]);

  const handleLike = () => {
    setIsLiked(!isLiked);
    // TODO: Implement actual like functionality
  };

  const handleShare = async () => {
    if (!user) return; // Pastikan data user ada sebelum share
    const shareData = {
      title: `Post by ${user.display_name}`,
      text: post.content,
      url: window.location.href,
    };

    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        const shareText = `${post.content}\n\n- ${user.display_name}\n\nShared from I9TE SocialFi`;
        await navigator.clipboard.writeText(shareText);
        
        toast({
          title: "Post copied to clipboard!",
          description: "Share this post with your friends",
        });
      }
    } catch (err) {
      console.error('Share failed:', err);
      toast({
        title: "Share failed",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    return `${Math.floor(diffInSeconds / 86400)}d`;
  };

  // Tampilkan null atau placeholder jika data user belum dimuat
  if (!user) {
    return null;
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm p-6 hover:shadow-md transition-shadow" data-testid={`post-${post.id}`}>
      <div className="flex space-x-4">
        {/* User Avatar */}
        <div className="flex-shrink-0">
          <div className="gradient-bg p-0.5 rounded-full">
            <Avatar className="w-12 h-12">
              <AvatarImage src={user.avatar_url} alt={`${user.display_name} avatar`} />
              <AvatarFallback className="bg-white">
                {user.display_name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>

        <div className="flex-1">
          {/* Post Header */}
          <div className="flex items-center space-x-2 mb-3">
            <h4 className="font-semibold text-foreground" data-testid={`text-author-${post.id}`}>
              {user.display_name}
            </h4>
            <VerificationBadge isVerified={user.is_verified} tier={user.verification_tier} />
            <span className="text-muted-foreground text-sm" data-testid={`text-username-${post.id}`}>
              @{user.username}
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground text-sm" data-testid={`text-time-${post.id}`}>
              {formatTimeAgo(post.createdAt || new Date())}
            </span>
          </div>

          {/* Post Content */}
          <p className="text-foreground mb-4" data-testid={`text-content-${post.id}`}>
            {post.content}
          </p>

          {/* Post Media */}
          {post.media && post.media.length > 0 && (
            <div className="mb-4">
              {post.media.length === 1 ? (
                <img 
                  src={post.media[0].url} 
                  alt="Post media" 
                  className="rounded-xl w-full h-auto object-cover max-h-96"
                  data-testid={`img-media-${post.id}`}
                />
              ) : (
                <div className="grid grid-cols-2 gap-2 rounded-xl overflow-hidden">
                  {post.media.slice(0, 4).map((media, index) => (
                    <img 
                      key={index}
                      src={media.url} 
                      alt={`Post media ${index + 1}`} 
                      className="w-full h-32 object-cover"
                      data-testid={`img-media-${post.id}-${index}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Poll */}
          {post.pollOptions && post.pollOptions.length > 0 && (
            <div className="space-y-3 mb-4">
              {post.pollOptions.map((option, index) => {
                const totalVotes = post.pollOptions!.reduce((sum, opt) => sum + opt.votes, 0);
                const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                
                return (
                  <button
                    key={index}
                    className="w-full text-left p-3 rounded-lg border border-border hover:border-accent transition-colors"
                    data-testid={`button-poll-option-${post.id}-${index}`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option.option}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full gradient-bg" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-muted-foreground">{Math.round(percentage)}%</span>
                      </div>
                    </div>
                  </button>
                );
              })}
              <div className="text-sm text-muted-foreground">
                {post.pollOptions.reduce((sum, opt) => sum + opt.votes, 0)} votes
              </div>
            </div>
          )}

          {/* Post Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center space-x-6">
              {/* Like Button */}
              <button 
                onClick={handleLike}
                className={`flex items-center space-x-2 transition-colors ${
                  isLiked ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'
                }`}
                data-testid={`button-like-${post.id}`}
              >
                <svg 
                  className="w-5 h-5" 
                  fill={isLiked ? "currentColor" : "none"} 
                  viewBox="0 0 24 24" 
                  strokeWidth="1.5" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
                <span className="text-sm">{(post.likesCount || 0) + (isLiked ? 1 : 0)}</span>
              </button>

              {/* Comment Button */}
              <button className="flex items-center space-x-2 text-muted-foreground hover:text-accent transition-colors" data-testid={`button-comment-${post.id}`}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m0 0v6a2.25 2.25 0 0 1 2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0v6a2.25 2.25 0 0 1-2.25 2.25H18.75A2.25 2.25 0 0 1 21 18v-6m0 0a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                </svg>
                <span className="text-sm">{post.commentsCount}</span>
              </button>

              {/* Repost Button */}
              <button className="flex items-center space-x-2 text-muted-foreground hover:text-accent transition-colors" data-testid={`button-repost-${post.id}`}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 0 0-3.7-3.7 48.678 48.678 0 0 0-7.324 0 4.006 4.006 0 0 0-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 0 0 3.7 3.7 48.656 48.656 0 0 0 7.324 0 4.006 4.006 0 0 0 3.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3 3-3" />
                </svg>
                <span className="text-sm">{post.repostsCount}</span>
              </button>

              {/* Share Button */}
              <button 
                onClick={handleShare}
                className="flex items-center space-x-2 text-muted-foreground hover:text-accent transition-colors"
                data-testid={`button-share-${post.id}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-11.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
                </svg>
              </button>
            </div>

            {/* Tip Button */}
            <div className="flex items-center">
              <Button className="gradient-bg text-white px-4 py-1.5 rounded-full text-sm font-semibold hover:shadow-lg transition-shadow" data-testid={`button-tip-${post.id}`}>
                Tip 10 I9T
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
