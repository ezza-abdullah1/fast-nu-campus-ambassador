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
  let query = "";

  // Build query based on specific housing type
  if (housingType === "hostel") {
    query = `
      [out:json];
      (
        node["tourism"="hostel"](around:${radius},${lat},${lon});
        way["tourism"="hostel"](around:${radius},${lat},${lon});
      );
      out center;
    `;
  } else if (housingType === "guest_house") {
    query = `
      [out:json];
      (
        node["tourism"="guest_house"](around:${radius},${lat},${lon});
        way["tourism"="guest_house"](around:${radius},${lat},${lon});
      );
      out center;
    `;
  } else if (housingType === "dormitory") {
    query = `
      [out:json];
      (
        node["building"="dormitory"](around:${radius},${lat},${lon});
        way["building"="dormitory"](around:${radius},${lat},${lon});
      );
      out center;
    `;
  } else {
    // Default fallback
    query = `
      [out:json];
      (
        node["tourism"="${housingType}"](around:${radius},${lat},${lon});
        way["tourism"="${housingType}"](around:${radius},${lat},${lon});
      );
      out center;
    `;
  }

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
        name: element.tags?.name || `${housingType.replace(/_/g, " ")} (unnamed)`,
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

// Campus Facility Interface for on-campus buildings and services
export interface CampusFacility {
  id: string;
  name: string;
  type: string;
  category: string;
  lat: number;
  lon: number;
  description?: string;
  floor?: string;
  building?: string;
  hours?: string;
  contact?: string;
  capacity?: string;
}

// Campus Facility Categories
export const CAMPUS_FACILITY_TYPES = {
  // Health Services
  HEALTH_CENTER: "health_center",
  MEDICAL_ROOM: "medical_room",

  // Campus Services
  IT_SUPPORT: "it_support",
  STUDENT_AFFAIRS: "student_affairs",
  ADMISSIONS: "admissions",
  FINANCE_OFFICE: "finance_office",

  // Academic Facilities
  ACADEMIC_OFFICE: "academic_office",
  LIBRARY: "campus_library",
  COMPUTER_LAB: "computer_lab",
  SCIENCE_LAB: "science_lab",
  ENGINEERING_LAB: "engineering_lab",

  // Sports & Recreation
  SPORTS_COMPLEX: "sports_complex",
  SPORTS_GROUND: "sports_ground",
  INDOOR_SPORTS: "indoor_sports",

  // Other Facilities
  CAFETERIA: "cafeteria",
  AUDITORIUM: "auditorium",
  PRAYER_ROOM: "prayer_room",
  PARKING_AREA: "parking_area",
} as const;

