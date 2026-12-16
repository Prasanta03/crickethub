import React, { useState } from 'react';

interface PlayerAvatarProps {
  src?: string;
  name: string;
  sizeClass?: string;
  borderClass?: string;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  src,
  name,
  sizeClass = 'w-10 h-10',
  borderClass = 'border border-light-outline-variant dark:border-dark-outline-variant',
}) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  if (!src || failed) {
    return (
      <span
        aria-label={name}
        className={`${sizeClass} ${borderClass} rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0 font-body text-label-md font-semibold select-none`}
      >
        {initials || 'CA'}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} ${borderClass} rounded-full object-cover shrink-0 bg-light-surface-subtle dark:bg-dark-surface-subtle`}
    />
  );
};
