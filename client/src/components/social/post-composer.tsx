import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InsertPost } from "@shared/schema";

// Mock current user - in real app this would come from auth context
const CURRENT_USER = {
  id: "current-user-id",
  displayName: "You",
  username: "your_username",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=120&h=120",
};

export default function PostComposer() {
  const [content, setContent] = useState("");
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPostMutation = useMutation({
    mutationFn: async (postData: InsertPost) => {
      const response = await apiRequest("POST", "/api/posts", postData);
      return response.json();
    },
    onSuccess: () => {
      setContent("");
      setShowPoll(false);
      setPollOptions(["", ""]);
      
      // Invalidate posts cache to refresh the feed
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      
      toast({
        title: "Post created!",
        description: "Your post has been shared with the community",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create post",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() && (!showPoll || pollOptions.every(opt => !opt.trim()))) {
      toast({
        title: "Post cannot be empty",
        description: "Please add some content or poll options",
        variant: "destructive",
      });
      return;
    }

    const postData: InsertPost = {
      authorId: CURRENT_USER.id,
      content: content.trim(),
      pollOptions: showPoll 
        ? pollOptions.filter(opt => opt.trim()).map(option => ({ option: option.trim(), votes: 0 }))
        : undefined,
    };

    createPostMutation.mutate(postData);
  };

  const addPollOption = () => {
    if (pollOptions.length < 4) {
      setPollOptions([...pollOptions, ""]);
    }
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const updatePollOption = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm p-6" data-testid="post-composer">
      <form onSubmit={handleSubmit}>
        <div className="flex space-x-4">
          {/* User Avatar */}
          <div className="flex-shrink-0">
            <div className="gradient-bg p-0.5 rounded-full">
              <Avatar className="w-12 h-12">
                <AvatarImage src={CURRENT_USER.avatar} alt="Your avatar" />
                <AvatarFallback className="bg-white">
                  {CURRENT_USER.displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>

          <div className="flex-1">
            {/* Text Input */}
            <Textarea
              placeholder="What's happening in the decentralized world?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full text-lg border-0 resize-none focus:ring-0 focus:outline-none bg-transparent"
              rows={3}
              maxLength={280}
              data-testid="input-post-content"
            />

            {/* Poll Options */}
            {showPoll && (
              <div className="mt-4 space-y-2" data-testid="poll-options">
                {pollOptions.map((option, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder={`Option ${index + 1}`}
                        value={option}
                        onChange={(e) => updatePollOption(index, e.target.value)}
                        className="w-full p-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                        maxLength={100}
                        data-testid={`input-poll-option-${index}`}
                      />
                    </div>
                    {pollOptions.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removePollOption(index)}
                        data-testid={`button-remove-poll-option-${index}`}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                      </Button>
                    )}
                  </div>
                ))}
                
                {pollOptions.length < 4 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addPollOption}
                    className="w-full"
                    data-testid="button-add-poll-option"
                  >
                    + Add option
                  </Button>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex space-x-4 text-muted-foreground">
                {/* Media Upload */}
                <button
                  type="button"
                  className="hover:text-accent transition-colors"
                  data-testid="button-upload-media"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                  </svg>
                </button>

                {/* Poll Toggle */}
                <button
                  type="button"
                  onClick={() => setShowPoll(!showPoll)}
                  className={`hover:text-accent transition-colors ${showPoll ? 'text-accent' : ''}`}
                  data-testid="button-toggle-poll"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                  </svg>
                </button>

                {/* Emoji */}
                <button
                  type="button"
                  className="hover:text-accent transition-colors"
                  data-testid="button-emoji"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z" />
                  </svg>
                </button>

                {/* Character Count */}
                <div className="text-sm text-muted-foreground">
                  {content.length}/280
                </div>
              </div>

              {/* Post Button */}
              <Button
                type="submit"
                className="gradient-bg text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg transition-shadow"
                disabled={createPostMutation.isPending || (!content.trim() && (!showPoll || pollOptions.every(opt => !opt.trim())))}
                data-testid="button-submit-post"
              >
                {createPostMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Posting...
                  </>
                ) : (
                  "Post"
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
