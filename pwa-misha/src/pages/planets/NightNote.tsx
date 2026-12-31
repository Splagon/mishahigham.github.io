import { PlanetSection } from "../../components/PlanetArticle";
import FeatureNoteList from "../../components/FeatureNoteList";

const BUILD_NOTES = [
  { label: "one pixel canvas", text: "The planet, its landmarks and its colour are painted together on one canvas. The camera asks it to render more pixels as the planet grows." },
  { label: "curved shadow", text: "A light direction shades the sphere. Ordered dithering changes the surface pixels near the shadow edge, so the dark corner follows the planet’s curve." },
  { label: "scrapbook places", text: "Experience entries describe each stop and its landmark. A layout helper places the stops on a planet, then matching pixel sprites are drawn from that planet’s seed." },
  { label: "two sides of an orbit", text: "Each rocket gets its own seeded path around a moving planet. Front and rear passes let the planet cover the far side before the rocket returns." },
  { label: "repeatable colours", text: "The default seed changes on each visit. A numeric seed in the address makes the planet materials and landmark palettes repeatable." },
];

export default function NightNote() {
  return <PlanetSection title="Inside the orbit"><p>The planets are code-drawn, and the things on them point to real pages.</p><FeatureNoteList notes={BUILD_NOTES} /></PlanetSection>;
}
