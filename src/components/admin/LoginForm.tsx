"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { AlertCircle, Eye, EyeOff, LogIn } from "lucide-react";
import { signIn, type SignInState } from "@/app/admin/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-gold btn-lg w-full">
      {pending ? (
        <>
          <span
            className="h-4 w-4 animate-spinner rounded-full border-2 border-forest/25 border-t-forest"
            aria-hidden
          />
          Comprobando acceso…
        </>
      ) : (
        <>
          <LogIn className="h-4 w-4" aria-hidden />
          Entrar al panel
        </>
      )}
    </button>
  );
}

export function LoginForm({ next, forbidden }: { next: string; forbidden: boolean }) {
  const initialState: SignInState = forbidden
    ? { error: "Tu cuenta no tiene permisos de administración o la sesión ha caducado." }
    : {};
  const [state, formAction] = useActionState(signIn, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />

      {state?.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm leading-relaxed text-[#7c2f28]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{state.error}</p>
        </div>
      )}

      <div>
        <label htmlFor="email" className="field-label">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          placeholder="admin@casaumbria.es"
          className="field-input"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div>
        <label htmlFor="password" className="field-label">
          Contraseña
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Tu contraseña"
            className="field-input pr-12"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream hover:text-forest"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden />
            ) : (
              <Eye className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <SubmitButton />

      <p className="text-center text-xs leading-relaxed text-muted">
        Acceso restringido al equipo de {""}
        <span className="font-semibold text-forest">Casa Umbría</span>. Si has olvidado tu
        contraseña, pide al administrador que la restablezca.
      </p>

      <div className="border-t border-line pt-5 text-center">
        <Link
          href="/"
          className="text-xs font-semibold text-forest underline decoration-gold underline-offset-4 transition-colors hover:text-gold-deep"
        >
          Volver a la web pública
        </Link>
      </div>
    </form>
  );
}
