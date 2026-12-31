import ExperienceList from "../../components/ExperienceList";
import { PlanetSection } from "../../components/PlanetArticle";
import { PATH_STOPS } from "../../data/planetExperienceData";

export default function PathPlanet({ placeId, placeTitle, placeSubtitle }: { placeId: string; placeTitle: string; placeSubtitle?: string }) {
  const stop = PATH_STOPS.find((item) => item.id === placeId);
  if (!stop) return null;
  return (
    <>
      {stop.sections.map((section) => <PlanetSection title={section.title === placeSubtitle ? undefined : section.title} key={section.title}><ExperienceList experiences={section.experiences} showDates={stop.landmark !== "school"} panelTitle={placeTitle} /></PlanetSection>)}
    </>
  );
}
