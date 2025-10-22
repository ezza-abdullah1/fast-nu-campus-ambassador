import { useState } from "react";
import { MapPin, Building2, Utensils, Cross, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Location {
  id: string;
  name: string;
  type: "academic" | "dining" | "emergency";
  coordinates: { x: number; y: number };
  description: string;
  hours?: string;
}

const locations: Location[] = [
  {
    id: "1",
    name: "Academic Office",
    type: "academic",
    coordinates: { x: 30, y: 40 },
    description: "Main administrative office for academic affairs",
    hours: "9 AM - 5 PM"
  },
  {
    id: "2",
    name: "Library",
    type: "academic",
    coordinates: { x: 60, y: 35 },
    description: "Central library with study areas and resources",
    hours: "8 AM - 10 PM"
  },
  {
    id: "3",
    name: "Campus Cafe",
    type: "dining",
    coordinates: { x: 45, y: 60 },
    description: "Main cafeteria serving breakfast, lunch, and snacks",
    hours: "8 AM - 6 PM"
  },
  {
    id: "4",
    name: "Medical Center",
    type: "emergency",
    coordinates: { x: 20, y: 70 },
    description: "On-campus medical facility",
    hours: "24/7"
  },
];

export default function CampusMap() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLocations = locations.filter((loc) =>
    loc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTypeIcon = (type: Location["type"]) => {
    switch (type) {
      case "academic":
        return Building2;
      case "dining":
        return Utensils;
      case "emergency":
        return Cross;
    }
  };

  const getTypeColor = (type: Location["type"]) => {
    switch (type) {
      case "academic":
        return "bg-primary";
      case "dining":
        return "bg-secondary";
      case "emergency":
        return "bg-destructive";
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Campus Map</h1>
        <p className="text-muted-foreground">
          Navigate the FAST NU Lahore campus and find nearby facilities
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2">
          <Card className="h-[600px]">
            <CardContent className="p-6 h-full">
              <div className="relative w-full h-full bg-muted rounded-lg overflow-hidden">
                {/* Placeholder Map - In production, integrate with Google Maps API */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-2">Interactive Campus Map</p>
                    <p className="text-sm text-muted-foreground">
                      (Google Maps integration would go here)
                    </p>
                  </div>
                </div>

                {/* Location Pins */}
                {locations.map((location) => {
                  const Icon = getTypeIcon(location.type);
                  return (
                    <button
                      key={location.id}
                      onClick={() => setSelectedLocation(location)}
                      className={cn(
                        "absolute w-10 h-10 rounded-full shadow-lg flex items-center justify-center",
                        "transition-transform hover:scale-110 cursor-pointer",
                        getTypeColor(location.type),
                        selectedLocation?.id === location.id && "ring-4 ring-white"
                      )}
                      style={{
                        left: `${location.coordinates.x}%`,
                        top: `${location.coordinates.y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Location List */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="space-y-3 max-h-[520px] overflow-y-auto">
            {filteredLocations.map((location) => {
              const Icon = getTypeIcon(location.type);
              return (
                <Card
                  key={location.id}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    selectedLocation?.id === location.id && "ring-2 ring-primary"
                  )}
                  onClick={() => setSelectedLocation(location)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", getTypeColor(location.type))}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-base">{location.name}</CardTitle>
                        <CardDescription className="text-sm">
                          {location.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  {location.hours && (
                    <CardContent className="pt-0">
                      <p className="text-sm text-muted-foreground">
                        Hours: {location.hours}
                      </p>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>

          {selectedLocation && (
            <Card className="bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle>Selected Location</CardTitle>
                <CardDescription className="text-primary-foreground/80">
                  {selectedLocation.name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="secondary" className="w-full">
                  Get Directions
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
