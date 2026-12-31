import { useEffect, useRef, useState } from "react";
import type { Artwork } from "../data/artworks";
import "./ArtGallery.css";

function ArtworkTags({ tags = [] }: { tags?: string[] }) {
  if (!tags.length) return null;
  return <span className="artwork-tags">{tags.map((tag) => <span className="artwork-tag" key={tag}>{tag}</span>)}</span>;
}

export default function ArtGallery({ artworks }: { artworks: Artwork[] }) {
  const [selected, setSelected] = useState<Artwork | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selected && dialog && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus({ preventScroll: true });
    }
  }, [selected]);

  function closeArtwork() {
    setSelected(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  }

  if (!artworks.length) return <p className="art-gallery-empty">No pieces have been added yet.</p>;

  return <div className="art-gallery">
    {artworks.map((artwork) => <button className="artwork-card" key={artwork.id} type="button" aria-label={`View ${artwork.title}`} onClick={(event) => { triggerRef.current = event.currentTarget; setSelected(artwork); }}>
      <span className="artwork-preview"><img src={artwork.preview} alt="" loading="lazy" decoding="async" /></span>
      <span className="artwork-copy"><span className="artwork-title">{artwork.title}</span>{artwork.subtitle && <span className="artwork-subtitle">{artwork.subtitle}</span>}<ArtworkTags tags={artwork.tags} /></span>
    </button>)}
    {selected && <dialog className="artwork-dialog" ref={dialogRef} aria-labelledby="artwork-dialog-title" onCancel={(event) => { event.preventDefault(); closeArtwork(); }} onClick={(event) => { if (event.target === event.currentTarget) closeArtwork(); }}>
      <article className="artwork-detail">
        <header className="artwork-detail-heading"><div className="artwork-detail-copy"><h2 id="artwork-dialog-title">{selected.title}</h2>{selected.subtitle && <p className="artwork-detail-subtitle">{selected.subtitle}</p>}<ArtworkTags tags={selected.tags} /></div><button className="artwork-close" ref={closeButtonRef} type="button" onClick={closeArtwork} aria-label="Close artwork">×</button></header>
        <div className="artwork-full-image"><img src={selected.fullImage ?? selected.preview} alt={selected.title} decoding="async" /></div>
        <p className="artwork-description">{selected.description}</p>
      </article>
    </dialog>}
  </div>;
}
