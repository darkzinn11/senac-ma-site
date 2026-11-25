import React, { useEffect, useRef, useState } from 'react';

export default function GalleryLightbox({ gallery, onClose }) {
  const [index, setIndex] = useState(gallery.index);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const images = gallery.images;
  const current = images[index];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
      if (event.key === 'ArrowLeft' && images.length > 1) { event.preventDefault(); setIndex(value => (value - 1 + images.length) % images.length); }
      if (event.key === 'ArrowRight' && images.length > 1) { event.preventDefault(); setIndex(value => (value + 1) % images.length); }
      if (event.key === 'Tab') {
        const controls = [...(dialogRef.current?.querySelectorAll('button:not(:disabled)') || [])];
        if (!controls.length) return;
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      gallery.trigger?.focus();
    };
  }, [gallery, images.length, onClose]);

  if (!current) return null;
  const change = direction => setIndex(value => (value + direction + images.length) % images.length);
  const caption = current.caption || current.alt;

  return <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Galeria de fotos" ref={dialogRef} tabIndex={-1}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <button ref={closeRef} className="gallery-lightbox-close" type="button" aria-label="Fechar galeria" onClick={onClose}>×</button>
    {images.length > 1 && <button className="gallery-lightbox-nav gallery-lightbox-prev" type="button" aria-label="Foto anterior" onClick={() => change(-1)}>‹</button>}
    <figure className="gallery-lightbox-content">
      <img src={current.src} alt={current.alt} />
      <figcaption>{caption && <span>{caption}</span>}<small>{index + 1} de {images.length}</small></figcaption>
    </figure>
    {images.length > 1 && <button className="gallery-lightbox-nav gallery-lightbox-next" type="button" aria-label="Próxima foto" onClick={() => change(1)}>›</button>}
  </div>;
}
