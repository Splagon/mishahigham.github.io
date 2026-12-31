export type FeatureNote = { label: string; text: string };

export default function FeatureNoteList({ notes }: { notes: FeatureNote[] }) {
  return <ol className="field-notes">{notes.map((note, index) => <li key={note.label}><span>{String(index + 1).padStart(2, "0")} / {note.label}</span><p>{note.text}</p></li>)}</ol>;
}
