import { useAuth } from "@/hooks/use-auth";
import { 
  useGetDashboardStats, 
  useGetRecentActivity,
  getGetDashboardStatsQueryKey,
  getGetRecentActivityQueryKey,
  useGetUser
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, MessageSquare, Hash, HelpCircle, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

export default function Dashboard() {
  const { userId } = useAuth();
  
  const { data: user } = useGetUser(userId as number, {
    query: { enabled: !!userId }
  });

  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ userId: userId as number }, {
    query: {
      enabled: !!userId,
      queryKey: getGetDashboardStatsQueryKey({ userId: userId as number })
    }
  });

  const { data: activity, isLoading: activityLoading } = useGetRecentActivity(
    { limit: 10, userId: userId as number },
    {
      query: {
        enabled: !!userId,
        queryKey: getGetRecentActivityQueryKey({ limit: 10, userId: userId as number })
      }
    }
  );

  return (
    <ScrollArea className="h-full">
      <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Welcome Section */}
        <div className="space-y-2">
          <h1 className="text-4xl font-serif tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-muted-foreground text-lg">
            Here's what's happening on campus today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-primary text-primary-foreground border-primary shadow-md">
            <CardContent className="p-6 flex flex-col items-center text-center justify-center space-y-2">
              <MessageSquare className="h-6 w-6 opacity-80" />
              <div className="text-3xl font-bold">{statsLoading ? '-' : stats?.unreadMessages}</div>
              <div className="text-sm font-medium opacity-90">Unread Messages</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex flex-col items-center text-center justify-center space-y-2">
              <HelpCircle className="h-6 w-6 text-muted-foreground" />
              <div className="text-3xl font-bold text-foreground">{statsLoading ? '-' : stats?.unresolvedQuestions}</div>
              <div className="text-sm font-medium text-muted-foreground">Open Questions</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex flex-col items-center text-center justify-center space-y-2">
              <Hash className="h-6 w-6 text-muted-foreground" />
              <div className="text-3xl font-bold text-foreground">{statsLoading ? '-' : stats?.totalChannels}</div>
              <div className="text-sm font-medium text-muted-foreground">Active Channels</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 flex flex-col items-center text-center justify-center space-y-2">
              <Users className="h-6 w-6 text-muted-foreground" />
              <div className="text-3xl font-bold text-foreground">{statsLoading ? '-' : stats?.activeUsers}</div>
              <div className="text-sm font-medium text-muted-foreground">Online Users</div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed */}
        <div className="space-y-4">
          <h2 className="text-2xl font-serif tracking-tight flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" /> Recent Activity
          </h2>
          
          <Card className="overflow-hidden">
            <div className="divide-y">
              {activityLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="p-4 flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                ))
              ) : activity?.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No recent activity found. Start a conversation!
                </div>
              ) : (
                activity?.map((item) => (
                  <div key={item.id} className="p-4 hover:bg-muted/30 transition-colors flex gap-4 items-start group">
                    <div className="mt-1">
                      {item.type === 'announcement' && <div className="h-2 w-2 rounded-full bg-destructive mt-2" />}
                      {item.type === 'post' && <div className="h-2 w-2 rounded-full bg-primary mt-2" />}
                      {item.type === 'reply' && <div className="h-2 w-2 rounded-full bg-secondary-foreground mt-2" />}
                      {item.type === 'message' && <div className="h-2 w-2 rounded-full bg-accent mt-2" />}
                    </div>
                    
                    <div className="flex-1 space-y-1">
                      <p className="text-sm leading-snug">
                        <span className="font-medium text-foreground">{item.actorName}</span>
                        {' '}
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 uppercase mx-1">
                          {item.actorRole}
                        </Badge>
                        {' '}
                        {item.description}
                      </p>
                      
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</span>
                        {item.channelName && (
                          <span className="flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-border" />
                            <Hash className="h-3 w-3" /> {item.channelName}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {(item.postId || item.channelName) && (
                      <Link 
                        href={item.postId ? `/posts/${item.postId}` : `/channels`} 
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium text-primary hover:underline"
                      >
                        View
                      </Link>
                    )}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </ScrollArea>
  );
}
