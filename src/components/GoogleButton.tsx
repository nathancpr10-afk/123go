import { useEffect, useState } from "react";
import { googleEnabled, startGoogle } from "../lib/google";
import { Button } from "./ui";

export function GoogleButton() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let alive = true;
    void googleEnabled().then((v) => alive && setOn(v));
    return () => { alive = false; };
  }, []);
  if (!on) return null;
  return <Button className="mt-4" full variant="outline" onClick={() => void startGoogle()}>Continuer avec Google</Button>;
}
