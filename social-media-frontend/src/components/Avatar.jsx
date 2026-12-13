import { useState } from 'react';
import { uploadUrl } from '../api/client';
import './Avatar.css';

export default function Avatar({ user, size = 42 }) {
  const [failedUrl, setFailedUrl] = useState('');
  const url = uploadUrl(user?.avatar);
  const initials = user?.name?.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  const tone = (user?.name || '').charCodeAt(0) % 4 || 0;
  return (
    <span className={`avatar avatar-${tone}`} style={{ width: size, height: size, fontSize: size * 0.33 }} aria-hidden="true">
      {url && url !== failedUrl ? <img src={url} alt="" onError={() => setFailedUrl(url)} /> : initials || '?'}
    </span>
  );
}
