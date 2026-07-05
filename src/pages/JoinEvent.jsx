import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import confetti from "canvas-confetti";
import {
  Gift,
  Hourglass,
  PartyPopper,
  UserX,
  Wallet,
  CalendarDays,
  StickyNote,
  Users,
  Sparkles,
} from "lucide-react";
import {
  getEventPublic,
  joinEvent,
  getMyView,
  getMembership,
  saveMembership,
  clearMembership,
} from "../lib/api";
import { Button, Card, Field, inputClass, ErrorNote, Spinner, Badge } from "../components/ui";
import Snowfall from "../components/Snowfall";
import usePageMeta from "../hooks/usePageMeta";

const POLL_MS = 5000;

function EventSummary({ event }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-sm text-pine-600 font-semibold">
      {event.budget && (
        <span className="inline-flex items-center gap-1.5">
          <Wallet className="w-4 h-4 text-pine-400" /> Budget: {event.budget}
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
  );
}

function JoinForm({ code, eventInfo, onJoined }) {
  const [name, setName] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await joinEvent({ joinCode: code, name: name.trim(), wishlist });
      saveMembership(code, {
        token: res.participant_token,
        name: name.trim(),
        eventName: res.event_name,
      });
      onJoined();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 animate-fade-up">
      <form onSubmit={submit} className="space-y-5">
        <Field label="Your name" hint="This is the name others will see if they draw you.">
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex"
            maxLength={50}
            autoFocus
          />
        </Field>
        <Field label="Your wishlist" optional hint="Gift hints for your Secret Santa — sizes, hobbies, favorites…">
          <textarea
            className={`${inputClass} resize-none`}
            rows={3}
            value={wishlist}
            onChange={(e) => setWishlist(e.target.value)}
            placeholder="Plants, dark chocolate, anything Studio Ghibli 🌱"
            maxLength={300}
          />
        </Field>
        <ErrorNote>{error}</ErrorNote>
        <Button type="submit" loading={loading} disabled={!name.trim()} className="w-full text-lg py-4">
          {!loading && <Gift className="w-5 h-5" />}
          {loading ? "Joining…" : `Join ${eventInfo?.name || "the exchange"}`}
        </Button>
        <p className="text-center text-xs text-pine-400">
          The host approves everyone before names are drawn — you'll see your status here.
        </p>
      </form>
    </Card>
  );
}

