import React, { useState } from 'react';

interface PlayerAvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PlayerAvatar({ name, src, size = 'sm' }: PlayerAvatarProps) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const sizeClass =
    size === 'lg' ? 'w-12 h-12 text-title-md' : size === 'md' ? 'w-10 h-10 text-label-md' : 'w-9 h-9 text-label-md';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 border border-outline-variant`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={`${sizeClass} rounded-full bg-primary-container text-on-primary-container border border-outline-variant inline-flex items-center justify-center font-body font-semibold shrink-0`}
    >
      {initials}
    </span>
  );
}
