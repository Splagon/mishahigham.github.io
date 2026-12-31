export type SkyCreditDetails = { label: string; observedAt: string | null };

export default function SkyCredit({ label, observedAt }: SkyCreditDetails) {
  const observedDate = observedAt ? new Date(observedAt) : null;
  return <details className="sky-credit"><summary>Manchester sky · {label}</summary><div className="sky-credit-content">
    {observedDate && <p><time dateTime={observedDate.toISOString()}>{observedDate.toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })}</time> · Manchester</p>}
    <p>Above-horizon stars and galaxies. North up, east left. Galaxy shapes are enlarged symbols. Daylight and cloud visibility are not simulated.</p>
    <p>Sky positions via <a href="https://spacecatalog.org/api" target="_blank" rel="noreferrer">SpaceCatalog</a>. Star data: <a href="https://codeberg.org/astronexus/hyg" target="_blank" rel="noreferrer">HYG Database v4.1, Astronexus</a>. Projected star data and starfield: <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="license noreferrer">CC BY-SA 4.0</a>.</p>
    <p>Constellation figures adapted from <a href="https://github.com/Stellarium/stellarium-skycultures/tree/master/western" target="_blank" rel="noreferrer">Stellarium’s western sky culture</a>, Stellarium team, CC BY-SA.</p>
    <p>Galaxy data: <a href="https://github.com/mattiaverga/OpenNGC" target="_blank" rel="noreferrer">OpenNGC, Mattia Verga</a>, via SpaceCatalog, CC BY-SA 4.0.</p>
  </div></details>;
}
