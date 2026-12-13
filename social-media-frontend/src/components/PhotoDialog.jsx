import { X } from 'lucide-react';
import './PhotoDialog.css';

export default function PhotoDialog({ dialogRef, src, alt }) {
  return <dialog ref={dialogRef} className="photo-overlay" aria-label={alt}
    onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current.close(); }}>
    <button className="btn btn-icon photo-close" type="button" aria-label="Close photo" onClick={() => dialogRef.current.close()}><X size={24} /></button>
    <img src={src} alt={alt} />
  </dialog>;
}
