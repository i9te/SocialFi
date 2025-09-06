import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile } from "@/types"; // Assuming you have a types file

// This will be the shape of the data returned by our new database function
export interface QuestWithProgress {
  id: string; // quest_id
  title: string;
  description: string;
  reward: number;
  type: 'daily' | 'weekly' | 'special';
  requirements: { action: string, target: number };
  // User-specific progress, joined in the database function
  user_progress: number;
  user_completed: boolean;
}

// --- Main Page Component ---

export default function QuestsPage() {
  const { address } = useAccount();
  const queryClient = useQueryClient();

  // Fetch the current user's profile ID
  const { data: currentUserProfile } = useQuery<Profile | null>({
    queryKey: ['currentUserProfile', address],
    queryFn: async () => {
      if (!address) return null;
      const { data } = await supabase.from('users').select('*').eq('wallet_address', address).single();
      return data;
    },
    enabled: !!address,
  });
  const currentUserId = currentUserProfile?.id;

  // Fetch all quests combined with the user's progress using a single RPC call
  const { data: quests, isLoading: questsLoading } = useQuery<QuestWithProgress[]>({
    queryKey: ['quests_with_progress', currentUserId],
    queryFn: async () => {
      if (!currentUserId) return [];
      const { data, error } = await supabase.rpc('get_quests_for_user', { user_id_param: currentUserId });
      if (error) throw new Error(error.message);
      return data;
    },
    enabled: !!currentUserId,
  });

  // Mutation to claim a quest reward
  const claimQuestMutation = useMutation({
      mutationFn: async (quest: QuestWithProgress) => {
          if (!currentUserId) throw new Error("User not found");
          // We can create another RPC function for this to run it in a single transaction
          const { error } = await supabase.rpc('claim_quest_reward', {
              quest_id_param: quest.id,
              user_id_param: currentUserId,
              reward_amount_param: quest.reward
          });
          if (error) throw error;
      },
      onSuccess: () => {
          // Refresh all user data after claiming a reward
          queryClient.invalidateQueries({ queryKey: ['quests_with_progress'] });
          queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] }); // to update token balance display
      },
      onError: (error) => {
          alert(`Failed to claim reward: ${error.message}`);
      }
  });

  // Helper functions to filter quests by type
  const getDailyQuests = () => quests?.filter(q => q.type === 'daily') || [];
  const getWeeklyQuests = () => quests?.filter(q => q.type === 'weekly') || [];
  const getSpecialQuests = () => quests?.filter(q => q.type === 'special') || [];

  // Reusable component to render a single quest card
  const QuestCard = ({ quest }: { quest: QuestWithProgress }) => {
      const progress = Math.min((quest.user_progress / quest.requirements.target) * 100, 100);
      const canClaim = progress >= 100 && !quest.user_completed;

      return (
          <Card className={`transition-all hover:shadow-lg ${quest.user_completed ? 'bg-green-50 border-green-200' : ''}`}>
              <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-foreground">{quest.title}</h3>
                      <div className="flex items-center gap-1 text-yellow-600">
                          <span className="text-sm font-medium">+{quest.reward} I9T</span>
                      </div>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">{quest.description}</p>
                  <div className="space-y-3">
                      <div>
                          <div className="flex justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{quest.user_progress}/{quest.requirements.target}</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                      </div>
                      <Button 
                          className="w-full"
                          variant={quest.user_completed ? "outline" : "default"}
                          disabled={!canClaim || claimQuestMutation.isPending}
                          onClick={() => canClaim && claimQuestMutation.mutate(quest)}
                      >
                          {quest.user_completed ? "Completed" : canClaim ? "Claim Reward" : "In Progress"}
                      </Button>
                  </div>
              </CardContent>
          </Card>
      );
  };

  return (
    <>
      <header> {/* ... Your Header Component, maybe show currentUserProfile.token_balance ... */} </header>
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Quest Stats Overview would also come from a dedicated RPC for efficiency */}
          
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Daily Quests</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {questsLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)
                : getDailyQuests().map(quest => <QuestCard key={quest.id} quest={quest} />)}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Weekly Challenges</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {questsLoading ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-56 w-full" />)
                : getWeeklyQuests().map(quest => <QuestCard key={quest.id} quest={quest} />)}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
