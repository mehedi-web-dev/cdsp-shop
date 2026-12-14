interface BrandLogoProps {
  showTagline?: boolean;
}

export function BrandLogo({ showTagline = false }: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 32 32"
        width={36}
        height={36}
        aria-hidden="true"
        className="h-9 w-9 shrink-0"
      >
        {/* Shopping bag handle */}
        <path
          d="M11 10V8.2C11 5.6 13.24 3.5 16 3.5C18.76 3.5 21 5.6 21 8.2V10"
          fill="none"
          stroke="#F97316"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Shopping bag body */}
        <rect
          x="4.5"
          y="9"
          width="23"
          height="19.5"
          rx="5.5"
          fill="#0F1E3D"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="0.75"
        />
        {/* Distinctive geometric letter C */}
        <path
          d="M19.4 14.9A4.8 4.8 0 1 0 19.4 22.6"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Vibrant orange accent dot */}
        <circle cx="20.4" cy="18.75" r="1.5" fill="#F97316" />
      </svg>

      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap text-base font-bold tracking-tight text-zinc-950 dark:text-white">
          CDSP Shop
        </span>
        {showTagline && (
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500 sm:block dark:text-zinc-400">
            Modern Essentials
          </span>
        )}
      </span>
    </span>
  );
}
