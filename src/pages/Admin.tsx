import { BarChart3, Users, MessageSquare, FileText, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const stats = [
  {
    title: "Total Users",
    value: "2,847",
    change: "+12.5%",
    icon: Users,
    color: "text-blue-500",
  },
  {
    title: "Chat Sessions",
    value: "8,392",
    change: "+18.2%",
    icon: MessageSquare,
    color: "text-green-500",
  },
  {
    title: "Resources Shared",
    value: "1,234",
    change: "+8.7%",
    icon: FileText,
    color: "text-orange-500",
  },
  {
    title: "Avg. Response Time",
    value: "1.2s",
    change: "-5.3%",
    icon: TrendingUp,
    color: "text-purple-500",
  },
];

export default function Admin() {
  return (
    <div className="min-h-screen p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor system performance and user analytics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className={stat.change.startsWith("+") ? "text-green-500" : "text-red-500"}>
                    {stat.change}
                  </span>
                  {" "}from last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>User Activity</CardTitle>
            <CardDescription>Daily active users over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center bg-muted rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Chart visualization would go here</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Popular Topics</CardTitle>
            <CardDescription>Most frequently asked questions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { topic: "Teacher Recommendations", count: 487 },
                { topic: "Course Information", count: 356 },
                { topic: "Campus Navigation", count: 289 },
                { topic: "Dining Options", count: 234 },
                { topic: "Academic Calendar", count: 198 },
              ].map((item) => (
                <div key={item.topic} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{item.topic}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${(item.count / 500) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-12 text-right">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>User Feedback</CardTitle>
            <CardDescription>Recent ratings and comments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { rating: 5, comment: "Very helpful for finding teachers!", user: "Student A" },
                { rating: 4, comment: "Great resource hub", user: "Student B" },
                { rating: 5, comment: "Quick responses and accurate info", user: "Student C" },
              ].map((feedback, i) => (
                <div key={i} className="flex items-start gap-3 pb-4 border-b last:border-0">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={idx < feedback.rating ? "text-yellow-400" : "text-muted"}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{feedback.comment}</p>
                    <p className="text-xs text-muted-foreground mt-1">- {feedback.user}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
