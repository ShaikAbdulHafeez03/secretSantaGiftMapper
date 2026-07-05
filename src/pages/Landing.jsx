import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  QrCode,
  UserCheck,
  Shuffle,
  Gift,
  Smartphone,
  Lock,
  ListChecks,
  Wallet,
  Zap,
  Users,
  ArrowRight,
  ChevronDown,
  PartyPopper,
  Crown,
  Ticket,
} from "lucide-react";
import Snowfall from "../components/Snowfall";
import { Button, Card } from "../components/ui";
import { listHostEvents, listMemberships } from "../lib/api";
import usePageMeta from "../hooks/usePageMeta";

const EVENT_STEPS = [
  {
    icon: Crown,
    title: "1. Create your event",
    text: "Name your exchange, set a gift budget and exchange date, and add any house rules. Takes under a minute — no account needed.",
  },
  {
    icon: QrCode,
    title: "2. Share the QR code",
    text: "You instantly get a QR code and invite link. Show the QR at the office, drop the link in the family group chat — people scan, type their name and wishlist, done.",
  },
  {
    icon: UserCheck,
    title: "3. Approve who's in",
    text: "Everyone who joins lands in your pending list. You decide who gets approved and who gets removed — no gate-crashers, no duplicate cousins.",
  },
  {
    icon: Shuffle,
    title: "4. Draw & reveal",
    text: "Hit draw once everyone's in. Each person privately sees only their own match on their own phone — not even you, the host, can peek.",
  },
];

const FEATURES = [
  {
    icon: QrCode,
    title: "QR code invites",
    text: "No typing links or collecting emails. Show one QR code and the whole room joins in seconds.",
  },
  {
    icon: UserCheck,
    title: "Host approval",
    text: "You control the guest list. Approve real participants, remove duplicates or pranksters before the draw.",
  },
  {
    icon: Lock,
    title: "Truly secret",
    text: "Assignments are private end to end. Each person sees only their own match — the host can play too, because even they can't peek.",
  },
  {
    icon: ListChecks,
    title: "Wishlists built in",
    text: "Participants can add gift hints when they join. Whoever draws them sees the wishlist with their match.",
  },
  {
    icon: Wallet,
    title: "Budget & date",
    text: "Set a spending limit and exchange date once — everyone sees them on their assignment card.",
  },
  {
    icon: Smartphone,
    title: "Works on any phone",
    text: "Nothing to install, no accounts to create. Any browser on any device, completely free.",
  },
  {
    icon: Shuffle,
    title: "Fair, self-proof draws",
    text: "The algorithm guarantees nobody ever draws their own name, no matter the group size.",
  },
  {
    icon: Zap,
    title: "Offline Quick Draw",
    text: "No time for invites? Pass one phone around the room and reveal matches on the spot.",
  },
];

