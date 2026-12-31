export type PlanetId = "about" | "projects" | "path" | "notes" | "art";

export type Place = { id: string; title: string; subtitle?: string; x: number; y: number };
export type AreaId = string;
export type LandmarkKind = "home" | "garden" | "studio" | "launch-yard" | "workshop" | "radio" | "station" | "library" | "post-office" | "observatory" | "school" | "stadium" | "office" | "hat" | "dinghy" | "cog" | "penguin" | "football" | "robot" | "music";
export type Area = { id: AreaId; title: string; landmark?: LandmarkKind; icon?: LandmarkKind; x: number; y: number; places: Place[]; hitbox?: { width: number; height: number } };

export type Planet = {
  id: PlanetId;
  title: string;
  className: string;
  hint: string;
  colour: string;
  defaultIcon: LandmarkKind;
  areas: Area[];
};

