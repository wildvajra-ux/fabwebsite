'use client';

import { useState } from 'react';
import Image from 'next/image';

interface RoyalPortraitProps {
  src: string;
  alt: string;
}

export function RoyalPortrait({ src, alt }: RoyalPortraitProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-2xl border-2 border-amber-400/60 bg-[#3E261B] shadow-xl">
      {!imgError ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="(max-width: 768px) 90vw, 340px"
          onError={() => setImgError(true)}
          className="object-cover object-top"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <span className="text-4xl text-amber-300" aria-hidden="true">
            ♛
          </span>
          <p className="mt-3 font-[family-name:var(--font-oswald)] text-lg font-bold uppercase tracking-wide text-amber-200">
            His Majesty The King
          </p>
          <p className="mt-1 text-xs text-amber-100/75">
            Place photo at public/his-majesty-order-of-merit.jpg
          </p>
        </div>
      )}
    </div>
  );
}
