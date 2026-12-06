"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AuthPageShell,
  StaticAuthArtwork,
} from "@/components/auth/auth-page-shell";
import { useAuth } from "@/components/auth/auth-provider";
import { Icon } from "@/components/ui/icon";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export function PasswordSetupForm() {
  const router = useRouter();
  const { ready, user } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mustChangePassword =
    user?.app_metadata?.password_rotation_required === true;
  const metadataName =
    user?.user_metadata?.display_name || user?.user_metadata?.name;
  const displayName =
    ready && typeof metadataName === "string"
      ? metadataName.trim().slice(0, 80)
      : "";
  const emailParts = ready ? user?.email?.split("@") : undefined;
  const maskedEmail =
    emailParts?.length === 2
      ? `${emailParts[0].slice(0, Math.min(2, Math.max(1, emailParts[0].length - 1)))}***@${emailParts[1]}`
      : "";

  useEffect(() => {
    if (!ready) return;
    if (!isSupabaseConfigured) {
      router.replace("/");
    } else if (user && !mustChangePassword) {
      router.replace("/mfa");
    }
  }, [mustChangePassword, ready, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !user) return;
    setError(null);

    if (password.length < 12) {
      setError("A nova senha precisa ter pelo menos 12 caracteres.");
      return;
    }
    const groups = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter((pattern) =>
      pattern.test(password),
    ).length;
    if (groups < 3) {
      setError(
        "Use pelo menos 3 grupos: maiúsculas, minúsculas, números ou símbolos.",
      );
      return;
    }
    if (password !== confirmation) {
      setError("As senhas não conferem.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError("Não foi possível atualizar a senha. Tente novamente.");
      setLoading(false);
      return;
    }

    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;
    if (!accessToken) {
      setError("Sua sessão expirou. Entre novamente.");
      setLoading(false);
      return;
    }

    const response = await fetch("/api/account/complete-password-setup", {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
      setError("A senha mudou, mas não foi possível concluir seu acesso.");
      setLoading(false);
      return;
    }

    // A flag password_rotation_required foi atualizada pelo backend usando
    // service_role. Renove o JWT para o AuthProvider receber o app_metadata
    // novo e não redirecionar o usuário de volta para esta tela.
    const { error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError) {
      setError("A senha mudou, mas a sessão precisa ser atualizada.");
      setLoading(false);
      return;
    }

    router.replace("/mfa");
  }

  return (
    <AuthPageShell
      artwork={
        <StaticAuthArtwork
          alt="Uma pessoa encontra uma chave dourada em uma rua escura e chuvosa."
          caption="Uma visão mais clara sobre o comportamento humano."
          src="/artwork/companies-workspace-hero.604599a92af2.webp"
        />
      }
    >
      <div className="login-copy">
        <p className="login-eyebrow">Primeiro acesso</p>
        <h1>Defina uma nova senha</h1>
        {displayName && <p>Olá, {displayName}.</p>}
        <p>
          Confirme seu acesso e defina uma senha pessoal para continuar no
          centro de risco.
        </p>
        {maskedEmail && <p>Conta: {maskedEmail}</p>}
      </div>

      {ready && user ? (
        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Nova senha
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>
          <label>
            Confirmar nova senha
            <input
              type="password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading}>
            {loading ? "Salvando…" : "Salvar nova senha"}
            <Icon name="arrow" size={17} />
          </button>
        </form>
      ) : !ready ? (
        <div className="login-loading">Verificando seu acesso…</div>
      ) : (
        <div className="login-error" role="alert">
          <p>
            Não foi possível validar seu convite. Ele pode ter expirado ou já
            ter sido usado. Peça ao administrador um novo link privado.
          </p>
          <Link href="/login">Já defini minha senha: entrar</Link>
        </div>
      )}

      <p className="login-footer">
        Use pelo menos 12 caracteres com letras, números e símbolos.
      </p>
    </AuthPageShell>
  );
}
