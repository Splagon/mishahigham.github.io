import { getPersonalExperiencesInfo } from "../utils/getPersonalExperiences";
import { getProjectsInfo } from "../utils/getProjectsInfo";
import type { Experience } from "../types/Experience";
import type { LandmarkKind } from "../types/Planet";

export const PROJECTS = getProjectsInfo();

export type ProjectPlanetFeature = { id: string; title: string; project: Experience; icon?: LandmarkKind };

const PROJECT_ICON_OVERRIDES: Record<string, LandmarkKind> = { "footy-rush": "football", "greggor-financial-companion": "penguin", petrai: "robot", "music-school-booking-system": "music" };

function getProjectId(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function createProjectFeatures(projects: Experience[]): ProjectPlanetFeature[] {
  return projects.map((project) => {
    const id = getProjectId(project.name);
    return { id, title: project.name, project, icon: PROJECT_ICON_OVERRIDES[id] };
  });
}

export const PROJECT_FEATURES = createProjectFeatures(PROJECTS);

const EXPERIENCES = getPersonalExperiencesInfo(true);

export const WORK_EXPERIENCES = EXPERIENCES.filter((experience) => experience.path?.landmark === "stadium" || experience.path?.landmark === "office");
export const STUDY_EXPERIENCES = EXPERIENCES.filter((experience) => experience.path?.landmark === "school");

export type PlanetPathStop = { id: string; title: string; contentTitle?: string; contentSubtitle?: string; landmark: LandmarkKind; sections: Array<{ title: string; experiences: Experience[] }> };

function getStartDate(experiences: Experience[]): number {
  return Math.min(...experiences.map((experience) => experience.start_date.getTime()));
}

function addExperienceToStop(stops: Map<string, PlanetPathStop>, experience: Experience): void {
  const path = experience.path;
  if (!path) return;
  const stop = stops.get(path.placeId) ?? { id: path.placeId, title: path.placeTitle, contentTitle: path.contentTitle, contentSubtitle: path.contentSubtitle, landmark: path.landmark, sections: [] };
  let section = stop.sections.find((item) => item.title === path.section);
  if (!section) { section = { title: path.section, experiences: [] }; stop.sections.push(section); }
  section.experiences.push(experience);
  stops.set(path.placeId, stop);
}

function sortPathStop(stop: PlanetPathStop): PlanetPathStop {
  const sections = stop.sections.map((section) => ({ ...section, experiences: [...section.experiences].sort((first, second) => first.start_date.getTime() - second.start_date.getTime()) }));
  sections.sort((first, second) => getStartDate(first.experiences) - getStartDate(second.experiences));
  return { ...stop, sections };
}

function getPathStopStartDate(stop: PlanetPathStop): number {
  return getStartDate(stop.sections.flatMap((section) => section.experiences));
}

function createPathStops(experiences: Experience[]): PlanetPathStop[] {
  const stops = new Map<string, PlanetPathStop>();
  for (const experience of experiences) addExperienceToStop(stops, experience);
  return Array.from(stops.values()).map(sortPathStop).sort((first, second) => getPathStopStartDate(first) - getPathStopStartDate(second));
}

export const PATH_STOPS = createPathStops(EXPERIENCES);
