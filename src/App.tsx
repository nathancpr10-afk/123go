import { useEffect, useRef } from "react";
import { WifiOff, Lock } from "./components/icons";
import { StoreProvider, useStore } from "./store/store";
import { migrateStorage } from "./lib/storage";
import { GeoProvider } from "./store/geo";
import { navigate, useRoute, useScrollRestoration } from "./lib/router";
import { Button, ErrorNotice, ToastProvider } from "./components/ui";
import { ClientShell } from "./components/ClientShell";
import { DishSheet } from "./components/DishSheet";
import { useOnline } from "./lib/pwa";
import Home from "./pages/client/Home";
import MapPage from "./pages/client/MapPage";
import VendorPage from "./pages/client/VendorPage";
import Favorites from "./pages/client/Favorites";
import Account from "./pages/client/Account";
import Help from "./pages/client/Help";
import { Login, Signup, CommerceSetup } from "./pages/auth/Auth";
import { ForgotPassword, NewPassword } from "./pages/auth/PasswordReset";
import { VendorShell } from "./pages/vendor/VendorShell";
import Dashboard from "./pages/vendor/Dashboard";
import Dishes from "./pages/vendor/Dishes";
import Storefront from "./pages/vendor/Storefront";
import Subscription from "./pages/vendor/Subscription";

migrateStorage();

function NetworkBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="status" className="relative inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-mango px-3 py-1.5 text-center text-[13px] font-semibold text-white">
      <WifiOff size={14} />Hors connexion : les dernières données enregistrées restent consultables.
    </div>
  );
}

function LoadErrorBanner() {
  const { loadError, refresh } = useStore();
  const online = useOnline();
  if (!loadError || !online) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center justify-center gap-2 bg-sand px-3 py-2 text-center text-[13px] font-semibold text-ink">
      Impossible de charger les plats pour le moment.
      <button type="button" onClick={() => void refresh()} className="min-h-11 rounded-full bg-brand px-4 font-bold text-white">Réessayer</button>
    </div>
  );
}

function Forbidden() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-[8px] border border-line bg-sand"><Lock size={22} /></div>
      <h1 className="font-display text-2xl font-bold">Espace réservé aux vendeurs</h1>
      <p className="mt-1.5 text-muted">Votre compte client n'a pas accès à cette page.</p>
      <Button className="mt-5" variant="dark" onClick={() => navigate("/", { replace: true })}>Retour aux plats</Button>
    </div>
  );
}

function NotFound() {
  return (
    <div className="anim-rise mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-display text-7xl font-extrabold text-brand" aria-hidden>404</p>
      <h1 className="font-display mt-3 text-3xl font-extrabold text-ink">Page introuvable</h1>
      <p className="mt-3 text-muted">Cette adresse n’existe pas ou la page a été retirée.</p>
      <Button className="mt-6" onClick={() => navigate("/", { replace: true })}>Retour aux plats</Button>
    </div>
  );
}

function VendorRoutes({ path }: { path: string }) {
  const { account, myVendor } = useStore();

  useEffect(() => {
    if (!account) navigate(`/connexion?next=${encodeURIComponent(path)}`, { replace: true });
    else if (account.role === "vendor" && !myVendor) navigate("/inscription/commerce", { replace: true });
  }, [account, myVendor, path]);

  if (!account) return null;
  if (account.role !== "vendor") return <Forbidden />;
  if (!myVendor) return null;

  const page = path === "/pro/plats" ? <Dishes /> : path === "/pro/boutique" || path === "/pro/vitrine" ? <Storefront /> : path === "/pro/abonnement" ? <Subscription /> : path === "/pro/compte" ? <Account /> : path === "/pro/aide" ? <Help /> : <Dashboard />;
  return <VendorShell>{page}</VendorShell>;
}

const PAGE_TITLES: Record<string, string> = {
  "/recherche": "Recherche", "/carte": "Carte", "/favoris": "Mes favoris", "/compte": "Mon profil", "/aide": "Aide et paramètres",
  "/connexion": "Connexion", "/mot-de-passe-oublie": "Mot de passe oublié", "/reinitialiser": "Nouveau mot de passe", "/inscription": "Créer un compte", "/inscription/commerce": "Créer ma boutique",
  "/pro": "Mes statistiques", "/pro/compte": "Mon profil", "/pro/aide": "Aide et paramètres", "/pro/plats": "Mes plats", "/pro/boutique": "Ma boutique", "/pro/vitrine": "Ma boutique", "/pro/abonnement": "Abonnement",
};

function Routes() {
  const { path } = useRoute();
  const { recovered, db, loading, account, myVendor } = useStore();
  useScrollRestoration(path);
  // Règle persistante : un vendeur qui rouvre la PWA retrouve son espace vendeur.
  // `clientMode` (sessionStorage) mémorise uniquement un passage volontaire côté client pendant la session en cours.
  const launched = useRef(false);
  useEffect(() => {
    if (loading || launched.current) return;
    launched.current = true;
    const h = window.location.hash;
    if (h && h !== "#" && h !== "#/") return;
    if (account?.role === "vendor" && !sessionStorage.getItem("ou-manger:clientMode")) {
      navigate(myVendor ? "/pro" : "/inscription/commerce", { replace: true });
    }
  }, [loading, account, myVendor]);
  // Titre de l'onglet et de l'historique adapté à la page affichée.
  const shop = path.startsWith("/vendeur/") ? db.vendors.find((v) => v.id === path.split("/")[2])?.name : undefined;
  useEffect(() => {
    const name = shop ?? PAGE_TITLES[path] ?? (path === "/" ? undefined : "Page introuvable");
    document.title = name ? `${name} · Où Manger` : "Où Manger — Bien manger, près de chez toi";
    const description = shop
      ? `Envie de bien manger chez ${shop} ? Découvre ses plats, son quartier et les avis des clients sur Où Manger.`
      : name
        ? `${name} sur Où Manger.`
        : "Faim ? Trouve un bon plat près de chez toi, lis les avis des clients, puis passe le chercher. Bien manger, sans se compliquer la vie.";
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [path, shop]);

  if (path === "/connexion") return <Login />;
  if (path === "/mot-de-passe-oublie") return <ForgotPassword />;
  if (path === "/reinitialiser") return <NewPassword />;
  if (path === "/inscription") return <Signup />;
  if (path === "/inscription/commerce") return <CommerceSetup />;
  if (path.startsWith("/pro")) return <VendorRoutes path={path} />;

  let page;
  if (path === "/favoris") page = <Favorites />;
  else if (path === "/compte") page = <Account />;
  else if (path === "/aide") page = <Help />;
  else if (path === "/carte") page = <MapPage />;
  else if (path.startsWith("/vendeur/")) page = <VendorPage key={path} id={path.split("/")[2]} />;
  else if (path === "/" || path === "/recherche") page = <Home />;
  else page = <NotFound />;

  return (
    <ClientShell>
      {recovered && <div className="mx-auto max-w-6xl px-4 pt-4"><ErrorNotice title="Données locales réinitialisées" text="Les données enregistrées sur cet appareil étaient illisibles. Les données par défaut ont été restaurées." /></div>}
      {page}
      <DishSheet />
    </ClientShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <GeoProvider>
          <NetworkBanner />
          <LoadErrorBanner />
          <Routes />
        </GeoProvider>
      </StoreProvider>
    </ToastProvider>
  );
}
