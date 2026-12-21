import { useState } from "react";

import { MdLockOutline } from "react-icons/md";

import { inputClass } from "../utils";

export function LoginForm({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Preencha o usuário e a senha");
      return;
    }

    setSending(true);
    setError("");
    try {
      await onLogin(username.trim(), password);
    } catch (err) {
      setError(
        err.status === 401
          ? "Usuário ou senha incorretos"
          : `Não foi possível entrar: ${err.message}`,
      );
      setPassword("");
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-gray-800 bg-gray-950 p-8"
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <MdLockOutline className="size-10 text-blue-600" />
        <h1 className="text-2xl font-bold">Área administrativa</h1>
        <p className="text-sm text-gray-400">
          Acesso restrito aos administradores do projeto
        </p>
      </div>

      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Usuário
        <input
          type="text"
          className={inputClass}
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Senha
        <input
          type="password"
          className={inputClass}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button type="submit" className="btn-info h-10" disabled={sending}>
        {sending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
