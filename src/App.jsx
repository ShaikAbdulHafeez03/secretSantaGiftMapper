import React, { useState, useRef } from "react";
import {
  Plus,
  Trash2,
  Gift,
  RefreshCw,
  User,
  Sparkles,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle,
  RotateCcw,
} from "lucide-react";

export default function App() {
  const [names, setNames] = useState([]);
  const [currentName, setCurrentName] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState("");
  const [isShuffling, setIsShuffling] = useState(false);

  const [gameStage, setGameStage] = useState("setup");
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);

  const inputRef = useRef(null);

  const handleAddName = (e) => {
    e.preventDefault();
    const trimmedName = currentName.trim();

    if (!trimmedName) return;

    if (names.some((n) => n.toLowerCase() === trimmedName.toLowerCase())) {
      setError("This name is already on the list!");
      return;
    }

    setNames([...names, trimmedName]);
    setCurrentName("");
    setError("");
    inputRef.current?.focus();
  };

  const handleRemoveName = (nameToRemove) => {
    setNames(names.filter((name) => name !== nameToRemove));
  };

  const startGame = () => {
    if (names.length < 2) {
      setError("You need at least 2 people to exchange gifts!");
      return;
    }

    setIsShuffling(true);
    setError("");

    setTimeout(() => {
      let shuffled = [...names];
      let isValid = false;
      let attempts = 0;

      while (!isValid && attempts < 1000) {
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        isValid = true;
        for (let i = 0; i < names.length; i++) {
          if (names[i] === shuffled[i]) {
            isValid = false;
            break;
          }
        }
        attempts++;
      }

      if (isValid) {
        const newAssignments = names.map((giver, index) => ({
          giver,
          receiver: shuffled[index],
        }));
        setAssignments(newAssignments);
        setGameStage("pass");
        setCurrentTurnIndex(0);
      } else {
        setError("Could not generate a valid distribution. Please try again.");
      }
      setIsShuffling(false);
    }, 800);
  };

  const handleReveal = () => {
    setGameStage("reveal");
  };

  const handleNextTurn = () => {
    if (currentTurnIndex < assignments.length - 1) {
      setCurrentTurnIndex((prev) => prev + 1);
      setGameStage("pass");
    } else {
      setGameStage("completed");
    }
  };

  const handleReset = () => {
    setNames([]);
    setAssignments([]);
    setError("");
    setCurrentName("");
    setGameStage("setup");
    setCurrentTurnIndex(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-4 font-sans text-slate-800 flex flex-col items-center justify-center">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2 pt-4 pb-2">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-md mb-2">
            <Gift className="w-8 h-8 text-purple-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600">
            Secret Santa
          </h1>
          {gameStage === "setup" && (
            <p className="text-slate-500 text-sm">
              Add everyone, then pass the phone!
            </p>
          )}
        </div>

        {gameStage === "setup" && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-purple-100 p-6 space-y-6 animate-fade-in">
            <form onSubmit={handleAddName} className="relative">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Add Participants
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={currentName}
                    onChange={(e) => {
                      setCurrentName(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter name"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-50 transition-all outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!currentName.trim()}
                  className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-4 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-purple-200"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
              {error && (
                <div className="absolute -bottom-6 left-0 text-red-500 text-xs flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {error}
                </div>
              )}
            </form>

            <div className="flex flex-wrap gap-2 min-h-[60px]">
              {names.length === 0 && (
                <div className="text-slate-400 text-sm italic w-full text-center py-4">
                  No names added yet.
                </div>
              )}
              {names.map((name, idx) => (
                <div
                  key={`${name}-${idx}`}
                  className="flex items-center gap-2 bg-slate-50 border border-slate-200 pl-3 pr-2 py-1.5 rounded-lg"
                >
                  <span className="font-medium text-slate-700">{name}</span>
                  <button
                    onClick={() => handleRemoveName(name)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={startGame}
              disabled={isShuffling || names.length < 2}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-lg font-bold py-4 rounded-xl shadow-xl shadow-purple-200 transform transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isShuffling ? (
                <RefreshCw className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  Start & Pass Phone
                </>
              )}
            </button>
          </div>
        )}

        {gameStage === "pass" && (
          <div className="bg-white rounded-2xl shadow-xl border border-indigo-100 p-8 text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-indigo-600" />
            </div>
            <div>
              <p className="text-slate-500 font-medium uppercase tracking-wide text-sm mb-2">
                Pass the phone to
              </p>
              <h2 className="text-4xl font-extrabold text-slate-800 break-words">
                {assignments[currentTurnIndex]?.giver}
              </h2>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800 flex items-start gap-3 text-left">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p>
                Don't look unless you are{" "}
                <strong>{assignments[currentTurnIndex]?.giver}</strong>! The
                surprise depends on it.
              </p>
            </div>
            <button
              onClick={handleReveal}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
            >
              <Eye className="w-5 h-5" />I am{" "}
              {assignments[currentTurnIndex]?.giver}
            </button>
          </div>
        )}

        {gameStage === "reveal" && (
          <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8 text-center space-y-8 animate-fade-in">
            <div>
              <p className="text-slate-500 font-medium mb-1">
                Hi {assignments[currentTurnIndex]?.giver}, you are gifting to:
              </p>
              <div className="py-6">
                <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600 break-words animate-pulse-slow">
                  {assignments[currentTurnIndex]?.receiver}
                </h2>
              </div>
            </div>

            <button
              onClick={handleNextTurn}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
            >
              <EyeOff className="w-5 h-5" />
              Got it! Hide & Pass
            </button>
          </div>
        )}

        {gameStage === "completed" && (
          <div className="bg-white rounded-2xl shadow-xl border border-purple-100 p-8 text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                All Assigned!
              </h2>
              <p className="text-slate-500">
                Everyone knows their Secret Santa match. Time to go shopping!
              </p>
            </div>
            <div className="pt-4">
              <button
                onClick={handleReset}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                Start New Exchange
              </button>
            </div>
          </div>
        )}
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
