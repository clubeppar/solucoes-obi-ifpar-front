import { Link } from "react-router-dom";

import { FaGithub } from "react-icons/fa";

import { Logo } from "@ui/Logo";

export function Topbar({ collapsed }) {
  return (
    <header className="topbar-bg">
      {!collapsed ? (
        <Link className="topbar-icons ms-2" to="/">
          <Logo className="size-10" />
        </Link>
      ) : (
        <span></span>
      )}

      <div className="topbar-btn-group">
        <Link to="/">
          <button className="list-item">Início</button>
        </Link>
        <Link to="/problems">
          <button className="list-item">Questões</button>
        </Link>
        <Link to="/credits">
          <button className="list-item">Sobre Nós</button>
        </Link>
      </div>

      <div className="ms-auto me-2 flex gap-5">
        <Link
          className="topbar-icons"
          to="https://github.com/clubeppar"
          target="_blank"
        >
          <FaGithub className="size-10" />
        </Link>
      </div>
    </header>
  );
}
