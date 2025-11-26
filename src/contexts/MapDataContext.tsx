import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { NearbyPlace } from "@/services/osmService";

interface MapDataCache {
  data: Record<string, NearbyPlace[]>;
  timestamp: number;
}

interface MapDataContextType {
  cachedPlaces: Record<string, NearbyPlace[]>;
  setCachedPlaces: (categoryId: string, places: NearbyPlace[]) => void;
  isCategoryLoaded: (categoryId: string) => boolean;
  clearCache: () => void;
}

const MapDataContext = createContext<MapDataContextType | undefined>(undefined);

const CACHE_KEY = "campus_map_cache";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export function MapDataProvider({ children }: { children: ReactNode }) {
  const [cachedPlaces, setCachedPlacesState] = useState<Record<string, NearbyPlace[]>>({});

  // Load cached data from localStorage on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsedCache: MapDataCache = JSON.parse(cached);
        const now = Date.now();

        // Check if cache is still valid (not older than 24 hours)
        if (now - parsedCache.timestamp < CACHE_DURATION) {
          setCachedPlacesState(parsedCache.data);
        } else {
          // Cache expired, clear it
          localStorage.removeItem(CACHE_KEY);
        }
      }
    } catch (error) {
      console.error("Error loading map cache:", error);
      localStorage.removeItem(CACHE_KEY);
    }
  }, []);

  // Save to localStorage whenever cachedPlaces changes
  const setCachedPlaces = (categoryId: string, places: NearbyPlace[]) => {
    setCachedPlacesState((prev) => {
      const newCache = {
        ...prev,
        [categoryId]: places,
      };

      // Save to localStorage
      try {
        const cacheData: MapDataCache = {
          data: newCache,
          timestamp: Date.now(),
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
      } catch (error) {
        console.error("Error saving map cache:", error);
      }

      return newCache;
    });
  };

  const isCategoryLoaded = (categoryId: string): boolean => {
    return !!cachedPlaces[categoryId] && cachedPlaces[categoryId].length >= 0;
  };

  const clearCache = () => {
    setCachedPlacesState({});
    localStorage.removeItem(CACHE_KEY);
  };

  return (
    <MapDataContext.Provider
      value={{
        cachedPlaces,
        setCachedPlaces,
        isCategoryLoaded,
        clearCache,
      }}
    >
      {children}
    </MapDataContext.Provider>
  );
}

export function useMapData() {
  const context = useContext(MapDataContext);
  if (context === undefined) {
    throw new Error("useMapData must be used within a MapDataProvider");
  }
  return context;
}
