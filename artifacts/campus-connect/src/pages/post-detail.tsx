import { useState } from "react";
import { useParams, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  useGetPost, 
  useCreateReply, 
  useResolvePost,
  getGetPostQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { ChevronLeft, Send, CheckCircle2, MessageSquare, AlertCircle, HelpCircle } from "lucide-react";

export default function PostDetail() {
  const params = useParams();
  const postId = Number(params.id);
  const { userId } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  const { data: post, isLoading } = useGetPost(postId, {
    query: {
      enabled: !!postId,
      queryKey: getGetPostQueryKey(postId)
    }
  });

  const createReply = useCreateReply();
  const resolvePost = useResolvePost();

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !replyContent.trim()) return;

    setIsReplying(true);
    try {
      await createReply.mutateAsync({
        postId,
        data: {
          authorId: userId,
          content: replyContent.trim()
        }
      });
      
      setReplyContent("");
      queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(postId) });
      toast({ description: "Reply posted successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to post reply", variant: "destructive" });
    } finally {
      setIsReplying(false);
    }
  };

  const handleResolve = async () => {
    try {
      await resolvePost.mutateAsync({ postId });
      queryClient.setQueryData(getGetPostQueryKey(postId), (old: any) => 
        old ? { ...old, resolved: true } : old
      );
      toast({ description: "Question marked as resolved." });
    } catch (error) {
      toast({ title: "Error", description: "Could not resolve question.", variant: "destructive" });
    }
  };

  const getPostIcon = (type: string) => {
    switch(type) {
      case 'announcement': return <AlertCircle className="h-5 w-5 text-destructive" />;
      case 'question': return <HelpCircle className="h-5 w-5 text-primary" />;
      default: return <MessageSquare className="h-5 w-5 text-muted-foreground" />;
    }
  };

  if (isLoading) {
    return <div className="p-8 max-w-3xl mx-auto"><Skeleton className="h-64 w-full mb-8" /><Skeleton className="h-32 w-full mb-4" /></div>;
  }

  if (!post) return <div className="p-8 text-center">Post not found</div>;

  const isAuthor = post.authorId === userId;
  const canResolve = post.type === 'question' && !post.resolved && isAuthor;

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      {/* Header Bar */}
      <div className="border-b bg-card px-6 py-4 flex-shrink-0">
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between">
          <Link href={`/channels/${post.channelId}`} className="text-sm font-medium hover:text-primary inline-flex items-center transition-colors">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to channel
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {post.type}
            </Badge>
            {post.type === 'question' && post.resolved && (
              <Badge variant="secondary" className="bg-green-500/10 text-green-700 border-green-500/20">
                <CheckCircle2 className="h-3 w-3 mr-1" /> Resolved
              </Badge>
            )}
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-0 md:p-6 bg-muted/10">
        <div className="max-w-3xl mx-auto w-full space-y-6 pb-20">
          
          {/* Main Post */}
          <Card className="overflow-hidden shadow-md border-primary/10">
            <div className="p-6 md:p-8">
              <div className="flex items-start gap-4 mb-6">
                <Avatar className="h-12 w-12 shadow-sm ring-1 ring-border">
                  <AvatarFallback className="bg-primary/5">{post.authorName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-lg">{post.authorName}</span>
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 uppercase">{post.authorRole}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground mt-0.5">
                    {new Date(post.createdAt).toLocaleString(undefined, {
                      weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>

              {post.title && (
                <h1 className="text-2xl md:text-3xl font-serif font-bold mb-4 flex items-start gap-3">
                  <span className="mt-1">{getPostIcon(post.type)}</span>
                  {post.title}
                </h1>
              )}

              <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none prose-p:leading-relaxed whitespace-pre-wrap">
                {post.content}
              </div>

              {canResolve && (
                <div className="mt-8 pt-6 border-t border-border/50 flex justify-end">
                  <Button onClick={handleResolve} variant="secondary" className="bg-green-500/10 text-green-700 hover:bg-green-500/20">
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Mark as Resolved
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Replies Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-serif font-medium px-2">
              {post.replies?.length || 0} Replies
            </h3>
            
            <div className="space-y-4 relative">
              {/* Vertical line connecting thread */}
              <div className="absolute left-8 top-0 bottom-0 w-px bg-border/50 -z-10 hidden md:block"></div>
              
              {post.replies?.map((reply) => (
                <Card key={reply.id} className="ml-0 md:ml-4 shadow-sm border-border/50 relative">
                  <div className="p-5">
                    <div className="flex gap-4">
                      <Avatar className="h-10 w-10 shadow-sm ring-2 ring-background">
                        <AvatarFallback>{reply.authorName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-sm">{reply.authorName}</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 uppercase">{reply.authorRole}</Badge>
                          <span className="text-xs text-muted-foreground ml-auto">
                            {formatDistanceToNow(new Date(reply.createdAt))} ago
                          </span>
                        </div>
                        <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                          {reply.content}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Reply Composer */}
          <Card className="ml-0 md:ml-4 border-primary/20 shadow-md">
            <form onSubmit={handleReply} className="p-4">
              <div className="flex gap-4">
                <Avatar className="h-10 w-10 hidden sm:block">
                  <AvatarFallback className="bg-primary/10 text-primary">ME</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-3">
                  <Textarea 
                    placeholder="Write a reply..."
                    className="min-h-[100px] resize-y bg-background"
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={isReplying || !replyContent.trim()}>
                      {isReplying ? "Posting..." : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Reply
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Card>

        </div>
      </ScrollArea>
    </div>
  );
}
