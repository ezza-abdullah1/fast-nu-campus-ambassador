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
  Cross,
  HeartPulse,
  MonitorSmartphone,
  Users,
  GraduationCap,
  Wallet,
  FileText,
  BookOpen,
  Laptop,
  FlaskConical,
  Dumbbell,
  Trophy,
  TreePine,
  Volleyball,
  UtensilsCrossed,
  Presentation,
  HandPlatter,
  ParkingCircle,
} from "lucide-react";
import { useMapData } from "@/contexts/MapDataContext";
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
  CampusFacility,
  CAMPUS_CATEGORIES,
  getCampusFacilitiesByCategory,
  getAllCampusFacilities,
  getMapVisibleLocations,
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

// Campus facility categories for on-campus navigation
interface CampusFacilityCategory {
  id: string;
  label: string;
  icon: any;
  color: string;
}

const CAMPUS_FACILITY_CATEGORIES: CampusFacilityCategory[] = [
  {
    id: "health",
    label: "Health Services",
    icon: HeartPulse,
    color: "destructive",
  },
  {
    id: "services",
    label: "Campus Services",
    icon: Users,
    color: "default",
  },
  {
    id: "academic",
    label: "Academic Facilities",
    icon: GraduationCap,
    color: "default",
  },
  {
    id: "sports",
    label: "Sports Facilities",
    icon: Trophy,
    color: "default",
  },
  {
    id: "facilities",
    label: "Other Facilities",
    icon: Building,
    color: "secondary",
  },
];

