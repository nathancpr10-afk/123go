import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { getPosition, type LatLng } from "../lib/geo";

interface GeoState {
  pos: LatLng | null;
  status: "idle" | "loading" | "granted" | "denied";
  request: () => Promise<boolean>;
}
const Ctx = createContext<GeoState>({ pos: null, status: "idle", request: async () => false });

export function GeoProvider({ children }: { children: ReactNode }) {
  const [pos, setPos] = useState<LatLng | null>(null);
  const [status, setStatus] = useState<GeoState["status"]>("idle");
  const request = useCallback(async () => {
    setStatus("loading");
    try {
      setPos(await getPosition());
      setStatus("granted");
      return true;
    } catch {
      setStatus("denied");
      return false;
    }
  }, []);
  return <Ctx.Provider value={{ pos, status, request }}>{children}</Ctx.Provider>;
}
export const useGeo = () => useContext(Ctx);
