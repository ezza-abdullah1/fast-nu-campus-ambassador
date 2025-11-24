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

// FAST NUCES Lahore campus coordinates
export const FAST_LAHORE: CampusLocation = {
  name: "FAST NUCES Lahore",
  lat: 31.4815,
  lon: 74.3035,
};

// --- HELPER FUNCTIONS ---

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

// --- FETCHING LOGIC ---

export async function fetchNearbyPlaces(
  lat: number,
  lon: number,
  radius: number = 2000,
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
    if (!response.ok) throw new Error("Failed to fetch nearby places");
    const data = await response.json();

    return data.elements.map((element: any) => {
      const elLat = element.lat || element.center?.lat || lat;
      const elLon = element.lon || element.center?.lon || lon;
      return {
        id: element.id.toString(),
        name: element.tags?.name || `${amenityType} (unnamed)`,
        type: amenityType,
        lat: elLat,
        lon: elLon,
        distance: calculateDistance(lat, lon, elLat, elLon),
        amenity: element.tags?.amenity,
        tags: element.tags,
      };
    }).sort((a: any, b: any) => (a.distance || 0) - (b.distance || 0));
  } catch (error) {
    console.error("Error fetching nearby places:", error);
    return [];
  }
}

export async function fetchNearbyHousing(
  lat: number,
  lon: number,
  radius: number = 3000,
  housingType: string = "hostel"
): Promise<NearbyPlace[]> {
  const tagKey = housingType === "dormitory" ? "building" : "tourism";
  const query = `
    [out:json];
    (
      node["${tagKey}"="${housingType}"](around:${radius},${lat},${lon});
      way["${tagKey}"="${housingType}"](around:${radius},${lat},${lon});
    );
    out center;
  `;

  try {
    const response = await fetch(
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
    );
    if (!response.ok) throw new Error("Failed to fetch housing");
    const data = await response.json();

    return data.elements.map((element: any) => {
      const elLat = element.lat || element.center?.lat || lat;
      const elLon = element.lon || element.center?.lon || lon;
      return {
        id: element.id.toString(),
        name: element.tags?.name || `${housingType} (unnamed)`,
        type: housingType,
        lat: elLat,
        lon: elLon,
        distance: calculateDistance(lat, lon, elLat, elLon),
        amenity: element.tags?.tourism || element.tags?.building,
        tags: element.tags,
      };
    }).sort((a: any, b: any) => (a.distance || 0) - (b.distance || 0));
  } catch (error) {
    console.error("Error fetching housing:", error);
    return [];
  }
}

// --- CAMPUS DATA ---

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

export const AMENITY_TYPES = {
  HOSPITAL: "hospital",
  CLINIC: "clinic",
  RESTAURANT: "restaurant",
  FAST_FOOD: "fast_food",
  CAFE: "cafe",
  BANK: "bank",
  ATM: "atm",
  PHARMACY: "pharmacy",
  HOSTEL: "hostel",
  DORMITORY: "dormitory",
  GUEST_HOUSE: "guest_house",
} as const;

export const CAMPUS_FACILITY_TYPES = {
  HEALTH_CENTER: "health_center",
  MEDICAL_ROOM: "medical_room",
  IT_SUPPORT: "it_support",
  STUDENT_AFFAIRS: "student_affairs",
  ADMISSIONS: "admissions",
  FINANCE_OFFICE: "finance_office",
  ACADEMIC_OFFICE: "academic_office",
  LIBRARY: "campus_library",
  COMPUTER_LAB: "computer_lab",
  SCIENCE_LAB: "science_lab",
  ENGINEERING_LAB: "engineering_lab",
  SPORTS_COMPLEX: "sports_complex",
  SPORTS_GROUND: "sports_ground",
  INDOOR_SPORTS: "indoor_sports",
  CAFETERIA: "cafeteria",
  AUDITORIUM: "auditorium",
  PRAYER_ROOM: "prayer_room",
  PARKING_AREA: "parking_area",
} as const;

