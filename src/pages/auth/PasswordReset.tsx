import { useState } from "react";
import { Link, navigate, useRoute } from "../../lib/router";
import { Button, Field, Logo, TextInput } from "../../components/ui";
import { requestPasswordReset, resetPassword } from "../../lib/passwordReset";

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-10 pt-8 anim-rise">
      <Link to="/" className="mb-8 inline-flex min-h-11 items-center self-center rounded-lg"><Logo /></Link>
      <h1 className="font-display text-3xl font-extrabold leading-tight">{title}</h1>
      {children}
      <p className="mt-6 text-center text-[15px]"><Link to="/connexion" className="inline-flex min-h-11 items-center font-bold text-brand-ink underline underline-offset-2">Retour à la connexion</Link></p>
    </div>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    const problem = await requestPasswordReset(email);
    setBusy(false);
    if (problem) setError(problem);
    else setSent(true);
  };

  return (
    <Frame title="Mot de passe oublié">
      {sent ? (
        <p role="status" className="mt-4 text-muted">Si un compte existe avec cette adresse, un e-mail vient de partir. Regarde aussi dans les spams.</p>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
          <Field label="Ton adresse e-mail" hint="Compte créé avec un numéro ? Écris au support depuis la page Aide." htmlFor="f-email">
            <TextInput id="f-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          {error && <p role="alert" className="text-sm font-medium text-closed-ink">{error}</p>}
          <Button type="submit" full loading={busy}>Recevoir le lien</Button>
        </form>
      )}
    </Frame>
  );
}

export function NewPassword() {
  const { query } = useRoute();
  const token = query.get("jeton") ?? "";
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
    setBusy(true); setError("");
    const problem = await resetPassword(token, password);
    setBusy(false);
    if (problem) setError(problem);
    else setDone(true);
  };

  return (
    <Frame title="Nouveau mot de passe">
      {done ? (
        <>
          <p role="status" className="mt-4 text-muted">C'est enregistré. Connecte-toi avec ton nouveau mot de passe.</p>
          <Button className="mt-4" full onClick={() => navigate("/connexion", { replace: true })}>Se connecter</Button>
        </>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
          <Field label="Nouveau mot de passe" hint="6 caractères minimum." htmlFor="n-pw">
            <TextInput id="n-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          </Field>
          {error && <p role="alert" className="text-sm font-medium text-closed-ink">{error}</p>}
          <Button type="submit" full loading={busy}>Enregistrer</Button>
        </form>
      )}
    </Frame>
  );
}
