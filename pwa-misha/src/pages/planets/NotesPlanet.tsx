import { PlanetSection } from "../../components/PlanetArticle";
import { PLANET_NOTES } from "../../data/planetNotes";

export default function NotesPlanet({ placeId }: { placeId: string }) {
  const note = PLANET_NOTES.find((item) => item.id === placeId);
  if (!note) return null;
  return <PlanetSection>{note.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</PlanetSection>;
}
