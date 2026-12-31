import type { Planet } from "../types/Planet";
import { PATH_STOPS, PROJECT_FEATURES } from "./planetExperienceData";
import { layoutPlanetAreas } from "../utils/layoutPlanetAreas";

export const PLANETS: Planet[] = [
  { id: "about", title: "Misha", className: "planet-about", hint: "About Misha Higham", colour: "#a6c4ab", defaultIcon: "cog", areas: [
    { id: "about-hat", title: "Dinghy", landmark: "dinghy", x: 50, y: 50, places: [{ id: "about", title: "About me", x: 50, y: 50 }] },
  ] },
  { id: "art", title: "Art", className: "planet-art", hint: "Drawings, scraps and experiments", colour: "#d8a9be", defaultIcon: "cog", areas: [
    { id: "studio", title: "Studio", landmark: "studio", x: 36, y: 42, places: [{ id: "gallery", title: "Football Vector Art", x: 34, y: 58 }, { id: "random-planet-study", title: "Random Planet Study", x: 68, y: 58 }] },
    { id: "launch-yard", title: "Launch yard", landmark: "launch-yard", x: 67, y: 64, places: [{ id: "sketchbook", title: "Sketchbook", x: 49, y: 58 }] },
  ] },
  { id: "projects", title: "Projects", className: "planet-projects", hint: "Software and games", colour: "#a9c9c4", defaultIcon: "cog", areas: layoutPlanetAreas(PROJECT_FEATURES) },
  { id: "path", title: "Work and study", className: "planet-path", hint: "Work and education", colour: "#d6b766", defaultIcon: "cog", areas: layoutPlanetAreas(PATH_STOPS.map((stop) => ({ ...stop, placeTitle: stop.contentTitle, placeSubtitle: stop.contentSubtitle }))) },
  { id: "notes", title: "Notes", className: "planet-notes", hint: "Notes", colour: "#b9b7d7", defaultIcon: "cog", areas: [
    { id: "post-office", title: "Post office", landmark: "post-office", x: 39, y: 44, places: [{ id: "post", title: "A note", x: 49, y: 58 }] },
    { id: "observatory", title: "Observatory", landmark: "observatory", x: 68, y: 65, places: [{ id: "moon", title: "Moon", x: 49, y: 58 }] },
  ] },
];
