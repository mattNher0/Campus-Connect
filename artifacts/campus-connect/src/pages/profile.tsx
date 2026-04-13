import { useAuth } from "@/hooks/use-auth";
import { useGetUser, getGetUserQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { LogOut, User as UserIcon, Building, Mail, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { userId, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading } = useGetUser(userId as number, {
    query: {
      enabled: !!userId,
      queryKey: getGetUserQueryKey(userId as number)
    }
  });

  const handleLogout = () => {
    logout();
    toast({ description: "You have been logged out." });
    setLocation("/login");
  };

  if (isLoading) return <div className="p-8">Loading profile...</div>;
  if (!user) return <div className="p-8">User not found</div>;

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto w-full animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-serif tracking-tight">Your Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your identity and app settings.</p>
      </div>

      <div className="grid gap-6">
        <Card className="overflow-hidden border-none shadow-lg bg-gradient-to-br from-card to-muted/30">
          <div className="h-32 bg-primary/10 w-full relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
          </div>
          <CardContent className="px-6 sm:px-10 pb-10 relative pt-0">
            <div className="flex flex-col sm:flex-row gap-6 sm:items-end -mt-16 sm:-mt-12 mb-8">
              <Avatar className="h-32 w-32 border-4 border-card shadow-xl bg-background ring-2 ring-primary/10">
                <AvatarImage src={user.avatarUrl || undefined} />
                <AvatarFallback className="text-4xl bg-primary/5 text-primary font-serif">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 pb-2">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-3xl font-bold">{user.name}</h2>
                  <Badge variant={user.role === 'teacher' ? 'default' : 'secondary'} className="uppercase tracking-wider px-2">
                    {user.role}
                  </Badge>
                </div>
                <div className="flex items-center text-muted-foreground gap-1.5">
                  <Building className="h-4 w-4" />
                  <span className="font-medium">{user.department}</span>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-8 pt-6 border-t border-border/50">
              <div className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Full Name</Label>
                  <div className="flex items-center gap-2 font-medium bg-background p-2.5 rounded-md border">
                    <UserIcon className="h-4 w-4 text-muted-foreground" />
                    {user.name}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Account ID</Label>
                  <div className="font-mono text-sm bg-background p-2.5 rounded-md border text-muted-foreground">
                    USR-{user.id.toString().padStart(4, '0')}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Department</Label>
                  <div className="font-medium bg-background p-2.5 rounded-md border">
                    {user.department}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-muted-foreground text-xs uppercase tracking-wider">Member Since</Label>
                  <div className="flex items-center gap-2 font-medium bg-background p-2.5 rounded-md border">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {format(new Date(user.createdAt), 'MMMM do, yyyy')}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive/20 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Demo Identity Settings</CardTitle>
            <CardDescription>Switch to a different user to view the app from their perspective.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Since this is a multi-user demo environment, you can quickly switch identities by logging out and selecting a different seeded user.
            </p>
            <Button onClick={handleLogout} variant="destructive" className="w-full sm:w-auto shadow-sm hover:shadow-md transition-all">
              <LogOut className="h-4 w-4 mr-2" />
              Switch Identity
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
