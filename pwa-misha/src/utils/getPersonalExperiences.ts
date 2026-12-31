import type { Experience } from "../types/Experience"
import { CSharp } from "../types/Skill"
import KclPNG from "@assets/projects/KCL.webp?no-inline"
import KsmPNG from "@assets/projects/KSM.webp?no-inline"
import CfgPNG from "@assets/projects/CFG.webp?no-inline"

const PERSONAL_EXPERIENCES: Experience[] = [
    { name: "GCSEs",
        image: KsmPNG,
        needs_bg: false,
        path: { placeId: "kings-school", placeTitle: "King's School in Macclesfield", landmark: "school", section: "Study" },
        start_date: new Date("2007-09-01"),
        end_date: new Date("2019-05-30"),
        subtitle: "King's School in Macclesfield",
        description_short: "3x9s (Computing, German, Biology), 4x8s (Mathematics, Physics, Chemistry, Religion & Philosophy), 3x7s (English Language, English Literature, Music)",
        description_long: "",
        bullet_point_description: [],
        skills: []
    },
    { name: "A-Levels",
        image: KsmPNG,
        needs_bg: false,
        path: { placeId: "kings-school", placeTitle: "King's School in Macclesfield", landmark: "school", section: "Study" },
        start_date: new Date("2019-09-01"),
        end_date: new Date("2021-05-30"),
        subtitle: "King's School in Macclesfield",
        description_short: "Computer Science (A*), Maths (A), German (A)",
        description_long: "",
        bullet_point_description: [],
        skills: [CSharp]
    },
    { name: "BSc Computer Science",
        image: KclPNG,
        location: "King's College London",
        path: { placeId: "kcl", placeTitle: "King's College London", landmark: "school", section: "Study" },
        start_date: new Date("2021-09-01"),
        end_date: new Date("2024-05-01"),
        subtitle: "King's College London",
        description_short: "First-Class Computer Science graduate. For my dissertation, I built and trained a Transformer model for English–Russian translation.",
        description_long: "",
        bullet_point_description: [],
        skills: [CSharp]
    },
    { name: "Systems Manager",
        image: CfgPNG,
        needs_bg: false,
        path: { placeId: "cfg-technology-graduate", placeTitle: "CFG - Technology Graduate", contentTitle: "City Football Group", contentSubtitle: "Technology Graduate", landmark: "stadium", section: "Technology Graduate" },
        //href: "/footy-rush",
        start_date: new Date("2024-09-01"),
        end_date: new Date("2025-03-31"),
        subtitle: "Fan Tech SysOps",
        description_short: "Kept matchdays moving with pre-match catering tech checks and incident support, and helped roll out F&B vouchers to 30,000 season ticket holders.",
        description_long: "",
        bullet_point_description: ["Wrote practical support notes for the next graduates."],
        skills: []
    },
    { name: "Software Engineer",
        image: CfgPNG,
        needs_bg: false,
        path: { placeId: "cfg-technology-graduate", placeTitle: "CFG - Technology Graduate", contentTitle: "City Football Group", contentSubtitle: "Technology Graduate", landmark: "stadium", section: "Technology Graduate" },
        //href: "/footy-rush",
        start_date: new Date("2025-04-01"),
        end_date: new Date("2025-09-30"),
        subtitle: "Football Solutions",
        description_short: "Built and improved Azure data pipelines for scouting and athlete medical data, then connected football data teams with reliable handoffs.",
        description_long: "",
        bullet_point_description: ["Led a Player Contracts Database MVP with Finance, from the first API and database build through secure deployment and UAT."],
        skills: []
    },
    { name: "Software Engineer in Test",
        image: CfgPNG,
        needs_bg: false,
        path: { placeId: "cfg-technology-graduate", placeTitle: "CFG - Technology Graduate", contentTitle: "City Football Group", contentSubtitle: "Technology Graduate", landmark: "stadium", section: "Technology Graduate" },
        start_date: new Date("2025-10-01"),
        end_date: new Date("2025-12-01"),
        subtitle: "Fan Tech Mobile App",
        description_short: "Added automated end-to-end checks to Android and iOS build pipelines, catching notification bugs before release.",
        description_long: "",
        bullet_point_description: [],
        skills: []
    },
    { name: "Software Engineer",
        image: CfgPNG,
        needs_bg: false,
        path: { placeId: "cfg-software-engineer", placeTitle: "CFG - Software Engineer", contentTitle: "City Football Group", contentSubtitle: "Software Engineer", landmark: "stadium", section: "Software Engineer" },
        start_date: new Date("2025-12-01"),
        end_date: new Date(),
        current: true,
        subtitle: "Foundational Solutions",
        description_short: "My CFG work spans shared engineering tools, football data, video search and customer integrations.",
        description_long: "In Foundational Solutions, I take work from an early problem through design, build and production support. I make shared Python tools and deployment patterns, then use them across business and football services. Alongside that platform work, I have built data and AI services for Football Insights, worked on video search and media workflows for Performance Insights Hub, and helped modernise customer data flows into Braze.",
        bullet_point_description: ["Built tested Python packages for APIs and authentication, Azure storage, relational and document databases, Delta, streaming, file transfer, monitoring and durable workflows. Added starter repos and deployment templates, then helped move four Core Services apps onto the shared foundations.", "Built the Performance Insights Hub video-search backend from the first Search API through match indexing and asynchronous video workflows. Led AI-assisted search work, with reliable filters and results linked to source data, and used quality, latency and cost checks to guide improvements.", "Created a guarded AI query service for Football Insights so people could ask questions in plain language while the data execution stayed read-only; carried the approach into Performance Insights Hub after FINLI was discontinued.", "Helped rework CFG customer-data integrations for Braze: made large FI&LM exports restartable, reducing manual uploads, and shipped the Commerce event flow for Know Before You Go.", "Improved a 100k-row upsert into a 30m-row Delta table from over 18 minutes to about one minute. Also delivered Unit4 finance integrations and more dependable matchday and parking data flows.", "Worked with teams across CFG, including FI, FI&LM, Enterprise Solutions and NYCFC/Agilitek, and supported graduates and engineers through design chats, pairing and reviews."],
        skills: []
    },
]

export function getPersonalExperiencesInfo(sortedByDate = false): Experience[] {
    return sortedByDate ? [...PERSONAL_EXPERIENCES].sort((a, b) => b.end_date.getTime() - a.end_date.getTime()) : PERSONAL_EXPERIENCES;
}
