#!/usr/bin/env python3
"""Génère src/components/icons.tsx : jeu d'icônes Où Manger « sculptées », d'après la planche Canva du projet.

Chaque icône est faite de formes pleines (couleur du texte), de découpes transparentes, d'un accent
cuivré (--ic-accent) et d'un reflet léger : elle reste lisible en clair, en sombre et sur un bouton plein.
Lancer depuis la racine : python3 scripts/gen_icons.py
"""
import json


def C(x, y, r):
    return f"M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0z"


def R(x, y, w, h, r):
    return (f"M{x+r} {y}h{w-2*r}a{r} {r} 0 0 1 {r} {r}v{h-2*r}a{r} {r} 0 0 1 {-r} {r}"
            f"h{-(w-2*r)}a{r} {r} 0 0 1 {-r} {-r}v{-(h-2*r)}a{r} {r} 0 0 1 {r} {-r}z")


# body : aplat · line : traits [(tracé, largeur)] · cut / cutf : découpes (trait / aplat)
# acc / accf : accent cuivré (trait / aplat) · top : aplat par-dessus la découpe · shine : reflet · soft : aplat pâle
I = {}


def icon(name, **kw):
    I[name] = kw


icon("ArrowLeft", body="M3 12 11 5.5c.9-.7 2-.1 1.8 1L12.4 10h7.1a2 2 0 0 1 0 4h-7.1l.4 3.500c.2 1.1-.9 1.700-1.800 1z", shine="M3 12 11 5.5c.9-.7 2-.1 1.8 1L12.4 10h7.1c1 0 1.8.9 2 2z")
icon("ArrowRight", body="M21 12 13 5.5c-.9-.7-2-.1-1.800 1L11.600 10H4.500a2 2 0 0 0 0 4h7.100l-.4 3.500c-.2 1.100.9 1.700 1.800 1z", shine="M21 12 13 5.500c-.9-.7-2-.1-1.800 1L11.600 10H4.500c-1 0-1.800.9-2 2z")
icon("ArrowUp", body="M12 3l6.500 8c.7.9.1 2-1 1.800L14 12.400v7.100a2 2 0 0 1-4 0v-7.100l-3.500.4c-1.100.2-1.700-.9-1-1.800z")
icon("ChevronDown", line=[("M5 9l7 7 7-7", 3.2)])
icon("ChevronRight", line=[("M9 5l7 7-7 7", 3.2)])
icon("Menu", line=[("M4 6h16", 2.8), ("M4 12h16", 2.8), ("M4 18h11", 2.8)])
icon("Navigation", body="M21 3 14 21.200l-2.800-8.400L3 10z", shine="M21 3 11.200 12.800 3 10z")
icon("Compass", body=C(12, 12, 10), cut=[("M16.800 7.200 13.400 13.400 7.200 16.800 10.600 10.600z", 1.2)],
     cutf="M16.800 7.200 13.400 13.400 7.200 16.800 10.600 10.600z", top="M7.200 16.800 10.600 10.600 13.400 13.400z", accf="M16.800 7.200 13.400 13.400 10.600 10.600z")
icon("House", body="M3 11.200 12 3.500l9 7.700V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", cutf=R(9, 13.5, 6, 9, 1.6), accf=R(10.3, 15, 3.4, 6, 1), shine="M3 11.200 12 3.500l9 7.700z")
icon("Map", body="M3 6.500 9 4l6 2.500L21 4v13.500L15 20l-6-2.500L3 20z", shine="M9 4l6 2.500V20l-6-2.500z",
     cut=[("M5.500 14.500c3-1 3-4 6-4s3 2 6.500-1", 3)], acc=[("M5.500 14.500c3-1 3-4 6-4s3 2 6.500-1", 1.6)])
