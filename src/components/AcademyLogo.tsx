import { useState } from 'react';
import { Monitor } from 'lucide-react';
import { AcademyBrand } from '../types/typing';

interface AcademyLogoProps {
  size?: number;
  className?: string;
}

export function AcademyLogo({ size = 40, className = '' }: AcademyLogoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 rounded-full overflow-hidden bg-[#F5F5F0] ring-1 ring-[#123B5D]/20 dark:ring-white/20 flex items-center justify-center ${className}`}
    >
      {!failed ? (
        <img
          src={AcademyBrand.logoPath}
          alt={AcademyBrand.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-[50%_51%] scale-[1.09] select-none pointer-events-none"
        />
      ) : (
        <div className="w-full h-full bg-[#123B5D] text-white flex items-center justify-center">
          <Monitor className="w-1/2 h-1/2" />
        </div>
      )}
    </div>
  );
}
