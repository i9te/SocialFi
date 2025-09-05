import { useQuery } from "@tanstack/react-query";
import PostCard from "@/components/social/post-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Post, User } from "@shared/schema";

export default function Explore() {
  const { data: trendingPosts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts/trending'],
  });

  const { data: recommendedUsers, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ['/api/users/recommended'],
  });

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
        <div className="flex h-16 items-center gap-x-4 px-4 sm:gap-x-6 sm:px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-x-4">
            <div className="lg:hidden gradient-bg w-8 h-8 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">I9</span>
            </div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="page-title">Explore</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content - Trending Posts */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6" data-testid="text-trending-title">Trending Posts</h2>
                
                <div className="space-y-6" data-testid="trending-posts">
                  {postsLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="bg-card rounded-xl border border-border shadow-sm p-6">
                        <div className="flex space-x-4">
                          <Skeleton className="w-12 h-12 rounded-full" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-32 w-full rounded-lg" />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : trendingPosts && trendingPosts.length > 0 ? (
                    trendingPosts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="text-muted-foreground mb-4">
                        <svg className="w-16 h-16 mx-auto mb-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">No trending posts</h3>
                      <p className="text-muted-foreground">Check back later for trending content</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar - Recommended Users & Stats */}
            <div className="space-y-6">
              {/* Trending Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2" data-testid="text-trending-stats-title">
                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
                    </svg>
                    Trending Topics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between" data-testid="trend-defi">
                    <span className="font-medium">#DeFi</span>
                    <span className="text-sm text-muted-foreground">1.2K posts</span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="trend-nft">
                    <span className="font-medium">#NFT</span>
                    <span className="text-sm text-muted-foreground">856 posts</span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="trend-web3">
                    <span className="font-medium">#Web3</span>
                    <span className="text-sm text-muted-foreground">643 posts</span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="trend-socialfi">
                    <span className="font-medium">#SocialFi</span>
                    <span className="text-sm text-muted-foreground">421 posts</span>
                  </div>
                </CardContent>
              </Card>

              {/* Recommended Users */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2" data-testid="text-recommended-title">
                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
                    </svg>
                    Who to Follow
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {usersLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center space-x-3">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <div className="flex-1 space-y-1">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                        <Skeleton className="h-8 w-16 rounded-md" />
                      </div>
                    ))
                  ) : recommendedUsers && recommendedUsers.length > 0 ? (
                    recommendedUsers.slice(0, 5).map((user) => (
                      <div key={user.id} className="flex items-center space-x-3" data-testid={`user-recommendation-${user.id}`}>
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={user.avatar || undefined} />
                          <AvatarFallback>{user.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate" data-testid={`text-username-${user.id}`}>
                            {user.displayName}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">@{user.username}</p>
                        </div>
                        <Button size="sm" variant="outline" data-testid={`button-follow-${user.id}`}>
                          Follow
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No recommendations available</p>
                  )}
                </CardContent>
              </Card>

              {/* Platform Stats */}
              <Card>
                <CardHeader>
                  <CardTitle data-testid="text-stats-title">Platform Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between" data-testid="stat-active-users">
                    <span className="text-muted-foreground">Active Users</span>
                    <span className="font-semibold">12.5K</span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="stat-total-posts">
                    <span className="text-muted-foreground">Total Posts</span>
                    <span className="font-semibold">45.2K</span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="stat-tokens-distributed">
                    <span className="text-muted-foreground">Tokens Distributed</span>
                    <span className="font-semibold">2.1M I9T</span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="stat-verified-users">
                    <span className="text-muted-foreground">Verified Users</span>
                    <span className="font-semibold">1.8K</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