icon("MapPin", body="M12 22c-4.600-4.200-7.500-8-7.500-12a7.500 7.500 0 0 1 15 0c0 4-2.900 7.800-7.500 12z", cutf=C(12, 10, 3.4), accf=C(12, 10, 1.8), shine="M12 2.500A7.500 7.500 0 0 0 4.500 10c0 2.500 1.100 4.900 3 7.200z")
icon("LocateFixed", line=[(C(12, 12, 7), 2.4), ("M12 2v3M12 19v3M2 12h3M19 12h3", 2.4)], accf=C(12, 12, 3))
icon("List", line=[("M9.500 6h11M9.500 12h11M9.500 18h11", 2.6)], body=C(4.5, 6, 1.8) + C(4.5, 18, 1.8), accf=C(4.5, 12, 1.8))
icon("Search", soft=C(10.5, 10.5, 6), line=[(C(10.5, 10.5, 6.5), 2.6), ("M15.600 15.600 20.500 20.500", 3.6)])
icon("SearchX", soft=C(10.5, 10.5, 6), line=[(C(10.5, 10.5, 6.5), 2.6), ("M15.600 15.600 20.500 20.500", 3.6)], acc=[("M8.500 8.500l4 4M12.500 8.500l-4 4", 2.2)])
icon("SlidersHorizontal", line=[("M3 6h18M3 12h18M3 18h18", 2.4)], body=C(15, 6, 2.9) + C(16, 18, 2.9), accf=C(8, 12, 2.9))
# Cœur et étoile restent en contour : le remplissage (classe fill-*) marque l'état actif.
heart = "M12 20.800c-5.200-3.400-9.200-6.900-9.200-11.300C2.800 6.600 4.900 4.400 7.600 4.400c1.800 0 3.400 1 4.400 2.500 1-1.500 2.600-2.500 4.400-2.500 2.700 0 4.800 2.200 4.800 5.100 0 4.400-4 7.900-9.200 11.300z"
star = "M12 2.800c.5 0 .9.3 1.100.7l2.200 4.700 5.100.7c1 .1 1.400 1.300.7 2l-3.700 3.600.9 5.100c.2 1-.9 1.800-1.800 1.300L12 18.500l-4.500 2.400c-.9.500-2-.3-1.800-1.300l.9-5.100-3.700-3.600c-.7-.7-.3-1.900.7-2l5.100-.7 2.200-4.700c.2-.4.6-.7 1.100-.7z"
icon("Heart", line=[(heart, 2.2)])
icon("Star", line=[(star, 2)])
icon("Store", body="M4 3.500h16l1.500 5.500a3.1 3.1 0 0 1-6.200 0 3.3 3.3 0 0 1-6.600 0 3.1 3.1 0 0 1-6.200 0zM4.500 13.500c.9.4 2.100.4 3 0V16h9v-2.500c.9.4 2.100.4 3 0V21h-15z",
     cut=[("M9 3v6M15 3v6", 1.3)], accf=R(4.5, 16.5, 15, 2.2, 0.5))
icon("ChefHat", body="M7 15a4.500 4.500 0 0 1-.3-9 5.500 5.500 0 0 1 10.600 0A4.500 4.500 0 0 1 17 15v2H7z" + R(7, 18.4, 10, 3, 1),
     cut=[("M9.500 11v5M12 10v6M14.500 11v5", 1.1)])
icon("UtensilsCrossed", body="M4 3.500c3.500 1 6.500 3.800 7.200 7.200L9 12.800C5.500 12 3.600 8 4 3.500z",
     line=[("M10.500 11.500 19.500 20.500", 3), ("M14 10 4.500 20", 2.8), ("M15.500 3 12.800 6.800a3 3 0 0 0 4.400 4.200L21 8.500M18.500 5.500l-3 3.200", 1.9)])
icon("Tag", body="M3.500 12.200V5A1.500 1.500 0 0 1 5 3.500h7.200l8.700 8.700a1.500 1.500 0 0 1 0 2.100l-6.600 6.600a1.500 1.500 0 0 1-2.1 0z", cutf=C(8.2, 8.2, 2.2), accf=C(8.2, 8.2, 1))
icon("Clock", body=C(12, 12, 10), cut=[("M12 6.500V12l3.800 2.300", 2.1)], accf=C(12, 12, 1.2))
icon("Camera", body="M8 7l1.500-3h5L16 7h3a2.500 2.500 0 0 1 2.500 2.500v8A2.500 2.500 0 0 1 19 20H5a2.500 2.500 0 0 1-2.500-2.500v-8A2.500 2.500 0 0 1 5 7z",
     cutf=C(12, 13.3, 4.5), top=C(12, 13.3, 2.7), accf=C(18.3, 10, 1.1))
