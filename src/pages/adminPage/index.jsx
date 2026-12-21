import { useAdminAuth } from "@hooks";

import { Topbar } from "@components/Topbar";
import { Footer } from "@components/Footer";

import { AdminPanel, LoginForm } from "@feats/adminFeat";

export function AdminPage() {
  const { session, checking, login, logout, adminPost, adminGet } =
    useAdminAuth();

  return (
    <div className="grid scrollbar grid-rows-[auto_1fr_auto] overflow-y-auto h-screen bg-slate-900 text-white">
      <div className="bg-gray-950 flex items-center h-16">
        <Topbar collapsed={false} />
      </div>

      <main className="mx-auto w-full max-w-5xl px-6 py-10">
        {checking ? (
          <p className="text-center text-gray-400">Verificando sessão...</p>
        ) : session ? (
          <AdminPanel
            adminPost={adminPost}
            adminGet={adminGet}
            onLogout={logout}
          />
        ) : (
          <LoginForm onLogin={login} />
        )}
      </main>

      <Footer />
    </div>
  );
}
