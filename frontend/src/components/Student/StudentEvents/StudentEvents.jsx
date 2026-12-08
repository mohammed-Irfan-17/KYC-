import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  IconAdjustmentsHorizontal,
  IconArrowLeft,
  IconArrowsSort,
  IconBookmark,
  IconBookmarkFilled,
  IconBuilding,
  IconCalendarEvent,
  IconCalendarTime,
  IconCheck,
  IconCircleCheck,
  IconCircleX,
  IconClockHour4,
  IconCompass,
  IconMapPin,
  IconRefresh,
  IconSearch,
  IconWorld,
  IconX,
} from "@tabler/icons-react";
import EventCard, { formatDate } from "../../common/EventCard/EventCard";
import { useToast } from "../../common/ToastProvider/ToastProvider";
import {
  cancelRegistration,
  getAllEvents,
  getCancelledEvents,
  getRegisteredEvents,
  getSavedEvents,
  registerForEvent,
  saveEvent,
  unsaveEvent,
} from "../../../services/StudentService";
import "./StudentEvents.css";

const blankRegistration = {
  name: "",
  email: "",
  phoneNumber: "",
  college: "",
  year: "",
  reasonToJoin: "",
};

const yearOptions = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Postgraduate",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

function LoadingBlock({ label = "Loading campus events…" }) {
  return (
    <div className="loading-state">
      <span className="loader" />
      <p>{label}</p>
    </div>
  );
}

function EmptyState({ title, detail, href, action }) {
  return (
    <div className="empty-state kyc-reveal">
      <span className="empty-icon">
        <IconCalendarEvent size={24} />
      </span>
      <h3>{title}</h3>
      <p>{detail}</p>
      {href && (
        <Link className="button button-primary" to={href}>
          <IconCompass size={17} />
          {action}
        </Link>
      )}
    </div>
  );
}

