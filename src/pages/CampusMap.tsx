import { useState, useEffect } from "react";
import {
  MapPin,
  Hospital,
  Utensils,
  Coffee,
  Banknote,
  Building,
  Loader2,
  Home,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import InteractiveMap from "@/components/InteractiveMap";
import NearbyPlacesTable from "@/components/NearbyPlacesTable";
import {
  FAST_LAHORE,
  fetchNearbyPlaces,
  fetchNearbyHousing,
  NearbyPlace,
  AMENITY_TYPES,
} from "@/services/osmService";

interface AmenityCategory {
  id: string;
  label: string;
  icon: any;
  amenities: string[];
  color: string;
}

const CATEGORIES: AmenityCategory[] = [
  {
    id: "health",
    label: "Health",
    icon: Hospital,
    amenities: [
      AMENITY_TYPES.HOSPITAL,
      AMENITY_TYPES.CLINIC,
      AMENITY_TYPES.PHARMACY,
    ],
    color: "destructive",
  },
  {
    id: "food",
    label: "Food & Drink",
    icon: Utensils,
    amenities: [
      AMENITY_TYPES.RESTAURANT,
      AMENITY_TYPES.FAST_FOOD,
      AMENITY_TYPES.CAFE,
    ],
    color: "default",
  },
  {
    id: "finance",
    label: "Finance",
    icon: Banknote,
    amenities: [AMENITY_TYPES.BANK, AMENITY_TYPES.ATM],
    color: "secondary",
  },
  {
    id: "housing",
    label: "Student Hostels",
    icon: Home,
    amenities: [
      AMENITY_TYPES.HOSTEL,
      AMENITY_TYPES.DORMITORY,
      AMENITY_TYPES.GUEST_HOUSE,
    ],
    color: "default",
  },
];

export default function CampusMap() {
  const [selectedCategory, setSelectedCategory] = useState<string>("health");
  const [allPlaces, setAllPlaces] = useState<Record<string, NearbyPlace[]>>({});
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    FAST_LAHORE.lat,
    FAST_LAHORE.lon,
  ]);
  const [mapZoom, setMapZoom] = useState<number>(15);

  // Load places for selected category
  useEffect(() => {
    loadPlacesForCategory(selectedCategory);
  }, [selectedCategory]);

  const loadPlacesForCategory = async (categoryId: string) => {
    const category = CATEGORIES.find((c) => c.id === categoryId);
    if (!category) return;

    // Check if already loaded
    if (allPlaces[categoryId]) return;

    setLoading(true);
    try {
      let placesPromises;

      // Use specialized housing fetcher for housing category
      if (categoryId === "housing") {
        placesPromises = category.amenities.map((amenity) =>
          fetchNearbyHousing(FAST_LAHORE.lat, FAST_LAHORE.lon, 5000, amenity)
        );
      } else {
        placesPromises = category.amenities.map((amenity) =>
          fetchNearbyPlaces(FAST_LAHORE.lat, FAST_LAHORE.lon, 3000, amenity)
        );
      }

      const results = await Promise.all(placesPromises);
      const combinedPlaces = results.flat();

      setAllPlaces((prev) => ({
        ...prev,
        [categoryId]: combinedPlaces,
      }));

      if (combinedPlaces.length === 0) {
        toast.info(`No ${category.label.toLowerCase()} places found nearby`);
      } else {
        toast.success(
          `Found ${
            combinedPlaces.length
          } ${category.label.toLowerCase()} places`
        );
      }
    } catch (error) {
      console.error("Error loading places:", error);
      toast.error("Failed to load nearby places. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadAllCategories = async () => {
    setLoading(true);
    try {
      const promises = CATEGORIES.map(async (category) => {
        let placesPromises;

        // Use specialized housing fetcher for housing category
        if (category.id === "housing") {
          placesPromises = category.amenities.map((amenity) =>
            fetchNearbyHousing(FAST_LAHORE.lat, FAST_LAHORE.lon, 5000, amenity)
          );
        } else {
          placesPromises = category.amenities.map((amenity) =>
            fetchNearbyPlaces(FAST_LAHORE.lat, FAST_LAHORE.lon, 3000, amenity)
          );
        }

        const results = await Promise.all(placesPromises);
        return { categoryId: category.id, places: results.flat() };
      });

      const allResults = await Promise.all(promises);
      const newAllPlaces: Record<string, NearbyPlace[]> = {};

      allResults.forEach(({ categoryId, places }) => {
        newAllPlaces[categoryId] = places;
      });

      setAllPlaces(newAllPlaces);
      const totalPlaces = Object.values(newAllPlaces).reduce(
        (sum, places) => sum + places.length,
        0
      );
      toast.success(`Loaded ${totalPlaces} nearby places`);
    } catch (error) {
      console.error("Error loading all categories:", error);
      toast.error("Failed to load some categories. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceClick = (place: NearbyPlace) => {
    setSelectedPlace(place);
    setMapCenter([place.lat, place.lon]);
    setMapZoom(17);
  };

  const resetMapView = () => {
    setMapCenter([FAST_LAHORE.lat, FAST_LAHORE.lon]);
    setMapZoom(15);
    setSelectedPlace(null);
  };

  const currentPlaces = allPlaces[selectedCategory] || [];

  return (
    <div className="min-h-screen p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Campus Map</h1>
        <p className="text-muted-foreground">
          Explore FAST NUCES Lahore campus and discover nearby facilities
        </p>
      </div>

      {/* Category Selection */}
      <div className="mb-6 flex flex-wrap gap-3 items-center">
        <span className="text-sm font-medium">Categories:</span>
        {CATEGORIES.map((category) => {
          const Icon = category.icon;
          const count = allPlaces[category.id]?.length || 0;
          return (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              onClick={() => setSelectedCategory(category.id)}
              className="gap-2"
            >
              <Icon className="h-4 w-4" />
              {category.label}
              {count > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {count}
                </Badge>
              )}
            </Button>
          );
        })}
        <Button
          variant="outline"
          onClick={loadAllCategories}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Loading...
            </>
          ) : (
            "Load All"
          )}
        </Button>
        <Button variant="ghost" onClick={resetMapView}>
          <MapPin className="h-4 w-4 mr-2" />
          Reset View
        </Button>
      </div>

      {/* Campus Info Card */}
      <Card className="mb-6 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            FAST NUCES Lahore Campus
          </CardTitle>
          <CardDescription>
            Coordinates: {FAST_LAHORE.lat}, {FAST_LAHORE.lon}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Browse nearby hospitals, restaurants, cafes, banks, ATMs, student
            housing (hostels, dormitories), and other facilities. Click on
            markers to view details or use the table below to search and sort
            places.
          </p>
        </CardContent>
      </Card>

      {/* Tabs for Map and Table Views */}
      <Tabs defaultValue="both" className="space-y-4">
        <TabsList>
          <TabsTrigger value="both">Map + Table</TabsTrigger>
          <TabsTrigger value="map">Map Only</TabsTrigger>
          <TabsTrigger value="table">Table Only</TabsTrigger>
        </TabsList>

        {/* Combined View */}
        <TabsContent value="both" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Map Section */}
            <Card>
              <CardHeader>
                <CardTitle>Interactive Map</CardTitle>
                <CardDescription>
                  {selectedPlace
                    ? `Viewing: ${selectedPlace.name}`
                    : "Click on markers to see details"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[500px]">
                  {loading && currentPlaces.length === 0 ? (
                    <div className="h-full flex items-center justify-center bg-muted rounded-lg">
                      <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3" />
                        <p className="text-muted-foreground">
                          Loading map data...
                        </p>
                      </div>
                    </div>
                  ) : (
                    <InteractiveMap
                      center={mapCenter}
                      zoom={mapZoom}
                      places={currentPlaces}
                      onPlaceClick={handlePlaceClick}
                      selectedPlace={selectedPlace}
                      showCampusMarker={true}
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Table Section */}
            <div>
              <NearbyPlacesTable
                places={currentPlaces}
                onPlaceClick={handlePlaceClick}
                selectedPlace={selectedPlace}
                title={`${
                  CATEGORIES.find((c) => c.id === selectedCategory)?.label ||
                  "Nearby"
                } Places`}
                description="Click on a row to view location on map"
              />
            </div>
          </div>
        </TabsContent>

        {/* Map Only View */}
        <TabsContent value="map">
          <Card>
            <CardHeader>
              <CardTitle>Interactive Map</CardTitle>
              <CardDescription>
                {selectedPlace
                  ? `Viewing: ${selectedPlace.name}`
                  : `Showing ${currentPlaces.length} nearby places`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[600px]">
                {loading && currentPlaces.length === 0 ? (
                  <div className="h-full flex items-center justify-center bg-muted rounded-lg">
                    <div className="text-center">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3" />
                      <p className="text-muted-foreground">
                        Loading map data...
                      </p>
                    </div>
                  </div>
                ) : (
                  <InteractiveMap
                    center={mapCenter}
                    zoom={mapZoom}
                    places={currentPlaces}
                    onPlaceClick={handlePlaceClick}
                    selectedPlace={selectedPlace}
                    showCampusMarker={true}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Table Only View */}
        <TabsContent value="table">
          <NearbyPlacesTable
            places={currentPlaces}
            onPlaceClick={handlePlaceClick}
            selectedPlace={selectedPlace}
            title={`${
              CATEGORIES.find((c) => c.id === selectedCategory)?.label ||
              "Nearby"
            } Places`}
            description="All nearby facilities sorted by distance"
          />
        </TabsContent>
      </Tabs>

      {/* Selected Place Details */}
      {selectedPlace && (
        <Card className="mt-6 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              {selectedPlace.name}
            </CardTitle>
            <CardDescription>
              {selectedPlace.type.replace(/_/g, " ")} • {selectedPlace.distance}{" "}
              km away
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedPlace.tags?.opening_hours && (
              <p className="text-sm">
                <strong>Opening Hours:</strong>{" "}
                {selectedPlace.tags.opening_hours}
              </p>
            )}
            {selectedPlace.tags?.phone && (
              <p className="text-sm">
                <strong>Phone:</strong> {selectedPlace.tags.phone}
              </p>
            )}
            {selectedPlace.tags?.website && (
              <p className="text-sm">
                <strong>Website:</strong>{" "}
                <a
                  href={selectedPlace.tags.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {selectedPlace.tags.website}
                </a>
              </p>
            )}
            <div className="flex gap-2 pt-2">
              <Button
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/?api=1&origin=${FAST_LAHORE.lat},${FAST_LAHORE.lon}&destination=${selectedPlace.lat},${selectedPlace.lon}`;
                  window.open(url, "_blank");
                }}
              >
                Get Directions
              </Button>
              <Button variant="outline" onClick={() => setSelectedPlace(null)}>
                Clear Selection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
