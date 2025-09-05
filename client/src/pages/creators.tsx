import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import VerificationBadge from "@/components/ui/verification-badge";
import type { User } from "@shared/schema";

// Mock current user - in real app this would come from auth context
const CURRENT_USER_ID = "current-user-id";

export default function Creators() {
  // Get recommended creators
  const { data: creators, isLoading: creatorsLoading } = useQuery<User[]>({
    queryKey: ['/api/users/recommended'],
    queryFn: () => fetch(`/api/users/recommended?userId=${CURRENT_USER_ID}`).then(res => res.json()),
  });

  // Filter creators by verification status
  const getVerifiedCreators = () => creators?.filter(c => c.isVerified) || [];
  const getTopCreators = () => creators?.sort((a, b) => b.followersCount - a.followersCount).slice(0, 10) || [];
  const getNewCreators = () => creators?.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10) || [];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
        <div className="flex h-16 items-center gap-x-4 px-4 sm:gap-x-6 sm:px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-x-4">
            <div className="lg:hidden gradient-bg w-8 h-8 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">I9</span>
            </div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="page-title">Creators</h1>
            <div className="ml-auto">
              <Button className="gradient-bg text-white" data-testid="button-become-creator">
                Become a Creator
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Creator Program Banner */}
          <Card className="gradient-bg text-white overflow-hidden relative">
            <CardContent className="p-8">
              <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-2" data-testid="text-creator-program-title">Join the I9TE Creator Program</h2>
                <p className="text-white/90 mb-6 max-w-2xl">
                  Monetize your content, build your community, and earn tokens through our comprehensive creator tools. 
                  Get verified, access premium features, and start earning from day one.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button variant="secondary" size="lg" data-testid="button-learn-more">
                    Learn More
                  </Button>
                  <Button variant="outline" size="lg" className="text-white border-white hover:bg-white/20" data-testid="button-apply-now">
                    Apply Now
                  </Button>
                </div>
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
              <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 translate-x-24"></div>
            </CardContent>
          </Card>

          {/* Creator Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="bg-green-100 text-green-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                  </svg>
                </div>
                <h3 className="font-semibold text-foreground mb-2" data-testid="text-benefit-monetization">Monetization</h3>
                <p className="text-muted-foreground text-sm">Earn tokens from tips, subscriptions, and exclusive content sales</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="bg-blue-100 text-blue-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.745 3.745 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-foreground mb-2" data-testid="text-benefit-verification">Verification</h3>
                <p className="text-muted-foreground text-sm">Get verified badges and access to premium creator features</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="bg-purple-100 text-purple-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-foreground mb-2" data-testid="text-benefit-analytics">Analytics</h3>
                <p className="text-muted-foreground text-sm">Track your performance with detailed analytics and insights</p>
              </CardContent>
            </Card>
          </div>

          {/* Creator Tabs */}
          <Tabs defaultValue="featured" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="featured" data-testid="tab-featured">Featured</TabsTrigger>
              <TabsTrigger value="verified" data-testid="tab-verified">Verified</TabsTrigger>
              <TabsTrigger value="trending" data-testid="tab-trending">Trending</TabsTrigger>
              <TabsTrigger value="new" data-testid="tab-new">New</TabsTrigger>
            </TabsList>

            <TabsContent value="featured" className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-4" data-testid="text-featured-creators-title">Featured Creators</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="featured-creators">
                  {creatorsLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <Card key={i}>
                        <CardContent className="p-6">
                          <div className="flex flex-col items-center text-center space-y-4">
                            <Skeleton className="w-20 h-20 rounded-full" />
                            <div className="space-y-2">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-24" />
                            </div>
                            <Skeleton className="h-8 w-20" />
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : creators && creators.length > 0 ? (
                    getTopCreators().slice(0, 6).map((creator) => (
                      <Card key={creator.id} className="hover:shadow-lg transition-shadow" data-testid={`creator-${creator.id}`}>
                        <CardContent className="p-6">
                          <div className="flex flex-col items-center text-center space-y-4">
                            <Avatar className="w-20 h-20">
                              <AvatarImage src={creator.avatar || undefined} />
                              <AvatarFallback className="text-lg">{creator.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 justify-center">
                                <h4 className="font-semibold text-foreground" data-testid={`text-creator-name-${creator.id}`}>
                                  {creator.displayName}
                                </h4>
                                <VerificationBadge isVerified={creator.isVerified} tier={creator.verificationTier} />
                              </div>
                              <p className="text-sm text-muted-foreground">@{creator.username}</p>
                              <p className="text-xs text-muted-foreground">{creator.followersCount.toLocaleString()} followers</p>
                            </div>
                            
                            {creator.bio && (
                              <p className="text-sm text-muted-foreground line-clamp-2">{creator.bio}</p>
                            )}
                            
                            <Button className="w-full" variant="outline" data-testid={`button-follow-${creator.id}`}>
                              Follow
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-12">
                      <p className="text-muted-foreground">No featured creators available</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="verified" className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-4" data-testid="text-verified-creators-title">Verified Creators</h3>
                <div className="space-y-4" data-testid="verified-creators">
                  {creatorsLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <Card key={i}>
                        <CardContent className="p-6">
                          <div className="flex items-center space-x-4">
                            <Skeleton className="w-16 h-16 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-48" />
                              <Skeleton className="h-3 w-32" />
                              <Skeleton className="h-3 w-64" />
                            </div>
                            <Skeleton className="h-8 w-20" />
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : getVerifiedCreators().length > 0 ? (
                    getVerifiedCreators().map((creator) => (
                      <Card key={creator.id} className="hover:shadow-lg transition-shadow" data-testid={`creator-${creator.id}`}>
                        <CardContent className="p-6">
                          <div className="flex items-center space-x-4">
                            <Avatar className="w-16 h-16">
                              <AvatarImage src={creator.avatar || undefined} />
                              <AvatarFallback className="text-lg">{creator.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-foreground" data-testid={`text-creator-name-${creator.id}`}>
                                  {creator.displayName}
                                </h4>
                                <VerificationBadge isVerified={creator.isVerified} tier={creator.verificationTier} />
                                {creator.verificationTier === 'gold' && (
                                  <Badge className="bg-yellow-100 text-yellow-800">Premium Creator</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mb-1">@{creator.username}</p>
                              <p className="text-sm text-muted-foreground">
                                {creator.followersCount.toLocaleString()} followers • {creator.tokenBalance.toLocaleString()} I9T
                              </p>
                              {creator.bio && (
                                <p className="text-sm text-muted-foreground mt-2 line-clamp-1">{creator.bio}</p>
                              )}
                            </div>
                            
                            <Button variant="outline" data-testid={`button-follow-${creator.id}`}>
                              Follow
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No verified creators found</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="trending" className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-4" data-testid="text-trending-creators-title">Trending Creators</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="trending-creators">
                  {creatorsLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <Card key={i}>
                        <CardContent className="p-6">
                          <div className="flex items-center space-x-4">
                            <Skeleton className="w-16 h-16 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-4 w-48" />
                              <Skeleton className="h-3 w-32" />
                              <Skeleton className="h-3 w-64" />
                            </div>
                            <Skeleton className="h-8 w-20" />
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : creators && creators.length > 0 ? (
                    getTopCreators().slice(0, 8).map((creator, index) => (
                      <Card key={creator.id} className="hover:shadow-lg transition-shadow" data-testid={`creator-${creator.id}`}>
                        <CardContent className="p-6">
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <Avatar className="w-16 h-16">
                                <AvatarImage src={creator.avatar || undefined} />
                                <AvatarFallback className="text-lg">{creator.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <div className="absolute -top-2 -left-2 bg-gradient-to-r from-orange-400 to-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                                {index + 1}
                              </div>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-foreground" data-testid={`text-creator-name-${creator.id}`}>
                                  {creator.displayName}
                                </h4>
                                <VerificationBadge isVerified={creator.isVerified} tier={creator.verificationTier} />
                              </div>
                              <p className="text-sm text-muted-foreground mb-1">@{creator.username}</p>
                              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <span>{creator.followersCount.toLocaleString()} followers</span>
                                <span className="text-green-600">+15% this week</span>
                              </div>
                            </div>
                            
                            <Button variant="outline" size="sm" data-testid={`button-follow-${creator.id}`}>
                              Follow
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-12">
                      <p className="text-muted-foreground">No trending creators available</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="new" className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-4" data-testid="text-new-creators-title">New Creators</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="new-creators">
                  {creatorsLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <Card key={i}>
                        <CardContent className="p-6">
                          <div className="flex flex-col items-center text-center space-y-4">
                            <Skeleton className="w-20 h-20 rounded-full" />
                            <div className="space-y-2">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-24" />
                            </div>
                            <Skeleton className="h-8 w-20" />
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : creators && creators.length > 0 ? (
                    getNewCreators().map((creator) => (
                      <Card key={creator.id} className="hover:shadow-lg transition-shadow" data-testid={`creator-${creator.id}`}>
                        <CardContent className="p-6">
                          <div className="flex flex-col items-center text-center space-y-4">
                            <div className="relative">
                              <Avatar className="w-20 h-20">
                                <AvatarImage src={creator.avatar || undefined} />
                                <AvatarFallback className="text-lg">{creator.displayName.charAt(0).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <Badge className="absolute -top-2 -right-2 bg-green-500 text-white text-xs">New</Badge>
                            </div>
                            
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 justify-center">
                                <h4 className="font-semibold text-foreground" data-testid={`text-creator-name-${creator.id}`}>
                                  {creator.displayName}
                                </h4>
                                <VerificationBadge isVerified={creator.isVerified} tier={creator.verificationTier} />
                              </div>
                              <p className="text-sm text-muted-foreground">@{creator.username}</p>
                              <p className="text-xs text-muted-foreground">
                                Joined {new Date(creator.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            
                            {creator.bio && (
                              <p className="text-sm text-muted-foreground line-clamp-2">{creator.bio}</p>
                            )}
                            
                            <Button className="w-full" variant="outline" data-testid={`button-follow-${creator.id}`}>
                              Follow
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-12">
                      <p className="text-muted-foreground">No new creators available</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </>
  );
}
