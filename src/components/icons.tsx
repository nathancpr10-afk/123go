/**
 * Icônes 123go : dessin maison à deux tons (aplat teinté + trait épais et rond).
 * Généré par scripts/gen_icons.py : modifier le dessin là-bas, pas ici.
 */
import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

function make(soft: string | null, lines: string[]) {
  return function Icon({ size = 24, strokeWidth = 2.1, ...rest }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
        strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
        aria-hidden={rest["aria-label"] ? undefined : true} {...rest}
      >
        {soft && <path d={soft} fill="currentColor" fillOpacity={0.28} stroke="none" />}
        {lines.map((d) => <path key={d} d={d} />)}
      </svg>
    );
  };
}

export const AlertTriangle = make("M10.3 4.2 2.8 17.4a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z", ["M10.3 4.2 2.8 17.4a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z", "M12 9v4.500", "M12 17h.01"]);
export const ArrowLeft = make(null, ["M20 12H5", "M11 5.500 4.500 12l6.500 6.500"]);
export const ArrowRight = make(null, ["M4 12h15", "M13 5.500l6.500 6.500-6.500 6.500"]);
export const BadgeCheck = make(null, ["M12 2.5l2.4 1.9 3-.2.9 2.900 2.6 1.6-1 2.900 1 2.900-2.600 1.600-.9 2.900-3-.2L12 20.700l-2.400-1.900-3 .2-.9-2.900-2.600-1.600 1-2.900-1-2.900 2.600-1.600.9-2.900 3 .2z", "M8.500 11.800l2.400 2.400 4.600-4.600"]);
export const Camera = make("M8.5 13.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0z", ["M7.5 7h9a5 5 0 0 1 5 5v3.5a5 5 0 0 1 -5 5h-9a5 5 0 0 1 -5 -5v-3.5a5 5 0 0 1 5 -5z", "M8 7l1.500-3h5L16 7", "M8.5 13.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0z"]);
export const Check = make(null, ["M4.500 12.500l5 5L19.500 7"]);
export const CheckCircle2 = make("M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", "M8 12.300l2.700 2.700L16.200 9.500"]);
export const ChefHat = make("M7 14h10v6H7z", ["M7 20v-6.500A4.200 4.200 0 0 1 7.500 5.300a5 5 0 0 1 9 0 4.200 4.200 0 0 1 .5 8.200V20z", "M7 17h10"]);
export const ChevronDown = make(null, ["M6 9.500l6 6 6-6"]);
export const ChevronRight = make(null, ["M9.500 6l6 6-6 6"]);
export const CircleAlert = make("M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", "M12 7.500v5", "M12 16.300h.01"]);
export const Clock = make("M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", "M12 7v5.300l3.500 2"]);
export const Compass = make("M15.800 8.200l-2.200 5.400-5.400 2.200 2.200-5.400z", ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", "M15.800 8.200l-2.200 5.400-5.400 2.200 2.200-5.400z"]);
export const Copy = make("M13 9h4a4 4 0 0 1 4 4v4a4 4 0 0 1 -4 4h-4a4 4 0 0 1 -4 -4v-4a4 4 0 0 1 4 -4z", ["M13 9h4a4 4 0 0 1 4 4v4a4 4 0 0 1 -4 4h-4a4 4 0 0 1 -4 -4v-4a4 4 0 0 1 4 -4z", "M5.500 15A3 3 0 0 1 3 12V7a4 4 0 0 1 4-4h5a3 3 0 0 1 3 2.500"]);
export const Download = make("M4 16h16v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z", ["M12 3v11.500", "M7 10l5 5 5-5", "M4 17v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1"]);
export const ExternalLink = make("M7 7h6a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4h-6a4 4 0 0 1 -4 -4v-6a4 4 0 0 1 4 -4z", ["M11 5H7a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-4", "M14 3h7v7", "M21 3l-9 9"]);
export const Eye = make("M8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0z", ["M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z", "M8.8 12a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0z"]);
export const EyeOff = make(null, ["M4 4l16 16", "M9.500 5.900A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-2.400 3.200", "M6.200 7.500C3.800 9.300 2.500 12 2.500 12S6 18.500 12 18.500a9 9 0 0 0 3.800-.8", "M10 10a3 3 0 0 0 4 4"]);
export const Flag = make("M6 4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0z", ["M6 21V4.500c4-2 7 2 12 0v9c-5 2-8-2-12 0"]);
export const Heart = make(null, ["M12 20.5c-5-3.3-9-6.8-9-11.1C3 6.6 5.1 4.5 7.7 4.5c1.800 0 3.300 1 4.300 2.4 1-1.4 2.500-2.4 4.300-2.400 2.600 0 4.7 2.100 4.7 4.900 0 4.300-4 7.800-9 11.100z"]);
export const HelpCircle = make("M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", "M9.300 9.300a2.800 2.800 0 1 1 3.900 2.600c-.9.4-1.200 1-1.200 2", "M12 17.200h.01"]);
export const ImageOff = make(null, ["M3 3l18 18", "M9 4h8a4 4 0 0 1 4 4v8", "M17.500 20H7a4 4 0 0 1-4-4V8a4 4 0 0 1 1.200-2.800", "M4 18l5.500-5.500L14 17"]);
export const ImagePlus = make("M4 18l5.500-5.500 7 7.500H7z", ["M13 4H7a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-5", "M4 18l5.500-5.500L16.500 20", "M18 2.500v6", "M15 5.500h6"]);
export const LayoutDashboard = make("M4 13a8 8 0 0 1 16 0v5H4z", ["M3.500 18.500v-5a8.500 8.500 0 0 1 17 0v5", "M3.500 18.500h17", "M12 14.500l4-4", "M10.7 14.5a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0z"]);
export const LifeBuoy = make("M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z", "M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z", "M5.700 5.700l3.500 3.500", "M14.800 14.800l3.500 3.500", "M18.300 5.700l-3.500 3.500", "M9.200 14.800l-3.500 3.500"]);
export const Loader2 = make(null, ["M21 12a9 9 0 1 1-6.200-8.600"]);
export const LocateFixed = make("M5 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0z", ["M5 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0z", "M9.7 12a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0z", "M12 2v3", "M12 19v3", "M2 12h3", "M19 12h3"]);
export const Lock = make("M8 10h8a4 4 0 0 1 4 4v3a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4v-3a4 4 0 0 1 4 -4z", ["M8 10h8a4 4 0 0 1 4 4v3a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4v-3a4 4 0 0 1 4 -4z", "M8 10V7.500a4 4 0 0 1 8 0V10", "M12 14.500v2"]);
export const LogOut = make("M4 6a3 3 0 0 1 3-3h4v18H7a3 3 0 0 1-3-3z", ["M11 3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h4", "M9.500 12H21", "M16.500 7.500 21 12l-4.500 4.500"]);
export const Mail = make("M7 5h10a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-6a4 4 0 0 1 4 -4z", ["M7 5h10a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-6a4 4 0 0 1 4 -4z", "M4 8l8 5.500L20 8"]);
export const Map = make("M9 4l6 2.500v13.500L9 17.500z", ["M3 6.500 9 4l6 2.500L21 4v13.500L15 20l-6-2.500L3 20z", "M9 4v13.500", "M15 6.500V20"]);
export const MapPin = make("M12 21.500c-4.300-4-7-7.500-7-11.200a7 7 0 0 1 14 0c0 3.700-2.700 7.200-7 11.200z", ["M12 21.500c-4.300-4-7-7.500-7-11.200a7 7 0 0 1 14 0c0 3.700-2.700 7.200-7 11.200z", "M9.5 10a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0z"]);
export const Maximize2 = make(null, ["M14 4h6v6", "M20 4l-6 6", "M10 20H4v-6", "M4 20l6-6"]);
export const Menu = make(null, ["M4 7h16", "M4 12h11", "M4 17h16"]);
export const MessageCircle = make("M12 3.500a8.500 8.500 0 1 1-4.300 15.800L3 20.500l1.300-4.500A8.500 8.500 0 0 1 12 3.500z", ["M12 3.500a8.500 8.500 0 1 1-4.300 15.800L3 20.500l1.300-4.500A8.500 8.500 0 0 1 12 3.500z", "M8.500 12h.01", "M12 12h.01", "M15.500 12h.01"]);
export const MoreVertical = make(null, ["M12 5h.01", "M12 12h.01", "M12 19h.01"]);
export const Navigation = make("M20.500 3.500 13.500 21l-2.300-8.200L3 10.500z", ["M20.500 3.500 13.500 21l-2.300-8.200L3 10.500z"]);
export const Pencil = make("M4 20l1-4.500L15.500 5l3.500 3.500L8.500 19z", ["M4 20l1-4.500L15.500 5a2.500 2.500 0 0 1 3.500 3.500L8.500 19z", "M13.500 7l3.500 3.500"]);
export const Plus = make(null, ["M12 5v14", "M5 12h14"]);
export const Power = make("M4 13a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z", ["M12 3v8", "M7 5.800a8.500 8.500 0 1 0 10 0"]);
export const RotateCcw = make(null, ["M4 4.500V10h5.500", "M4.500 10A8 8 0 1 1 4 13"]);
export const Search = make("M4.0 10.5a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0z", ["M4.0 10.5a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0z", "M15.500 15.500 21 21"]);
export const SearchX = make("M4.0 10.5a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0z", ["M4.0 10.5a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0z", "M15.500 15.500 21 21", "M8.500 8.500l4 4", "M12.500 8.500l-4 4"]);
export const Settings = make(null, ["M4 7h9", "M18 7h2", "M4 17h2", "M11 17h9", "M13.0 7a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0z", "M6.0 17a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0z"]);
export const Share2 = make("M8 11h8a4 4 0 0 1 4 4v2a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4v-2a4 4 0 0 1 4 -4z", ["M12 15V3.500", "M7.500 8 12 3.500 16.500 8", "M7 11.500a3 3 0 0 0-3 3V17a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-2.500a3 3 0 0 0-3-3"]);
export const SlidersHorizontal = make("M3.500 5h17l-6.500 7.500V19l-4 2v-8.500z", ["M3.500 5h17l-6.500 7.500V19l-4 2v-8.500z"]);
export const Smartphone = make("M10 2.5h4a4 4 0 0 1 4 4v11a4 4 0 0 1 -4 4h-4a4 4 0 0 1 -4 -4v-11a4 4 0 0 1 4 -4z", ["M10 2.5h4a4 4 0 0 1 4 4v11a4 4 0 0 1 -4 4h-4a4 4 0 0 1 -4 -4v-11a4 4 0 0 1 4 -4z", "M10.500 18h3"]);
export const Star = make(null, ["M12 2.8c.5 0 .8.3 1 .7l2.3 4.8 5.1.7c1 .2 1.3 1.3.6 2l-3.7 3.6.9 5.100c.2 1-.8 1.700-1.700 1.200L12 18.500l-4.500 2.400c-.9.500-1.9-.2-1.700-1.200l.9-5.100L3 11c-.7-.7-.3-1.800.6-2l5.100-.7L11 3.500c.2-.4.5-.7 1-.7z"]);
export const Store = make("M5 11h14v9H5z", ["M4 4h16l1 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z", "M5 12v6a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6", "M10 21v-4a2 2 0 0 1 4 0v4"]);
export const Tag = make("M3.500 11.500V5a1.500 1.500 0 0 1 1.500-1.500h6.500l9 9-8 8z", ["M3.500 11.500V5a1.500 1.500 0 0 1 1.500-1.500h6.500l9 9-8 8z", "M8 8h.01"]);
export const Trash2 = make("M6 8h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z", ["M4 7h16", "M9 7V4.500h6V7", "M6 7.500l1 11.500a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-11.500", "M10 11v6", "M14 11v6"]);
export const TriangleAlert = make("M10.3 4.2 2.8 17.4a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z", ["M10.3 4.2 2.8 17.4a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z", "M12 9v4.500", "M12 17h.01"]);
export const UserRound = make("M7.5 8a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0z", ["M7.5 8a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0z", "M4 21c.5-4.500 4-6.500 8-6.500s7.500 2 8 6.500"]);
export const UtensilsCrossed = make("M3 12h18a9 9 0 0 1-18 0z", ["M3 12.500h18a9 8.500 0 0 1-18 0z", "M8 9c-1.500-2 1.500-3 0-5.500", "M12.500 9c-1.500-2 1.500-3 0-5.500", "M17 9c-1.500-2 1.500-3 0-5.500"]);
export const Wallet = make("M7 6h10a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-6a4 4 0 0 1 4 -4z", ["M7 6h10a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-6a4 4 0 0 1 4 -4z", "M5 6l10-3 1.500 3", "M15.500 13h.01", "M21 10.500h-6a2.500 2.500 0 0 0 0 5h6"]);
export const WifiOff = make(null, ["M3 3l18 18", "M2.500 9a15 15 0 0 1 4-2.500", "M10.500 5.100A15 15 0 0 1 21.500 9", "M6 13a10 10 0 0 1 4-2.300", "M15 11.200A10 10 0 0 1 18 13", "M9.500 16.500a5 5 0 0 1 5 0", "M12 20h.01"]);
export const X = make(null, ["M6 6l12 12", "M18 6 6 18"]);
