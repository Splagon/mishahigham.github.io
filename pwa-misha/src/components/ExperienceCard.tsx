import type { CSSProperties } from "react";
import type { Experience } from "../types/Experience";
import { getDateRangeString } from "../types/Experience";

type ExperienceCardProps = { experience: Experience; index: number; showIndex: boolean; showDate: boolean; panelTitle?: string };

export default function ExperienceCard({ experience, index, showIndex, showDate, panelTitle }: ExperienceCardProps) {
  const showTitle = experience.name !== panelTitle;
  const showMetadata = showIndex || showDate;
  return (
    <article className="artifact-card" style={{ "--card-index": index } as CSSProperties}>
      {(experience.image || showTitle || experience.subtitle || showMetadata) && <div className="artifact-card-heading">
        {experience.image && <span className="artifact-image-frame"><img src={experience.image} alt="" loading="lazy" decoding="async" /></span>}
        <div className="artifact-card-meta">
          {(showTitle || experience.subtitle) && <div className="artifact-card-title">
            {showTitle && <h3>{experience.name}</h3>}
            {experience.subtitle && <p className="artifact-subtitle">{experience.subtitle}</p>}
          </div>}
          {showMetadata && <div className={`artifact-card-topline ${showIndex ? "" : "artifact-card-topline-date-only"}`}>
            {showIndex && <span className="artifact-index">{String(index + 1).padStart(2, "0")}</span>}
            {showDate && <span className="artifact-date">{getDateRangeString(experience)}</span>}
          </div>}
        </div>
      </div>}
      <p>{experience.description_short}</p>
      {experience.description_long && <p className="artifact-detail">{experience.description_long}</p>}
      {Array.isArray(experience.bullet_point_description) && experience.bullet_point_description.length > 0 && (
        <ul className="artifact-bullets">
          {experience.bullet_point_description.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
      )}
    </article>
  );
}
