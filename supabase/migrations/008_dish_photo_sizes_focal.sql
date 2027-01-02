-- Dimensions mesurees a l'import (points par photo, alignees sur photo_paths)
-- et point focal choisi ou detecte pour la premiere photo.
-- Permettent au Masonry de reserver la vraie hauteur des images sans saut
-- visuel, et au recadrage d'eviter de couper le plat.
alter table public.dishes
  add column if not exists photo_sizes jsonb,
  add column if not exists photo_focal jsonb;