// --- MANUAL LOCATIONS (Precisely Hardcoded as Requested) ---
const MANUAL_LOCATIONS: CampusFacility[] = [
  {
    id: "loc-audi",
    name: "New Auditorium",
    type: CAMPUS_FACILITY_TYPES.AUDITORIUM,
    category: "facilities",
    lat: 31.48102314691331,
    lon: 74.30274188518526,
    building: "Auditorium Block",
    description: "New Central Auditorium"
  },
  {
    id: "loc-clinic",
    name: "Community Health Clinic",
    type: CAMPUS_FACILITY_TYPES.HEALTH_CENTER,
    category: "health",
    lat: 31.48095452419267,
    lon: 74.30283844470979,
    building: "Clinic",
    description: "FAST University Lahore & Evercare Hospital Lahore Clinic"
  },
  {
    id: "loc-d-block",
    name: "Electrical & Management (D-Block)",
    type: "academic_building",
    category: "academic",
    lat: 31.480972823589777,
    lon: 74.30342853069307,
    building: "D-Block",
    description: "Electrical Engineering & Management Department"
  },
  {
    id: "loc-basement",
    name: "Basement Parking",
    type: CAMPUS_FACILITY_TYPES.PARKING_AREA,
    category: "facilities",
    lat: 31.480670883080148,
    lon: 74.30415272712709,
    building: "Basement",
    description: "Underground Parking"
  },
  {
    id: "loc-f-block",
    name: "New Building (F-Block)",
    type: "academic_building",
    category: "academic",
    lat: 31.480387241107806,
    lon: 74.3042439222336,
    building: "F-Block",
    description: "CS Academic Office"
  },
  {
    id: "loc-gate-5",
    name: "Gate 5 - Parking Gate",
    type: CAMPUS_FACILITY_TYPES.PARKING_AREA,
    category: "facilities",
    lat: 31.480849302589956,
    lon: 74.30427610874177,
    description: "University Parking Gate"
  },
  {
    id: "loc-gate-2",
    name: "Gate 2 - Entrance Gate",
    type: "gate",
    category: "facilities",
    lat: 31.481965560518322,
    lon: 74.30267214775087,
    description: "Main Entrance Gate"
  },
  {
    id: "loc-civil",
    name: "Civil Department",
    type: "academic_building",
    category: "academic",
    lat: 31.481965560518322,
    lon: 74.30357336997987,
    building: "Civil Block",
    description: "Civil Engineering Department"
  },
  {
    id: "loc-library",
    name: "Justice Gul Muhammad Library",
    type: CAMPUS_FACILITY_TYPES.LIBRARY,
    category: "academic",
    lat: 31.481444031832222,
    lon: 74.30379867553712,
    building: "Library Block",
    description: "Main Campus Library"
  },
  {
    id: "loc-cafe-new",
    name: "New Cafe (Ground Floor)",
    type: CAMPUS_FACILITY_TYPES.CAFETERIA,
    category: "facilities",
    lat: 31.480588535499315,
    lon: 74.30431365966798,
    building: "F-Block Ground",
    description: "New Cafeteria"
  },
  {
    id: "loc-basketball",
    name: "Basketball Court",
    type: CAMPUS_FACILITY_TYPES.SPORTS_GROUND,
    category: "sports",
    lat: 31.48002125019557,
    lon: 74.30325686931612,
    description: "Outdoor Basketball Court"
  },
  {
    id: "loc-cs-block",
    name: "CS Block",
    type: "academic_building",
    category: "academic",
    lat: 31.480876751715122,
    lon: 74.3030208349228,
    building: "CS Block",
    description: "Computer Science Department"
  },
  {
    id: "loc-ehall-lab1",
    name: "E-Hall 1 & 2 / Lab 1",
    type: "academic_building",
    category: "academic",
    lat: 31.481503504548527,
    lon: 74.30340707302095,
    building: "Main Block",
    description: "E-Hall 1 & 2 (First Floor), Lab 1 (Ground Floor)"
  },
  {
    id: "loc-d-hall",
    name: "D-Hall",
    type: "academic_building",
    category: "academic",
    lat: 31.481261038621856,
    lon: 74.30270969867708,
    building: "Main Block",
    description: "D-Hall Examination & Lecture Hall"
  },
  {
    id: "loc-student-center",
    name: "Student Center & Admin Offices",
    type: CAMPUS_FACILITY_TYPES.STUDENT_AFFAIRS,
    category: "services",
    lat: 31.481425732527274,
    lon: 74.30290818214418,
    building: "Main Block",
    description: "Student Center (Ground), Academic & Finance Offices (1st Floor)"
  }
];

// --- LIVE FETCH + MERGE ---
export async function fetchCampusFeatures(): Promise<CampusFacility[]> {
  const lat = FAST_LAHORE.lat;
  const lon = FAST_LAHORE.lon;
  const radius = 500; 

  const query = `
    [out:json];
    (
      way(around:${radius},${lat},${lon})["leisure"="garden"];
      way(around:${radius},${lat},${lon})["leisure"="park"];
      way(around:${radius},${lat},${lon})["sport"];
      way(around:${radius},${lat},${lon})["amenity"="place_of_worship"];
      way(around:${radius},${lat},${lon})["amenity"="cafe"];
    );
    out center;
  `;

  try {
    const response = await fetch(
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
    );
    
    let fetchedFeatures: CampusFacility[] = [];

    if (response.ok) {
      const data = await response.json();
      fetchedFeatures = data.elements.map((el: any) => {
        const cLat = el.center?.lat || el.lat;
        const cLon = el.center?.lon || el.lon;
        let name = el.tags.name;
        let type = "facility";
        let category = "facilities";

        if (el.tags.amenity === "place_of_worship") {
          type = CAMPUS_FACILITY_TYPES.PRAYER_ROOM;
          if (!name) name = "Masjid";
        } 
        else if (el.tags.leisure === "garden" || el.tags.leisure === "park") {
          type = "park";
          if (!name) name = "Garden";
        }
        else if (el.tags.sport) {
          type = CAMPUS_FACILITY_TYPES.SPORTS_GROUND;
          category = "sports";
          if (!name) name = "Sports Ground";
        }

        // Filter out items without names to keep map clean, unless it's a major feature
        if (!name) return null;

        return {
          id: `osm-${el.id}`,
          name: name,
          type: type,
          category: category,
          lat: cLat,
          lon: cLon,
          description: "Fetched from Map Data",
        };
      }).filter((item: any) => item !== null);
    }

    // MERGE: Manual locations + Fetched locations
    return [...MANUAL_LOCATIONS, ...fetchedFeatures];

  } catch (error) {
    console.error("Failed to fetch live campus features:", error);
    return MANUAL_LOCATIONS; // Fallback to manual only if fetch fails
  }
}

export function getCampusFacilitiesByCategory(facilities: CampusFacility[], category: string): CampusFacility[] {
  if (category === "all") return facilities;
  return facilities.filter((facility) => facility.category === category);
}

// Synchronous fallbacks using manual data
export function getAllCampusFacilities(): CampusFacility[] {
  return MANUAL_LOCATIONS;
}
export function getMapVisibleLocations(): CampusFacility[] {
  return MANUAL_LOCATIONS;
}