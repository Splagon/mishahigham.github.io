import ExperienceList from "../../components/ExperienceList";
import { PROJECT_FEATURES } from "../../data/planetExperienceData";

export default function ProjectsPlanet({ placeId }: { placeId: string }) {
  const feature = PROJECT_FEATURES.find((item) => item.id === placeId);
  return feature ? <ExperienceList experiences={[feature.project]} /> : null;
}
