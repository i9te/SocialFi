import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { supabase } from "@/lib/supabaseClient"; // Ensure you have your Supabase client configured
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

// Define types based on your Supabase table schema
interface Profile {
  id: string; // uuid
  wallet_address: string;
  username: string;
  display_name: string;
  avatar_url?: string;
}

interface Message {
  id: number;
  sender_id: string; // uuid
  receiver_id: string; // uuid
  content: string;
  created_at: string;
}

// --- Data Fetching Functions for Supabase ---

// 1. Get the current user's profile using their wallet address
const getCurrentUserProfile = async (walletAddress: string): Promise<Profile | null> => {
  const { data } = await supabase.from('profiles').select('*').eq('wallet_address', walletAddress).single();
  return data;
};

// 2. Get all other user profiles to display in the conversation list
const getOtherUsers = async (currentWalletAddress: string): Promise<Profile[]> => {
  const { data, error } = await supabase.from('profiles').select('*').neq('wallet_address', currentWalletAddress);
  if (error) throw new Error(error.message);
  return data || [];
};

// 3. Get the message history between the current user and a selected user
const getMessages = async (currentUserProfileId: string, otherUserProfileId: string): Promise<Message[]> => {
  if (!currentUserProfileId || !otherUserProfileId) return [];
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${currentUserProfileId},receiver_id.eq.${otherUserProfileId}),and(sender_id.eq.${otherUserProfileId},receiver_id.eq.${currentUserProfileId})`)
    .order('created_at', { ascending: true });
    
  if (error) throw new Error(error.message);
  return data || [];
};

export default function ChatPage() {
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { address: walletAddress, isConnected } = useAccount();

  // Fetch the current user's profile from Supabase
  const { data: currentUserProfile } = useQuery({
    queryKey: ['profile', walletAddress],
    queryFn: () => getCurrentUserProfile(walletAddress!),
    enabled: !!walletAddress,
  });

  // Fetch the list of other users to chat with
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => getOtherUsers(walletAddress!),
    enabled: !!walletAddress,
  });

  // Fetch messages for the currently selected conversation
  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['messages', selectedProfile?.id],
    queryFn: () => getMessages(currentUserProfile!.id, selectedProfile!.id),
    enabled: !!selectedProfile && !!currentUserProfile,
  });

  // Create a mutation for sending a new message
  const sendMessageMutation = useMutation({
    mutationFn: (content: string) => {
      if (!currentUserProfile || !selectedProfile) throw new Error("User profile not loaded");
      return supabase.from('messages').insert({
        sender_id: currentUserProfile.id,
        receiver_id: selectedProfile.id,
        content,
      });
    },
    onSuccess: () => {
      setMessageText("");
      // We can invalidate here, but the realtime subscription is faster
      // queryClient.invalidateQueries({ queryKey: ['messages', selectedProfile?.id] });
    },
  });
  
  // --- Realtime Logic using Supabase Subscriptions ---
  useEffect(() => {
    // We can only subscribe once we know who the current user is
    if (!currentUserProfile) return;

    // Create a channel to listen for new messages
    const channel = supabase
      .channel(`realtime-messages-for-${currentUserProfile.id}`)
      .on(
        'postgres_changes',
        // Listen for new rows being inserted into the 'messages' table
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${currentUserProfile.id}` },
        (payload) => {
          const newMessage = payload.new as Message;
          // When a new message arrives, refresh the query for that conversation
          // This will make the new message appear instantly in the UI
          if (newMessage.sender_id === selectedProfile?.id) {
            queryClient.invalidateQueries({ queryKey: ['messages', selectedProfile?.id] });
          }
          // Here, you could also trigger a notification for messages from other users
        }
      )
      .subscribe();

    // Cleanup function to remove the channel subscription when the component unmounts
    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUserProfile, selectedProfile, queryClient]);
  

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    sendMessageMutation.mutate(messageText.trim());
  };

  if (!isConnected) {
    return <div className="text-center p-8">Please connect your wallet to use the chat.</div>
  }
  
  if (!currentUserProfile) {
    // This can happen briefly after connecting wallet, or if the user needs to register
    return <div className="text-center p-8">Loading user profile...</div>
  }

  // Find the selected user's full profile from the fetched users list
  const selectedUserDetails = users?.find(u => u.id === selectedProfile?.id);

  return (
    <>
      <header className="sticky top-0 z-40 glass-effect border-b border-border">
        <div className="flex h-16 items-center px-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-semibold text-foreground">Chat</h1>
        </div>
      </header>

      <main className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
            
            {/* Conversations List */}
            <Card className="lg:col-span-1">
              <CardHeader><CardTitle>Conversations</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1 max-h-[calc(100vh-12rem)] overflow-y-auto">
                  {usersLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center space-x-3 p-4"><Skeleton className="w-12 h-12 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div></div>
                    ))
                  ) : users?.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => setSelectedProfile(user)}
                        className={`w-full flex items-center space-x-3 p-4 text-left hover:bg-muted transition-colors ${selectedProfile?.id === user.id ? 'bg-accent' : ''}`}
                      >
                        <Avatar className="w-12 h-12"><AvatarImage src={user.avatar_url || undefined} /><AvatarFallback>{user.display_name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
                        <div className="flex-1 min-w-0"><p className="font-medium text-foreground truncate">{user.display_name}</p><p className="text-sm text-muted-foreground truncate">@{user.username}</p></div>
                      </button>
                    ))
                  }
                </div>
              </CardContent>
            </Card>

            {/* Chat Area */}
            <Card className="lg:col-span-2 flex flex-col">
              {selectedProfile ? (
                <>
                  <CardHeader className="border-b">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10"><AvatarImage src={selectedUserDetails?.avatar_url || undefined} /><AvatarFallback>{selectedUserDetails?.display_name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
                      <div><h3 className="font-semibold">{selectedUserDetails?.display_name}</h3><p className="text-sm text-muted-foreground">@{selectedUserDetails?.username}</p></div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messagesLoading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}><Skeleton className="h-10 w-48 rounded-lg" /></div>
                      ))
                    ) : messages && messages.length > 0 ? (
                      messages.map((message) => (
                        <div key={message.id} className={`flex ${message.sender_id === currentUserProfile.id ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.sender_id === currentUserProfile.id ? 'gradient-bg text-white' : 'bg-muted text-foreground'}`}>
                            <p className="text-sm">{message.content}</p>
                            <p className={`text-xs mt-1 text-right ${message.sender_id === currentUserProfile.id ? 'text-white/70' : 'text-muted-foreground'}`}>
                              {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8"><p className="text-muted-foreground">No messages yet. Start the conversation!</p></div>
                    )}
                    <div ref={messagesEndRef} />
                  </CardContent>

                  <div className="p-4 border-t">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <Input type="text" placeholder="Type a message..." value={messageText} onChange={(e) => setMessageText(e.target.value)} className="flex-1" />
                      <Button type="submit" disabled={!messageText.trim() || sendMessageMutation.isPending}>
                        {sendMessageMutation.isPending ? "Sending..." : "Send"}
                      </Button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-center">
                    <div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">Select a conversation</h3>
                        <p className="text-muted-foreground">Choose a user from the list to start chatting.</p>
                    </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