frame = [(R(3, 5, 15, 15, 3), 2.4)]
hills = "M5.500 17.500 9.500 12l3 3.500 1.500-1.700 2.500 3.700z" + C(13, 9.5, 1.4)
icon("ImagePlus", line=frame, body=hills, cut=[("M19 2v6M16 5h6", 6)], acc=[("M19 2v6M16 5h6", 2.8)])
icon("ImageOff", line=frame, body=hills, cut=[("M3 3l18 18", 5)], acc=[("M3.500 3.500 20.500 20.500", 2.6)])
icon("Maximize2", line=[("M14 4h6v6M20 4l-5.500 5.500M10 20H4v-6M4 20l5.500-5.500", 2.6)])
icon("Share2", line=[("M7.500 11 16.500 6M7.500 13l9 5", 2)], body=C(6, 12, 3.4) + C(18, 5.5, 3), accf=C(18, 18.5, 3.2))
eye = "M1.800 12C4.500 7 8 4.800 12 4.800s7.500 2.200 10.200 7.200c-2.700 5-6.200 7.200-10.200 7.200S4.500 17 1.800 12z"
icon("Eye", body=eye, cutf=C(12, 12, 4.6), top=C(12, 12, 3), accf=C(12, 12, 1.4))
icon("EyeOff", body=eye, cutf=C(12, 12, 4.6), top=C(12, 12, 3), cut=[("M4 4l16 16", 5)], acc=[("M4 4l16 16", 2.6)])
icon("Flag", line=[("M5.500 21.500v-18", 2.4)], body="M7 4c4-2 6.500 2 12.500 0v9.500c-6 2-8.500-2-12.500 0z", accf=C(5.5, 3.2, 1.6))
icon("MessageCircle", body="M12 3c5 0 9 3.800 9 8.500S17 20 12 20c-1.600 0-3.100-.4-4.400-1.100L2.800 20.800l1.500-4.600A8.200 8.200 0 0 1 3 11.500C3 6.800 7 3 12 3z",
     cutf=C(8, 11.5, 1.25) + C(12, 11.5, 1.25) + C(16, 11.5, 1.25))
icon("Megaphone", body="M3 10a2 2 0 0 1 2-2h3l9-4.500v17L8 16H5a2 2 0 0 1-2-2z", line=[("M8 16l1.500 4.500", 2.8)], acc=[("M20 9.500a4 4 0 0 1 0 5", 2.3)])
icon("Check", line=[("M4 12.800l5 5.200L20 6.500", 3.2)])
icon("CheckCircle2", body=C(12, 12, 10), cut=[("M7.500 12.300l3 3L16.500 9", 2.5)])
tri = "M10.300 4a2 2 0 0 1 3.400 0l7.800 13.400a2 2 0 0 1-1.700 3H4.200a2 2 0 0 1-1.700-3z"
icon("AlertTriangle", body=tri, cut=[("M12 9v4.500", 3.4)], cutf=C(12, 16.8, 1.7), acc=[("M12 9v4.500", 1.8)], accf=C(12, 16.8, 1))
icon("CircleAlert", body=C(12, 12, 10), cut=[("M12 7v6", 3.4)], cutf=C(12, 16.8, 1.7), acc=[("M12 7v6", 1.8)], accf=C(12, 16.8, 1))
icon("HelpCircle", body=C(12, 12, 10), cut=[("M9.200 9.400a2.900 2.900 0 1 1 4.200 2.600c-.9.500-1.400 1-1.400 2.100", 2.3)], cutf=C(12, 17.2, 1.4))
icon("Loader2", line=[("M21 12a9 9 0 1 1-6.200-8.600", 2.8)])
icon("WifiOff", line=[("M2.500 9a15 15 0 0 1 19 0M6 13a10 10 0 0 1 12 0M9.500 16.500a5 5 0 0 1 5 0", 2.4)], body=C(12, 20, 1.7),
     cut=[("M3.500 3.500 20.500 20.500", 5)], acc=[("M3.500 3.500 20.500 20.500", 2.6)])
