// OpenStreetMap service for fetching nearby places using Overpass API

export interface NearbyPlace {
  id: string;
  name: string;
  type: string;
  lat: number;
  lon: number;
  distance?: number;
  amenity?: string;
  tags?: Record<string, string>;
}

export interface CampusLocation {
  name: string;
  lat: number;
  lon: number;
}

// FAST NUCES Lahore campus coordinates (example - update with actual coordinates)
export const FAST_LAHORE: CampusLocation = {
  name: "FAST NUCES Lahore",
  lat: 31.4815,
  lon: 74.3030,
};

// Calculate distance between two points using Haversine formula
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// Fetch nearby places using Overpass API
export async function fetchNearbyPlaces(
  lat: number,
  lon: number,
  radius: number = 2000, // radius in meters
  amenityType: string = "hospital"
): Promise<NearbyPlace[]> {
  const query = `
    [out:json];
    (
      node["amenity"="${amenityType}"](around:${radius},${lat},${lon});
      way["amenity"="${amenityType}"](around:${radius},${lat},${lon});
    );
    out center;
  `;

  try {
    const response = await fetch(
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch nearby places");
    }

    const data = await response.json();

    const places: NearbyPlace[] = data.elements.map((element: any) => {
      const elementLat = element.lat || element.center?.lat || 0;
      const elementLon = element.lon || element.center?.lon || 0;
      const distance = calculateDistance(lat, lon, elementLat, elementLon);

      return {
        id: element.id.toString(),
        name: element.tags?.name || `${amenityType} (unnamed)`,
        type: amenityType,
        lat: elementLat,
        lon: elementLon,
        distance,
        amenity: element.tags?.amenity,
        tags: element.tags,
      };
    });

    // Sort by distance
    return places.sort((a, b) => (a.distance || 0) - (b.distance || 0));
  } catch (error) {
    console.error("Error fetching nearby places:", error);
    return [];
  }
}

// Fetch housing/accommodation using tourism tags (for hostels, guest houses, etc.)
export async function fetchNearbyHousing(
  lat: number,
  lon: number,
  radius: number = 3000,
  housingType: string = "hostel"
): Promise<NearbyPlace[]> {
  // Map our internal types to OSM tourism types
  const tourismTypeMap: Record<string, string> = {
    hostel: "hostel",
    guest_house: "guest_house",
    dormitory: "hostel", // dormitories often tagged as hostels in OSM
  };

  const osmType = tourismTypeMap[housingType] || housingType;

  const query = `
    [out:json];
    (
      node["tourism"="${osmType}"](around:${radius},${lat},${lon});
      way["tourism"="${osmType}"](around:${radius},${lat},${lon});
      node["building"="dormitory"](around:${radius},${lat},${lon});
      way["building"="dormitory"](around:${radius},${lat},${lon});
    );
    out center;
  `;

  try {
    const response = await fetch(
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch nearby housing");
    }

    const data = await response.json();

    const places: NearbyPlace[] = data.elements.map((element: any) => {
      const elementLat = element.lat || element.center?.lat || 0;
      const elementLon = element.lon || element.center?.lon || 0;
      const distance = calculateDistance(lat, lon, elementLat, elementLon);

      return {
        id: element.id.toString(),
        name: element.tags?.name || `${housingType} (unnamed)`,
        type: housingType,
        lat: elementLat,
        lon: elementLon,
        distance,
        amenity: element.tags?.tourism || element.tags?.building,
        tags: element.tags,
      };
    });

    // Sort by distance
    return places.sort((a, b) => (a.distance || 0) - (b.distance || 0));
  } catch (error) {
    console.error("Error fetching nearby housing:", error);
    return [];
  }
}

// Fetch multiple amenity types at once
export async function fetchMultipleAmenities(
  lat: number,
  lon: number,
  radius: number = 2000,
  amenityTypes: string[]
): Promise<Record<string, NearbyPlace[]>> {
  const results: Record<string, NearbyPlace[]> = {};

  // Fetch all amenity types in parallel
  const promises = amenityTypes.map(async (type) => {
    const places = await fetchNearbyPlaces(lat, lon, radius, type);
    return { type, places };
  });

  const allResults = await Promise.all(promises);

  allResults.forEach(({ type, places }) => {
    results[type] = places;
  });

  return results;
}

// Common amenity types for campus areas
export const AMENITY_TYPES = {
  HOSPITAL: "hospital",
  CLINIC: "clinic",
  RESTAURANT: "restaurant",
  FAST_FOOD: "fast_food",
  CAFE: "cafe",
  BANK: "bank",
  ATM: "atm",
  PHARMACY: "pharmacy",
  PARKING: "parking",
  FUEL: "fuel",
  BUS_STOP: "bus_station",
  LIBRARY: "library",
  POST_OFFICE: "post_office",
  POLICE: "police",
  HOSTEL: "hostel",
  DORMITORY: "dormitory",
  GUEST_HOUSE: "guest_house",
} as const;

// Category groupings
export const AMENITY_CATEGORIES = {
  health: ["hospital", "clinic", "pharmacy"],
  food: ["restaurant", "fast_food", "cafe"],
  finance: ["bank", "atm"],
  transport: ["parking", "fuel", "bus_station"],
  emergency: ["hospital", "police", "fire_station"],
  utilities: ["post_office", "library"],
  housing: ["hostel", "dormitory", "guest_house"],
} as const;

// Get icon name for amenity type
export function getAmenityIcon(amenityType: string): string {
  const iconMap: Record<string, string> = {
    hospital: "Cross",
    clinic: "Stethoscope",
    restaurant: "Utensils",
    fast_food: "Pizza",
    cafe: "Coffee",
    bank: "Building",
    atm: "Banknote",
    pharmacy: "Pill",
    parking: "ParkingCircle",
    fuel: "Fuel",
    bus_station: "Bus",
    library: "BookOpen",
    post_office: "Mail",
    police: "ShieldAlert",
    hostel: "Home",
    dormitory: "Building2",
    guest_house: "Hotel",
  };
  return iconMap[amenityType] || "MapPin";
}

// Get color for amenity type
export function getAmenityColor(amenityType: string): string {
  const colorMap: Record<string, string> = {
    hospital: "#ef4444", // red
    clinic: "#f97316", // orange
    restaurant: "#eab308", // yellow
    fast_food: "#84cc16", // lime
    cafe: "#22c55e", // green
    bank: "#0ea5e9", // blue
    atm: "#3b82f6", // blue
    pharmacy: "#8b5cf6", // purple
    parking: "#6b7280", // gray
    fuel: "#f59e0b", // amber
    bus_station: "#14b8a6", // teal
    library: "#06b6d4", // cyan
    post_office: "#10b981", // emerald
    police: "#dc2626", // red
    hostel: "#a855f7", // purple
    dormitory: "#7c3aed", // violet
    guest_house: "#c084fc", // light purple
  };
  return colorMap[amenityType] || "#6b7280";
}
