import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  useListConversations, 
  useListMessages, 
  useSendMessage,
  getListConversationsQueryKey,
  getListMessagesQueryKey,
  useListUsers
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { Search, Send, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";

export default function Messages() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Read active chat from URL param ?u=ID
  const urlParams = new URLSearchParams(window.location.search);
  const selectedUserIdParam = urlParams.get('u');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(
    selectedUserIdParam ? Number(selectedUserIdParam) : null
  );

  const [messageText, setMessageText] = useState("");
  const [search, setSearch] = useState("");

  const { data: conversations, isLoading: convosLoading } = useListConversations(
    { userId: userId as number },
    { query: { enabled: !!userId, queryKey: getListConversationsQueryKey({ userId: userId as number }) } }
  );

  const { data: allUsers } = useListUsers({ query: { enabled: !!userId } });
  
  const { data: messages, isLoading: messagesLoading } = useListMessages(
    { userId: userId as number, withUserId: selectedUserId || undefined },
    { 
      query: { 
        enabled: !!userId && !!selectedUserId,
        queryKey: getListMessagesQueryKey({ userId: userId as number, withUserId: selectedUserId as number }),
        refetchInterval: 5000 // Poll for new messages
      } 
    }
  );

  const sendMessage = useSendMessage();

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Update URL when selected user changes
  useEffect(() => {
    if (selectedUserId) {
      setLocation(`/messages?u=${selectedUserId}`, { replace: true });
    } else {
      setLocation('/messages', { replace: true });
    }
  }, [selectedUserId, setLocation]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !selectedUserId || !messageText.trim()) return;

    const content = messageText.trim();
    setMessageText("");

    try {
      await sendMessage.mutateAsync({
        data: {
          fromId: userId,
          toId: selectedUserId,
          content
        }
      });
      
      queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey({ userId, withUserId: selectedUserId }) });
      queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey({ userId }) });
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  const activeUser = allUsers?.find(u => u.id === selectedUserId);
  const otherUsers = allUsers?.filter(u => u.id !== userId) || [];
  
  // Combine conversations and other users for search
  const searchableUsers = search 
    ? otherUsers.filter(u => u.name.toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <div className="flex h-full bg-background overflow-hidden">
      
      {/* Sidebar - Conversations List */}
      <div className={`w-full md:w-80 lg:w-96 flex-col border-r bg-card flex-shrink-0 ${selectedUserId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b">
          <h2 className="text-xl font-serif font-bold mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search people..." 
              className="pl-9 bg-background"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          {search ? (
            <div className="p-2 space-y-1">
              <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">Search Results</div>
              {searchableUsers.map(user => (
                <button
                  key={user.id}
                  onClick={() => { setSelectedUserId(user.id); setSearch(""); }}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                    selectedUserId === user.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                  }`}
                >
                  <Avatar className="h-10 w-10 border shadow-sm">
                    <AvatarFallback className={selectedUserId === user.id ? 'text-primary' : ''}>
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{user.name}</p>
                    <p className={`text-xs truncate ${selectedUserId === user.id ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                      {user.role} &bull; {user.department}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {convosLoading ? (
                Array.from({length: 5}).map((_, i) => (
                  <div key={i} className="flex gap-3 p-3"><Skeleton className="h-10 w-10 rounded-full" /><div className="space-y-2 flex-1"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-full" /></div></div>
                ))
              ) : conversations?.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No conversations yet. Search for a user to start chatting.
                </div>
              ) : (
                conversations?.map((conv) => (
                  <button
                    key={conv.userId}
                    onClick={() => setSelectedUserId(conv.userId)}
                    className={`w-full flex items-start gap-3 p-3 rounded-lg text-left transition-colors group ${
                      selectedUserId === conv.userId ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    }`}
                  >
                    <Avatar className="h-10 w-10 border shadow-sm shrink-0">
                      <AvatarFallback className={selectedUserId === conv.userId ? 'text-primary' : ''}>
                        {conv.userName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <p className="font-medium text-sm truncate">{conv.userName}</p>
                        <span className={`text-[10px] shrink-0 ml-2 ${selectedUserId === conv.userId ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                          {formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: false }).replace('about ', '')}
                        </span>
                      </div>
                      <p className={`text-xs truncate ${
                        conv.unreadCount > 0 && selectedUserId !== conv.userId
                          ? 'font-medium text-foreground' 
                          : selectedUserId === conv.userId 
                            ? 'text-primary-foreground/80' 
                            : 'text-muted-foreground'
                      }`}>
                        {conv.lastMessage}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && selectedUserId !== conv.userId && (
                      <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 flex items-center justify-center shrink-0">
                        {conv.unreadCount}
                      </Badge>
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col min-w-0 bg-muted/10 ${!selectedUserId ? 'hidden md:flex' : 'flex'}`}>
        {!selectedUserId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <MessageSquare className="h-8 w-8 opacity-50" />
            </div>
            <h3 className="text-xl font-serif text-foreground mb-2">Your Messages</h3>
            <p className="max-w-xs">Select a conversation from the sidebar or search for someone to start chatting.</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-16 px-6 border-b bg-card flex items-center gap-4 shrink-0 shadow-sm z-10">
              <Button variant="ghost" size="icon" className="md:hidden -ml-2" onClick={() => setSelectedUserId(null)}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Avatar className="h-9 w-9">
                <AvatarImage src={activeUser?.avatarUrl || undefined} />
                <AvatarFallback>{activeUser?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{activeUser?.name}</div>
                <div className="text-xs text-muted-foreground capitalize">{activeUser?.role} &bull; {activeUser?.department}</div>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6" ref={scrollRef}>
              <div className="space-y-4 max-w-3xl mx-auto flex flex-col justify-end min-h-full">
                {messagesLoading ? (
                  <div className="flex justify-center p-4"><Skeleton className="h-8 w-8 rounded-full" /></div>
                ) : messages?.length === 0 ? (
                  <div className="text-center text-sm text-muted-foreground py-10">
                    This is the beginning of your conversation with {activeUser?.name}.
                  </div>
                ) : (
                  messages?.map((msg, idx) => {
                    const isMe = msg.fromId === userId;
                    const showTime = idx === 0 || new Date(msg.createdAt).getTime() - new Date(messages[idx-1].createdAt).getTime() > 5 * 60000;
                    
                    return (
                      <div key={msg.id} className="flex flex-col">
                        {showTime && (
                          <div className="text-[10px] text-muted-foreground font-medium text-center my-4 uppercase tracking-wider">
                            {new Date(msg.createdAt).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit'})}
                          </div>
                        )}
                        <div className={`flex items-end gap-2 max-w-[80%] ${isMe ? 'self-end flex-row-reverse' : 'self-start'}`}>
                          {!isMe && (
                            <Avatar className="h-6 w-6 shrink-0 mb-1">
                              <AvatarFallback className="text-[10px]">{msg.fromName.charAt(0)}</AvatarFallback>
                            </Avatar>
                          )}
                          <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                            isMe 
                              ? 'bg-primary text-primary-foreground rounded-br-sm shadow-sm' 
                              : 'bg-card border shadow-sm rounded-bl-sm'
                          }`}>
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Input Area */}
            <div className="p-4 bg-card border-t shrink-0">
              <form onSubmit={handleSend} className="max-w-3xl mx-auto flex gap-2">
                <Input
                  placeholder="Type a message..."
                  className="flex-1 bg-muted/50 border-transparent focus-visible:bg-background"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  autoComplete="off"
                />
                <Button type="submit" size="icon" disabled={!messageText.trim()} className="shrink-0 rounded-full h-10 w-10">
                  <Send className="h-4 w-4" />
                  <span className="sr-only">Send</span>
                </Button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Needed ChevronLeft icon import for mobile back button
import { ChevronLeft } from "lucide-react";