// Sample campus facilities data (Update these with actual coordinates)
// These are relative positions around FAST Lahore campus
export const CAMPUS_FACILITIES: CampusFacility[] = [
  // Health Services

  {
    id: "health-2",
    name: "Medical Room",
    type: CAMPUS_FACILITY_TYPES.MEDICAL_ROOM,
    category: "health",
    lat: 31.4816,
    lon: 74.3032,
    description: "First aid and emergency medical assistance",
    building: "Outside New Auditorium",
    hours: "8:00 AM - 6:00 PM",
  },

  // Campus Services
  {
    id: "service-1",
    name: "IT Support Center",
    type: CAMPUS_FACILITY_TYPES.IT_SUPPORT,
    category: "services",
    lat: 31.4814,
    lon: 74.3029,
    description: "Technical support for students - email, LMS, software issues",
    building: "CS Building",
    floor: "Ground Floor - Lab 1",
    hours: "9:00 AM - 5:00 PM",
    contact: "it.support@nu.edu.pk",
  },
  {
    id: "service-2",
    name: "Student Affairs Office",
    type: CAMPUS_FACILITY_TYPES.STUDENT_AFFAIRS,
    category: "services",
    lat: 31.4818,
    lon: 74.3031,
    description: "Student services, societies, and extracurricular activities",
    building: "Administrative Block",
    floor: "Ground Floor",
    hours: "9:00 AM - 4:00 PM",
  },
  {
    id: "service-3",
    name: "Admissions Office",
    type: CAMPUS_FACILITY_TYPES.ADMISSIONS,
    category: "services",
    lat: 31.4819,
    lon: 74.3030,
    description: "Admissions, enrollment, and registration services",
    building: "Administrative Block",
    floor: "1st Floor",
    hours: "9:00 AM - 4:00 PM",
  },
  {
    id: "service-4",
    name: "Finance Office",
    type: CAMPUS_FACILITY_TYPES.FINANCE_OFFICE,
    category: "services",
    lat: 31.4818,
    lon: 74.3029,
    description: "Fee payments, scholarships, and financial services",
    building: "Administrative Block",
    floor: "1st Floor",
    hours: "9:00 AM - 3:00 PM",
  },

  // Academic Facilities
  {
    id: "academic-1",
    name: "Academic Office",
    type: CAMPUS_FACILITY_TYPES.ACADEMIC_OFFICE,
    category: "academic",
    lat: 31.4816,
    lon: 74.3031,
    description: "Academic records, transcripts, and course registration",
    building: "Administrative Block",
    floor: "1st Floor",
    hours: "9:00 AM - 4:00 PM",
  },
  {
    id: "academic-2",
    name: "Central Library",
    type: CAMPUS_FACILITY_TYPES.LIBRARY,
    category: "academic",
    lat: 31.4813,
    lon: 74.3033,
    description: "Books, research materials, and study areas",
    building: "Civil Building - Ground Floor",
    hours: "8:00 AM - 10:00 PM",
  },
  {
    id: "academic-3",
    name: "Computer Lab 1",
    type: CAMPUS_FACILITY_TYPES.COMPUTER_LAB,
    category: "academic",
    lat: 31.4814,
    lon: 74.3030,
    description: "Programming and software development lab",
    building: "CS Building",
    floor: "Ground Floor",
  },
  
  // Sports Facilities
  {
    id: "sports-1",
    name: "Sports Complex",
    type: CAMPUS_FACILITY_TYPES.SPORTS_COMPLEX,
    category: "sports",
    lat: 31.4811,
    lon: 74.3035,
    description: "Main sports facility with multiple courts and equipment",
    hours: "7:00 AM - 9:00 PM",
  },
  {
    id: "sports-3",
    name: "Cricket Ground",
    type: CAMPUS_FACILITY_TYPES.SPORTS_GROUND,
    category: "sports",
    lat: 31.4809,
    lon: 74.3036,
    description: "Cricket and football ground",
    hours: "Daylight hours",
  },
  {
    id: "sports-4",
    name: "Indoor Sports Arena",
    type: CAMPUS_FACILITY_TYPES.INDOOR_SPORTS,
    category: "sports",
    lat: 31.4810,
    lon: 74.3034,
    description: "Badminton, table tennis, and indoor games",
    building: "Sports Complex",
    hours: "8:00 AM - 8:00 PM",
  },

  // Other Facilities
  {
    id: "other-1",
    name: "Main Cafeteria",
    type: CAMPUS_FACILITY_TYPES.CAFETERIA,
    category: "facilities",
    lat: 31.4816,
    lon: 74.3033,
    description: "Food and beverages for students and staff",
    building: "F-Block",
    hours: "8:00 AM - 6:00 PM",
  },
  {
    id: "other-2",
    name: "Main Auditorium",
    type: CAMPUS_FACILITY_TYPES.AUDITORIUM,
    category: "facilities",
    lat: 31.4817,
    lon: 74.3032,
    description: "Main event hall for ceremonies and seminars",
    building: "Administrative Block",
    capacity: "500 seats",
  },
  {
    id: "other-3",
    name: "Prayer Room (Male)",
    type: CAMPUS_FACILITY_TYPES.PRAYER_ROOM,
    category: "facilities",
    lat: 31.4815,
    lon: 74.3031,
    description: "Prayer facility for male students",
    building: "F-block, B-block",
    floor: "2nd Floor, 3rd Floor",
  },
  {
    id: "other-4",
    name: "Prayer Room (Female)",
    type: CAMPUS_FACILITY_TYPES.PRAYER_ROOM,
    category: "facilities",
    lat: 31.4815,
    lon: 74.3029,
    description: "Prayer facility for female students",
    building: "F-block, B-block",
    floor: "2nd Floor, Ground Floor",
  },
  {
    id: "other-5",
    name: "Student Parking",
    type: CAMPUS_FACILITY_TYPES.PARKING_AREA,
    category: "facilities",
    lat: 31.4820,
    lon: 74.3028,
    description: "Designated parking area for students",
  },
];

