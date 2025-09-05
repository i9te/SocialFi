import { useQuery } from "@tanstack/react-query";
import PostComposer from "@/components/social/post-composer";
import PostCard from "@/components/social/post-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Post } from "@shared/schema";

export default function Home() {
  const { data: posts, isLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts'],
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
            <h1 className="text-xl font-semibold text-foreground" data-testid="page-title">Home Feed</h1>
            <div className="ml-auto">
              <button className="gradient-bg text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg hover:shadow-xl transition-shadow" data-testid="button-create-post">
                <span className="hidden sm:inline">Create Post</span>
                <span className="sm:hidden">+</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Post Composer */}
          <PostComposer />

          {/* Feed Posts */}
          <div className="space-y-6" data-testid="posts-feed">
            {isLoading ? (
              // Loading skeletons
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
            ) : posts && posts.length > 0 ? (
              posts.map((post) => (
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
                <p className="text-muted-foreground">Be the first to share something with the community!</p>
              </div>
            )}
          </div>

          {/* Load More Button */}
          {posts && posts.length > 0 && (
            <div className="text-center py-8">
              <button className="bg-muted text-muted-foreground px-6 py-3 rounded-xl hover:bg-accent hover:text-accent-foreground transition-colors" data-testid="button-load-more">
                Load More Posts
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
