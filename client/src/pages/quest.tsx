import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Quest, UserQuest } from "@shared/schema";

// Mock current user - in real app this would come from auth context
const CURRENT_USER_ID = "current-user-id";

export default function Quest() {
  // Get active quests
  const { data: quests, isLoading: questsLoading } = useQuery<Quest[]>({
    queryKey: ['/api/quests'],
  });

  // Get user's quest progress
  const { data: userQuests, isLoading: userQuestsLoading } = useQuery<UserQuest[]>({
    queryKey: ['/api/users', CURRENT_USER_ID, 'quests'],
  });

  const getUserQuestProgress = (questId: string) => {
    return userQuests?.find(uq => uq.questId === questId);
  };

  const getProgressPercentage = (quest: Quest, userQuest?: UserQuest) => {
    if (!userQuest || !quest.requirements) return 0;
    return Math.min((userQuest.progress / quest.requirements.target) * 100, 100);
  };

  const getDailyQuests = () => quests?.filter(q => q.type === 'daily') || [];
  const getWeeklyQuests = () => quests?.filter(q => q.type === 'weekly') || [];
  const getSpecialQuests = () => quests?.filter(q => q.type === 'special') || [];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
        <div className="flex h-16 items-center gap-x-4 px-4 sm:gap-x-6 sm:px-6 lg:px-8">
          <div className="flex flex-1 items-center gap-x-4">
            <div className="lg:hidden gradient-bg w-8 h-8 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">I9</span>
            </div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="page-title">Quests</h1>
            <div className="ml-auto">
              <div className="flex items-center gap-2 bg-card border rounded-full px-3 py-1">
                <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                </svg>
                <span className="text-sm font-medium" data-testid="text-total-tokens">1,250 I9T</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Quest Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="gradient-bg text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm">Completed Today</p>
                    <h3 className="text-2xl font-bold" data-testid="stat-daily-completed">3</h3>
                  </div>
                  <div className="bg-white/20 rounded-lg p-3">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.745 3.745 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Tokens Earned</p>
                    <h3 className="text-2xl font-bold text-foreground" data-testid="stat-tokens-earned">+120 I9T</h3>
                  </div>
                  <div className="bg-green-100 text-green-600 rounded-lg p-3">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">Streak</p>
                    <h3 className="text-2xl font-bold text-foreground" data-testid="stat-streak">7 days</h3>
                  </div>
                  <div className="bg-orange-100 text-orange-600 rounded-lg p-3">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Daily Quests */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-foreground" data-testid="text-daily-quests-title">Daily Quests</h2>
              <Badge variant="secondary">Resets in 14h 32m</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="daily-quests">
              {questsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <Skeleton className="h-2 w-full mb-4" />
                      <Skeleton className="h-8 w-full" />
                    </CardContent>
                  </Card>
                ))
              ) : (
                getDailyQuests().map((quest) => {
                  const userQuest = getUserQuestProgress(quest.id);
                  const progress = getProgressPercentage(quest, userQuest);
                  const isCompleted = userQuest?.completed || false;
                  
                  return (
                    <Card key={quest.id} className={`transition-all hover:shadow-lg ${isCompleted ? 'bg-green-50 border-green-200' : ''}`} data-testid={`quest-${quest.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-foreground">{quest.title}</h3>
                          <div className="flex items-center gap-1 text-yellow-600">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                            </svg>
                            <span className="text-sm font-medium">{quest.reward}</span>
                          </div>
                        </div>
                        
                        <p className="text-muted-foreground text-sm mb-4">{quest.description}</p>
                        
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{userQuest?.progress || 0}/{quest.requirements?.target || 0}</span>
                            </div>
                            <Progress value={progress} className="h-2" />
                          </div>
                          
                          <Button 
                            className="w-full"
                            variant={isCompleted ? "outline" : "default"}
                            disabled={isCompleted}
                            data-testid={`button-quest-${quest.id}`}
                          >
                            {isCompleted ? (
                              <>
                                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75" />
                                </svg>
                                Completed
                              </>
                            ) : progress === 100 ? (
                              "Claim Reward"
                            ) : (
                              "Continue"
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>

          {/* Weekly Quests */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-foreground" data-testid="text-weekly-quests-title">Weekly Challenges</h2>
              <Badge variant="secondary">Resets in 3 days</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="weekly-quests">
              {questsLoading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <Skeleton className="h-2 w-full mb-4" />
                      <Skeleton className="h-8 w-full" />
                    </CardContent>
                  </Card>
                ))
              ) : (
                getWeeklyQuests().map((quest) => {
                  const userQuest = getUserQuestProgress(quest.id);
                  const progress = getProgressPercentage(quest, userQuest);
                  const isCompleted = userQuest?.completed || false;
                  
                  return (
                    <Card key={quest.id} className={`transition-all hover:shadow-lg ${isCompleted ? 'bg-green-50 border-green-200' : ''}`} data-testid={`quest-${quest.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-foreground text-lg">{quest.title}</h3>
                          <div className="flex items-center gap-1 text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                            </svg>
                            <span className="text-sm font-medium">{quest.reward}</span>
                          </div>
                        </div>
                        
                        <p className="text-muted-foreground mb-4">{quest.description}</p>
                        
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span>Progress</span>
                              <span className="font-medium">{userQuest?.progress || 0}/{quest.requirements?.target || 0}</span>
                            </div>
                            <Progress value={progress} className="h-3" />
                          </div>
                          
                          <Button 
                            className="w-full"
                            variant={isCompleted ? "outline" : "default"}
                            disabled={isCompleted}
                            size="lg"
                            data-testid={`button-quest-${quest.id}`}
                          >
                            {isCompleted ? (
                              <>
                                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75" />
                                </svg>
                                Completed
                              </>
                            ) : progress === 100 ? (
                              "Claim Reward"
                            ) : (
                              "Continue"
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>

          {/* Special Events */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-foreground" data-testid="text-special-quests-title">Special Events</h2>
              <Badge className="gradient-bg text-white">Limited Time</Badge>
            </div>
            
            <div className="space-y-4" data-testid="special-quests">
              {questsLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-4" />
                    <Skeleton className="h-2 w-full mb-4" />
                    <Skeleton className="h-8 w-32" />
                  </CardContent>
                </Card>
              ) : getSpecialQuests().length > 0 ? (
                getSpecialQuests().map((quest) => {
                  const userQuest = getUserQuestProgress(quest.id);
                  const progress = getProgressPercentage(quest, userQuest);
                  const isCompleted = userQuest?.completed || false;
                  
                  return (
                    <Card key={quest.id} className={`border-l-4 border-l-purple-500 transition-all hover:shadow-lg ${isCompleted ? 'bg-green-50 border-green-200 border-l-green-500' : ''}`} data-testid={`quest-${quest.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-foreground text-lg">{quest.title}</h3>
                              <div className="flex items-center gap-1 text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                                </svg>
                                <span className="text-sm font-medium">{quest.reward}</span>
                              </div>
                            </div>
                            <p className="text-muted-foreground">{quest.description}</p>
                          </div>
                          
                          <Button 
                            variant={isCompleted ? "outline" : "default"}
                            disabled={isCompleted}
                            data-testid={`button-quest-${quest.id}`}
                          >
                            {isCompleted ? (
                              <>
                                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75" />
                                </svg>
                                Completed
                              </>
                            ) : progress === 100 ? (
                              "Claim Reward"
                            ) : (
                              "Participate"
                            )}
                          </Button>
                        </div>
                        
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span>Progress</span>
                            <span className="font-medium">{userQuest?.progress || 0}/{quest.requirements?.target || 0}</span>
                          </div>
                          <Progress value={progress} className="h-3" />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <div className="text-muted-foreground mb-4">
                      <svg className="w-16 h-16 mx-auto mb-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No special events</h3>
                    <p className="text-muted-foreground">Check back later for limited-time quests and special rewards!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
