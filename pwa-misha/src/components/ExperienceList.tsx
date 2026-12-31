import type { Experience } from "../types/Experience";
import ExperienceCard from "./ExperienceCard";

type ExperienceListProps = { experiences: Experience[]; showDates?: boolean; panelTitle?: string };

export default function ExperienceList({ experiences, showDates = true, panelTitle }: ExperienceListProps) {
  const showIndex = experiences.length > 1;
  return (
    <div className="artifact-list">
      {experiences.map((experience, index) => <ExperienceCard key={experience.name} experience={experience} index={index} showIndex={showIndex} showDate={showDates} panelTitle={panelTitle} />)}
    </div>
  );
}