// Campus facility category definitions for filtering
export const CAMPUS_CATEGORIES = {
  health: {
    id: "health",
    label: "Health Services",
    types: [CAMPUS_FACILITY_TYPES.HEALTH_CENTER, CAMPUS_FACILITY_TYPES.MEDICAL_ROOM],
  },
  services: {
    id: "services",
    label: "Campus Services",
    types: [
      CAMPUS_FACILITY_TYPES.IT_SUPPORT,
      CAMPUS_FACILITY_TYPES.STUDENT_AFFAIRS,
      CAMPUS_FACILITY_TYPES.ADMISSIONS,
      CAMPUS_FACILITY_TYPES.FINANCE_OFFICE,
    ],
  },
  academic: {
    id: "academic",
    label: "Academic Facilities",
    types: [
      CAMPUS_FACILITY_TYPES.ACADEMIC_OFFICE,
      CAMPUS_FACILITY_TYPES.LIBRARY,
      CAMPUS_FACILITY_TYPES.COMPUTER_LAB,
      CAMPUS_FACILITY_TYPES.SCIENCE_LAB,
      CAMPUS_FACILITY_TYPES.ENGINEERING_LAB,
    ],
  },
  sports: {
    id: "sports",
    label: "Sports Facilities",
    types: [
      CAMPUS_FACILITY_TYPES.SPORTS_COMPLEX,
      CAMPUS_FACILITY_TYPES.SPORTS_GROUND,
      CAMPUS_FACILITY_TYPES.INDOOR_SPORTS,
    ],
  },
  facilities: {
    id: "facilities",
    label: "Other Facilities",
    types: [
      CAMPUS_FACILITY_TYPES.CAFETERIA,
      CAMPUS_FACILITY_TYPES.AUDITORIUM,
      CAMPUS_FACILITY_TYPES.PRAYER_ROOM,
      CAMPUS_FACILITY_TYPES.PARKING_AREA,
    ],
  },
} as const;

// Get campus facilities by category
export function getCampusFacilitiesByCategory(category: string): CampusFacility[] {
  return CAMPUS_FACILITIES.filter((facility) => facility.category === category);
}

// Get all campus facilities
export function getAllCampusFacilities(): CampusFacility[] {
  return CAMPUS_FACILITIES;
}

// Map-visible locations (locations that are readable on the physical campus map)
export const MAP_VISIBLE_LOCATIONS: CampusFacility[] = [
  {
    id: "map-1",
    name: "Admin Block",
    type: "administrative",
    category: "services",
    lat: 31.4818,
    lon: 74.3029,
    description: "Administrative offices including admissions and student affairs",
  },
  {
    id: "map-2",
    name: "Library",
    type: CAMPUS_FACILITY_TYPES.LIBRARY,
    category: "academic",
    lat: 31.4820,
    lon: 74.3033,
    description: "Central library with books and study areas",
  },
  {
    id: "map-3",
    name: "Cafeteria",
    type: CAMPUS_FACILITY_TYPES.CAFETERIA,
    category: "facilities",
    lat: 31.4819,
    lon: 74.3035,
    description: "Main cafeteria for food and beverages",
  },
  {
    id: "map-4",
    name: "CS Block",
    type: "academic_building",
    category: "academic",
    lat: 31.4815,
    lon: 74.3030,
    description: "Computer Science building with labs and classrooms",
  },
  {
    id: "map-5",
    name: "Football Ground",
    type: CAMPUS_FACILITY_TYPES.SPORTS_GROUND,
    category: "sports",
    lat: 31.4812,
    lon: 74.3032,
    description: "Sports field for football and outdoor activities",
  },
  {
    id: "map-6",
    name: "Love Garden",
    type: "garden",
    category: "facilities",
    lat: 31.4821,
    lon: 74.3031,
    description: "Campus garden and outdoor relaxation area",
  },
];

// Get map-visible locations
export function getMapVisibleLocations(): CampusFacility[] {
  return MAP_VISIBLE_LOCATIONS;
}
