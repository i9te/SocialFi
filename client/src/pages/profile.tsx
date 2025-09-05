import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import PostCard from "@/components/social/post-card";
import VerificationBadge from "@/components/ui/verification-badge";
import type { Post, User } from "@shared/schema";

// Mock current user - in real app this would come from auth context
const mockUser: User = {
  id: "current-user-id",
  username: "johndoe",
  email: "john@example.com",
  password: "", // Won't be shown
  displayName: "John Doe",
  bio: "Building the future of decentralized social media 🚀 | Web3 enthusiast | NFT collector",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&h=120",
  isVerified: true,
  verificationTier: "blue",
  tokenBalance: 1250,
  followersCount: 1523,
  followingCount: 234,
  stripeCustomerId: null,
  stripeSubscriptionId: null,
  createdAt: new Date("2023-01-15"),
  updatedAt: new Date(),
};

export default function Profile() {
  const [activeTab, setActiveTab] = useState("posts");

  // Get user's posts
  const { data: userPosts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ['/api/users', mockUser.id, 'posts'],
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
            <h1 className="text-xl font-semibold text-foreground" data-testid="page-title">Profile</h1>
            <div className="ml-auto">
              <Button variant="outline" size="sm" data-testid="button-edit-profile">
                Edit Profile
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Profile Header */}
          <Card>
            <CardContent className="p-6">
              {/* Cover Image Area */}
              <div className="gradient-bg h-32 rounded-lg mb-6 relative">
                <div className="absolute -bottom-12 left-6">
                  <Avatar className="w-24 h-24 border-4 border-card">
                    <AvatarImage src={mockUser.avatar || undefined} />
                    <AvatarFallback className="text-lg">{mockUser.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </div>
              </div>
              
              {/* Profile Info */}
              <div className="mt-12 space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-2xl font-bold text-foreground" data-testid="text-display-name">
                      {mockUser.displayName}
                    </h2>
                    <VerificationBadge isVerified={mockUser.isVerified} tier={mockUser.verificationTier} />
                  </div>
                  <p className="text-muted-foreground" data-testid="text-username">@{mockUser.username}</p>
                </div>
                
                {mockUser.bio && (
                  <p className="text-foreground" data-testid="text-bio">{mockUser.bio}</p>
                )}
                
                {/* Stats */}
                <div className="flex gap-6 text-sm">
                  <div data-testid="stat-following">
                    <span className="font-semibold text-foreground">{mockUser.followingCount.toLocaleString()}</span>
                    <span className="text-muted-foreground ml-1">Following</span>
                  </div>
                  <div data-testid="stat-followers">
                    <span className="font-semibold text-foreground">{mockUser.followersCount.toLocaleString()}</span>
                    <span className="text-muted-foreground ml-1">Followers</span>
                  </div>
                  <div data-testid="stat-tokens">
                    <span className="font-semibold text-foreground">{mockUser.tokenBalance.toLocaleString()}</span>
                    <span className="text-muted-foreground ml-1">I9T</span>
                  </div>
                </div>
                
                {/* Join Date */}
                <div className="flex items-center text-sm text-muted-foreground">
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5a2.25 2.25 0 0 0 2.25-2.25m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5a2.25 2.25 0 0 1 21 9v7.5m-9-13.5h.008v.008H12V9.75Z" />
                  </svg>
                  <span data-testid="text-join-date">
                    Joined {mockUser.createdAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="posts" data-testid="tab-posts">Posts</TabsTrigger>
              <TabsTrigger value="likes" data-testid="tab-likes">Likes</TabsTrigger>
              <TabsTrigger value="media" data-testid="tab-media">Media</TabsTrigger>
              <TabsTrigger value="nfts" data-testid="tab-nfts">NFTs</TabsTrigger>
            </TabsList>

            <TabsContent value="posts" className="space-y-6">
              <div data-testid="user-posts">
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
                ) : userPosts && userPosts.length > 0 ? (
                  userPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="text-muted-foreground mb-4">
                      <svg className="w-16 h-16 mx-auto mb-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-4.5A1.125 1.125 0 0 1 10.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H5.625a1.125 1.125 0 0 1-1.125-1.125v-.5B4.5 0 4 .5 4 1.125v.5A1.125 1.125 0 0 1 2.875 2.75H.5a.5.5 0 0 0-.5.5v1.5c0 .621.504 1.125 1.125 1.125h2.625A1.125 1.125 0 0 0 5.25 4.75V3.375a2.25 2.25 0 0 1 2.25-2.25h1.5c.621 0 1.125.504 1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125h4.5a2.25 2.25 0 0 1 2.25 2.25V15a2.25 2.25 0 0 1-2.25 2.25h-4.5A1.125 1.125 0 0 1 10.5 16.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H5.625A1.125 1.125 0 0 1 4.5 10.125V8.625A1.125 1.125 0 0 0 3.375 7.5H1.125A1.125 1.125 0 0 1 0 6.375v-1.5C0 4.254.504 3.75 1.125 3.75h2.25A1.125 1.125 0 0 0 4.5 2.625V1.125Z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No posts yet</h3>
                    <p className="text-muted-foreground">Share your first post with the community!</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="likes" className="space-y-6">
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  <svg className="w-16 h-16 mx-auto mb-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No liked posts</h3>
                <p className="text-muted-foreground">Posts you like will appear here</p>
              </div>
            </TabsContent>

            <TabsContent value="media" className="space-y-6">
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  <svg className="w-16 h-16 mx-auto mb-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No media</h3>
                <p className="text-muted-foreground">Your photos and videos will appear here</p>
              </div>
            </TabsContent>

            <TabsContent value="nfts" className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Mock NFT Collection */}
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-0">
                    <div className="aspect-square bg-gradient-to-br from-purple-400 to-blue-500 rounded-t-lg"></div>
                    <div className="p-4">
                      <h3 className="font-semibold mb-1">Genesis Avatar #1234</h3>
                      <p className="text-sm text-muted-foreground">Your profile avatar NFT</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-0">
                    <div className="aspect-square bg-gradient-to-br from-pink-400 to-red-500 rounded-t-lg"></div>
                    <div className="p-4">
                      <h3 className="font-semibold mb-1">Verified Badge NFT</h3>
                      <p className="text-sm text-muted-foreground">Blue verification badge</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </>
  );
}
