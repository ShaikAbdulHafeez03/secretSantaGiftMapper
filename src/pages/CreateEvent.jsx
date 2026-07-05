import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Crown, Sparkles } from "lucide-react";
import { Button, Card, Field, inputClass, ErrorNote } from "../components/ui";
import { createEvent, saveHostEvent, saveMembership } from "../lib/api";
import usePageMeta from "../hooks/usePageMeta";

export default function CreateEvent() {
  usePageMeta(
    "Host a Secret Santa Event — SantaSwap",
    "Create a free Secret Santa event: set a budget and date, share a QR code, approve participants, and draw names."
  );
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    hostName: "",
    budget: "",
    exchangeDate: "",
    notes: "",
    hostJoins: true,
    hostWishlist: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.hostName.trim()) {
      setError("Give your event a name and tell us yours.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await createEvent(form);
      saveHostEvent(res.event_id, {
        hostToken: res.host_token,
        joinCode: res.join_code,
        name: form.name.trim(),
      });
      if (res.participant_token) {
        saveMembership(res.join_code, {
          token: res.participant_token,
          name: form.hostName.trim(),
          eventName: form.name.trim(),
        });
      }
      navigate(`/host/${res.event_id}`, { state: { justCreated: true } });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="text-center mb-8 animate-fade-up">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-pine-800 shadow-lg shadow-pine-900/20 mb-4">
          <Crown className="w-7 h-7 text-gold-300" />
        </span>
        <h1 className="font-display font-black text-3xl text-pine-950">Host an event</h1>
        <p className="mt-2 text-pine-600">
          Set it up once — then just share the QR code and approve your guest list.
        </p>
      </div>

      <Card className="p-6 sm:p-8 animate-fade-up" style={{ animationDelay: "0.1s" }}>
        <form onSubmit={submit} className="space-y-5">
          <Field label="Event name" hint='Something everyone will recognize, like "Office Secret Santa 2026".'>
            <input
              className={inputClass}
              value={form.name}
              onChange={set("name")}
              placeholder="Family Gift Exchange"
              maxLength={80}
              autoFocus
            />
          </Field>

          <Field label="Your name">
            <input
              className={inputClass}
              value={form.hostName}
              onChange={set("hostName")}
              placeholder="e.g. Priya"
              maxLength={50}
            />
          </Field>

          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Gift budget" optional hint="Shown to everyone with their match.">
              <input
                className={inputClass}
                value={form.budget}
                onChange={set("budget")}
                placeholder="₹500 – ₹1000"
                maxLength={40}
              />
            </Field>
            <Field label="Exchange date" optional>
              <input
                type="date"
                className={inputClass}
                value={form.exchangeDate}
                onChange={set("exchangeDate")}
              />
            </Field>
          </div>

          <Field label="Notes for participants" optional hint="House rules, venue, theme — anything everyone should know.">
            <textarea
              className={`${inputClass} resize-none`}
              rows={3}
              value={form.notes}
              onChange={set("notes")}
              placeholder="Wrap your gift! We exchange at the Christmas lunch."
              maxLength={500}
            />
          </Field>

          <label className="flex items-start gap-3 rounded-xl border border-snow-200 bg-snow-50 p-4 cursor-pointer hover:bg-snow-100 transition-colors">
            <input
              type="checkbox"
              checked={form.hostJoins}
              onChange={set("hostJoins")}
              className="mt-1 w-5 h-5 accent-berry-600"
            />
            <span>
              <span className="block font-bold text-pine-900">I'm participating too</span>
              <span className="block text-sm text-pine-500">
                You'll be added as an approved participant and get your own secret match —
                assignments are hidden even from the host, so no spoilers.
              </span>
            </span>
          </label>

          {form.hostJoins && (
            <div className="animate-fade-up">
              <Field label="Your wishlist" optional hint="Gift hints for whoever draws you.">
                <input
                  className={inputClass}
                  value={form.hostWishlist}
                  onChange={set("hostWishlist")}
                  placeholder="Coffee, fantasy novels, cozy socks…"
                  maxLength={300}
                />
              </Field>
            </div>
          )}

          <ErrorNote>{error}</ErrorNote>

          <Button type="submit" loading={loading} className="w-full text-lg py-4">
            {!loading && <Sparkles className="w-5 h-5" />}
            {loading ? "Setting up your event…" : "Create event & get QR code"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
