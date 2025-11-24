import { useState, useEffect } from "react";
import {
  MapPin,
  Hospital,
  Utensils,
  Banknote,
  Building,
  Loader2,
  Home,
  HeartPulse,
  Users,
  GraduationCap,
  Trophy,
  LayoutDashboard,
  Map as MapIcon,
  List,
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import InteractiveMap from "@/components/InteractiveMap";
import NearbyPlacesTable from "@/components/NearbyPlacesTable";
import {
  FAST_LAHORE,
  fetchNearbyPlaces,
  fetchNearbyHousing,
  fetchCampusFeatures,
  NearbyPlace,
  AMENITY_TYPES,
  CampusFacility,
  getCampusFacilitiesByCategory,
  getAllCampusFacilities,
  getMapVisibleLocations,
} from "@/services/osmService";

// --- Constants (Preserved) ---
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
  const { cachedPlaces, setCachedPlaces, isCategoryLoaded } = useMapData();

  // State for Layout & Views
  const [viewMode, setViewMode] = useState<"nearby" | "campus">("campus");
  const [layoutMode, setLayoutMode] = useState<"split" | "map" | "list">(
    "split"
  );

  const [selectedCategory, setSelectedCategory] = useState<string>("health");
  const [selectedCampusCategory, setSelectedCampusCategory] =
    useState<string>("all");
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [selectedFacility, setSelectedFacility] =
    useState<CampusFacility | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // NEW: State for Campus Features
  const [campusFeatures, setCampusFeatures] = useState<CampusFacility[]>([]);
  const [campusLoading, setCampusLoading] = useState(true);

  const [mapCenter, setMapCenter] = useState<[number, number]>([
    FAST_LAHORE.lat,
    FAST_LAHORE.lon,
  ]);
  const [mapZoom, setMapZoom] = useState<number>(17);

  // 1. Fetch Precise Campus Data on Mount
  useEffect(() => {
    const loadFeatures = async () => {
      setCampusLoading(true);
      const features = await fetchCampusFeatures();
      setCampusFeatures(features);
      setCampusLoading(false);
    };
    loadFeatures();
  }, []);

  // 2. Fetch Nearby Places Logic
  useEffect(() => {
    if (viewMode === "nearby") {
      loadPlacesForCategory(selectedCategory);
    }
  }, [selectedCategory, viewMode]);

  const loadPlacesForCategory = async (categoryId: string) => {
    const category = CATEGORIES.find((c) => c.id === categoryId);
    if (!category) return;
    if (isCategoryLoaded(categoryId)) return;

    setLoading(true);
    try {
      let placesPromises;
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
        if (isCategoryLoaded(category.id)) {
          return { categoryId: category.id, places: cachedPlaces[category.id] };
        }
        let placesPromises;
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
    setMapZoom(17);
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
    setMapZoom(15);
  };

  const switchToCampusMode = () => {
    setViewMode("campus");
    setSelectedPlace(null);
    resetMapView();
  };

  const currentPlaces = cachedPlaces[selectedCategory] || [];
  
  // Use fetched data instead of static
  const currentCampusFacilities =
    selectedCampusCategory === "all"
      ? campusFeatures
      : getCampusFacilitiesByCategory(campusFeatures, selectedCampusCategory);

  return (
    <div className="min-h-screen px-6 md:px-8 py-6 md:py-8 space-y-6">
      {/* 1. Header & Main Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campus Map</h1>
          <p className="text-muted-foreground">
            Navigate FAST NUCES Lahore campus and nearby facilities
          </p>
        </div>

        {/* Main Mode Toggle */}
        <div className="bg-muted p-1 rounded-lg inline-flex self-start md:self-auto">
          <Button
            variant={viewMode === "campus" ? "default" : "ghost"}
            size="sm"
            onClick={switchToCampusMode}
            className="gap-2 rounded-md"
          >
            <Building className="h-4 w-4" />
            Campus
          </Button>
          <Button
            variant={viewMode === "nearby" ? "default" : "ghost"}
            size="sm"
            onClick={switchToNearbyMode}
            className="gap-2 rounded-md"
          >
            <MapPin className="h-4 w-4" />
            Nearby
          </Button>
        </div>
      </div>

      {/* 2. Filter Bar (Categories) */}
      <div className="flex flex-wrap items-center gap-2 pb-2">
        {viewMode === "campus" ? (
          <>
            <Button
              variant={selectedCampusCategory === "all" ? "default" : "outline"}
              onClick={() => setSelectedCampusCategory("all")}
              size="sm"
              className="rounded-full"
            >
              All
            </Button>
            {CAMPUS_FACILITY_CATEGORIES.map((category) => (
              <Button
                key={category.id}
                variant={
                  selectedCampusCategory === category.id ? "default" : "outline"
                }
                onClick={() => setSelectedCampusCategory(category.id)}
                size="sm"
                className="rounded-full"
              >
                <category.icon className="h-3.5 w-3.5 mr-2" />
                {category.label}
              </Button>
            ))}
          </>
        ) : (
          <>
            {CATEGORIES.map((category) => {
              const count = cachedPlaces[category.id]?.length || 0;
              return (
                <Button
                  key={category.id}
                  variant={
                    selectedCategory === category.id ? "default" : "outline"
                  }
                  onClick={() => setSelectedCategory(category.id)}
                  size="sm"
                  className="rounded-full"
                >
                  <category.icon className="h-3.5 w-3.5 mr-2" />
                  {category.label}
                  {count > 0 && (
                    <span className="ml-1 opacity-70">({count})</span>
                  )}
                </Button>
              );
            })}
            <div className="h-6 w-px bg-border mx-2" />
            <Button
              variant="outline"
              size="sm"
              onClick={loadAllCategories}
              disabled={loading}
              className="rounded-full"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
              ) : (
                "Load All"
              )}
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={resetMapView}
          className="ml-auto rounded-full"
        >
          Reset View
        </Button>
      </div>

      {/* --- CONTENT AREA --- */}

      {/* CAMPUS VIEW */}
      {viewMode === "campus" && (
        <div>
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
                Navigate to important campus locations including health
                services, IT support, student affairs, academic offices,
                libraries, labs, sports facilities, and more.
              </p>
            </CardContent>
          </Card>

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
                <CardTitle className="flex justify-between items-center">
                  Facilities
                  {campusLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                </CardTitle>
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
                  campusFacilities={currentCampusFacilities}
                />
              </div>
            </CardContent>
          </Card>

          {/* Selected Facility Details */}
          {selectedFacility && (
            <Card className="mb-6 border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  {selectedFacility.name}
                </CardTitle>
                <CardDescription>
                  {selectedFacility.type.replace(/_/g, " ")}
                </CardDescription>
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
                  <Button
                    variant="outline"
                    onClick={() => setSelectedFacility(null)}
                  >
                    Clear Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* NEARBY VIEW */}
      {viewMode === "nearby" && (
        <div>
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
                Browse nearby hospitals, restaurants, cafes, banks, ATMs,
                student housing (hostels, dormitories), and other facilities.
                Click on markers to view details or use the table below to
                search and sort places.
              </p>
            </CardContent>
          </Card>

          {/* Layout Controls */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold pl-1">
              {CATEGORIES.find((c) => c.id === selectedCategory)?.label} Nearby
            </h2>
            <div className="flex bg-muted/80 p-1 rounded-lg border">
              <Button
                variant={layoutMode === "split" ? "default" : "ghost"}
                size="sm"
                className="h-8 px-3"
                onClick={() => setLayoutMode("split")}
                title="Split View"
              >
                <LayoutDashboard className="h-4 w-4" />
              </Button>
              <Button
                variant={layoutMode === "map" ? "default" : "ghost"}
                size="sm"
                className="h-8 px-3"
                onClick={() => setLayoutMode("map")}
                title="Map Only"
              >
                <MapIcon className="h-4 w-4" />
              </Button>
              <Button
                variant={layoutMode === "list" ? "default" : "ghost"}
                size="sm"
                className="h-8 px-3"
                onClick={() => setLayoutMode("list")}
                title="List Only"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Combined View */}
          {layoutMode === "split" && (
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
          )}

          {/* Map Only View */}
          {layoutMode === "map" && (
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
          )}

          {/* Table Only View */}
          {layoutMode === "list" && (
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
          )}

          {/* Selected Place Details */}
          {selectedPlace && (
            <Card className="mt-6 border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  {selectedPlace.name}
                </CardTitle>
                <CardDescription>
                  {selectedPlace.type.replace(/_/g, " ")} •{" "}
                  {selectedPlace.distance} km away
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
                  <Button
                    variant="outline"
                    onClick={() => setSelectedPlace(null)}
                  >
                    Clear Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}