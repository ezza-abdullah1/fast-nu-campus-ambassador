<<<<<<< Updated upstream
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  MapPin,
  Utensils,
=======
import { Link, useNavigate } from "react-router-dom";
import { 
  BookOpen, 
  MapPin, 
  Utensils, 
>>>>>>> Stashed changes
  AlertCircle,
  Search,
  Sparkles,
  ArrowRight,
  Building2,
  Clock,
<<<<<<< Updated upstream
  Phone,
  Mail,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/chat?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const suggestionChips = [
    "Best teacher for OOP?",
    "Where is the CS Lab?",
    "Cafeteria menu prices",
    "Exam schedule",
  ];

  const features = [
    {
      title: "Academic Guidance",
      desc: "Course scheduling, teacher info, and GPAs.",
      icon: BookOpen,
      color: "text-blue-600",
      bg: "bg-blue-50",
      link: "/chat?topic=academic",
    },
    {
      title: "Campus Map",
      desc: "Navigate labs, libraries, and admin offices.",
      icon: MapPin,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      link: "/map",
    },
    {
      title: "Dining & Food",
      desc: "Daily menus, cafe timings, and prices.",
      icon: Utensils,
      color: "text-orange-600",
      bg: "bg-orange-50",
      link: "/chat?topic=dining",
    },
    {
      title: "Health & Emergency",
      desc: "Immediate help and medical contacts.",
      icon: AlertCircle,
      color: "text-red-600",
      bg: "bg-red-50",
      link: "/chat?topic=emergency",
    },
  ];

  return (
    <div className="w-full min-h-screen bg-slate-50/50 px-6 md:px-8 py-6 md:py-8">
      {/* Hero Search Section - Centered & Clean */}
      <section className="max-w-3xl mx-auto text-center mb-16 space-y-8">
        <div className="space-y-4">
          <Badge
            variant="secondary"
            className="bg-[#1e3a5f]/10 text-[#1e3a5f] border-[#1e3a5f]/20 px-4 py-1 mb-4"
          >
            <Sparkles className="w-3 h-3 mr-2 fill-current" />
            AI Powered Assistant
          </Badge>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            How can we help you <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8c]">
              at FAST NU today?
            </span>
          </h1>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">
            Ask about course details, find a classroom, or check today's
            cafeteria menu.
          </p>
=======
  MessageSquare,
  LogIn,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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
  const { user } = useUserRole();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "You have been logged out successfully.",
      });
      navigate("/");
    }
  };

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
              {user ? (
                <Button 
                  size="lg" 
                  variant="secondary" 
                  className="hover-lift"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-5 w-5" />
                  Logout
                </Button>
              ) : (
                <Link to="/auth">
                  <Button size="lg" variant="secondary" className="hover-lift">
                    <LogIn className="mr-2 h-5 w-5" />
                    Student Login
                  </Button>
                </Link>
              )}
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
>>>>>>> Stashed changes
        </div>

        <div className="relative max-w-2xl mx-auto">
          <form onSubmit={handleSearch} className="relative group">
            {/* Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8c] rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-500" />

            {/* Input Field */}
            <div className="relative bg-white rounded-xl shadow-sm border border-slate-200 flex items-center p-2 transition-shadow hover:shadow-md">
              <Search className="h-5 w-5 text-slate-400 ml-3 mr-2" />
              <Input
                className="border-0 shadow-none focus-visible:ring-0 text-lg bg-transparent h-12 placeholder:text-slate-400"
                placeholder="Type a question..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button
                type="submit"
                className="bg-[#1e3a5f] hover:bg-[#152a45] text-white h-10 px-6 rounded-lg"
              >
                Ask
              </Button>
            </div>
          </form>

          {/* Quick Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {suggestionChips.map((chip) => (
              <button
                key={chip}
                onClick={() => setSearchQuery(chip)}
                className="text-xs md:text-sm px-3 py-1.5 bg-white border border-slate-200 rounded-full text-slate-600 hover:border-blue-400 hover:text-blue-600 hover:shadow-sm transition-all"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Feature Grid (Bento) */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6 px-1">
          <h3 className="text-lg font-semibold text-slate-800">Quick Access</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <Link key={idx} to={feature.link} className="group h-full">
              <Card className="h-full border-slate-200 hover:border-blue-200 hover:shadow-md transition-all duration-300 cursor-pointer">
                <CardHeader className="pb-4">
                  <div
                    className={`w-12 h-12 rounded-xl ${feature.bg} ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {feature.desc}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Campus Info Grid */}
      <section className="mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Large Map CTA */}
          <Card className="bg-slate-900 text-white border-0 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
            <CardContent className="p-8 relative z-10 flex flex-col items-start justify-between h-full">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-blue-400 mb-2">
                  <MapPin className="h-5 w-5" />
                  <span className="font-medium text-sm uppercase tracking-wider">
                    Interactive Campus Map
                  </span>
                </div>
                <h3 className="text-2xl font-bold">Lost on Campus?</h3>
                <p className="text-slate-400">
                  Find computer labs, faculty offices, and seminar halls instantly
                  with our detailed campus map.
                </p>
              </div>
              <div className="pt-4 w-full">
                <Link to="/map">
                  <Button className="bg-white text-slate-900 hover:bg-slate-100 w-full sm:w-auto">
                    Open Map <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Quick Campus Info */}
          <Card className="border-slate-200 hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                Campus Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-slate-500 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-800">Operating Hours</p>
                  <p className="text-sm text-slate-600">Monday - Friday: 8:00 AM - 5:00 PM</p>
                  <p className="text-sm text-slate-600">Saturday: 8:00 AM - 2:00 PM</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-slate-500 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-800">Main Office</p>
                  <p className="text-sm text-slate-600">+92 42 111 128 128</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-slate-500 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-800">Email Support</p>
                  <p className="text-sm text-slate-600">info@lhr.nu.edu.pk</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-slate-500 mt-0.5" />
                <div>
                  <p className="font-medium text-slate-800">Student Population</p>
                  <p className="text-sm text-slate-600">5,000+ active students</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
