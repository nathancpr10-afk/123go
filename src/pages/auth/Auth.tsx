import { useEffect, useState } from "react";
import { VENDOR_WELCOME } from "../../lib/config";
import { ArrowLeft, Eye, EyeOff, Store, UtensilsCrossed, ChevronRight } from "../../components/icons";
import { useStore } from "../../store/store";
import { Link, navigate, useRoute } from "../../lib/router";
import { Button, Field, Logo, TextInput } from "../../components/ui";
import { CommerceForm } from "../../components/CommerceForm";
import { DEMO_ACCOUNT } from "../../data/seed";
import type { Role } from "../../lib/types";
import { useToast } from "../../components/ui";

function Shell({ children, back }: { children: React.ReactNode; back?: () => void }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-10 pt-5 anim-rise">
      <div className="mb-8 flex items-center justify-between">
        {back ? (
          <button onClick={back} aria-label="Retour" className="goutte flex size-11 items-center justify-center bg-sand"><ArrowLeft size={20} /></button>
        ) : <span />}
        <Link to="/" className="inline-flex min-h-11 items-center rounded-lg"><Logo /></Link>
        <span className="w-8" />
      </div>
      {children}
    </div>
  );
}

function PasswordInput(props: { id: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextInput id={props.id} type={show ? "text" : "password"} value={props.value} onChange={(e) => props.onChange(e.target.value)} autoComplete={props.autoComplete} className="pr-11" />
      <button type="button" aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setShow(!show)} className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-sand">
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export function Login() {
  const { signIn } = useStore();
  const toast = useToast();
  const { query } = useRoute();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const go = async (identifier: string, password: string) => {
    setBusy(true); setError("");
    const r = await signIn(identifier, password);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("Content de vous revoir");
    sessionStorage.removeItem("ou-manger:clientMode");
    const next = query.get("next");
    navigate(r.data.role === "vendor" ? "/pro" : next || "/", { replace: true });
  };

  return (
    <Shell back={() => navigate("/")}>
      <h1 className="font-display text-4xl font-extrabold leading-tight">Content de vous revoir</h1>
      <p className="mt-2 text-muted">Connectez-vous avec votre numéro de téléphone ou votre e-mail.</p>
      <form className="mt-7 space-y-4" onSubmit={(e) => { e.preventDefault(); go(id, pw); }} noValidate>
        <Field label="Téléphone ou e-mail" htmlFor="l-id"><TextInput id="l-id" value={id} onChange={(e) => setId(e.target.value)} inputMode="email" autoComplete="username" placeholder="70 12 34 56" /></Field>
        <Field label="Mot de passe" htmlFor="l-pw"><PasswordInput id="l-pw" value={pw} onChange={setPw} autoComplete="current-password" /></Field>
        {error && <p role="alert" className="text-sm font-medium text-closed-ink">{error}</p>}
        <Button type="submit" full loading={busy}>Se connecter</Button>
      </form>
      <p className="mt-6 text-center text-[15px]">Pas encore de compte ? <Link to={`/inscription${query.get("next") ? `?next=${encodeURIComponent(query.get("next")!)}` : ""}`} className="inline-flex min-h-11 items-center font-bold text-brand-ink underline underline-offset-2">Créer un compte</Link></p>

      <div className="mt-10 rounded-[24px] border border-dashed border-ink/30 p-4">
        <p className="flex items-center gap-1.5 text-sm font-bold"><Store size={15} className="text-brand-ink" />Espace vendeur</p>
        <p className="mt-1 text-[13px] text-muted">Boutique de démonstration « Chez Mariam » à Bobo-Dioulasso — numéro {DEMO_ACCOUNT.label}, mot de passe {DEMO_ACCOUNT.password}.</p>
        <Button className="mt-3" variant="outline" size="sm" onClick={() => go(DEMO_ACCOUNT.identifier, DEMO_ACCOUNT.password)} loading={busy}>Ouvrir le compte démo vendeur</Button>
      </div>
    </Shell>
  );
}

export function Signup() {
  const { signUp } = useStore();
  const { query } = useRoute();
  const initialRole = query.get("role") === "vendor" ? "vendor" : null;
  const [role, setRole] = useState<Role | null>(initialRole);
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;
    setBusy(true); setError("");
    const r = await signUp({ role, name, identifier: id, password: pw });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    sessionStorage.removeItem("ou-manger:clientMode");
    if (role === "vendor") navigate("/inscription/commerce", { replace: true });
    else navigate(query.get("next") || "/", { replace: true });
  };

  if (!role) {
    return (
      <Shell back={() => navigate("/")}>
        <h1 className="verre-texte font-display text-4xl font-extrabold leading-tight">Bienvenue sur Où Manger</h1>
        <p className="mt-2 text-muted">Vous êtes là pour…</p>
        <div className="mt-6 space-y-3">
          {[
            { r: "client" as const, icon: UtensilsCrossed, title: "Trouver à manger", text: "Découvrir des plats, enregistrer mes favoris, noter les plats." },
            { r: "vendor" as const, icon: Store, title: "Vendre mes plats", text: "Présenter mon commerce, gérer mon menu et suivre ma visibilité." },
          ].map(({ r, icon: Icon, title, text }) => (
            <button key={r} onClick={() => setRole(r)} className="flex w-full items-center gap-4 rounded-[28px_28px_28px_8px] border border-line bg-surface p-4 text-left transition-colors hover:border-brand">
              <span className="flex goutte size-12 shrink-0 items-center justify-center bg-brand-soft text-brand-ink"><Icon size={24} /></span>
              <span className="flex-1"><span className="block font-display text-xl font-bold">{title}</span><span className="text-sm text-muted">{text}</span></span>
              <ChevronRight className="text-muted" />
            </button>
          ))}
        </div>
        <p className="mt-6 text-center text-[15px]">Déjà inscrit ? <Link to="/connexion" className="inline-flex min-h-11 items-center font-bold text-brand-ink underline underline-offset-2">Se connecter</Link></p>
      </Shell>
    );
  }

  return (
    <Shell back={() => setRole(null)}>
      <p className="text-[13px] font-semibold text-brand-ink">{role === "vendor" ? "Compte vendeur · étape 1 sur 2" : "Compte client"}</p>
      <h1 className="verre-texte font-display mt-1 text-4xl font-extrabold leading-tight">Créer mon compte</h1>
      <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
        <Field label="Votre nom" htmlFor="s-name"><TextInput id="s-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Prénom Nom" /></Field>
        <Field label="Téléphone ou e-mail" hint="Numéro burkinabè à 8 chiffres ou adresse e-mail." htmlFor="s-id"><TextInput id="s-id" value={id} onChange={(e) => setId(e.target.value)} inputMode="email" autoComplete="username" placeholder="70 12 34 56" /></Field>
        <Field label="Mot de passe" hint="6 caractères minimum." htmlFor="s-pw"><PasswordInput id="s-pw" value={pw} onChange={setPw} autoComplete="new-password" /></Field>
        {error && <p role="alert" className="text-sm font-medium text-closed-ink">{error} {error.includes("Connectez") && <Link to="/connexion" className="underline">Connexion</Link>}</p>}
        <Button type="submit" full loading={busy}>{role === "vendor" ? "Continuer" : "Créer mon compte"}</Button>
      </form>
    </Shell>
  );
}

