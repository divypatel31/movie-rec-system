import { Routes, Route, Link, NavLink } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Results from "./pages/Results.jsx";
import WatchPartyLobby from "./pages/WatchPartyLobby.jsx";
import Room from "./pages/Room.jsx";

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        [
          "text-xs font-semibold uppercase tracking-marquee",
          isActive ? "text-marquee-amber" : "text-marquee-muted hover:text-marquee-text",
        ].join(" ")
      }
    >
      {children}
    </NavLink>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-marquee-line px-6 py-5 sm:px-10">
        <Link to="/" className="inline-flex items-baseline gap-2">
          <span className="font-display text-3xl tracking-marquee text-marquee-amber">
            REEL
          </span>
          <span className="font-body text-xs text-marquee-muted">
            explainable recommendations
          </span>
        </Link>
        <nav className="flex gap-6">
          <NavItem to="/">Recommend</NavItem>
          <NavItem to="/watch-party">Watch Party</NavItem>
        </nav>
      </header>

      <main className="flex-1 px-6 py-10 sm:px-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/results" element={<Results />} />
          <Route path="/watch-party" element={<WatchPartyLobby />} />
          <Route path="/watch-party/:roomId" element={<Room />} />
        </Routes>
      </main>

      <footer className="border-t border-marquee-line px-6 py-4 text-xs text-marquee-muted sm:px-10">
        Hybrid recommendations that explain themselves, and rooms to watch the picks together.
      </footer>
    </div>
  );
}
