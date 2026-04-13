import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useListUsers, getListUsersQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, MessageSquare, GraduationCap, Briefcase } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function People() {
  const { userId } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "student" | "teacher">("all");

  const { data: users, isLoading } = useListUsers({
    query: {
      queryKey: getListUsersQueryKey()
    }
  });

  const filteredUsers = users?.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) || 
                          user.department.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background">
      <div className="p-6 md:p-8 flex-shrink-0 border-b bg-card">
        <div className="max-w-6xl mx-auto w-full space-y-6">
          <div>
            <h1 className="text-3xl font-serif tracking-tight">People Directory</h1>
            <p className="text-muted-foreground mt-1">Find and connect with students and faculty.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by name or department..."
                className="pl-9 bg-background"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex bg-muted/50 p-1 rounded-lg w-fit">
              <Button 
                variant={roleFilter === "all" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setRoleFilter("all")}
                className="rounded-md"
              >
                All
              </Button>
              <Button 
                variant={roleFilter === "student" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setRoleFilter("student")}
                className="rounded-md"
              >
                <GraduationCap className="h-4 w-4 mr-2" />
                Students
              </Button>
              <Button 
                variant={roleFilter === "teacher" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setRoleFilter("teacher")}
                className="rounded-md"
              >
                <Briefcase className="h-4 w-4 mr-2" />
                Faculty
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-6 md:p-8 bg-muted/10">
        <div className="max-w-6xl mx-auto w-full pb-12">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 9 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6 flex items-center gap-4">
                    <Skeleton className="h-14 w-14 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredUsers?.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No people found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUsers?.map((user) => (
                <Card key={user.id} className="hover:shadow-md transition-shadow hover:border-primary/30 group">
                  <CardContent className="p-5 flex items-center gap-4">
                    <Avatar className="h-14 w-14 border-2 border-background shadow-sm">
                      <AvatarImage src={user.avatarUrl || undefined} />
                      <AvatarFallback className="bg-primary/5 text-primary text-lg">
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                        {user.name}
                        {user.id === userId && <span className="text-xs text-muted-foreground font-normal ml-2">(You)</span>}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate mb-2">
                        {user.department}
                      </p>
                      <Badge variant={user.role === 'teacher' ? 'default' : 'secondary'} className="text-[10px] uppercase py-0 px-1.5 h-4">
                        {user.role}
                      </Badge>
                    </div>

                    {user.id !== userId && (
                      <Link href={`/messages?u=${user.id}`}>
                        <Button size="icon" variant="ghost" className="shrink-0 rounded-full h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-primary hover:text-primary hover:bg-primary/10">
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// Ensure Users icon is imported
import { Users } from "lucide-react";