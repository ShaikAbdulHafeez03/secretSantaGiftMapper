import React from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import QuickDraw from "./pages/QuickDraw";
import CreateEvent from "./pages/CreateEvent";
import HostDashboard from "./pages/HostDashboard";
import JoinEvent from "./pages/JoinEvent";
import { Button } from "./components/ui";

function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center animate-fade-up">
      <span className="text-6xl">🎅</span>
      <h1 className="font-display font-black text-3xl text-pine-950 mt-4">
        Ho ho… no page here
      </h1>
      <p className="mt-2 text-pine-600">
        This link doesn't lead anywhere. Check your invite link, or head back home.
      </p>
      <Link to="/" className="inline-block mt-6">
        <Button variant="pine">Back to SantaSwap</Button>
      </Link>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/quick" element={<QuickDraw />} />
          <Route path="/create" element={<CreateEvent />} />
          <Route path="/host/:eventId" element={<HostDashboard />} />
          <Route path="/e/:code" element={<JoinEvent />} />
          <Route path="/join/:code" element={<JoinEvent />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