const FAQS = [
  {
    q: "How does SantaSwap work?",
    a: "The host creates an event and gets a QR code plus an invite link. Participants scan the code, enter their name and an optional wishlist, and wait for approval. The host approves (or removes) each person, then draws names. Everyone opens their own link to privately see who they're gifting to.",
  },
  {
    q: "Do participants need an account or app?",
    a: "No. Nobody signs up for anything. Participants just scan the QR code or tap the invite link and type their name — it works in any mobile or desktop browser.",
  },
  {
    q: "Can the host see who got whom?",
    a: "No — and that's on purpose. Assignments are generated on the server and each person can only ever fetch their own. That means the host can join the exchange as a regular participant without spoiling their own surprise.",
  },
  {
    q: "What if two people have the same name?",
    a: "The event won't accept an exact duplicate name, so ask the second person to add a last initial (e.g. \"Alex R\"). The host can also remove any accidental duplicates before drawing.",
  },
  {
    q: "How many people do I need?",
    a: "Two approved participants is the technical minimum, but three or more keeps it properly secret — with two, you both know instantly who has you.",
  },
  {
    q: "Can someone join after names are drawn?",
    a: "No. Drawing locks the event so assignments stay fair. If you need to add someone, create a fresh event — it only takes a minute.",
  },
  {
    q: "I lost my assignment — can I see it again?",
    a: "Yes. Your assignment stays available on the same device and link you joined with. Just reopen the invite link and your match will be there.",
  },
  {
    q: "Is it really free?",
    a: "Completely. No ads, no premium tier, no group size limits.",
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-bold text-pine-900 hover:bg-snow-50 transition-colors"
        aria-expanded={open}
      >
        {q}
        <ChevronDown
          className={`w-5 h-5 shrink-0 text-pine-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-pine-600 leading-relaxed">{a}</p>
        </div>
      </div>
    </Card>
  );
}

export default function Landing() {
  usePageMeta(
    "SantaSwap — Free Secret Santa Generator with QR Code Invites",
    "Organize Secret Santa in seconds. Create an event, share a QR code, approve participants, and draw names — everyone privately sees only their own match."
  );
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const hostEvents = listHostEvents();
  const memberships = listMemberships();

  const goJoin = (e) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c) navigate(`/e/${c}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-pine-900 text-white">
        <Snowfall count={28} />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(60% 80% at 70% 20%, rgba(212,165,63,0.25), transparent), radial-gradient(50% 60% at 20% 80%, rgba(198,47,69,0.3), transparent)",
          }}
        />
        <div className="relative max-w-5xl mx-auto px-4 pt-16 pb-20 text-center">
          <div className="stagger">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-sm font-bold text-gold-300 backdrop-blur-sm">
              <PartyPopper className="w-4 h-4" /> 100% free · no signup · no peeking
            </span>
            <h1 className="font-display font-black text-4xl sm:text-6xl mt-6 leading-tight tracking-tight">
              Secret Santa,
              <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-gold-300 via-gold-400 to-berry-400">
                without the paper slips
              </span>
            </h1>
            <p className="mt-5 max-w-2xl mx-auto text-lg text-pine-100/90 leading-relaxed">
              Create a gift exchange, let everyone join by scanning a QR code, approve
              your guest list, and draw names. Each person privately sees only their own
              match — even the host stays surprised.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/create">
                <Button variant="primary" className="text-lg px-8 py-4 w-full sm:w-auto">
                  <Crown className="w-5 h-5" /> Host an Event
                </Button>
              </Link>
              <Link to="/quick">
                <Button
                  variant="outline"
                  className="text-lg px-8 py-4 w-full sm:w-auto border-white/40! text-white! hover:bg-white/10!"
                >
                  <Zap className="w-5 h-5" /> Quick Draw (one phone)
                </Button>
              </Link>
            </div>

            <form onSubmit={goJoin} className="mt-10 max-w-sm mx-auto">
              <p className="text-sm font-bold text-pine-100/80 mb-2 flex items-center justify-center gap-1.5">
                <Ticket className="w-4 h-4" /> Got an invite code?
              </p>
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. XK4P9M"
                  maxLength={6}
                  className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 font-mono font-bold tracking-[0.3em] text-center uppercase outline-none focus:border-gold-400 focus:ring-4 focus:ring-gold-400/20 transition-all backdrop-blur-sm"
                />
                <Button type="submit" variant="gold" disabled={code.trim().length < 4}>
                  Join <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Continue where you left off */}
      {(hostEvents.length > 0 || memberships.length > 0) && (
        <section className="max-w-5xl mx-auto px-4 -mt-8 relative z-10">
          <Card className="p-5 animate-fade-up">
            <h2 className="font-display font-bold text-lg text-pine-900 mb-3">
              Continue where you left off
            </h2>
            <div className="flex flex-wrap gap-2">
              {hostEvents.slice(0, 3).map((ev) => (
                <Link
                  key={ev.eventId}
                  to={`/host/${ev.eventId}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-pine-800 text-white px-4 py-2.5 text-sm font-bold hover:bg-pine-900 transition-colors"
                >
                  <Crown className="w-4 h-4 text-gold-300" /> {ev.name || "My event"}
                </Link>
              ))}
              {memberships.slice(0, 3).map((m) => (
                <Link
                  key={m.joinCode}
                  to={`/e/${m.joinCode}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-snow-100 border border-snow-200 text-pine-800 px-4 py-2.5 text-sm font-bold hover:bg-snow-200 transition-colors"
                >
                  <Gift className="w-4 h-4 text-berry-600" /> {m.eventName || m.joinCode}
                </Link>
              ))}
            </div>
          </Card>
        </section>
      )}

      {/* How it works — event mode */}
      <section className="max-w-5xl mx-auto px-4 py-20" id="how-it-works">
        <div className="text-center mb-12">
          <h2 className="font-display font-black text-3xl sm:text-4xl text-pine-950">
            How it works
          </h2>
          <p className="mt-3 text-pine-600 max-w-xl mx-auto">
            From "let's do Secret Santa!" to everyone knowing their match — in four steps,
            with zero spreadsheets.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-5 stagger">
          {EVENT_STEPS.map((s) => (
            <Card key={s.title} className="p-6 card-lift">
              <div className="w-12 h-12 rounded-xl bg-pine-100 flex items-center justify-center mb-4">
                <s.icon className="w-6 h-6 text-pine-700" />
              </div>
              <h3 className="font-display font-bold text-xl text-pine-950 mb-2">{s.title}</h3>
              <p className="text-pine-600 leading-relaxed">{s.text}</p>
            </Card>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/create">
            <Button variant="pine" className="px-8">
              Create your event <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Quick draw callout */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <Card className="p-8 sm:p-10 bg-linear-to-br from-pine-900 to-pine-800 border-pine-700! text-white overflow-hidden relative">
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-gold-400/10" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between">
            <div>
              <h2 className="font-display font-black text-2xl sm:text-3xl">
                Everyone's already in the room?
              </h2>
              <p className="mt-2 text-pine-100/90 max-w-lg leading-relaxed">
                Skip the invites. <strong>Quick Draw</strong> runs the whole exchange on one
                phone: add names, pass it around, and each person peeks at their match
                privately. Nothing is stored, nothing leaves the device.
              </p>
            </div>
            <Link to="/quick" className="shrink-0">
              <Button variant="gold" className="px-8">
                <Users className="w-5 h-5" /> Start Quick Draw
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Features */}
      <section className="bg-white border-y border-snow-200 py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display font-black text-3xl sm:text-4xl text-pine-950">
              Everything a gift exchange needs
            </h2>
            <p className="mt-3 text-pine-600">And nothing it doesn't.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="p-5 rounded-2xl border border-snow-200 bg-snow-50 card-lift"
              >
                <f.icon className="w-7 h-7 text-berry-600 mb-3" />
                <h3 className="font-bold text-pine-950 mb-1.5">{f.title}</h3>
                <p className="text-sm text-pine-600 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 py-20" id="faq">
        <div className="text-center mb-10">
          <h2 className="font-display font-black text-3xl sm:text-4xl text-pine-950">
            Frequently asked questions
          </h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((f) => (
            <FaqItem key={f.q} {...f} />
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-5xl mx-auto px-4 pb-8 text-center">
        <div className="relative overflow-hidden rounded-3xl bg-berry-700 text-white px-6 py-14">
          <Snowfall count={14} />
          <h2 className="relative font-display font-black text-3xl sm:text-4xl">
            Ready to draw names?
          </h2>
          <p className="relative mt-3 text-berry-100">
            Your event will be live before the kettle boils.
          </p>
          <div className="relative mt-7">
            <Link to="/create">
              <Button variant="gold" className="text-lg px-10 py-4">
                <Gift className="w-5 h-5" /> Host an Event — it's free
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
