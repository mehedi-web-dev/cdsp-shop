import type { Product } from "@/types/shop";

interface ProductVisualProps {
  type: Product["visualType"];
  accentColor: string;
  className?: string;
}

export function ProductVisual({
  type,
  accentColor,
  className = "h-36 w-44 transition-transform duration-300 group-hover:scale-105",
}: ProductVisualProps) {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" className={className}>
      <circle cx="80" cy="60" r="46" fill={accentColor} fillOpacity="0.1" />
      {type === "headphones" && (
        <g>
          <path
            d="M46 68v-8a34 34 0 0 1 68 0v8"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="38" y="62" width="16" height="30" rx="8" fill={accentColor} />
          <rect x="106" y="62" width="16" height="30" rx="8" fill={accentColor} />
        </g>
      )}
      {type === "watch" && (
        <g>
          <rect
            x="68"
            y="16"
            width="24"
            height="22"
            rx="4"
            fill="currentColor"
            fillOpacity="0.25"
          />
          <rect
            x="68"
            y="82"
            width="24"
            height="22"
            rx="4"
            fill="currentColor"
            fillOpacity="0.25"
          />
          <circle
            cx="80"
            cy="60"
            r="26"
            fill={accentColor}
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M80 46v14l10 6"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
      {type === "lamp" && (
        <g>
          <path d="M56 36h48l10 26H46z" fill={accentColor} />
          <path
            d="M80 62v34"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="58" y="96" width="44" height="8" rx="4" fill="currentColor" />
        </g>
      )}
      {type === "backpack" && (
        <g>
          <path
            d="M64 28a16 16 0 0 1 32 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          />
          <rect x="48" y="30" width="64" height="68" rx="16" fill={accentColor} />
          <rect
            x="58"
            y="60"
            width="44"
            height="26"
            rx="8"
            fill="#ffffff"
            fillOpacity="0.2"
          />
        </g>
      )}
      {type === "keyboard" && (
        <g>
          <rect x="26" y="42" width="108" height="40" rx="8" fill={accentColor} />
          <rect
            x="34"
            y="50"
            width="14"
            height="8"
            rx="2"
            fill="#ffffff"
            fillOpacity="0.8"
          />
          <rect
            x="52"
            y="50"
            width="14"
            height="8"
            rx="2"
            fill="#ffffff"
            fillOpacity="0.8"
          />
          <rect
            x="70"
            y="50"
            width="14"
            height="8"
            rx="2"
            fill="#ffffff"
            fillOpacity="0.8"
          />
          <rect
            x="88"
            y="50"
            width="14"
            height="8"
            rx="2"
            fill="#ffffff"
            fillOpacity="0.8"
          />
          <rect
            x="106"
            y="50"
            width="20"
            height="8"
            rx="2"
            fill="#ffffff"
            fillOpacity="0.8"
          />
          <rect
            x="48"
            y="64"
            width="64"
            height="8"
            rx="2"
            fill="#ffffff"
            fillOpacity="0.85"
          />
        </g>
      )}
      {type === "mug" && (
        <g>
          <path
            d="M54 38h44v42a14 14 0 0 1-14 14H68a14 14 0 0 1-14-14z"
            fill={accentColor}
          />
          <path
            d="M98 48h10a10 10 0 0 1 0 20H98"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
          />
          <rect
            x="46"
            y="96"
            width="60"
            height="6"
            rx="3"
            fill="currentColor"
            fillOpacity="0.25"
          />
        </g>
      )}
      {type === "sneakers" && (
        <g>
          <path
            d="M36 74c8-18 22-28 38-28l18 16 26 4c8 2 10 12 4 16H36z"
            fill={accentColor}
          />
          <rect x="34" y="80" width="92" height="10" rx="5" fill="currentColor" />
        </g>
      )}
      {type === "speaker" && (
        <g>
          <rect x="54" y="24" width="52" height="72" rx="22" fill={accentColor} />
          <circle cx="80" cy="48" r="10" fill="#ffffff" fillOpacity="0.25" />
          <circle cx="80" cy="74" r="14" fill="#ffffff" fillOpacity="0.25" />
        </g>
      )}
      {type === "jacket" && (
        <g>
          <path
            d="M56 26h48l18 24-12 10-10-12v48H60V48L50 60 38 50z"
            fill={accentColor}
          />
          <path
            d="M80 26v70"
            stroke="#ffffff"
            strokeOpacity="0.4"
            strokeWidth="2"
          />
        </g>
      )}
      {type === "sunglasses" && (
        <g>
          <rect x="30" y="46" width="42" height="28" rx="10" fill={accentColor} />
          <rect x="88" y="46" width="42" height="28" rx="10" fill={accentColor} />
          <path
            d="M72 56h16"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}
      {type === "bottle" && (
        <g>
          <rect x="70" y="18" width="20" height="12" rx="3" fill="currentColor" />
          <rect x="60" y="30" width="40" height="70" rx="12" fill={accentColor} />
          <rect
            x="60"
            y="54"
            width="40"
            height="12"
            fill="#ffffff"
            fillOpacity="0.18"
          />
        </g>
      )}
      {type === "stand" && (
        <g>
          <path
            d="M40 40l52 20-8 26H38z"
            fill={accentColor}
            fillOpacity="0.25"
          />
          <path
            d="M42 42l54 20M78 60l18 32H54"
            fill="none"
            stroke={accentColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}
