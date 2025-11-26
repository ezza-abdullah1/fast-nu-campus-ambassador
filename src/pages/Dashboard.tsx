import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  MapPin,
  Utensils,
  AlertCircle,
  Search,
  Sparkles,
  ArrowRight,
  Building2,
  Clock,
  Phone,
  Mail,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const { isAuthenticated, user } = useAuth();

  // Extract user's first name from email or user metadata
  const getUserName = () => {
    if (!user) return '';
    
    // Try to get name from user metadata first
    if (user.user_metadata?.firstName) {
      return user.user_metadata.firstName;
    }
    
    // If no metadata, extract from email (everything before @)
    if (user.email) {
      const emailPrefix = user.email.split('@')[0];
      // Capitalize first letter and handle common separators
      return emailPrefix
        .split(/[._-]/)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(' ');
    }
    
    return 'Student';
  };

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    if (searchQuery.trim()) {
      navigate(`/chat?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleFeatureClick = (link: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated && (link.includes('/chat') || link.includes('/map') || link.includes('/resources'))) {
      navigate('/auth');
      return;
    }
    navigate(link);
  };

  const handleMapClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    navigate('/map');
  };

  const suggestionChips = [
    "Best teacher for OOP?",
    "Where is the CS Lab?",
    "Cafeteria menu prices",
    "History of FAST",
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
          
          {isAuthenticated ? (
            <div className="animate-in fade-in duration-700 space-y-6">
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                <span className="block text-2xl md:text-3xl font-semibold text-slate-600 mb-2">
                  {getTimeBasedGreeting()},
                </span>
                <span className="block mb-3">{getUserName()}!</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#1e3a5f] via-[#2d5a8c] to-[#3a6ea5] text-3xl md:text-5xl">
                  Ready to explore FAST NU?
                </span>
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                What would you like to know today? Ask about courses, find locations, or discover campus resources.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                <span className="block mb-3">How can we help you</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#1e3a5f] via-[#2d5a8c] to-[#3a6ea5]">
                  at FAST NU today?
                </span>
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                Ask about course details, find a classroom, or check today's cafeteria menu.
              </p>
            </div>
          )}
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
            <div key={idx} className="group h-full">
              <Card 
                className="h-full border-slate-200 hover:border-blue-200 hover:shadow-md transition-all duration-300 cursor-pointer"
                onClick={(e) => handleFeatureClick(feature.link, e)}
              >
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
            </div>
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
                <Button 
                  className="bg-white text-slate-900 hover:bg-slate-100 w-full sm:w-auto"
                  onClick={handleMapClick}
                >
                  Open Map <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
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
