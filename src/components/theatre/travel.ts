import { createContext, useContext } from "react";
import type { SceneId } from "@/store/journey";
export const TravelContext = createContext<(to: SceneId, kind?: "door" | "page") => Promise<void>>(async () => {});
export const useTravel = () => useContext(TravelContext);
