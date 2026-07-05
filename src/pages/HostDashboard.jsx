import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import confetti from "canvas-confetti";
import {
  Crown,
  Users,
  UserCheck,
  UserX,
  Shuffle,
  Gift,
  Clock,
  CalendarDays,
  Wallet,
  StickyNote,
  CheckCircle2,
  Share2,
  AlertTriangle,
} from "lucide-react";
import {
  getHostView,
  setParticipantStatus,
  drawNames,
  getHostEvent,
  getMembership,
} from "../lib/api";
import { Button, Card, Badge, CopyButton, Spinner, ErrorNote } from "../components/ui";
import usePageMeta from "../hooks/usePageMeta";

const POLL_MS = 5000;

function ParticipantRow({ p, busy, onApprove, onRemove, locked }) {
  const pending = p.status === "pending";
  return (
    <div
      className={`animate-fade-up flex items-center gap-3 rounded-xl border p-3.5 ${
        pending ? "border-gold-300 bg-gold-100/40" : "border-snow-200 bg-white"
      }`}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
          pending ? "bg-gold-200 text-gold-700" : "bg-pine-100 text-pine-700"
        }`}
      >
        {p.name.slice(0, 2).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-pine-950 truncate">{p.name}</p>
        {p.wishlist ? (
          <p className="text-xs text-pine-500 truncate">🎁 {p.wishlist}</p>
        ) : (
          <p className="text-xs text-pine-300 italic">no wishlist</p>
        )}
      </div>
      {locked ? (
        <Badge tone="pine">in the draw</Badge>
      ) : pending ? (
        <div className="flex gap-1.5">
          <button
            onClick={onApprove}
            disabled={busy}
            title="Approve"
            className="p-2.5 rounded-lg bg-pine-700 hover:bg-pine-800 text-white transition-colors disabled:opacity-50"
          >
            <UserCheck className="w-4 h-4" />
          </button>
          <button
            onClick={onRemove}
            disabled={busy}
            title="Decline"
            className="p-2.5 rounded-lg bg-snow-100 hover:bg-berry-100 text-pine-400 hover:text-berry-700 transition-colors disabled:opacity-50"
          >
            <UserX className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Badge tone="pine">approved</Badge>
          <button
            onClick={onRemove}
            disabled={busy}
            title="Remove from event"
            className="p-2 rounded-lg text-pine-300 hover:text-berry-600 hover:bg-berry-50 transition-colors disabled:opacity-50"
          >
            <UserX className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function HostDashboard() {
  const { eventId } = useParams();
  const location = useLocation();
  const stored = getHostEvent(eventId);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [drawing, setDrawing] = useState(false);
  const [confirmDraw, setConfirmDraw] = useState(false);
  const celebrated = useRef(false);

  usePageMeta("Host Dashboard — SantaSwap");

  const refresh = useCallback(async () => {
    if (!stored?.hostToken) return;
    try {
      const res = await getHostView(eventId, stored.hostToken);
      setData(res);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [eventId, stored?.hostToken]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isOpen = data?.event?.status === "open";
  useEffect(() => {
    if (!isOpen) return;
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [isOpen, refresh]);

  if (!stored?.hostToken) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center animate-fade-up">
        <Card className="p-8">
          <AlertTriangle className="w-10 h-10 text-gold-600 mx-auto mb-4" />
          <h1 className="font-display font-black text-2xl text-pine-950 mb-2">
            Host access lives on the host's device
          </h1>
          <p className="text-pine-600 leading-relaxed">
            The host key for this event isn't on this device. Open the dashboard on the
            phone or computer where the event was created — or create a new event here.
          </p>
          <Link to="/create" className="inline-block mt-6">
            <Button variant="pine">Create a new event</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (!data) {
    return error ? (
      <div className="max-w-lg mx-auto px-4 py-16">
        <ErrorNote>{error}</ErrorNote>
      </div>
    ) : (
      <Spinner label="Unwrapping your event…" />
    );
  }

  const { event, participants } = data;
  const approved = participants.filter((p) => p.status === "approved");
  const pending = participants.filter((p) => p.status === "pending");
  const drawn = event.status === "drawn";
  const joinUrl = `${window.location.origin}/e/${event.join_code}`;
  const myMembership = getMembership(event.join_code);

  const changeStatus = async (participantId, status) => {
    setBusyId(participantId);
    try {
      await setParticipantStatus(eventId, stored.hostToken, participantId, status);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const doDraw = async () => {
    setDrawing(true);
    setError("");
    try {
      await drawNames(eventId, stored.hostToken);
      await refresh();
      if (!celebrated.current) {
        celebrated.current = true;
        confetti({ particleCount: 140, spread: 75, origin: { y: 0.6 }, colors: ["#c62f45", "#d4a53f", "#26684b", "#ffffff"] });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDrawing(false);
      setConfirmDraw(false);
    }
  };

  const share = async () => {
    const text = `Join our Secret Santa "${event.name}"! Tap the link, enter your name, and wait for approval: ${joinUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: event.name, text, url: joinUrl });
      } catch {
        /* user cancelled */
      }
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Event header */}
      <div className="animate-fade-up">
        <div className="flex flex-wrap items-center gap-3">
          <span className="p-2.5 bg-pine-800 rounded-xl">
            <Crown className="w-5 h-5 text-gold-300" />
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-pine-950">
            {event.name}
          </h1>
          {drawn ? <Badge tone="berry">names drawn</Badge> : <Badge tone="gold">open for joining</Badge>}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-pine-600 font-semibold">
          {event.budget && (
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-pine-400" /> {event.budget}
            </span>
          )}
          {event.exchange_date && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-pine-400" />
              {new Date(event.exchange_date + "T00:00:00").toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
          )}
          {event.notes && (
            <span className="inline-flex items-center gap-1.5">
              <StickyNote className="w-4 h-4 text-pine-400" /> {event.notes}
            </span>
          )}
        </div>
      </div>

      <ErrorNote>{error}</ErrorNote>

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        {/* Invite card */}
        <Card className="lg:col-span-2 p-6 text-center animate-fade-up" style={{ animationDelay: "0.08s" }}>
          <h2 className="font-display font-bold text-xl text-pine-950 mb-1">
            {drawn ? "Event locked" : "Invite people"}
          </h2>
          <p className="text-sm text-pine-500 mb-5">
            {drawn
              ? "Names are drawn — no new joins. Participants open their link to see their match."
              : "Have everyone scan this on their phone — they'll enter their own details."}
          </p>
          <div
            className={`inline-block rounded-2xl border-4 p-3 bg-white transition-opacity ${
              drawn ? "border-snow-200 opacity-40" : "border-pine-800 animate-glow-pulse"
            }`}
          >
            <QRCodeSVG value={joinUrl} size={176} fgColor="#082019" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-pine-400">
            or share the code
          </p>
          <p className="font-mono font-black text-3xl tracking-[0.3em] text-pine-950 mt-1">
            {event.join_code}
          </p>
          {!drawn && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <CopyButton text={joinUrl} label="Copy link" />
              <button
                onClick={share}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gold-500 hover:bg-gold-600 text-pine-950 text-sm font-bold px-3 py-2 transition-colors"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>
          )}
        </Card>

        {/* Participants + draw */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="p-6 animate-fade-up" style={{ animationDelay: "0.16s" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xl text-pine-950 flex items-center gap-2">
                <Users className="w-5 h-5 text-pine-500" /> Participants
              </h2>
              <div className="flex gap-2">
                <Badge tone="pine">{approved.length} approved</Badge>
                {pending.length > 0 && <Badge tone="gold">{pending.length} waiting</Badge>}
              </div>
            </div>

            {participants.length === 0 && (
              <div className="text-center py-10 text-pine-400">
                <Clock className="w-8 h-8 mx-auto mb-3 animate-breathe" />
                <p className="font-semibold">Waiting for the first scan…</p>
                <p className="text-sm mt-1">This list updates automatically as people join.</p>
              </div>
            )}

            <div className="space-y-2.5">
              {pending.map((p) => (
                <ParticipantRow
                  key={p.id}
                  p={p}
                  locked={drawn}
                  busy={busyId === p.id}
                  onApprove={() => changeStatus(p.id, "approved")}
                  onRemove={() => changeStatus(p.id, "removed")}
                />
              ))}
              {approved.map((p) => (
                <ParticipantRow
                  key={p.id}
                  p={p}
                  locked={drawn}
                  busy={busyId === p.id}
                  onRemove={() => changeStatus(p.id, "removed")}
                />
              ))}
            </div>
          </Card>

          {!drawn ? (
            <Card className="p-6 animate-fade-up" style={{ animationDelay: "0.24s" }}>
              <h2 className="font-display font-bold text-xl text-pine-950 mb-1.5">Draw names</h2>
              <p className="text-sm text-pine-500 mb-4">
                Locks the event and secretly assigns everyone a match. Nobody can draw
                themselves — and nobody (including you) can see anyone else's match.
              </p>
              {pending.length > 0 && (
                <p className="mb-4 text-sm font-semibold text-gold-700 bg-gold-100 border border-gold-200 rounded-xl px-4 py-3">
                  ⚠️ {pending.length} {pending.length === 1 ? "person is" : "people are"} still
                  waiting for approval and won't be included.
                </p>
              )}
              {!confirmDraw ? (
                <Button
                  variant="primary"
                  className="w-full py-4 text-lg"
                  disabled={approved.length < 2}
                  onClick={() => setConfirmDraw(true)}
                >
                  <Shuffle className="w-5 h-5" />
                  {approved.length < 2
                    ? "Need at least 2 approved participants"
                    : `Draw names for ${approved.length} people`}
                </Button>
              ) : (
                <div className="animate-pop-in space-y-3">
                  <p className="text-center font-bold text-pine-900">
                    Draw for {approved.length} people? This can't be undone.
                  </p>
                  <div className="flex gap-3">
                    <Button variant="subtle" className="flex-1" onClick={() => setConfirmDraw(false)}>
                      Not yet
                    </Button>
                    <Button variant="primary" className="flex-1" loading={drawing} onClick={doDraw}>
                      <Shuffle className="w-5 h-5" /> Yes, draw!
                    </Button>
                  </div>
                </div>
              )}
              {approved.length === 2 && (
                <p className="mt-3 text-xs text-pine-400 text-center">
                  Tip: with only 2 people you'll simply have each other — 3+ keeps it secret.
                </p>
              )}
            </Card>
          ) : (
            <Card className="p-8 text-center bg-linear-to-br from-pine-900 to-pine-800 border-pine-700! text-white animate-pop-in">
              <CheckCircle2 className="w-12 h-12 text-gold-300 mx-auto mb-3" />
              <h2 className="font-display font-black text-2xl">Names are drawn! 🎉</h2>
              <p className="mt-2 text-pine-100/90 leading-relaxed">
                All {approved.length} participants can now open their invite link to
                privately see who they're gifting to.
              </p>
              {myMembership?.token && (
                <Link to={`/e/${event.join_code}`} className="inline-block mt-6">
                  <Button variant="gold">
                    <Gift className="w-5 h-5" /> See my match
                  </Button>
                </Link>
              )}
            </Card>
          )}
        </div>
      </div>

      {location.state?.justCreated && !drawn && participants.length <= 1 && (
        <p className="text-center text-sm text-pine-400 animate-fade-in">
          🎄 Your event is live! Keep this page open — joins appear here in real time.
        </p>
      )}
    </div>
  );
}
