import BukayoSaka from "../../../images/public/gallery/BS_WC.png";
import KevinDeBruyne from "../../../images/public/gallery/KDB.png";
import PhilFoden from "../../../images/public/gallery/PF.png";
import RayanCherki from "../../../images/public/gallery/RC.png";
import SergioAguero from "../../../images/public/gallery/SKA.png";

export type Artwork = { id: string; title: string; subtitle?: string; preview: string; fullImage?: string; description: string; tags?: string[] };

const FOOTBALL_VECTOR_ART = "Football Vector Art";

export const ARTWORKS: Artwork[] = [
  { id: "bukayo-saka-world-cup", title: "Bukayo Saka", subtitle: "World Cup", preview: BukayoSaka, description: "A football vector portrait of Bukayo Saka, titled World Cup.", tags: [FOOTBALL_VECTOR_ART] },
  { id: "sergio-aguero-9320", title: "Sergio Aguero", subtitle: "9320 - 2011/12 Premier League Champions", preview: SergioAguero, description: "A tribute to Sergio Aguero's 93:20 goal and the 2011/12 Premier League title.", tags: [FOOTBALL_VECTOR_ART] },
  { id: "phil-foden-first-one", title: "Phil Foden", subtitle: "My first one", preview: PhilFoden, description: "My first football vector art piece, featuring Phil Foden.", tags: [FOOTBALL_VECTOR_ART] },
  { id: "kevin-de-bruyne-2021-22", title: "Kevin De Bruyne", subtitle: "2021/22 Premier League Champions", preview: KevinDeBruyne, description: "A football vector portrait of Kevin De Bruyne marking the 2021/22 Premier League title.", tags: [FOOTBALL_VECTOR_ART] },
  { id: "rayan-cherki-entertainer", title: "Rayan Cherki", subtitle: "The Entertainer", preview: RayanCherki, description: "A football vector portrait of Rayan Cherki, titled The Entertainer.", tags: [FOOTBALL_VECTOR_ART] },
];
