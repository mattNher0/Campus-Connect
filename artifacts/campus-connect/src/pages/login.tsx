import React, { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useListUsers, useGetUser } from "@workspace/api-client-react";
import { getGetUserQueryKey } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Login() {
  const [, setLocation] = useLocation();
  const { userId, setUserId } = useAuth();
  const { data: users, isLoading } = useListUsers({
    query: {
      queryKey: ["/api/users"],
    }
  });

  useEffect(() => {
    if (userId) {
      setLocation("/");
    }
  }, [userId, setLocation]);

  if (userId) return null;

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-primary text-primary-foreground rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-primary/20">
            <span className="font-serif text-2xl italic">C</span>
          </div>
          <h1 className="text-3xl font-serif tracking-tight">CampusConnect</h1>
          <p className="text-muted-foreground text-sm">Select an identity to continue to the platform.</p>
        </div>

        <Card className="border-none shadow-xl bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Select User</CardTitle>
            <CardDescription>Demo multi-user environment</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : (
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-3">
                  {users?.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => setUserId(user.id)}
                      className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-secondary/80 transition-colors group text-left border border-transparent hover:border-border/50"
                    >
                      <Avatar className="h-10 w-10 border shadow-sm">
                        <AvatarImage src={user.avatarUrl || undefined} />
                        <AvatarFallback className="bg-primary/5 text-primary">
                          {user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-none text-foreground group-hover:text-primary transition-colors">
                          {user.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate mt-1">
                          {user.department}
                        </p>
                      </div>
                      <Badge variant={user.role === 'teacher' ? 'default' : 'secondary'} className="capitalize shrink-0">
                        {user.role}
                      </Badge>
                    </button>
                  ))}
                  {users?.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">
                      No users found. Please seed the database.
                    </div>
                  )}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