function GiftReveal({ view }) {
  const [opened, setOpened] = useState(false);
  const open = () => {
    setOpened(true);
    confetti({
      particleCount: 160,
      spread: 90,
      origin: { y: 0.55 },
      colors: ["#c62f45", "#d4a53f", "#26684b", "#ffffff"],
    });
  };

  if (!opened) {
    return (
      <Card className="p-10 text-center animate-pop-in">
        <p className="font-bold text-pine-500 uppercase tracking-widest text-xs mb-6">
          Names have been drawn
        </p>
        <button
          onClick={open}
          className="group mx-auto flex flex-col items-center gap-5 focus:outline-none"
          aria-label="Reveal my Secret Santa match"
        >
          <span className="text-8xl animate-gift-wiggle inline-block group-hover:scale-110 transition-transform duration-300 drop-shadow-xl">
            🎁
          </span>
          <span className="inline-flex items-center gap-2 rounded-xl bg-berry-600 group-hover:bg-berry-700 text-white font-black text-lg px-8 py-4 shadow-lg shadow-berry-600/30 transition-all group-active:scale-95 animate-glow-pulse">
            <Sparkles className="w-5 h-5" /> Tap to reveal your match
          </span>
        </button>
        <p className="mt-6 text-sm text-pine-400">
          Make sure nobody's looking over your shoulder… 👀
        </p>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden p-10 text-center bg-linear-to-br from-pine-900 to-pine-800 border-pine-700! text-white animate-reveal-burst">
      <Snowfall count={12} />
      <div className="relative">
        <p className="font-bold text-pine-100/80 mb-2">
          {view.me.name}, you're the Secret Santa for
        </p>
        <h2 className="font-display font-black text-5xl sm:text-6xl text-transparent bg-clip-text bg-linear-to-r from-gold-200 via-gold-300 to-gold-400 break-words py-2">
          {view.receiver.name}
        </h2>
        {view.receiver.wishlist && (
          <div className="mt-6 mx-auto max-w-sm rounded-2xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm text-left">
            <p className="text-xs font-black uppercase tracking-widest text-gold-300 mb-1">
              Their wishlist
            </p>
            <p className="text-pine-50 leading-relaxed">{view.receiver.wishlist}</p>
          </div>
        )}
        <div className="mt-6 space-y-1 text-sm text-pine-100/80 font-semibold">
          {view.event.budget && <p>💰 Budget: {view.event.budget}</p>}
          {view.event.exchange_date && (
            <p>
              📅 Exchange on{" "}
              {new Date(view.event.exchange_date + "T00:00:00").toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
          )}
        </div>
        <p className="mt-8 text-xs text-pine-100/60">
          🤫 Keep it secret! This stays available here whenever you need a reminder.
        </p>
      </div>
    </Card>
  );
}

export default function JoinEvent() {
  const { code: rawCode } = useParams();
  const code = (rawCode || "").toUpperCase();
  const [membership, setMembership] = useState(() => getMembership(code));
  const [eventInfo, setEventInfo] = useState(null);
  const [view, setView] = useState(null);
  const [fatal, setFatal] = useState("");

  usePageMeta(
    "Join a Secret Santa — SantaSwap",
    "Enter your name and wishlist to join this Secret Santa gift exchange."
  );

  // Public info (pre-join screen)
  useEffect(() => {
    if (membership) return;
    getEventPublic(code)
      .then(setEventInfo)
      .catch((err) => setFatal(err.message));
  }, [code, membership]);

  // My status (post-join), polled until names are drawn or we're removed
  const token = membership?.token;
  const settled = !!view && (view.event.status === "drawn" || view.me.status === "removed");
  useEffect(() => {
    if (!token || settled) return;
    let cancelled = false;
    const tick = () => {
      getMyView(token)
        .then((res) => {
          if (!cancelled) setView(res);
        })
        .catch((err) => {
          if (!cancelled) setFatal(err.message);
        });
    };
    tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [token, settled]);

  const startOver = () => {
    clearMembership(code);
    setMembership(null);
    setView(null);
    setFatal("");
  };

  if (fatal) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 space-y-4">
        <ErrorNote>{fatal}</ErrorNote>
        <div className="text-center">
          <Link to="/">
            <Button variant="subtle">Back to home</Button>
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- Not joined yet ---------- */
  if (!membership) {
    if (!eventInfo) return <Spinner label="Finding your event…" />;
    const locked = eventInfo.status === "drawn";
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="text-center mb-7 animate-fade-up">
          <span className="text-5xl inline-block mb-3">🎄</span>
          <p className="text-sm font-black uppercase tracking-widest text-berry-600 mb-1">
            You're invited to
          </p>
          <h1 className="font-display font-black text-3xl text-pine-950">{eventInfo.name}</h1>
          <p className="mt-1.5 text-pine-500 font-semibold">
            hosted by {eventInfo.host_name} · {eventInfo.approved_count} joined
          </p>
          <div className="mt-3">
            <EventSummary event={eventInfo} />
          </div>
        </div>
        {locked ? (
          <Card className="p-8 text-center animate-fade-up">
            <Hourglass className="w-10 h-10 text-gold-600 mx-auto mb-4" />
            <h2 className="font-display font-bold text-xl text-pine-950 mb-2">
              This exchange is closed
            </h2>
            <p className="text-pine-600">
              Names were already drawn, so no new participants can join. Ask the host to
              start a new event if you were missed!
            </p>
          </Card>
        ) : (
          <JoinForm code={code} eventInfo={eventInfo} onJoined={() => setMembership(getMembership(code))} />
        )}
      </div>
    );
  }

  /* ---------- Joined: status views ---------- */
  if (!view) return <Spinner label="Checking your status…" />;

  const { me, event } = view;

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <div className="text-center mb-7 animate-fade-up">
        <h1 className="font-display font-black text-2xl text-pine-950">{event.name}</h1>
        <p className="text-pine-500 font-semibold text-sm mt-1">
          hosted by {event.host_name} · you joined as <strong>{me.name}</strong>
        </p>
      </div>

      {me.status === "removed" && (
        <Card className="p-8 text-center animate-fade-up">
          <UserX className="w-10 h-10 text-berry-500 mx-auto mb-4" />
          <h2 className="font-display font-bold text-xl text-pine-950 mb-2">
            You're not in this event
          </h2>
          <p className="text-pine-600 leading-relaxed">
            The host removed you from the participant list — this sometimes happens to
            clear duplicates. Check with them, or rejoin with a different name.
          </p>
          <Button variant="subtle" className="mt-6" onClick={startOver}>
            Rejoin with a different name
          </Button>
        </Card>
      )}

      {me.status === "pending" && event.status === "open" && (
        <Card className="p-8 text-center animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-gold-100 flex items-center justify-center mx-auto mb-4 animate-breathe">
            <Hourglass className="w-8 h-8 text-gold-600" />
          </div>
          <h2 className="font-display font-bold text-xl text-pine-950 mb-2">
            Waiting for the host ✋
          </h2>
          <p className="text-pine-600 leading-relaxed">
            You've asked to join. As soon as <strong>{event.host_name}</strong> approves
            you, this page will update by itself — keep it handy.
          </p>
          <div className="mt-5">
            <Badge tone="gold">
              <Users className="w-3.5 h-3.5" /> {event.approved_count} in so far
            </Badge>
          </div>
        </Card>
      )}

      {me.status === "approved" && event.status === "open" && (
        <Card className="p-8 text-center animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-pine-100 flex items-center justify-center mx-auto mb-4 animate-breathe">
            <PartyPopper className="w-8 h-8 text-pine-700" />
          </div>
          <h2 className="font-display font-bold text-xl text-pine-950 mb-2">You're in! 🎉</h2>
          <p className="text-pine-600 leading-relaxed">
            Now we wait for {event.host_name} to draw names. When it happens, your secret
            match appears right here — this page checks automatically.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Badge tone="pine">
              <Users className="w-3.5 h-3.5" /> {event.approved_count} participants
            </Badge>
          </div>
          <div className="mt-4">
            <EventSummary event={event} />
          </div>
        </Card>
      )}

      {event.status === "drawn" && me.status === "approved" && view.receiver && (
        <GiftReveal view={view} />
      )}

      {event.status === "drawn" && me.status === "pending" && (
        <Card className="p-8 text-center animate-fade-up">
          <Hourglass className="w-10 h-10 text-gold-600 mx-auto mb-4" />
          <h2 className="font-display font-bold text-xl text-pine-950 mb-2">
            The draw happened without you
          </h2>
          <p className="text-pine-600 leading-relaxed">
            The host drew names before approving your request, so you're not part of this
            round. Ask them to start a new event!
          </p>
        </Card>
      )}
    </div>
  );
}
