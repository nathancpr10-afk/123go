/**
 * Icônes Où Manger « sculptées » : aplats, découpes transparentes et accent cuivré (--ic-accent).
 * Généré par scripts/gen_icons.py : modifier le dessin là-bas, pas ici.
 */
import { useId, type SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

interface Art {
  body?: string; soft?: string; shine?: string; top?: string; cutf?: string; accf?: string;
  line?: [string, number][]; cut?: [string, number][]; acc?: [string, number][];
}

const ACCENT = "var(--ic-accent, currentColor)";

function make(art: Art) {
  return function Icon({ size = 24, strokeWidth, ...rest }: IconProps) {
    const id = `ic${useId().replace(/[^\w-]/g, "")}`;
    const masked = art.cut || art.cutf;
    const mask = masked ? `url(#${id})` : undefined;
    // strokeWidth permet à un appelant d'affiner un contour (2,1 = épaisseur dessinée).
    const scale = strokeWidth ? Number(strokeWidth) / 2.1 : 1;
    return (
      <svg
        viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
        strokeLinecap="round" strokeLinejoin="round"
        aria-hidden={rest["aria-label"] ? undefined : true} {...rest}
      >
        {masked && (
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
            <rect width="24" height="24" fill="#fff" stroke="none" />
            {art.cutf && <path d={art.cutf} fill="#000" stroke="none" />}
            {art.cut?.map(([d, w]) => <path key={d} d={d} fill="none" stroke="#000" strokeWidth={w} />)}
          </mask>
        )}
        <g mask={mask}>
          {art.soft && <path d={art.soft} fill="currentColor" fillOpacity={0.22} stroke="none" />}
          {art.body && <path d={art.body} fill="currentColor" stroke="none" />}
          {art.line?.map(([d, w]) => <path key={d} d={d} strokeWidth={w * scale} />)}
          {art.shine && <path d={art.shine} fill="#fff" fillOpacity={0.2} stroke="none" />}
        </g>
        {art.top && <path d={art.top} fill="currentColor" stroke="none" />}
        {art.accf && <path d={art.accf} fill={ACCENT} stroke="none" />}
        {art.acc?.map(([d, w]) => <path key={d} d={d} fill="none" stroke={ACCENT} strokeWidth={w} />)}
      </svg>
    );
  };
}

export const AlertTriangle = make({"body": "M10.300 4a2 2 0 0 1 3.400 0l7.800 13.400a2 2 0 0 1-1.700 3H4.200a2 2 0 0 1-1.700-3z", "cut": [["M12 9v4.500", 3.4]], "cutf": "M10.3 16.8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0z", "acc": [["M12 9v4.500", 1.8]], "accf": "M11 16.8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z"});
export const Archive = make({"body": "M4.8 3.5h14.4a1.8 1.8 0 0 1 1.8 1.8v1.9a1.8 1.8 0 0 1 -1.8 1.8h-14.4a1.8 1.8 0 0 1 -1.8 -1.8v-1.9a1.8 1.8 0 0 1 1.8 -1.8zM4.500 10.500h15V18a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 18z", "cut": [["M9.500 14h5", 2.3]]});
export const ArrowLeft = make({"body": "M3 12 11 5.5c.9-.7 2-.1 1.8 1L12.4 10h7.1a2 2 0 0 1 0 4h-7.1l.4 3.500c.2 1.1-.9 1.700-1.800 1z", "shine": "M3 12 11 5.5c.9-.7 2-.1 1.8 1L12.4 10h7.1c1 0 1.8.9 2 2z"});
export const ArrowRight = make({"body": "M21 12 13 5.5c-.9-.7-2-.1-1.800 1L11.600 10H4.500a2 2 0 0 0 0 4h7.100l-.4 3.500c-.2 1.100.9 1.700 1.800 1z", "shine": "M21 12 13 5.500c-.9-.7-2-.1-1.800 1L11.600 10H4.500c-1 0-1.800.9-2 2z"});
export const ArrowUp = make({"body": "M12 3l6.500 8c.7.9.1 2-1 1.800L14 12.400v7.100a2 2 0 0 1-4 0v-7.100l-3.500.4c-1.100.2-1.700-.9-1-1.800z"});
export const Camera = make({"body": "M8 7l1.500-3h5L16 7h3a2.500 2.500 0 0 1 2.500 2.500v8A2.500 2.500 0 0 1 19 20H5a2.500 2.500 0 0 1-2.500-2.500v-8A2.500 2.500 0 0 1 5 7z", "cutf": "M7.5 13.3a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0z", "top": "M9.3 13.3a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0z", "accf": "M17.2 10a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0z"});
export const Check = make({"line": [["M4 12.800l5 5.200L20 6.500", 3.2]]});
export const CheckCircle2 = make({"body": "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z", "cut": [["M7.500 12.300l3 3L16.500 9", 2.5]]});
export const ChefHat = make({"body": "M7 15a4.500 4.500 0 0 1-.3-9 5.500 5.500 0 0 1 10.600 0A4.500 4.500 0 0 1 17 15v2H7zM8 18.4h8a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-8a1 1 0 0 1 -1 -1v-1a1 1 0 0 1 1 -1z", "cut": [["M9.500 11v5M12 10v6M14.500 11v5", 1.1]]});
export const ChevronDown = make({"line": [["M5 9l7 7 7-7", 3.2]]});
export const ChevronRight = make({"line": [["M9 5l7 7-7 7", 3.2]]});
export const CircleAlert = make({"body": "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z", "cut": [["M12 7v6", 3.4]], "cutf": "M10.3 16.8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0z", "acc": [["M12 7v6", 1.8]], "accf": "M11 16.8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z"});
export const Clock = make({"body": "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z", "cut": [["M12 6.500V12l3.800 2.300", 2.1]], "accf": "M10.8 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z"});
export const Compass = make({"body": "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z", "cut": [["M16.800 7.200 13.400 13.400 7.200 16.800 10.600 10.600z", 1.2]], "cutf": "M16.800 7.200 13.400 13.400 7.200 16.800 10.600 10.600z", "top": "M7.200 16.800 10.600 10.600 13.400 13.400z", "accf": "M16.800 7.200 13.400 13.400 10.600 10.600z"});
export const Copy = make({"body": "M12 9h6a3 3 0 0 1 3 3v6a3 3 0 0 1 -3 3h-6a3 3 0 0 1 -3 -3v-6a3 3 0 0 1 3 -3z", "line": [["M5.500 15A2.500 2.500 0 0 1 3 12.500v-7A2.500 2.500 0 0 1 5.500 3h7A2.500 2.500 0 0 1 15 5.500", 2.4]]});
export const Download = make({"line": [["M4 16v2.500A2.500 2.500 0 0 0 6.500 21h11a2.500 2.500 0 0 0 2.500-2.500V16", 2.8]], "acc": [["M12 3v11M7.500 10l4.500 4.500L16.500 10", 2.8]]});
export const ExternalLink = make({"line": [["M10 5H6.500A3.500 3.500 0 0 0 3 8.500v9A3.500 3.500 0 0 0 6.500 21h9a3.500 3.500 0 0 0 3.500-3.500V14", 2.6]], "acc": [["M14 3h7v7M21 3l-9.500 9.500", 2.6]]});
export const Eye = make({"body": "M1.800 12C4.500 7 8 4.800 12 4.800s7.500 2.200 10.200 7.200c-2.700 5-6.200 7.200-10.200 7.200S4.500 17 1.800 12z", "cutf": "M7.4 12a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0z", "top": "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z", "accf": "M10.6 12a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0z"});
export const EyeOff = make({"body": "M1.800 12C4.500 7 8 4.800 12 4.800s7.500 2.200 10.200 7.200c-2.700 5-6.200 7.200-10.200 7.200S4.500 17 1.800 12z", "cutf": "M7.4 12a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0z", "top": "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z", "cut": [["M4 4l16 16", 5]], "acc": [["M4 4l16 16", 2.6]]});
export const Flag = make({"line": [["M5.500 21.500v-18", 2.4]], "body": "M7 4c4-2 6.500 2 12.500 0v9.500c-6 2-8.500-2-12.500 0z", "accf": "M3.9 3.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0z"});
export const Heart = make({"line": [["M12 20.800c-5.200-3.400-9.200-6.900-9.200-11.300C2.800 6.600 4.900 4.400 7.600 4.400c1.800 0 3.400 1 4.400 2.500 1-1.500 2.600-2.500 4.400-2.500 2.700 0 4.800 2.200 4.800 5.100 0 4.400-4 7.900-9.200 11.300z", 2.2]]});
export const HelpCircle = make({"body": "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z", "cut": [["M9.200 9.400a2.900 2.900 0 1 1 4.200 2.600c-.9.500-1.400 1-1.400 2.100", 2.3]], "cutf": "M10.6 17.2a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0z"});
export const House = make({"body": "M3 11.200 12 3.500l9 7.700V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "cutf": "M10.6 13.5h2.8a1.6 1.6 0 0 1 1.6 1.6v5.8a1.6 1.6 0 0 1 -1.6 1.6h-2.8a1.6 1.6 0 0 1 -1.6 -1.6v-5.8a1.6 1.6 0 0 1 1.6 -1.6z", "accf": "M11.3 15h1.4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-1.4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1z", "shine": "M3 11.200 12 3.500l9 7.700z"});
export const ImageOff = make({"line": [["M6 5h9a3 3 0 0 1 3 3v9a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3z", 2.4]], "body": "M5.500 17.500 9.500 12l3 3.500 1.500-1.700 2.500 3.700zM11.6 9.5a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0z", "cut": [["M3 3l18 18", 5]], "acc": [["M3.500 3.500 20.500 20.500", 2.6]]});
export const ImagePlus = make({"line": [["M6 5h9a3 3 0 0 1 3 3v9a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3z", 2.4]], "body": "M5.500 17.500 9.500 12l3 3.500 1.500-1.700 2.500 3.700zM11.6 9.5a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0z", "cut": [["M19 2v6M16 5h6", 6]], "acc": [["M19 2v6M16 5h6", 2.8]]});
export const LayoutDashboard = make({"body": "M5.5 3h3.0a2.5 2.5 0 0 1 2.5 2.5v5.0a2.5 2.5 0 0 1 -2.5 2.5h-3.0a2.5 2.5 0 0 1 -2.5 -2.5v-5.0a2.5 2.5 0 0 1 2.5 -2.5zM15.5 3h3.0a2.5 2.5 0 0 1 2.5 2.5v1.0a2.5 2.5 0 0 1 -2.5 2.5h-3.0a2.5 2.5 0 0 1 -2.5 -2.5v-1.0a2.5 2.5 0 0 1 2.5 -2.5zM5.5 15h3.0a2.5 2.5 0 0 1 2.5 2.5v1.0a2.5 2.5 0 0 1 -2.5 2.5h-3.0a2.5 2.5 0 0 1 -2.5 -2.5v-1.0a2.5 2.5 0 0 1 2.5 -2.5z", "accf": "M15.5 11h3.0a2.5 2.5 0 0 1 2.5 2.5v5.0a2.5 2.5 0 0 1 -2.5 2.5h-3.0a2.5 2.5 0 0 1 -2.5 -2.5v-5.0a2.5 2.5 0 0 1 2.5 -2.5z"});
export const LifeBuoy = make({"line": [["M4.4 12a7.6 7.6 0 1 0 15.2 0a7.6 7.6 0 1 0 -15.2 0z", 4.4]], "acc": [["M5.700 5.700l2.800 2.8M15.500 15.500l2.800 2.800M18.300 5.700l-2.800 2.800M8.500 15.500l-2.800 2.800", 3]]});
export const List = make({"line": [["M9.500 6h11M9.500 12h11M9.500 18h11", 2.6]], "body": "M2.7 6a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM2.7 18a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z", "accf": "M2.7 12a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z"});
export const Loader2 = make({"line": [["M21 12a9 9 0 1 1-6.200-8.600", 2.8]]});
export const LocateFixed = make({"line": [["M5 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0z", 2.4], ["M12 2v3M12 19v3M2 12h3M19 12h3", 2.4]], "accf": "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z"});
export const Lock = make({"line": [["M8 11V8a4 4 0 0 1 8 0v3", 2.6]], "body": "M8.0 10h8.0a3.5 3.5 0 0 1 3.5 3.5v4.0a3.5 3.5 0 0 1 -3.5 3.5h-8.0a3.5 3.5 0 0 1 -3.5 -3.5v-4.0a3.5 3.5 0 0 1 3.5 -3.5z", "cutf": "M10.2 14.8a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0zM11.100 15h1.800v3h-1.800z", "accf": "M11.1 14.8a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0z"});
export const LogOut = make({"body": "M3.500 5a2 2 0 0 1 2-2H13v18H5.500a2 2 0 0 1-2-2z", "cutf": "M8.8 12a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z", "cut": [["M11.500 12H22", 5]], "acc": [["M12.500 12H21M17.500 8.500 21 12l-3.500 3.500", 2.6]]});
export const Mail = make({"body": "M5.5 5h13a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-13a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3z", "cut": [["M3 7.500 12 13.500l9-6", 2.1]]});
export const Map = make({"body": "M3 6.500 9 4l6 2.500L21 4v13.500L15 20l-6-2.500L3 20z", "shine": "M9 4l6 2.500V20l-6-2.500z", "cut": [["M5.500 14.500c3-1 3-4 6-4s3 2 6.500-1", 3]], "acc": [["M5.500 14.500c3-1 3-4 6-4s3 2 6.500-1", 1.6]]});
export const MapPin = make({"body": "M12 22c-4.600-4.200-7.500-8-7.500-12a7.500 7.500 0 0 1 15 0c0 4-2.900 7.800-7.500 12z", "cutf": "M8.6 10a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z", "accf": "M10.2 10a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0z", "shine": "M12 2.500A7.500 7.500 0 0 0 4.500 10c0 2.500 1.100 4.900 3 7.200z"});
export const Maximize2 = make({"line": [["M14 4h6v6M20 4l-5.500 5.500M10 20H4v-6M4 20l5.500-5.500", 2.6]]});
export const Megaphone = make({"body": "M3 10a2 2 0 0 1 2-2h3l9-4.500v17L8 16H5a2 2 0 0 1-2-2z", "line": [["M8 16l1.500 4.500", 2.8]], "acc": [["M20 9.500a4 4 0 0 1 0 5", 2.3]]});
export const Menu = make({"line": [["M4 6h16", 2.8], ["M4 12h16", 2.8], ["M4 18h11", 2.8]]});
export const MessageCircle = make({"body": "M12 3c5 0 9 3.800 9 8.500S17 20 12 20c-1.600 0-3.100-.4-4.400-1.100L2.800 20.800l1.500-4.600A8.200 8.200 0 0 1 3 11.500C3 6.800 7 3 12 3z", "cutf": "M6.75 11.5a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0zM10.75 11.5a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0zM14.75 11.5a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0z"});
export const MoreVertical = make({"body": "M9.7 5a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0zM9.7 19a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0z", "accf": "M9.7 12a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0z"});
export const Navigation = make({"body": "M21 3 14 21.200l-2.800-8.400L3 10z", "shine": "M21 3 11.200 12.800 3 10z"});
export const Pause = make({"body": "M7.6 4h1.0a1.6 1.6 0 0 1 1.6 1.6v12.8a1.6 1.6 0 0 1 -1.6 1.6h-1.0a1.6 1.6 0 0 1 -1.6 -1.6v-12.8a1.6 1.6 0 0 1 1.6 -1.6zM15.4 4h1.0a1.6 1.6 0 0 1 1.6 1.6v12.8a1.6 1.6 0 0 1 -1.6 1.6h-1.0a1.6 1.6 0 0 1 -1.6 -1.6v-12.8a1.6 1.6 0 0 1 1.6 -1.6z"});
export const Pencil = make({"body": "M3.500 20.500l1.200-4.700L15.800 4.700a2.300 2.300 0 0 1 3.300 0l.2.2a2.300 2.300 0 0 1 0 3.300L8.200 19.300z", "cut": [["M13.600 6.500l3.900 3.900", 1.5]], "accf": "M3.500 20.500l.8-3.100 2.3 2.300z"});
export const Plus = make({"line": [["M12 4.500v15M4.500 12h15", 3.6]]});
export const Power = make({"line": [["M7.500 6.200a8.200 8.200 0 1 0 9 0", 2.8]], "acc": [["M12 2.500v8.500", 3]]});
export const RotateCcw = make({"line": [["M5 9a7.800 7.800 0 1 1-.5 5", 2.8]], "accf": "M2.500 3.500 10.500 9.500 2.800 11.800z"});
export const Search = make({"soft": "M4.5 10.5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z", "line": [["M4.0 10.5a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0z", 2.6], ["M15.600 15.600 20.500 20.500", 3.6]]});
export const SearchX = make({"soft": "M4.5 10.5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z", "line": [["M4.0 10.5a6.5 6.5 0 1 0 13.0 0a6.5 6.5 0 1 0 -13.0 0z", 2.6], ["M15.600 15.600 20.500 20.500", 3.6]], "acc": [["M8.500 8.500l4 4M12.500 8.500l-4 4", 2.2]]});
export const Settings = make({"line": [["M6.6 12a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0 -10.8 0z", 3.8], ["M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400", 3.2]], "accf": "M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z"});
export const Share2 = make({"line": [["M7.500 11 16.500 6M7.500 13l9 5", 2]], "body": "M2.6 12a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0zM15 5.5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z", "accf": "M14.8 18.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0z"});
export const SlidersHorizontal = make({"line": [["M3 6h18M3 12h18M3 18h18", 2.4]], "body": "M12.1 6a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0zM13.1 18a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0z", "accf": "M5.1 12a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0z"});
export const Smartphone = make({"body": "M9.5 2h5.0a3.5 3.5 0 0 1 3.5 3.5v13.0a3.5 3.5 0 0 1 -3.5 3.5h-5.0a3.5 3.5 0 0 1 -3.5 -3.5v-13.0a3.5 3.5 0 0 1 3.5 -3.5z", "cut": [["M10.500 18.500h3", 1.9]], "shine": "M8 4h8L8 15z"});
export const Star = make({"line": [["M12 2.800c.5 0 .9.3 1.100.7l2.200 4.700 5.100.7c1 .1 1.400 1.300.7 2l-3.700 3.600.9 5.100c.2 1-.9 1.800-1.800 1.300L12 18.500l-4.500 2.400c-.9.500-2-.3-1.800-1.300l.9-5.100-3.700-3.600c-.7-.7-.3-1.900.7-2l5.100-.7 2.200-4.700c.2-.4.6-.7 1.100-.7z", 2]]});
export const Store = make({"body": "M4 3.500h16l1.500 5.500a3.1 3.1 0 0 1-6.200 0 3.3 3.3 0 0 1-6.600 0 3.1 3.1 0 0 1-6.200 0zM4.500 13.500c.9.4 2.100.4 3 0V16h9v-2.500c.9.4 2.100.4 3 0V21h-15z", "cut": [["M9 3v6M15 3v6", 1.3]], "accf": "M5.0 16.5h14.0a0.5 0.5 0 0 1 0.5 0.5v1.2000000000000002a0.5 0.5 0 0 1 -0.5 0.5h-14.0a0.5 0.5 0 0 1 -0.5 -0.5v-1.2000000000000002a0.5 0.5 0 0 1 0.5 -0.5z"});
export const Tag = make({"body": "M3.500 12.200V5A1.500 1.500 0 0 1 5 3.500h7.200l8.700 8.700a1.500 1.500 0 0 1 0 2.100l-6.600 6.600a1.500 1.500 0 0 1-2.1 0z", "cutf": "M5.999999999999999 8.2a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0z", "accf": "M7.199999999999999 8.2a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z"});
export const Trash2 = make({"body": "M5.500 8h13l-1 11.500a2 2 0 0 1-2 1.800h-7a2 2 0 0 1-2-1.800zM4.8 4.4h14.4a1.3 1.3 0 0 1 1.3 1.3v0.0a1.3 1.3 0 0 1 -1.3 1.3h-14.4a1.3 1.3 0 0 1 -1.3 -1.3v-0.0a1.3 1.3 0 0 1 1.3 -1.3zM10.2 2h3.6a1.2 1.2 0 0 1 1.2 1.2v0.8000000000000003a1.2 1.2 0 0 1 -1.2 1.2h-3.6a1.2 1.2 0 0 1 -1.2 -1.2v-0.8000000000000003a1.2 1.2 0 0 1 1.2 -1.2z", "cut": [["M10 11v7M14 11v7", 1.7]]});
export const UserRound = make({"body": "M7.3 7.5a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0 -9.4 0zM3.500 20.500c.4-4.700 4-7 8.500-7s8.100 2.300 8.500 7a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z", "shine": "M8.5 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z"});
export const UtensilsCrossed = make({"body": "M4 3.500c3.500 1 6.500 3.800 7.200 7.200L9 12.800C5.500 12 3.600 8 4 3.500z", "line": [["M10.500 11.500 19.500 20.500", 3], ["M14 10 4.500 20", 2.8], ["M15.500 3 12.800 6.800a3 3 0 0 0 4.400 4.200L21 8.500M18.500 5.500l-3 3.200", 1.9]]});
export const Wallet = make({"body": "M6.5 6.5h11.0a3.5 3.5 0 0 1 3.5 3.5v7.0a3.5 3.5 0 0 1 -3.5 3.5h-11.0a3.5 3.5 0 0 1 -3.5 -3.5v-7.0a3.5 3.5 0 0 1 3.5 -3.5z", "line": [["M5 6.500 15 3.500l1.500 3", 2.2]], "cut": [["M22 11h-7a2.500 2.500 0 0 0 0 5h7", 1.7]], "accf": "M14.2 13.5a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0z"});
export const WifiOff = make({"line": [["M2.500 9a15 15 0 0 1 19 0M6 13a10 10 0 0 1 12 0M9.500 16.500a5 5 0 0 1 5 0", 2.4]], "body": "M10.3 20a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0z", "cut": [["M3.500 3.500 20.500 20.500", 5]], "acc": [["M3.500 3.500 20.500 20.500", 2.6]]});
export const X = make({"line": [["M6 6l12 12M18 6 6 18", 2.8]]});
export const TriangleAlert = AlertTriangle;
