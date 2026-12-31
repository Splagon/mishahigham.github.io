import type { Experience } from "../types/Experience"
import { CSharp } from "../types/Skill"
import footyRushPNG from "@assets/projects/FootyRush.webp?no-inline"
import greggorfcPNG from "@assets/projects/GFC.webp?no-inline"
import KclPNG from "@assets/projects/KCL.webp?no-inline"

const TOP_PROJECTS: Experience[] = [
    { name: "Footy Rush",
        image: footyRushPNG,
        //href: "/footy-rush",
        start_date: new Date("2019-09-01"),
        end_date: new Date("2022-08-01"),
        description_short: "An Endless Runner Mobile game released onto the iOS Store",
        skills: [CSharp]
    },
    { name: "Greggor Financial Companion",
        image: greggorfcPNG,
        needs_bg: true,
        start_date: new Date("2023-01-01"),
        end_date: new Date("2023-03-01"),
        description_short: "An interactive, gamified Finance Tracker - KCL coursework",
        description_long: "A website made to allow for users to track income and expenditure using gamification to encourage users to stick to their goals. Made as part of a coursework at King's College London.",
        bullet_point_description: ["Partook in a website development project using Django, Python, and HTML", "Developed the front- and backend of the system which allows the user to log into their own account and protect their confidential financial data.","Incorporated package APIs to allow to up-to-date conversions between currencies.","Developed the gamification elements of the system such as adding a fun, interactive mascot to encourage users to stay within targets and user groups to allow for friendly competition to encourage meeting targets.","Used Git and GitHub to employ automated testing protections on master and peer code approval and reviews to maintain code quality and ensure functionality.","Developed as part of a group of 8."]
    },
    { name: "PETRAI",
        image: KclPNG,
        //href: PetraiReport,
        start_date: new Date("2023-09-01"),
        end_date: new Date("2024-05-30"),
        description_short: "A self-trained Natural Language Translator between English and Russian - KCL Final Year Dissertation"    },
    { name: "Shared Modules",
        start_date: new Date("2026-08-01"),
        end_date: new Date(),
        current: true,
        subtitle: "Built as part of my CFG role",
        description_short: "A shared toolbox and starter templates I built with CFG’s Foundational Solutions team.",
        description_long: "This was part of my day-to-day work at City Football Group: making reliable building blocks for teams working across football and business services, then helping those teams put them into use.",
        bullet_point_description: ["Created tested Python packages for APIs and authentication, Azure storage, databases, streaming, file transfer, monitoring and durable workflows.", "Added starter repositories and deployment templates for Function Apps and APIs on AKS and Web Apps; helped move four Core Services apps onto the shared approach.", "Improved a 100k-row upsert into a 30m-row Delta table from over 18 minutes to about one minute, and shared the tools with teams including Enterprise Solutions and NYCFC/Agilitek."]
    }
]

const OTHER_PROJECTS: Experience[] = [
    { name: "Music School Booking System",
        image: KclPNG,
        start_date: new Date("2022-11-01"),
        end_date: new Date("2022-12-01"),
        description_short: "A Music Lesson Booking Website - KCL coursework",
        description_long: "A website made to allow for users to book lessons for a Music School. Made as part of a coursework at King’s College London.",
        bullet_point_description: ["Partook in a website development project using Django, Python, and HTML.","Developed the front- and backend of the system including the ability for users to make requests and admins to accept and manage these requests via the admin backend.","Utilised theoretical knowledge gained from the Database Systems module to implement a Relational Database using SQLite.","Used Git and GitHub to employ automated testing and branch usage in order to ensure good coding practices and working code."]
    }
]

export function getProjectsInfo() {
    return [...TOP_PROJECTS, ...OTHER_PROJECTS]
}
