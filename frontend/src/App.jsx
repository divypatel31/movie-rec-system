import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Results from "./pages/Results.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-marquee-line px-6 py-5 sm:px-10">
        <Link to="/" className="inline-flex items-baseline gap-2">
          <span className="font-display text-3xl tracking-marquee text-marquee-amber">
            REEL
          </span>
          <span className="font-body text-xs text-marquee-muted">
            explainable recommendations
          </span>
        </Link>
      </header>

      <main className="flex-1 px-6 py-10 sm:px-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </main>

      <footer className="border-t border-marquee-line px-6 py-4 text-xs text-marquee-muted sm:px-10">
        Built with a hybrid content + collaborative engine — every pick comes with a reason.
      </footer>
    </div>
  );
}
