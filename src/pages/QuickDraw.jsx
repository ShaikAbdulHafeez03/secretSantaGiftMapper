import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import {
  Plus,
  Trash2,
  RefreshCw,
  User,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle,
  RotateCcw,
  Zap,
  QrCode,
} from "lucide-react";
import { Button, Card, ErrorNote, inputClass } from "../components/ui";
import usePageMeta from "../hooks/usePageMeta";

export default function QuickDraw() {
  usePageMeta(
    "Quick Draw Secret Santa (One Phone) — SantaSwap",
    "Run Secret Santa on a single phone: add names, pass the phone around, and everyone privately reveals their match. Nothing stored, works offline."
  );

  const [names, setNames] = useState([]);
  const [currentName, setCurrentName] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState("");
  const [isShuffling, setIsShuffling] = useState(false);
  const [stage, setStage] = useState("setup"); // setup | pass | reveal | completed
  const [turn, setTurn] = useState(0);
  const inputRef = useRef(null);

  const addName = (e) => {
    e.preventDefault();
    const trimmed = currentName.trim();
    if (!trimmed) return;
    if (names.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
      setError("That name is already on the list!");
      return;
    }
    setNames([...names, trimmed]);
    setCurrentName("");
    setError("");
    inputRef.current?.focus();
  };

  const startGame = () => {
    if (names.length < 2) {
      setError("You need at least 2 people to exchange gifts!");
      return;
    }
    setIsShuffling(true);
    setError("");

    setTimeout(() => {
      // Random single cycle — guarantees nobody draws themselves.
      const shuffled = [...names];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setAssignments(
        shuffled.map((giver, i) => ({
          giver,
          receiver: shuffled[(i + 1) % shuffled.length],
        }))
      );
      setStage("pass");
      setTurn(0);
      setIsShuffling(false);
    }, 900);
  };

  const nextTurn = () => {
    if (turn < assignments.length - 1) {
      setTurn((t) => t + 1);
      setStage("pass");
    } else {
      setStage("completed");
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#c62f45", "#d4a53f", "#26684b", "#ffffff"],
      });
    }
  };

  const reset = () => {
    setNames([]);
    setAssignments([]);
    setError("");
    setCurrentName("");
    setStage("setup");
    setTurn(0);
  };

  const current = assignments[turn];

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8 animate-fade-up">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gold-500 shadow-lg shadow-gold-500/30 mb-4">
          <Zap className="w-7 h-7 text-pine-950" />
        </span>
        <h1 className="font-display font-black text-3xl text-pine-950">Quick Draw</h1>
        <p className="mt-2 text-pine-600">
          {stage === "setup"
            ? "Add everyone in the room, then pass this phone around. Nothing is stored or sent anywhere."
            : stage === "completed"
              ? "Done! Everyone knows their match."
              : `Revealing matches · ${turn + 1} of ${assignments.length}`}
        </p>
      </div>

      {stage !== "setup" && stage !== "completed" && (
        <div className="mb-6 h-1.5 rounded-full bg-snow-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-linear-to-r from-pine-600 to-gold-500 transition-all duration-500"
            style={{ width: `${((turn + (stage === "reveal" ? 1 : 0.5)) / assignments.length) * 100}%` }}
          />
        </div>
      )}

      {stage === "setup" && (
        <Card className="p-6 space-y-6 animate-fade-up">
          <form onSubmit={addName}>
            <label className="block text-sm font-bold text-pine-900 mb-2">Add participants</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-pine-300" />
                <input
                  ref={inputRef}
                  type="text"
                  value={currentName}
                  onChange={(e) => {
                    setCurrentName(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter a name"
                  className={`${inputClass} pl-10!`}
                />
              </div>
              <Button type="submit" variant="pine" disabled={!currentName.trim()} className="px-4!">
                <Plus className="w-6 h-6" />
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2 min-h-[56px]">
            {names.length === 0 && (
              <p className="text-pine-300 text-sm italic w-full text-center py-4">
                No names yet — add at least 2 to start.
              </p>
            )}
            {names.map((name) => (
              <span
                key={name}
                className="animate-pop-in flex items-center gap-2 bg-snow-50 border border-snow-200 pl-3 pr-2 py-1.5 rounded-lg"
              >
                <span className="font-bold text-pine-800">{name}</span>
                <button
                  onClick={() => setNames(names.filter((n) => n !== name))}
                  className="text-pine-300 hover:text-berry-600 transition-colors"
                  aria-label={`Remove ${name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>

          <ErrorNote>{error}</ErrorNote>

          <Button
            onClick={startGame}
            loading={isShuffling}
            disabled={names.length < 2}
            className="w-full text-lg py-4"
          >
            {isShuffling ? (
              "Shuffling names…"
            ) : (
              <>
                <Sparkles className="w-6 h-6" /> Draw & pass the phone
              </>
            )}
          </Button>

          <p className="text-center text-xs text-pine-400">
            People joining from their own phones?{" "}
            <Link to="/create" className="font-bold text-berry-600 hover:underline">
              Host an event with a QR code
            </Link>{" "}
            instead.
          </p>
        </Card>
      )}

      {stage === "pass" && current && (
        <Card className="p-8 text-center space-y-6 animate-pop-in">
          <div className="w-20 h-20 bg-pine-100 rounded-full flex items-center justify-center mx-auto animate-breathe">
            <User className="w-10 h-10 text-pine-700" />
          </div>
          <div>
            <p className="text-pine-400 font-bold uppercase tracking-widest text-xs mb-2">
              Pass the phone to
            </p>
            <h2 className="font-display font-black text-4xl text-pine-950 break-words">
              {current.giver}
            </h2>
          </div>
          <div className="bg-gold-100 border border-gold-200 rounded-xl p-4 text-sm text-gold-700 text-left font-semibold">
            🙈 No peeking unless you're <strong>{current.giver}</strong> — the surprise depends
            on it!
          </div>
          <Button onClick={() => setStage("reveal")} variant="pine" className="w-full py-4 text-lg">
            <Eye className="w-5 h-5" /> I'm {current.giver} — show me
          </Button>
        </Card>
      )}

      {stage === "reveal" && current && (
        <Card className="p-8 text-center space-y-8 bg-linear-to-br from-pine-900 to-pine-800 border-pine-700! text-white animate-reveal-burst">
          <div>
            <p className="text-pine-100/80 font-semibold mb-1">
              {current.giver}, you're the Secret Santa for
            </p>
            <h2 className="font-display font-black text-5xl text-transparent bg-clip-text bg-linear-to-r from-gold-200 via-gold-300 to-gold-400 break-words py-4">
              {current.receiver}
            </h2>
          </div>
          <Button onClick={nextTurn} variant="gold" className="w-full py-4 text-lg">
            <EyeOff className="w-5 h-5" />
            {turn < assignments.length - 1 ? "Got it! Hide & pass on" : "Got it! Finish up"}
          </Button>
        </Card>
      )}

      {stage === "completed" && (
        <Card className="p-8 text-center space-y-6 animate-pop-in">
          <div className="w-20 h-20 bg-pine-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-10 h-10 text-pine-700" />
          </div>
          <div>
            <h2 className="font-display font-black text-2xl text-pine-950 mb-2">
              All matched! 🎁
            </h2>
            <p className="text-pine-600">
              Every one of the {assignments.length} participants knows their match. Time to go
              shopping!
            </p>
          </div>
          <div className="space-y-3 pt-2">
            <Button onClick={reset} variant="subtle" className="w-full">
              <RotateCcw className="w-5 h-5" /> Start a new draw
            </Button>
            <Link to="/create" className="block">
              <Button variant="ghost" className="w-full text-sm">
                <QrCode className="w-4 h-4" /> Next time, try QR invites with wishlists
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
