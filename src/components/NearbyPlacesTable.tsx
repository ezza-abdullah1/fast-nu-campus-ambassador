import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { NearbyPlace } from "@/services/osmService";
import { cn } from "@/lib/utils";

interface NearbyPlacesTableProps {
  places: NearbyPlace[];
  onPlaceClick?: (place: NearbyPlace) => void;
  selectedPlace?: NearbyPlace | null;
  title?: string;
  description?: string;
}

export default function NearbyPlacesTable({
  places,
  onPlaceClick,
  selectedPlace,
  title = "Nearby Places",
  description = "Click on any location to view on map",
}: NearbyPlacesTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<"name" | "distance" | "type">("distance");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Filter places based on search query
  const filteredPlaces = places.filter(
    (place) =>
      place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort places
  const sortedPlaces = [...filteredPlaces].sort((a, b) => {
    let comparison = 0;
    if (sortField === "name") {
      comparison = a.name.localeCompare(b.name);
    } else if (sortField === "distance") {
      comparison = (a.distance || 0) - (b.distance || 0);
    } else if (sortField === "type") {
      comparison = a.type.localeCompare(b.type);
    }
    return sortDirection === "asc" ? comparison : -comparison;
  });

  const handleSort = (field: "name" | "distance" | "type") => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getTypeColor = (type: string): string => {
    const colorMap: Record<string, string> = {
      hospital: "destructive",
      clinic: "destructive",
      restaurant: "default",
      fast_food: "secondary",
      cafe: "secondary",
      bank: "default",
      atm: "default",
      pharmacy: "outline",
      parking: "outline",
      fuel: "outline",
      bus_station: "outline",
      library: "outline",
      post_office: "outline",
      police: "destructive",
      hostel: "default",
      dormitory: "default",
      guest_house: "secondary",
    };
    return colorMap[type] || "outline";
  };

  const getTypeEmoji = (type: string): string => {
    const emojiMap: Record<string, string> = {
      hospital: "🏥",
      clinic: "⚕️",
      restaurant: "🍽️",
      fast_food: "🍔",
      cafe: "☕",
      bank: "🏦",
      atm: "💳",
      pharmacy: "💊",
      parking: "🅿️",
      fuel: "⛽",
      bus_station: "🚌",
      library: "📚",
      post_office: "📮",
      police: "🚓",
      hostel: "🏠",
      dormitory: "🏢",
      guest_house: "🏨",
    };
    return emojiMap[type] || "📍";
  };

  const openInGoogleMaps = (place: NearbyPlace) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`;
    window.open(url, "_blank");
  };

  const SortIcon = ({ field }: { field: "name" | "distance" | "type" }) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? (
      <ChevronUp className="inline h-4 w-4 ml-1" />
    ) : (
      <ChevronDown className="inline h-4 w-4 ml-1" />
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>
      <CardContent>
        {sortedPlaces.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MapPin className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No places found</p>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Icon</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("name")}
                  >
                    Name <SortIcon field="name" />
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("type")}
                  >
                    Type <SortIcon field="type" />
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("distance")}
                  >
                    Distance <SortIcon field="distance" />
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedPlaces.map((place) => (
                  <TableRow
                    key={place.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted/50 transition-colors",
                      selectedPlace?.id === place.id && "bg-primary/10"
                    )}
                    onClick={() => onPlaceClick && onPlaceClick(place)}
                  >
                    <TableCell className="text-2xl">
                      {getTypeEmoji(place.amenity || place.type)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{place.name}</p>
                        {place.tags?.opening_hours && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" />
                            {place.tags.opening_hours}
                          </p>
                        )}
                        {place.tags?.phone && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Phone className="h-3 w-3" />
                            {place.tags.phone}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getTypeColor(place.amenity || place.type) as any}>
                        {(place.amenity || place.type).replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {place.distance ? (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium">{place.distance} km</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">N/A</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            openInGoogleMaps(place);
                          }}
                        >
                          <Navigation className="h-4 w-4 mr-1" />
                          Navigate
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            openInGoogleMaps(place);
                          }}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        {sortedPlaces.length > 0 && (
          <div className="mt-4 text-sm text-muted-foreground">
            Showing {sortedPlaces.length} of {places.length} places
          </div>
        )}
      </CardContent>
    </Card>
  );
}
