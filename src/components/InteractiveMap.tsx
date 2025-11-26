import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { NearbyPlace, CampusFacility } from "@/services/osmService";

// Fix for default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface InteractiveMapProps {
  center: [number, number];
  zoom?: number;
  places?: NearbyPlace[];
  onPlaceClick?: (place: NearbyPlace) => void;
  selectedPlace?: NearbyPlace | null;
  showCampusMarker?: boolean;
  campusLocation?: [number, number];
  campusFacilities?: CampusFacility[];
}

// Component to handle map view updates
function MapViewController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);

  return null;
}

// Create custom icons for different amenity types
function createCustomIcon(color: string, icon?: string): L.DivIcon {
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 30px;
        height: 30px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid white;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          transform: rotate(45deg);
          color: white;
          font-size: 14px;
          font-weight: bold;
        ">
          ${icon || "📍"}
        </div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30],
  });
}

// Campus marker icon
const campusIcon = L.divIcon({
  className: "campus-marker",
  html: `
    <div style="
      background-color: #3b82f6;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
    ">
      🎓
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

// Campus facility marker icon
const facilityIcon = L.divIcon({
  className: "facility-marker",
  html: `
    <div style="
      background-color: #10b981;
      width: 35px;
      height: 35px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        transform: rotate(45deg);
        color: white;
        font-size: 16px;
        font-weight: bold;
      ">
        📍
      </div>
    </div>
  `,
  iconSize: [35, 35],
  iconAnchor: [17, 35],
  popupAnchor: [0, -35],
});

export default function InteractiveMap({
  center,
  zoom = 15,
  places = [],
  onPlaceClick,
  selectedPlace,
  showCampusMarker = true,
  campusLocation,
  campusFacilities = [],
}: InteractiveMapProps) {
  const mapRef = useRef<L.Map>(null);

  // Get appropriate icon for amenity type
  const getMarkerIcon = (amenityType: string): string => {
    const iconMap: Record<string, string> = {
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
    return iconMap[amenityType] || "📍";
  };

  const getMarkerColor = (amenityType: string): string => {
    const colorMap: Record<string, string> = {
      hospital: "#ef4444",
      clinic: "#f97316",
      restaurant: "#eab308",
      fast_food: "#84cc16",
      cafe: "#22c55e",
      bank: "#0ea5e9",
      atm: "#3b82f6",
      pharmacy: "#8b5cf6",
      parking: "#6b7280",
      fuel: "#f59e0b",
      bus_station: "#14b8a6",
      library: "#06b6d4",
      post_office: "#10b981",
      police: "#dc2626",
      hostel: "#a855f7",
      dormitory: "#7c3aed",
      guest_house: "#c084fc",
    };
    return colorMap[amenityType] || "#6b7280";
  };

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: "100%", width: "100%", borderRadius: "0.5rem" }}
      ref={mapRef}
    >
      {/* OpenStreetMap Tiles */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      {/* Map View Controller */}
      <MapViewController center={center} zoom={zoom} />

      {/* Campus Marker */}
      {showCampusMarker && (
        <Marker position={center} icon={campusIcon}>
          <Popup>
            <div className="p-2">
              <h3 className="font-bold text-lg">FAST NUCES Lahore</h3>
              <p className="text-sm text-gray-600">Campus Location</p>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Nearby Places Markers */}
      {places.map((place) => {
        const markerIcon = createCustomIcon(
          getMarkerColor(place.amenity || place.type),
          getMarkerIcon(place.amenity || place.type)
        );

        return (
          <Marker
            key={place.id}
            position={[place.lat, place.lon]}
            icon={markerIcon}
            eventHandlers={{
              click: () => {
                if (onPlaceClick) {
                  onPlaceClick(place);
                }
              },
            }}
          >
            <Popup>
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-base mb-1">{place.name}</h3>
                <p className="text-sm text-gray-600 capitalize mb-2">
                  {place.type.replace(/_/g, " ")}
                </p>
                {place.tags?.description && (
                  <p className="text-xs text-gray-600 mb-2">
                    {place.tags.description}
                  </p>
                )}
                {place.distance && (
                  <p className="text-sm font-semibold text-blue-600">
                    📍 {place.distance} km away
                  </p>
                )}
                {place.tags?.opening_hours && (
                  <p className="text-xs text-gray-500 mt-1">
                    🕐 {place.tags.opening_hours}
                  </p>
                )}
                {place.tags?.phone && (
                  <p className="text-xs text-gray-500">
                    📞 {place.tags.phone}
                  </p>
                )}
                {campusLocation && (
                  <button
                    onClick={() => {
                      const url = `https://www.google.com/maps/dir/?api=1&origin=${campusLocation[0]},${campusLocation[1]}&destination=${place.lat},${place.lon}`;
                      window.open(url, "_blank");
                    }}
                    className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-3 rounded transition-colors"
                  >
                    🧭 Get Directions
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Campus Facility Markers */}
      {campusFacilities.map((facility) => {
        return (
          <Marker
            key={facility.id}
            position={[facility.lat, facility.lon]}
            icon={facilityIcon}
          >
            <Popup>
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-base mb-1">{facility.name}</h3>
                <p className="text-sm text-gray-600 capitalize mb-2">
                  {facility.type.replace(/_/g, " ")}
                </p>
                {facility.description && (
                  <p className="text-xs text-gray-600 mb-2">
                    {facility.description}
                  </p>
                )}
                {facility.building && (
                  <p className="text-xs text-gray-500">
                    🏢 {facility.building}
                  </p>
                )}
                {facility.floor && (
                  <p className="text-xs text-gray-500">
                    📍 {facility.floor}
                  </p>
                )}
                {facility.hours && (
                  <p className="text-xs text-gray-500 mt-1">
                    🕐 {facility.hours}
                  </p>
                )}
                {facility.contact && (
                  <p className="text-xs text-gray-500">
                    📞 {facility.contact}
                  </p>
                )}
                {campusLocation && (
                  <button
                    onClick={() => {
                      const url = `https://www.google.com/maps/dir/?api=1&origin=${campusLocation[0]},${campusLocation[1]}&destination=${facility.lat},${facility.lon}`;
                      window.open(url, "_blank");
                    }}
                    className="mt-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-2 px-3 rounded transition-colors"
                  >
                    🧭 Show Directions
                  </button>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