/** Étape 2 du parcours vendeur : informations du commerce, puis accès direct à l'espace vendeur. */
export function CommerceSetup() {
  const { account, createVendor, myVendor } = useStore();
  const toast = useToast();
  useEffect(() => {
    if (myVendor) navigate("/pro", { replace: true });
  }, [myVendor]);
  if (!account || account.role !== "vendor") {
    return <Shell><p className="text-muted">Cette page est réservée aux comptes vendeur.</p><Button className="mt-4" onClick={() => navigate("/connexion")}>Se connecter</Button></Shell>;
  }
  if (myVendor) return null;
  return (
    <Shell>
      <p className="text-[13px] font-semibold text-brand-ink">Compte vendeur · votre boutique</p>
      <h1 className="verre-texte font-display mt-1 text-4xl font-extrabold leading-tight">Votre commerce</h1>
      <p role="note" className="mt-3 rounded-[14px] bg-brand-soft px-3.5 py-3 text-[14px] font-medium text-ink">{VENDOR_WELCOME}</p>
      <p className="mb-6 mt-3 text-muted">Quelques étapes rapides : le nom, le contact, le lieu — le reste plus tard. Votre premier plat suivra aussitôt.</p>
      <CommerceForm
        stepped
        submitLabel="Créer ma boutique"
        onSubmit={async (v) => {
          const r = await createVendor(v);
          if (r.ok) { toast("Votre boutique est créée"); navigate("/pro/plats?ajouter=1", { replace: true }); }
          return r;
        }}
      />
    </Shell>
  );
}
