import { useState, useRef, useEffect } from "react";
import { Link, useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  useGetChannel, 
  useListChannelPosts, 
  useCreatePost,
  getGetChannelQueryKey,
  getListChannelPostsQueryKey,
  type ListChannelPostsType,
  type CreatePostBodyType
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { Hash, MessageSquare, AlertCircle, HelpCircle, ChevronLeft, Send, CheckCircle2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ChannelDetail() {
  const params = useParams();
  const channelId = Number(params.id);
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"all" | ListChannelPostsType>("all");
  const [postType, setPostType] = useState<CreatePostBodyType>("discussion");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: channel, isLoading: channelLoading } = useGetChannel(channelId, {
    query: {
      enabled: !!channelId,
      queryKey: getGetChannelQueryKey(channelId)
    }
  });

  const queryParams = activeTab === "all" ? undefined : { type: activeTab };
  const { data: posts, isLoading: postsLoading } = useListChannelPosts(
    channelId,
    queryParams,
    {
      query: {
        enabled: !!channelId,
        queryKey: getListChannelPostsQueryKey(channelId, queryParams)
      }
    }
  );

  const createPost = useCreatePost();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !content.trim()) return;
    
    // Title is required for questions and announcements, optional for discussions
    if ((postType === "question" || postType === "announcement") && !title.trim()) {
      toast({
        title: "Title required",
        description: "Please provide a title for this type of post.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await createPost.mutateAsync({
        channelId,
        data: {
          authorId: userId,
          type: postType,
          title: title.trim() || undefined,
          content: content.trim()
        }
      });

      setTitle("");
      setContent("");
      setPostType("discussion");
      
      // Invalidate both lists (all and specific type)
      queryClient.invalidateQueries({ queryKey: getListChannelPostsQueryKey(channelId) });
      queryClient.invalidateQueries({ queryKey: getListChannelPostsQueryKey(channelId, { type: postType }) });
      queryClient.invalidateQueries({ queryKey: getGetChannelQueryKey(channelId) });
      
      toast({
        title: "Post created",
        description: "Your post has been published."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create post.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getPostIcon = (type: string) => {
    switch(type) {
      case 'announcement': return <AlertCircle className="h-4 w-4 text-destructive" />;
      case 'question': return <HelpCircle className="h-4 w-4 text-primary" />;
      default: return <MessageSquare className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (channelLoading) {
    return <div className="p-8"><Skeleton className="h-32 w-full mb-8" /><Skeleton className="h-[500px] w-full" /></div>;
  }

  if (!channel) return <div className="p-8">Channel not found</div>;

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      {/* Header */}
      <div className="border-b bg-card px-6 py-4 flex-shrink-0 z-10">
        <div className="max-w-4xl mx-auto w-full">
          <Link href="/channels" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center mb-4 transition-colors">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to channels
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Hash className="h-6 w-6 text-muted-foreground" />
                <h1 className="text-2xl font-serif font-bold tracking-tight">{channel.name}</h1>
              </div>
              <p className="text-muted-foreground mt-1 max-w-2xl">{channel.description}</p>
            </div>
            <Badge variant="secondary" className="w-fit">{channel.department}</Badge>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-0 md:p-6 bg-muted/20">
        <div className="max-w-4xl mx-auto w-full space-y-6 pb-20">
          
          {/* Composer */}
          <Card className="shadow-sm border-border/50">
            <form onSubmit={handleSubmit}>
              <div className="p-4 border-b bg-card/50 flex gap-4 items-center">
                <Select value={postType} onValueChange={(v: any) => setPostType(v)}>
                  <SelectTrigger className="w-[180px] bg-background">
                    <SelectValue placeholder="Post Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discussion">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" /> Discussion
                      </div>
                    </SelectItem>
                    <SelectItem value="question">
                      <div className="flex items-center gap-2">
                        <HelpCircle className="h-4 w-4 text-primary" /> Question
                      </div>
                    </SelectItem>
                    <SelectItem value="announcement">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-destructive" /> Announcement
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                
                {(postType === 'question' || postType === 'announcement') && (
                  <Input 
                    placeholder="Title (Required)" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="flex-1"
                  />
                )}
                {postType === 'discussion' && (
                  <Input 
                    placeholder="Title (Optional)" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="flex-1"
                  />
                )}
              </div>
              <div className="p-4 bg-background">
                <Textarea 
                  placeholder="What do you want to share with the channel?"
                  className="min-h-[100px] resize-y border-none focus-visible:ring-0 p-0 text-base"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
              <div className="p-3 border-t bg-muted/10 flex justify-end">
                <Button type="submit" disabled={isSubmitting || !content.trim()}>
                  {isSubmitting ? "Posting..." : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Post
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Card>

          {/* Feed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between sticky top-0 bg-muted/20 backdrop-blur-xl z-10 py-2 -mx-2 px-2">
              <Tabs value={activeTab} onValueChange={(v: any) => setActiveTab(v)} className="w-full">
                <TabsList className="grid grid-cols-4 w-full md:w-[400px]">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="announcement">Updates</TabsTrigger>
                  <TabsTrigger value="discussion">Discuss</TabsTrigger>
                  <TabsTrigger value="question">Q&A</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {postsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader className="flex-row gap-4"><Skeleton className="h-10 w-10 rounded-full" /><div className="space-y-2 flex-1"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-3 w-1/6" /></div></CardHeader>
                    <CardContent><Skeleton className="h-16 w-full" /></CardContent>
                  </Card>
                ))
              ) : posts?.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-dashed">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium">No posts found</h3>
                  <p className="text-muted-foreground">Be the first to post in this category.</p>
                </div>
              ) : (
                posts?.map((post) => (
                  <Link key={post.id} href={`/posts/${post.id}`}>
                    <Card className="cursor-pointer hover:border-primary/50 transition-colors group">
                      <div className="p-5">
                        <div className="flex gap-4">
                          <Avatar className="h-10 w-10 mt-1 shadow-sm">
                            <AvatarFallback>{post.authorName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2 truncate">
                                <span className="font-medium text-sm">{post.authorName}</span>
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 uppercase">{post.authorRole}</Badge>
                                <span className="text-xs text-muted-foreground">&bull; {formatDistanceToNow(new Date(post.createdAt))} ago</span>
                              </div>
                              {post.type === 'question' && post.resolved && (
                                <Badge variant="secondary" className="bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-500/20 gap-1 shrink-0">
                                  <CheckCircle2 className="h-3 w-3" /> Resolved
                                </Badge>
                              )}
                            </div>
                            
                            {post.title && (
                              <h3 className="text-lg font-semibold flex items-center gap-2 mt-2 mb-1 group-hover:text-primary transition-colors">
                                {getPostIcon(post.type)}
                                {post.title}
                              </h3>
                            )}
                            
                            {!post.title && (
                              <div className="mb-1 mt-1 opacity-70">
                                {getPostIcon(post.type)}
                              </div>
                            )}

                            <p className="text-foreground/90 line-clamp-3 text-sm leading-relaxed whitespace-pre-wrap">
                              {post.content}
                            </p>
                            
                            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border/50 text-xs text-muted-foreground font-medium">
                              <span className="flex items-center gap-1.5 group-hover:text-foreground transition-colors">
                                <MessageSquare className="h-4 w-4" /> 
                                {post.replyCount} {post.replyCount === 1 ? 'reply' : 'replies'}
                              </span>
                              <span className="capitalize">{post.type}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
