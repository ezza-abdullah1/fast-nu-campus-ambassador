import { Link } from "react-router-dom";
import { 
  BookOpen, 
  MapPin, 
  Utensils, 
  AlertCircle,
  Calendar,
  Users,
  GraduationCap,
  Clock,
  MessageSquare,
  LogIn
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const useCases = [
  {
    title: "Academic Guidance",
    description: "Get teacher recommendations, course info, and schedules",
    icon: GraduationCap,
    color: "from-blue-500 to-blue-600",
    link: "/chat?topic=academic"
  },
  {
    title: "Campus Navigation",
    description: "Find buildings, labs, offices, and facilities",
    icon: MapPin,
    color: "from-green-500 to-green-600",
    link: "/map"
  },
  {
    title: "Food & Dining",
    description: "Explore cafe menus and nearby restaurants",
    icon: Utensils,
    color: "from-orange-500 to-orange-600",
    link: "/chat?topic=dining"
  },
  {
    title: "Emergency Services",
    description: "Quick access to hospitals and emergency contacts",
    icon: AlertCircle,
    color: "from-red-500 to-red-600",
    link: "/chat?topic=emergency"
  },
];

const quickActions = [
  { label: "Best Teacher for OOP", query: "Who is the best teacher for OOP?" },
  { label: "Academic Calendar", query: "Show me the academic calendar" },
  { label: "Nearest Hospital", query: "Where is the nearest hospital?" },
  { label: "Cafe Menu", query: "What's on the cafe menu today?" },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen p-8">
      {/* Hero Section */}
      <section className="mb-12">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-secondary p-8 md:p-12 text-white">
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Welcome to FAST NU Campus Advisor
            </h1>
            <p className="text-lg md:text-xl opacity-90 mb-6 max-w-2xl">
              Your intelligent guide to academics, campus navigation, dining, and emergency services. 
              Get instant answers in English or Urdu.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/auth">
                <Button size="lg" variant="secondary" className="hover-lift">
                  <LogIn className="mr-2 h-5 w-5" />
                  Student Login
                </Button>
              </Link>
              <Link to="/chat">
                <Button size="lg" variant="outline" className="hover-lift border-white/20 text-white hover:bg-white/10">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Browse as Guest
                </Button>
              </Link>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        </div>
      </section>

      {/* Use Cases */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-6">How Can I Help You?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {useCases.map((useCase) => {
            const Icon = useCase.icon;
            return (
              <Link key={useCase.title} to={useCase.link}>
                <Card className="card-interactive cursor-pointer h-full">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${useCase.color} flex items-center justify-center mb-3`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-xl">{useCase.title}</CardTitle>
                    <CardDescription>{useCase.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link key={action.label} to={`/chat?q=${encodeURIComponent(action.query)}`}>
              <Button 
                variant="outline" 
                className="w-full h-auto py-4 px-6 text-left justify-start hover-lift"
              >
                <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>{action.label}</span>
              </Button>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats/Info Section */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Academic Support
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Access comprehensive information about courses, teachers, and academic schedules.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-secondary" />
                Resource Sharing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Share and download study materials, notes, and past papers with fellow students.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-accent" />
                Stay Updated
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Get the latest information on academic calendars, events, and campus activities.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