export default function StudentEvents({ view }) {
  const [events, setEvents] = useState([]);
  const [saved, setSaved] = useState([]);
  const [registered, setRegistered] = useState([]);
  const [cancelled, setCancelled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [mode, setMode] = useState("ALL");
  const [sort, setSort] = useState("soonest");
  const [tab, setTab] = useState("saved");
  const [regForm, setRegForm] = useState(blankRegistration);
  const [regError, setRegError] = useState("");
  const [registering, setRegistering] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [modal, setModal] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();
  const { eventId } = useParams();

  const loadEventsData = useCallback(async () => {
    const [all, savedRows, registeredRows, cancelledRows] = await Promise.all([
      getAllEvents(),
      getSavedEvents(),
      getRegisteredEvents(),
      getCancelledEvents(),
    ]);

    return {
      all: Array.isArray(all) ? all : [],
      savedRows: Array.isArray(savedRows) ? savedRows : [],
      registeredRows: Array.isArray(registeredRows) ? registeredRows : [],
      cancelledRows: Array.isArray(cancelledRows) ? cancelledRows : [],
    };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await loadEventsData();
      setEvents(data.all);
      setSaved(data.savedRows);
      setRegistered(data.registeredRows);
      setCancelled(data.cancelledRows);
    } catch (err) {
      setError(err.message || "Could not load campus events.");
    } finally {
      setLoading(false);
    }
  }, [loadEventsData]);

  useEffect(() => {
    let active = true;

    loadEventsData()
      .then((data) => {
        if (!active) {
          return;
        }
        setEvents(data.all);
        setSaved(data.savedRows);
        setRegistered(data.registeredRows);
        setCancelled(data.cancelledRows);
        setError("");
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load campus events.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [loadEventsData]);

  const updateSaved = async (event) => {
    const exists = saved.some((row) => row.id === event.id);

    try {
      if (exists) {
        await unsaveEvent(event.id);
        setSaved((rows) => rows.filter((row) => row.id !== event.id));
        toast("Event removed from saved events.");
      } else {
        await saveEvent(event.id);
        setSaved((rows) =>
          rows.some((row) => row.id === event.id) ? rows : [...rows, event]
        );
        toast("Event saved for later.");
      }
    } catch (err) {
      toast(err.message || "Could not update saved events.", "error");
    }
  };

  const filtered = useMemo(
    () =>
      events
        .filter(
          (event) =>
            event.status === "PUBLISHED" &&
            event.name?.toLowerCase().includes(query.toLowerCase()) &&
            (category === "ALL" || event.eventType === category) &&
            (mode === "ALL" || event.mode === mode)
        )
        .sort((a, b) =>
          sort === "newest"
            ? new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            : new Date(a.startTime || 0) - new Date(b.startTime || 0)
        ),
    [events, query, category, mode, sort]
  );

  const cancelledItems = useMemo(() => {
    const items = [];
    const seenIds = new Set();

    cancelled.forEach((event) => {
      seenIds.add(event.id);
      items.push({
        event,
        badge: {
          label: "Cancelled by You",
          variant: "cancelled-you",
        },
      });
    });

    registered.forEach((event) => {
      const organizerCancelled =
        event.eventStatus === "CANCELLED" || event.status === "CANCELLED";
      if (organizerCancelled && !seenIds.has(event.id)) {
        seenIds.add(event.id);
        items.push({
          event,
          badge: {
            label: "Cancelled by Organizer",
            variant: "cancelled-organizer",
          },
        });
      }
    });

    return items;
  }, [cancelled, registered]);

  // Smooth scroll-reveal observer for cards & sections
  useEffect(() => {
    if (loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.08 }
    );

    const targets = document.querySelectorAll(".kyc-reveal");
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [loading, view, tab, filtered.length, cancelledItems.length]);

  const selected =
    events.find((event) => String(event.id) === String(eventId)) ||
    saved.find((event) => String(event.id) === String(eventId)) ||
    registered.find((event) => String(event.id) === String(eventId)) ||
    cancelled.find((event) => String(event.id) === String(eventId));

  const handleRegFieldChange = (event) => {
    const { name, value } = event.target;
    setRegForm((current) => ({ ...current, [name]: value }));
    if (regError) {
      setRegError("");
    }
  };

  const validateRegistration = () => {
    const name = regForm.name.trim();
    const email = regForm.email.trim();
    const phoneNumber = regForm.phoneNumber.trim();
    const college = regForm.college.trim();
    const year = regForm.year.trim();
    const reasonToJoin = regForm.reasonToJoin.trim();

    if (!name) {
      return "Full name is required.";
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return "Please enter a valid email address.";
    }
    if (!phoneNumber || !PHONE_REGEX.test(phoneNumber)) {
      return "Please enter a valid phone number (7–20 digits).";
    }
    if (!college) {
      return "College name is required.";
    }
    if (!year) {
      return "Please select your year.";
    }
    if (!reasonToJoin) {
      return "Please enter your reason to join.";
    }

    return "";
  };

  const submitRegistration = async (event) => {
    const validationError = validateRegistration();
    if (validationError) {
      setRegError(validationError);
      toast(validationError, "error");
      return;
    }

    setRegistering(true);
    setRegError("");

    const payload = {
      name: regForm.name.trim(),
      email: regForm.email.trim(),
      phoneNumber: regForm.phoneNumber.trim(),
      college: regForm.college.trim(),
      year: regForm.year.trim(),
      reasonToJoin: regForm.reasonToJoin.trim(),
    };

    try {
      await registerForEvent(event.id, payload);
      setRegistered((rows) => {
        const entry = { ...event, registrationStatus: "REGISTERED" };
        return rows.some((row) => row.id === event.id)
          ? rows.map((row) => (row.id === event.id ? entry : row))
          : [...rows, entry];
      });
      setCancelled((rows) => rows.filter((row) => row.id !== event.id));
      setModal(false);
      setRegForm(blankRegistration);
      toast("Your registration is confirmed.");
    } catch (err) {
      const msg = err.message || "Registration could not be completed.";
      setRegError(msg);
      toast(msg, "error");
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async (event) => {
    if (!window.confirm(`Cancel your registration for “${event.name}”?`)) {
      return;
    }

    setCancellingId(event.id);

    try {
      await cancelRegistration(event.id);
      setRegistered((rows) => rows.filter((row) => row.id !== event.id));
      setCancelled((rows) => {
        const entry = { ...event, registrationStatus: "CANCELLED" };
        return rows.some((row) => row.id === event.id)
          ? rows.map((row) => (row.id === event.id ? entry : row))
          : [entry, ...rows];
      });
      toast("Your registration has been cancelled.");
    } catch (err) {
      toast(err.message || "Could not cancel registration.", "error");
    } finally {
      setCancellingId(null);
    }
  };

  if (view === "detail" && !loading && error) {
    return (
      <section className="page-content">
        <button className="back-button" onClick={() => navigate(-1)}>
          <IconArrowLeft size={16} />
          Back to events
        </button>
        <div className="error-panel">{error}</div>
      </section>
    );
  }

  if (view === "detail") {
    if (loading) {
      return <LoadingBlock />;
    }

    if (!selected) {
      return (
        <section className="page-content">
          <button className="back-button" onClick={() => navigate(-1)}>
            <IconArrowLeft size={16} />
            Back to events
          </button>
          <EmptyState
            title="This event is unavailable"
            detail="It may have been removed or is no longer published."
            href="/student/events"
            action="Browse events"
          />
        </section>
      );
    }

    const isSaved = saved.some((row) => row.id === selected.id);
    const isRegistered = registered.some((row) => row.id === selected.id);
    const isCancelledByYou = cancelled.some((row) => row.id === selected.id);
    const isCancelledByOrganizer =
      selected.eventStatus === "CANCELLED" || selected.status === "CANCELLED";
    const isEnded = selected.eventStatus === "ENDED";
    const registrationBlocked =
      isRegistered || isCancelledByOrganizer || isEnded;

    const registerLabel = isCancelledByOrganizer
      ? "Cancelled by Organizer"
      : isEnded
        ? "Event has ended"
        : isRegistered
          ? "You're registered"
          : isCancelledByYou
            ? "Register again"
            : "Register for this event";

    const availabilityBadge = isCancelledByOrganizer
      ? { label: "Cancelled", variant: "danger" }
      : isEnded
        ? { label: "Event Ended", variant: "muted" }
        : isRegistered
          ? { label: "Registered ✓", variant: "success" }
          : { label: "Registration Open", variant: "open" };

    return (
      <section className="page-content student-events-page">
        <div className="detail-topbar kyc-reveal">
          <button
            type="button"
            className="back-button"
            onClick={() => navigate(-1)}
          >
            <IconArrowLeft size={16} />
            Back to events
          </button>

          <div className="detail-topbar__status">
            {isCancelledByOrganizer ? (
              <span className="detail-status-pill detail-status-pill--danger">
                Cancelled by Organizer
              </span>
            ) : isEnded ? (
              <span className="detail-status-pill detail-status-pill--muted">
                Event Ended
              </span>
            ) : isRegistered ? (
              <span className="detail-status-pill detail-status-pill--success">
                <IconCircleCheck size={14} />
                Registered
              </span>
            ) : isCancelledByYou ? (
              <span className="detail-status-pill detail-status-pill--warning">
                Cancelled by You
              </span>
            ) : null}

            {selected.mode && (
              <span className="detail-mode-pill">
                <span className="detail-mode-pill__dot" aria-hidden="true" />
                {selected.mode === "ONLINE" ? (
                  <IconWorld size={14} />
                ) : (
                  <IconMapPin size={14} />
                )}
                {selected.mode}
              </span>
            )}
          </div>
        </div>

        <div className="detail-layout">
          <div
            className="detail-hero kyc-reveal"
            style={
              selected.eventImageUrl
                ? {
                    backgroundImage: `linear-gradient(180deg, rgba(8, 9, 9, 0.2) 0%, rgba(8, 9, 9, 0.72) 55%, rgba(8, 9, 9, 0.96) 100%), linear-gradient(90deg, rgba(8, 9, 9, 0.88) 0%, rgba(8, 9, 9, 0.35) 65%, transparent 100%), url(${selected.eventImageUrl})`,
                  }
                : undefined
            }
          >
            <div className="detail-hero__content">
              <div className="detail-badges">
                {selected.eventType && (
                  <span className="detail-category-pill">
                    {selected.eventType}
                  </span>
                )}
                {selected.mode && (
                  <span className="detail-format-pill">
                    <span
                      className="detail-format-pill__dot"
                      aria-hidden="true"
                    />
                    {selected.mode}
                  </span>
                )}
              </div>

              <h1>{selected.name}</h1>
              {selected.shortDescription && <p>{selected.shortDescription}</p>}

              <div className="detail-meta">
                <span className="detail-meta-pill">
                  <IconCalendarEvent size={17} />
                  <span>
                    {formatDate(selected.startTime, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                </span>
                <span className="detail-meta-pill">
                  {selected.mode === "ONLINE" ? (
                    <IconWorld size={17} />
                  ) : (
                    <IconMapPin size={17} />
                  )}
                  <span>{selected.location}</span>
                </span>
              </div>
            </div>
          </div>

          <aside className="surface detail-aside kyc-reveal">
            <span
              className={`detail-availability detail-availability--${availabilityBadge.variant}`}
            >
              {availabilityBadge.variant === "open" && (
                <span className="detail-availability__dot" aria-hidden="true" />
              )}
              {availabilityBadge.label}
            </span>

            <h2>Be part of what’s next.</h2>
            <p>
              {isCancelledByOrganizer
                ? "This event has been cancelled by the organizer."
                : isCancelledByYou
                  ? "You previously cancelled your registration for this event."
                  : "Save this event for later or register to reserve your place."}
            </p>
            <button
              className="button button-primary full-width"
              disabled={registrationBlocked}
              onClick={() => {
                setRegError("");
                setModal(true);
              }}
            >
              {isRegistered ? (
                <IconCircleCheck size={17} />
              ) : (
                <IconCalendarEvent size={17} />
              )}
              {registerLabel}
            </button>
            {isRegistered && !isCancelledByOrganizer && !isEnded && (
              <button
                className="button button-danger full-width"
                disabled={cancellingId === selected.id}
                onClick={() => handleCancelRegistration(selected)}
              >
                <IconCircleX size={17} />
                {cancellingId === selected.id
                  ? "Cancelling…"
                  : "Cancel registration"}
              </button>
            )}
            <button
              className="button button-outline full-width"
              onClick={() => updateSaved(selected)}
            >
              {isSaved ? (
                <IconBookmarkFilled size={17} className="gold-icon" />
              ) : (
                <IconBookmark size={17} />
              )}
              {isSaved ? "Remove from saved" : "Save event"}
            </button>
          </aside>

          <section className="surface detail-copy kyc-reveal">
            <div className="detail-copy__head">
              <span className="eyebrow">ABOUT THE EVENT</span>
              <h2 className="detail-copy__title">Event Overview</h2>
            </div>

            <p className="detail-copy__body">{selected.description}</p>

            <div className="detail-extra">
              <div className="detail-extra-card">
                <span className="detail-extra-card__icon" aria-hidden="true">
                  <IconBuilding size={18} />
                </span>
                <div className="detail-extra-card__info">
                  <small>Hosted by</small>
                  <strong>{selected.organizerName}</strong>
                </div>
              </div>

              <div className="detail-extra-card">
                <span className="detail-extra-card__icon" aria-hidden="true">
                  <IconClockHour4 size={18} />
                </span>
                <div className="detail-extra-card__info">
                  <small>Registration deadline</small>
                  <strong>
                    {formatDate(selected.registerDeadline, {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </strong>
                </div>
              </div>

              <div className="detail-extra-card">
                <span className="detail-extra-card__icon" aria-hidden="true">
                  <IconCalendarTime size={18} />
                </span>
                <div className="detail-extra-card__info">
                  <small>Ends</small>
                  <strong>
                    {formatDate(selected.endTime, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </strong>
                </div>
              </div>
            </div>
          </section>
        </div>

        {modal &&
          createPortal(
            <div
              className="student-events-page modal-backdrop"
              onMouseDown={(event) =>
                event.target === event.currentTarget && setModal(false)
              }
            >
              <form
                className="modal-card modal-card--wide"
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  submitRegistration(selected);
                }}
              >
                <button
                  className="modal-close"
                  type="button"
                  aria-label="Close registration modal"
                  onClick={() => setModal(false)}
                >
                  <IconX size={18} />
                </button>
                <div className="modal-header">
                  <span className="eyebrow">Event registration</span>
                  <h2>Save your place</h2>
                  <p>{selected.name}</p>
                </div>

                {regError && <div className="inline-notice">{regError}</div>}

                <div className="form-grid">
                  <label className="field">
                    Full Name *
                    <input
                      name="name"
                      type="text"
                      maxLength={100}
                      value={regForm.name}
                      onChange={handleRegFieldChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </label>

                  <label className="field">
                    Email *
                    <input
                      name="email"
                      type="email"
                      maxLength={150}
                      value={regForm.email}
                      onChange={handleRegFieldChange}
                      placeholder="you@college.edu"
                      required
                    />
                  </label>

                  <label className="field">
                    Phone Number *
                    <input
                      name="phoneNumber"
                      type="tel"
                      maxLength={20}
                      value={regForm.phoneNumber}
                      onChange={handleRegFieldChange}
                      placeholder="e.g. +91 9876543210"
                      required
                    />
                  </label>

                  <label className="field">
                    College *
                    <input
                      name="college"
                      type="text"
                      maxLength={150}
                      value={regForm.college}
                      onChange={handleRegFieldChange}
                      placeholder="Enter your college name"
                      required
                    />
                  </label>

                  <label className="field field-wide">
                    Year *
                    <select
                      name="year"
                      value={regForm.year}
                      onChange={handleRegFieldChange}
                      required
                    >
                      <option value="">Select year</option>
                      {yearOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field field-wide" htmlFor="reasonToJoin">
                    Reason to Join *
                    <textarea
                      id="reasonToJoin"
                      name="reasonToJoin"
                      rows="3"
                      maxLength="1000"
                      value={regForm.reasonToJoin}
                      onChange={handleRegFieldChange}
                      placeholder="Tell the organizers what brings you here…"
                      required
                    />
                  </label>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() => setModal(false)}
                  >
                    <IconArrowLeft size={16} />
                    Go back
                  </button>
                  <button
                    type="submit"
                    className="button button-primary"
                    disabled={registering}
                  >
                    <IconCheck size={16} />
                    {registering ? "Submitting…" : "Confirm registration"}
                  </button>
                </div>
              </form>
            </div>,
            document.body
          )}
      </section>
    );
  }

  if (view === "mine") {
    const rows = tab === "saved" ? saved : registered;

    return (
    <section className="page-content student-events-page">

        <div className="page-heading kyc-reveal">
          <span className="eyebrow">Your campus journey</span>
          <h1>My events</h1>
          <p>Keep the opportunities you care about close.</p>
        </div>

        <div className="tabs kyc-reveal" role="tablist">
          <button
            className={tab === "saved" ? "active" : ""}
            onClick={() => setTab("saved")}
          >
            <IconBookmark size={15} />
            Saved <span>{saved.length}</span>
          </button>
          <button
            className={tab === "applied" ? "active" : ""}
            onClick={() => setTab("applied")}
          >
            <IconCircleCheck size={15} />
            Applied <span>{registered.length}</span>
          </button>
          <button
            className={tab === "cancelled" ? "active" : ""}
            onClick={() => setTab("cancelled")}
          >
            <IconCircleX size={15} />
            Cancelled <span>{cancelledItems.length}</span>
          </button>
        </div>

        {loading ? (
          <LoadingBlock label="Loading your events…" />
        ) : error ? (
          <div className="error-panel">
            {error}
            <button className="text-action" onClick={refresh}>
              <IconRefresh size={15} />
              Try again
            </button>
          </div>
        ) : tab === "cancelled" ? (
          cancelledItems.length ? (
            <div className="event-grid">
              {cancelledItems.map(({ event, badge }, idx) => (
                <div
                  key={event.id}
                  className="student-card-wrap kyc-reveal"
                  style={{ transitionDelay: `${idx * 55}ms` }}
                >
                  <EventCard event={event} statusBadge={badge} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No cancelled events"
              detail="Registrations you cancel or events cancelled by organizers will appear here."
              href="/student/events"
              action="Explore events"
            />
          )
        ) : rows.length ? (
          <div className="event-grid">
            {rows.map((event, idx) => {
              const isOrganizerCancelled =
                event.eventStatus === "CANCELLED" ||
                event.status === "CANCELLED";
              const isEnded = event.eventStatus === "ENDED";
              const canCancel =
                tab === "applied" && !isOrganizerCancelled && !isEnded;

              return (
                <div
                  className="student-card-wrap kyc-reveal"
                  key={event.id}
                  style={{ transitionDelay: `${idx * 55}ms` }}
                >
                  <EventCard
                    event={event}
                    saved={tab === "saved"}
                    onSave={tab === "saved" ? updateSaved : undefined}
                    showEventStatus
                  />
                  {canCancel && (
                    <div className="student-card-actions">
                      <button
                        className="button button-danger button-small full-width"
                        disabled={cancellingId === event.id}
                        onClick={() => handleCancelRegistration(event)}
                      >
                        <IconCircleX size={15} />
                        {cancellingId === event.id
                          ? "Cancelling…"
                          : "Cancel registration"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={
              tab === "saved"
                ? "Your saved list is ready"
                : "Your next chapter starts here"
            }
            detail={
              tab === "saved"
                ? "Bookmark events that catch your eye and find them here."
                : "When you register for an event, it will show up here."
            }
            href="/student/events"
            action="Explore events"
          />
        )}
      </section>
    );
  }

  const hasActiveFilters =
    query.trim() !== "" || category !== "ALL" || mode !== "ALL";

  return (
<section className="page-content student-events-page">
        <div className="page-heading kyc-reveal">
        <span className="eyebrow">Discover something new</span>
        <h1>Find your next opportunity.</h1>
        <p>Fresh ideas, new people, and experiences worth showing up for.</p>
      </div>

      {/* ENHANCED GLASSMORPHIC SEARCH & FILTER BAR */}
      <div className="filter-bar kyc-reveal">
        <label className="search-field">
          <IconSearch size={18} className="filter-icon" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search hackathons, workshops, seminars…"
            aria-label="Search events"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <IconX size={14} />
            </button>
          )}
        </label>

        <label className="filter-select-wrap">
          <IconAdjustmentsHorizontal size={17} className="filter-icon" />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="ALL">All categories</option>
            {[...new Set(events.map((event) => event.eventType).filter(Boolean))]
              .sort()
              .map((value) => (
                <option key={value}>{value}</option>
              ))}
          </select>
        </label>

        <label className="filter-select-wrap">
          <IconWorld size={17} className="filter-icon" />
          <select
            value={mode}
            onChange={(event) => setMode(event.target.value)}
            aria-label="Filter by event mode"
          >
            <option value="ALL">Any format</option>
            {[...new Set(events.map((event) => event.mode).filter(Boolean))]
              .sort()
              .map((value) => (
                <option key={value}>{value}</option>
              ))}
          </select>
        </label>

        <label className="filter-select-wrap">
          <IconArrowsSort size={17} className="filter-icon" />
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort events"
          >
            <option value="soonest">Soonest first</option>
            <option value="newest">Recently added</option>
          </select>
        </label>
      </div>

      {loading ? (
        <LoadingBlock />
      ) : error ? (
        <div className="error-panel">
          {error}
          <button className="text-action" onClick={refresh}>
            <IconRefresh size={15} />
            Try again
          </button>
        </div>
      ) : filtered.length ? (
        <>
          <div className="section-row kyc-reveal">
            <div>
              <h2>Upcoming events</h2>
              <p>
                {filtered.length} {filtered.length === 1 ? "event" : "events"} to
                explore
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                className="text-action"
                onClick={() => {
                  setQuery("");
                  setCategory("ALL");
                  setMode("ALL");
                }}
              >
                <IconX size={14} />
                Reset filters
              </button>
            )}
          </div>

          <div className="event-grid">
            {filtered.map((event, idx) => (
              <div
                key={event.id}
                className="student-card-wrap kyc-reveal"
                style={{ transitionDelay: `${(idx % 6) * 55}ms` }}
              >
                <EventCard
                  event={event}
                  saved={saved.some((row) => row.id === event.id)}
                  onSave={updateSaved}
                />
              </div>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="No events match those filters"
          detail="Try a different search or clear a filter to see more."
        />
      )}
    </section>
  );
}