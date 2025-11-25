import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, MapPin, Utensils, AlertCircle, Search, Sparkles, ArrowRight, Building2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Welcome to the dashboard.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}