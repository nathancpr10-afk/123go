import { useState } from "react";
import { Link, navigate } from "../../lib/router";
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
  const [step, setStep] = useState<"email" | "code" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action: () => Promise<string | null>, next: "code" | "done") => {
    setBusy(true); setError("");
    const problem = await action();
    setBusy(false);
    if (problem) setError(problem);
    else setStep(next);
  };

  const problem = error && <p role="alert" className="text-sm font-medium text-closed-ink">{error}</p>;

  return (
    <Frame title="Mot de passe oublié">
      {step === "email" && (
        <form className="mt-6 space-y-4" noValidate onSubmit={(e) => { e.preventDefault(); void run(() => requestPasswordReset(email), "code"); }}>
          <Field label="Ton adresse e-mail" hint="Compte créé avec un numéro ? Écris au support depuis la page Aide." htmlFor="f-email">
            <TextInput id="f-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          {problem}
          <Button type="submit" full loading={busy}>Recevoir le code</Button>
        </form>
      )}
      {step === "code" && (
        <form className="mt-6 space-y-4" noValidate onSubmit={(e) => {
          e.preventDefault();
          if (password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
          void run(() => resetPassword(email, code, password), "done");
        }}>
          <p role="status" className="text-muted">Si un compte existe pour {email}, un code à 6 chiffres vient de partir. Regarde aussi dans les spams.</p>
          <Field label="Code à 6 chiffres" htmlFor="f-code">
            <TextInput id="f-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" />
          </Field>
          <Field label="Nouveau mot de passe" hint="6 caractères minimum." htmlFor="f-pw">
            <TextInput id="f-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          </Field>
          {problem}
          <Button type="submit" full loading={busy}>Changer le mot de passe</Button>
          <button type="button" className="min-h-11 w-full text-[15px] font-semibold underline" onClick={() => { setError(""); setCode(""); setStep("email"); }}>Redemander un code</button>
        </form>
      )}
      {step === "done" && (
        <>
          <p role="status" className="mt-4 text-muted">C'est enregistré. Connecte-toi avec ton nouveau mot de passe.</p>
          <Button className="mt-4" full onClick={() => navigate("/connexion", { replace: true })}>Se connecter</Button>
        </>
      )}
    </Frame>
  );
}