export default function CampusMap() {
  const { cachedPlaces, setCachedPlaces, isCategoryLoaded, clearCache } = useMapData();
  const [viewMode, setViewMode] = useState<"nearby" | "campus">("campus"); // Switch between nearby and campus view
  const [selectedCategory, setSelectedCategory] = useState<string>("health");
  const [selectedCampusCategory, setSelectedCampusCategory] = useState<string>("all");
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<CampusFacility | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([
    FAST_LAHORE.lat,
    FAST_LAHORE.lon,
  ]);
  const [mapZoom, setMapZoom] = useState<number>(15);

  // Load places for selected category (only for nearby facilities mode)
  useEffect(() => {
    if (viewMode === "nearby") {
      loadPlacesForCategory(selectedCategory);
    }
  }, [selectedCategory, viewMode]);

  const loadPlacesForCategory = async (categoryId: string) => {
    const category = CATEGORIES.find((c) => c.id === categoryId);
    if (!category) return;

    // Check if already loaded in cache
    if (isCategoryLoaded(categoryId)) {
      return;
    }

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

      // Store in cache
      setCachedPlaces(categoryId, combinedPlaces);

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
        // Skip if already cached
        if (isCategoryLoaded(category.id)) {
          return { categoryId: category.id, places: cachedPlaces[category.id] };
        }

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
        const places = results.flat();

        // Store in cache
        setCachedPlaces(category.id, places);

        return { categoryId: category.id, places };
      });

      const allResults = await Promise.all(promises);
      const totalPlaces = allResults.reduce(
        (sum, result) => sum + result.places.length,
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
    setSelectedFacility(null);
  };

  const handleFacilityClick = (facility: CampusFacility) => {
    setSelectedFacility(facility);
    setMapCenter([facility.lat, facility.lon]);
    setMapZoom(18);
  };

  const switchToNearbyMode = () => {
    setViewMode("nearby");
    setSelectedFacility(null);
    resetMapView();
  };

  const switchToCampusMode = () => {
    setViewMode("campus");
    setSelectedPlace(null);
    resetMapView();
  };

  const currentPlaces = cachedPlaces[selectedCategory] || [];
  const currentCampusFacilities =
    selectedCampusCategory === "all"
      ? getAllCampusFacilities()
      : getCampusFacilitiesByCategory(selectedCampusCategory);

  return (
    <div className="min-h-screen px-6 md:px-8 py-6 md:py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Campus Map</h1>
        <p className="text-muted-foreground">
          Navigate FAST NUCES Lahore campus and discover nearby facilities
        </p>
      </div>

      {/* View Mode Toggle */}
      <div className="mb-6 flex gap-2">
        <Button
          variant={viewMode === "campus" ? "default" : "outline"}
          onClick={switchToCampusMode}
          className="gap-2"
        >
          <Building className="h-4 w-4" />
          Campus Navigation
        </Button>
        <Button
          variant={viewMode === "nearby" ? "default" : "outline"}
          onClick={switchToNearbyMode}
          className="gap-2"
        >
          <MapPin className="h-4 w-4" />
          Nearby Facilities
        </Button>
      </div>

      {/* Campus Navigation View */}
      {viewMode === "campus" && (
        <>
          {/* Campus Category Selection */}
          <div className="mb-6 flex flex-wrap gap-3 items-center">
            <span className="text-sm font-medium">Campus Areas:</span>
            <Button
              variant={selectedCampusCategory === "all" ? "default" : "outline"}
              onClick={() => setSelectedCampusCategory("all")}
              className="gap-2"
            >
              <Building className="h-4 w-4" />
              All Facilities
              <Badge variant="secondary" className="ml-1">
                {getAllCampusFacilities().length}
              </Badge>
            </Button>
            {CAMPUS_FACILITY_CATEGORIES.map((category) => {
              const Icon = category.icon;
              const count = getCampusFacilitiesByCategory(category.id).length;
              return (
                <Button
                  key={category.id}
                  variant={
                    selectedCampusCategory === category.id ? "default" : "outline"
                  }
                  onClick={() => setSelectedCampusCategory(category.id)}
                  className="gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {category.label}
                  <Badge variant="secondary" className="ml-1">
                    {count}
                  </Badge>
                </Button>
              );
            })}
            <Button variant="ghost" onClick={resetMapView}>
              <MapPin className="h-4 w-4 mr-2" />
              Reset View
            </Button>
          </div>
        </>
      )}

      {/* Nearby Facilities View */}
      {viewMode === "nearby" && (
        <>
          {/* Category Selection */}
          <div className="mb-6 flex flex-wrap gap-3 items-center">
            <span className="text-sm font-medium">Categories:</span>
        {CATEGORIES.map((category) => {
          const Icon = category.icon;
          const count = cachedPlaces[category.id]?.length || 0;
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
        </>
      )}

      {/* Campus Info Card */}
      {viewMode === "campus" && (
        <Card className="mb-6 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              FAST NUCES Lahore - Campus Navigation
            </CardTitle>
            <CardDescription>
              Showing {currentCampusFacilities.length} facilities on campus
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Navigate to important campus locations including health services, IT support,
              student affairs, academic offices, libraries, labs, sports facilities, and more.
            </p>
          </CardContent>
        </Card>
      )}

      {viewMode === "nearby" && (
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
      )}

      {/* Campus Facilities View */}
      {viewMode === "campus" && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Campus Map Image */}
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>Campus Map Reference</CardTitle>
                <CardDescription>
                  Physical map of FAST NUCES Lahore campus
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="h-[450px] flex items-center justify-center">
                  <img
                    src="/fast-nu-map.jpeg"
                    alt="FAST NUCES Campus Map"
                    className="w-full h-full object-contain rounded-lg border"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Facilities List */}
            <Card className="flex flex-col">
              <CardHeader>
                <CardTitle>Campus Facilities</CardTitle>
                <CardDescription>
                  Click on a facility to view location on map
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="space-y-2 h-[450px] overflow-y-auto">
                  {currentCampusFacilities.map((facility) => (
                    <div
                      key={facility.id}
                      onClick={() => handleFacilityClick(facility)}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedFacility?.id === facility.id
                          ? "bg-primary/10 border-primary"
                          : "hover:bg-muted"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{facility.name}</h4>
                          {facility.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {facility.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {facility.building && (
                              <Badge variant="outline" className="text-xs">
                                {facility.building}
                              </Badge>
                            )}
                            {facility.floor && (
                              <Badge variant="outline" className="text-xs">
                                {facility.floor}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <MapPin className="h-4 w-4 text-muted-foreground ml-2 flex-shrink-0" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Interactive Map */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Interactive Campus Map</CardTitle>
              <CardDescription>
                Explore the campus area and nearby locations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[500px]">
                <InteractiveMap
                  center={mapCenter}
                  zoom={mapZoom}
                  places={[]}
                  onPlaceClick={() => {}}
                  selectedPlace={null}
                  showCampusMarker={true}
                  campusLocation={[FAST_LAHORE.lat, FAST_LAHORE.lon]}
                  campusFacilities={getMapVisibleLocations()}
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Selected Facility Details */}
      {selectedFacility && viewMode === "campus" && (
        <Card className="mb-6 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              {selectedFacility.name}
            </CardTitle>
            <CardDescription>{selectedFacility.type.replace(/_/g, " ")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedFacility.description && (
              <p className="text-sm">{selectedFacility.description}</p>
            )}
            {selectedFacility.building && (
              <p className="text-sm">
                <strong>Building:</strong> {selectedFacility.building}
              </p>
            )}
            {selectedFacility.floor && (
              <p className="text-sm">
                <strong>Floor:</strong> {selectedFacility.floor}
              </p>
            )}
            {selectedFacility.hours && (
              <p className="text-sm">
                <strong>Hours:</strong> {selectedFacility.hours}
              </p>
            )}
            {selectedFacility.contact && (
              <p className="text-sm">
                <strong>Contact:</strong> {selectedFacility.contact}
              </p>
            )}
            {selectedFacility.capacity && (
              <p className="text-sm">
                <strong>Capacity:</strong> {selectedFacility.capacity}
              </p>
            )}
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setSelectedFacility(null)}>
                Clear Selection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Nearby Facilities Tabs - Only shown in nearby mode */}
      {viewMode === "nearby" && (
      <>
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
      {selectedPlace && viewMode === "nearby" && (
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
      </>
      )}
    </div>
  );
}
