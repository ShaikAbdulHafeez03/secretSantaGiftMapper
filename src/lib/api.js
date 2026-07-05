import { supabase } from "./supabase";

const FRIENDLY_ERRORS = {
  EVENT_NOT_FOUND: "We couldn't find an event with that code. Double-check it and try again.",
  EVENT_LOCKED: "Names have already been drawn for this event, so it's closed to changes.",
  NAME_TAKEN: "Someone with this name is already in the event. Add a last initial to tell yourselves apart!",
  NOT_AUTHORIZED: "You don't have host access to this event on this device.",
  ALREADY_DRAWN: "Names have already been drawn for this event.",
  NOT_ENOUGH_PARTICIPANTS: "You need at least 2 approved participants before drawing names.",
  NOT_FOUND: "This invite link is no longer valid.",
};

async function rpc(fn, args) {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) {
    const code = Object.keys(FRIENDLY_ERRORS).find((k) => error.message?.includes(k));
    throw new Error(code ? FRIENDLY_ERRORS[code] : "Something went wrong. Please try again.");
  }
  return data;
}

export const createEvent = (event) =>
  rpc("create_event", {
    p_name: event.name,
    p_host_name: event.hostName,
    p_budget: event.budget || null,
    p_exchange_date: event.exchangeDate || null,
    p_notes: event.notes || null,
    p_host_joins: event.hostJoins,
    p_host_wishlist: event.hostWishlist || null,
  });

export const getEventPublic = (joinCode) => rpc("get_event_public", { p_join_code: joinCode });

export const joinEvent = ({ joinCode, name, wishlist }) =>
  rpc("join_event", { p_join_code: joinCode, p_name: name, p_wishlist: wishlist || null });

export const getHostView = (eventId, hostToken) =>
  rpc("get_host_view", { p_event_id: eventId, p_host_token: hostToken });

export const setParticipantStatus = (eventId, hostToken, participantId, status) =>
  rpc("set_participant_status", {
    p_event_id: eventId,
    p_host_token: hostToken,
    p_participant_id: participantId,
    p_status: status,
  });

export const drawNames = (eventId, hostToken) =>
  rpc("draw_names", { p_event_id: eventId, p_host_token: hostToken });

export const getMyView = (token) => rpc("get_my_view", { p_token: token });

/* ---------- Local device identity (no accounts) ---------- */

const HOST_PREFIX = "santaswap.host.";
const MEMBER_PREFIX = "santaswap.member.";

export function saveHostEvent(eventId, record) {
  localStorage.setItem(HOST_PREFIX + eventId, JSON.stringify({ ...record, savedAt: Date.now() }));
}

export function getHostEvent(eventId) {
  try {
    return JSON.parse(localStorage.getItem(HOST_PREFIX + eventId));
  } catch {
    return null;
  }
}

export function listHostEvents() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(HOST_PREFIX))
    .map((k) => {
      try {
        return { eventId: k.slice(HOST_PREFIX.length), ...JSON.parse(localStorage.getItem(k)) };
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
}

export function saveMembership(joinCode, record) {
  localStorage.setItem(
    MEMBER_PREFIX + joinCode.toUpperCase(),
    JSON.stringify({ ...record, savedAt: Date.now() })
  );
}

export function getMembership(joinCode) {
  try {
    return JSON.parse(localStorage.getItem(MEMBER_PREFIX + joinCode.toUpperCase()));
  } catch {
    return null;
  }
}

export function clearMembership(joinCode) {
  localStorage.removeItem(MEMBER_PREFIX + joinCode.toUpperCase());
}

export function listMemberships() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(MEMBER_PREFIX))
    .map((k) => {
      try {
        return { joinCode: k.slice(MEMBER_PREFIX.length), ...JSON.parse(localStorage.getItem(k)) };
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
}
