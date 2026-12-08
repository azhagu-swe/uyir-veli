import React from 'react';
import type { ThinaiId } from '../../types/index.ts';

interface ThinaiIllustrationProps {
  thinai: ThinaiId;
  className?: string;
}

export const ThinaiIllustration: React.FC<ThinaiIllustrationProps> = ({
  thinai,
  className = 'w-12 h-12',
}) => {
  switch (thinai) {
    case 'Kurinji':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect width="64" height="64" rx="12" fill="#ECFDF5" />
          <path
            d="M8 48L24 22L36 40L44 28L56 48H8Z"
            fill="#1B5E20"
            fillOpacity="0.16"
            stroke="#1B5E20"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Bamboo culms (Veral Veli) */}
          <path
            d="M44 48V18M49 48V22M44 36L40 32M44 27L48 24M49 32L53 29"
            stroke="#1B5E20"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="19" cy="17" r="4" fill="#B45309" fillOpacity="0.35" />
        </svg>
      );
    case 'Mullai':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect width="64" height="64" rx="12" fill="#FEF3C7" fillOpacity="0.55" />
          {/* Rolling red-soil hills */}
          <path
            d="M6 48C14 38 26 38 36 44C44 48 52 44 58 48H6Z"
            fill="#A0522D"
            fillOpacity="0.22"
            stroke="#A0522D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Woodland canopy & thorny hedge */}
          <circle
            cx="24"
            cy="26"
            r="10"
            fill="#1B5E20"
            fillOpacity="0.16"
            stroke="#1B5E20"
            strokeWidth="2"
          />
          <path
            d="M24 36V44M42 29C42 24.5 45.5 21 50 21C50 25.5 46.5 29 42 29ZM42 29V45"
            stroke="#1B5E20"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Marutham':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect width="64" height="64" rx="12" fill="#ECFDF5" />
          {/* Paddy bund terraces & irrigation canal */}
          <path
            d="M8 38H56M10 46H54"
            stroke="#1B5E20"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M8 38L16 46H48L56 38"
            fill="#1B5E20"
            fillOpacity="0.12"
          />
          {/* Sprouting paddy stalks & medicinal border */}
          <path
            d="M20 38V22M20 26L15 21M20 29L25 24M32 38V19M32 24L27 19M32 28L37 23M44 38V22M44 26L39 21M44 29L49 24"
            stroke="#1B5E20"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Neithal':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect width="64" height="64" rx="12" fill="#EFF6FF" />
          {/* Coastal waves */}
          <path
            d="M8 46C13 43 18 43 23 46C28 49 33 49 38 46C43 43 48 43 56 46"
            stroke="#0369A1"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 52C17 49.5 22 49.5 27 52C32 54.5 37 54.5 42 52C47 49.5 50 49.5 54 51"
            stroke="#0369A1"
            strokeWidth="1.75"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
          {/* Palmyra palm silhouette */}
          <path
            d="M32 45V24M32 24L20 20M32 24L22 29M32 24L32 13M32 24L44 20M32 24L42 29"
            stroke="#1B5E20"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'Paalai':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect width="64" height="64" rx="12" fill="#FEF3C7" fillOpacity="0.65" />
          {/* Arid sun */}
          <circle
            cx="47"
            cy="18"
            r="6"
            fill="#B45309"
            fillOpacity="0.25"
            stroke="#B45309"
            strokeWidth="2"
          />
          {/* Dryland ground */}
          <path
            d="M8 48H56"
            stroke="#A0522D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Euphorbia / Cactus succulent */}
          <path
            d="M28 48V20C28 18 30 18 30 20V48M28 36H21C19.5 36 19 34.5 19 33V26M30 32H37C38.5 32 39 30.5 39 29V24"
            stroke="#1B5E20"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
