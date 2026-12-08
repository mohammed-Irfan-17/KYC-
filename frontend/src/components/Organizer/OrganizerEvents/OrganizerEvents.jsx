import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  IconCalendarEvent,
  IconCircleCheck,
  IconCircleX,
  IconEdit,
  IconFileDescription,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import EventCard from "../../common/EventCard/EventCard";
import { useToast } from "../../common/ToastProvider/ToastProvider";
import { cancelEvent, getMyEvents } from "../../../services/OrganizerService";
import "./OrganizerEvents.css";

const TAB_OPTIONS = [
  { key: "PUBLISHED", label: "Published", icon: IconCircleCheck },
  { key: "DRAFT", label: "Draft", icon: IconFileDescription },
  { key: "CANCELLED", label: "Cancelled", icon: IconCircleX },
];

function Busy({ text = "Loading your events…" }) {
  return (
    <div className="loading-state">
      <span className="loader" />
      <p>{text}</p>
    </div>
  );
}

function Problem({ message, retry }) {
  return (
    <div className="error-panel">
      <span>{message}</span>
      {retry && (
        <button type="button" className="text-action" onClick={retry}>
          <IconRefresh size={15} stroke={1.8} />
          Try again
        </button>
      )}
    </div>
  );
}

export default function OrganizerEvents() {
  const [events, setEvents] = useState([]);
  const [tab, setTab] = useState("PUBLISHED");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const toast = useToast();

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyEvents();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load your events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getMyEvents()
      .then((data) => {
        if (active) {
          setEvents(Array.isArray(data) ? data : []);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load your events.");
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
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return events.filter((event) => {
      if (event.status !== tab) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        event.name?.toLowerCase().includes(term) ||
        event.location?.toLowerCase().includes(term) ||
        event.eventType?.toLowerCase().includes(term)
      );
    });
  }, [events, tab, query]);

  // Smooth scroll-reveal observer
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
      { threshold: 0.05 }
    );

    const targets = document.querySelectorAll(
      ".organizer-events-page .kyc-reveal"
    );
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [loading, tab, filtered.length]);

  const cancel = async (event) => {
    if (!window.confirm(`Cancel “${event.name}”?`)) {
      return;
    }

    try {
      const updated = await cancelEvent(event.id);
      setEvents((rows) =>
        rows.map((row) => (row.id === event.id ? updated : row))
      );
      toast("Event cancelled.");
    } catch (err) {
      toast(err.message || "Could not cancel this event.", "error");
    }
  };

  const tabTotalCount = useMemo(
    () => events.filter((event) => event.status === tab).length,
    [events, tab]
  );

  return (
    <section className="page-content organizer-events-page">
      <div className="page-heading heading-with-action kyc-reveal">
        <div>
          <span className="eyebrow">ORGANIZER EVENTS</span>
          <h1>My events</h1>
          <p>Update details and stay close to your campus community.</p>
        </div>
        <Link className="button button-primary" to="/organizer/events/new">
          <IconPlus size={18} stroke={2.1} />
          Create Event
        </Link>
      </div>

      <div
        className="events-toolbar kyc-reveal"
        style={{ transitionDelay: "50ms" }}
      >
        <label className="search-field">
          <IconSearch size={18} stroke={1.8} className="filter-icon" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your events by title, venue, or category…"
            aria-label="Search organizer events"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <IconX size={14} stroke={2} />
            </button>
          )}
        </label>
      </div>

      <div
        className="tabs organizer-tabs kyc-reveal"
        role="tablist"
        style={{ transitionDelay: "90ms" }}
      >
        {TAB_OPTIONS.map(({ key, label, icon: TabIcon }) => {
          const count = events.filter((event) => event.status === key).length;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={tab === key ? "active" : ""}
              key={key}
              onClick={() => setTab(key)}
            >
              <TabIcon size={16} stroke={1.8} />
              {label}
              <span>{count}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <Busy text="Loading your events…" />
      ) : error ? (
        <Problem message={error} retry={refresh} />
      ) : filtered.length ? (
        <div className="event-grid">
          {filtered.map((event, idx) => (
            <div
              className="managed-card-wrap kyc-reveal"
              key={event.id}
              style={{ transitionDelay: `${(idx % 6) * 55}ms` }}
            >
              <EventCard
                event={event}
                management
                actionHref={`/organizer/events/${event.id}/edit`}
              />
              <div className="management-actions">
                <Link
                  className="button button-outline"
                  to={`/organizer/events/${event.id}/edit`}
                >
                  <IconEdit size={15} stroke={1.8} />
                  Edit
                </Link>
                {event.status === "PUBLISHED" && (
                  <Link
                    className="button button-gold-outline"
                    to={`/organizer/events/${event.id}/applicants`}
                  >
                    <IconUsers size={15} stroke={1.8} />
                    View Applicants
                  </Link>
                )}
                {event.status !== "CANCELLED" && (
                  <button
                    type="button"
                    className="button button-danger"
                    onClick={() => cancel(event)}
                  >
                    <IconCircleX size={15} stroke={1.8} />
                    Cancel Event
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state kyc-reveal">
          <span className="empty-icon">
            <IconCalendarEvent size={24} stroke={1.8} />
          </span>
          <h3>
            {query.trim() && tabTotalCount > 0
              ? "No matching events"
              : `No ${tab.toLowerCase()} events`}
          </h3>
          <p>
            {query.trim() && tabTotalCount > 0
              ? `No ${tab.toLowerCase()} events match “${query.trim()}”. Try another keyword or clear your search.`
              : tab === "DRAFT"
                ? "Save a new idea as a draft and continue editing when you’re ready."
                : "Events you create in this status will appear here."}
          </p>
          {query.trim() && tabTotalCount > 0 ? (
            <button
              type="button"
              className="button button-outline"
              onClick={() => setQuery("")}
            >
              <IconX size={16} stroke={1.8} />
              Clear search
            </button>
          ) : (
            tab !== "CANCELLED" && (
              <Link className="button button-primary" to="/organizer/events/new">
                <IconPlus size={17} stroke={2} />
                Create an event
              </Link>
            )
          )}
        </div>
      )}
    </section>
  );
}
