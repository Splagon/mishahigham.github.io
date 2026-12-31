import type { ReactNode } from "react";

type PlanetArticleProps = { children: ReactNode };
type PlanetSectionProps = { children: ReactNode; title?: string };

export function PlanetArticle({ children }: PlanetArticleProps) {
  return <div className="planet-article">{children}</div>;
}

export function PlanetSection({ children, title }: PlanetSectionProps) {
  return (
    <section className="planet-section">
      {title && <h3 className="section-heading">{title}</h3>}
      {children}
    </section>
  );
}