icon("LifeBuoy", line=[(C(12, 12, 7.6), 4.4)], acc=[("M5.700 5.700l2.800 2.8M15.500 15.500l2.800 2.800M18.300 5.700l-2.800 2.800M8.500 15.500l-2.800 2.800", 3)])
icon("Mail", body=R(2.5, 5, 19, 14, 3), cut=[("M3 7.500 12 13.500l9-6", 2.1)])
icon("Lock", line=[("M8 11V8a4 4 0 0 1 8 0v3", 2.6)], body=R(4.5, 10, 15, 11, 3.5), cutf=C(12, 14.8, 1.8) + "M11.100 15h1.800v3h-1.800z", accf=C(12, 14.8, 0.9))
icon("UserRound", body=C(12, 7.5, 4.7) + "M3.500 20.500c.4-4.700 4-7 8.500-7s8.100 2.300 8.500 7a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z", shine=C(10.5, 6, 2))
icon("Settings", line=[(C(12, 12, 5.4), 3.8), ("M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400", 3.2)], accf=C(12, 12, 2))
icon("Wallet", body=R(3, 6.5, 18, 14, 3.5), line=[("M5 6.500 15 3.500l1.500 3", 2.2)], cut=[("M22 11h-7a2.500 2.500 0 0 0 0 5h7", 1.7)], accf=C(15.6, 13.5, 1.4))
icon("Power", line=[("M7.500 6.200a8.200 8.200 0 1 0 9 0", 2.8)], acc=[("M12 2.500v8.500", 3)])
icon("LogOut", body="M3.500 5a2 2 0 0 1 2-2H13v18H5.500a2 2 0 0 1-2-2z", cutf=C(10, 12, 1.2), cut=[("M11.500 12H22", 5)], acc=[("M12.500 12H21M17.500 8.500 21 12l-3.500 3.500", 2.6)])
icon("LayoutDashboard", body=R(3, 3, 8, 10, 2.5) + R(13, 3, 8, 6, 2.5) + R(3, 15, 8, 6, 2.5), accf=R(13, 11, 8, 10, 2.5))
icon("Smartphone", body=R(6, 2, 12, 20, 3.5), cut=[("M10.500 18.500h3", 1.9)], shine="M8 4h8L8 15z")
icon("Pencil", body="M3.500 20.500l1.200-4.700L15.800 4.700a2.300 2.300 0 0 1 3.300 0l.2.2a2.300 2.300 0 0 1 0 3.300L8.200 19.300z", cut=[("M13.600 6.500l3.900 3.900", 1.5)], accf="M3.500 20.500l.8-3.100 2.3 2.300z")
icon("Plus", line=[("M12 4.500v15M4.500 12h15", 3.6)])
icon("Pause", body=R(6, 4, 4.2, 16, 1.6) + R(13.8, 4, 4.2, 16, 1.6))
icon("Archive", body=R(3, 3.5, 18, 5.5, 1.8) + "M4.500 10.500h15V18a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 18z", cut=[("M9.500 14h5", 2.3)])
icon("Copy", body=R(9, 9, 12, 12, 3), line=[("M5.500 15A2.500 2.500 0 0 1 3 12.500v-7A2.500 2.500 0 0 1 5.500 3h7A2.500 2.500 0 0 1 15 5.500", 2.4)])
icon("Download", line=[("M4 16v2.500A2.500 2.500 0 0 0 6.500 21h11a2.500 2.500 0 0 0 2.500-2.500V16", 2.8)], acc=[("M12 3v11M7.500 10l4.500 4.500L16.500 10", 2.8)])
icon("ExternalLink", line=[("M10 5H6.500A3.500 3.500 0 0 0 3 8.500v9A3.500 3.500 0 0 0 6.500 21h9a3.500 3.500 0 0 0 3.500-3.500V14", 2.6)], acc=[("M14 3h7v7M21 3l-9.500 9.500", 2.6)])
icon("Trash2", body="M5.500 8h13l-1 11.500a2 2 0 0 1-2 1.800h-7a2 2 0 0 1-2-1.800z" + R(3.5, 4.4, 17, 2.6, 1.3) + R(9, 2, 6, 3.2, 1.2), cut=[("M10 11v7M14 11v7", 1.7)])
icon("RotateCcw", line=[("M5 9a7.800 7.800 0 1 1-.5 5", 2.8)], accf="M2.500 3.500 10.500 9.500 2.800 11.800z")
icon("MoreVertical", body=C(12, 5, 2.3) + C(12, 19, 2.3), accf=C(12, 12, 2.3))
icon("X", line=[("M6 6l12 12M18 6 6 18", 2.8)])

HEAD = '''/**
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
    const id = `ic${useId().replace(/[^\\w-]/g, "")}`;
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
'''

out = [HEAD]
for name, art in sorted(I.items()):
    out.append(f"export const {name} = make({json.dumps(art, ensure_ascii=False)});")
out.append("export const TriangleAlert = AlertTriangle;")
open("src/components/icons.tsx", "w").write("\n".join(out) + "\n")
print(len(I), "icônes")
