import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IconArrowUpRight,
  IconCalendarEvent,
  IconCircleCheck,
  IconEdit,
  IconFileDescription,
  IconMapPin,
  IconPlus,
  IconRefresh,
  IconSparkles,
  IconUsers,
} from "@tabler/icons-react";
import { formatDate } from "../../common/EventCard/EventCard";
import { readSession } from "../../common/session";
import { getApplicants, getMyEvents } from "../../../services/OrganizerService";
import "./OrganizerDashboard.css";

function Busy({ text = "Loading your workspace…" }) {
  return (
    <section className="page-content organizer-dashboard-page">
      <div className="loading-state">
        <span className="loader" />
        <p>{text}</p>
      </div>
    </section>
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

function Metric({ value, label, sublabel, icon: Icon, delay = 0 }) {
  return (
    <div
      className="surface metric-card kyc-reveal"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="metric-card__top">
        <span className="metric-card__label">{label}</span>
        <span className="metric-card__badge" aria-hidden="true">
          <Icon size={19} stroke={1.8} />
        </span>
      </div>
      <div className="metric-value">{value}</div>
      {sublabel && <span className="metric-card__sub">{sublabel}</span>}
    </div>
  );
}

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [applicantCounts, setApplicantCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const session = readSession();
  const navigate = useNavigate();

  const loadDashboard = useCallback(async () => {
    const rows = await getMyEvents();
    const list = Array.isArray(rows) ? rows : [];

    const published = list.filter((event) => event.status === "PUBLISHED");
    const counts = await Promise.all(
      published.map(async (event) => {
        try {
          const users = await getApplicants(event.id);
          return [event.id, Array.isArray(users) ? users.length : 0];
        } catch {
          return [event.id, null];
        }
      })
    );

    return {
      list,
      countsMap: Object.fromEntries(counts),
    };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { list, countsMap } = await loadDashboard();
      setEvents(list);
      setApplicantCounts(countsMap);
    } catch (err) {
      setError(err.message || "Could not load your events.");
    } finally {
      setLoading(false);
    }
  }, [loadDashboard]);

  useEffect(() => {
    let active = true;

    loadDashboard()
      .then(({ list, countsMap }) => {
        if (!active) {
          return;
        }
        setEvents(list);
        setApplicantCounts(countsMap);
        setError("");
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
  }, [loadDashboard]);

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
      ".organizer-dashboard-page .kyc-reveal"
    );
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [loading, events.length]);

  const counts = useMemo(
    () => ({
      total: events.length,
      published: events.filter((event) => event.status === "PUBLISHED").length,
      draft: events.filter((event) => event.status === "DRAFT").length,
      cancelled: events.filter((event) => event.status === "CANCELLED").length,
    }),
    [events]
  );

  const totalApplicants = useMemo(
    () =>
      Object.values(applicantCounts).reduce(
        (sum, count) => sum + (typeof count === "number" ? count : 0),
        0
      ),
    [applicantCounts]
  );

  const recentEvents = useMemo(
    () =>
      [...events]
        .sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
        .slice(0, 4),
    [events]
  );

  const publishedEvents = useMemo(
    () => events.filter((event) => event.status === "PUBLISHED"),
    [events]
  );

  if (loading) {
    return <Busy />;
  }

  return (
    <section className="page-content organizer-dashboard-page">
      <div className="organizer-welcome kyc-reveal">
        <div className="organizer-welcome__copy">
          <span className="eyebrow">ORGANIZER WORKSPACE</span>
          <h1>Welcome back, {session?.username || "organizer"}.</h1>
          <p>
            Create events, monitor registrations, and keep your campus community
            in motion.
          </p>
        </div>
        <Link className="button button-primary" to="/organizer/events/new">
          <IconPlus size={18} stroke={2.1} />
          Create Event
        </Link>
      </div>

      {error && <Problem message={error} retry={refresh} />}

      <div className="metric-grid">
        <Metric
          value={counts.total}
          label="Total Events"
          sublabel={
            counts.cancelled > 0
              ? `${counts.cancelled} cancelled`
              : "All created events"
          }
          icon={IconCalendarEvent}
          delay={40}
        />
        <Metric
          value={counts.published}
          label="Published / Live"
          sublabel="Visible to students"
          icon={IconCircleCheck}
          delay={90}
        />
        <Metric
          value={counts.draft}
          label="Drafts"
          sublabel="Ready for edits"
          icon={IconFileDescription}
          delay={140}
        />
        <Metric
          value={totalApplicants}
          label="Total Applicants"
          sublabel="Across published events"
          icon={IconUsers}
          delay={190}
        />
      </div>

      <div className="dashboard-grid">
        <div
          className="surface dashboard-events kyc-reveal"
          style={{ transitionDelay: "120ms" }}
        >
          <div className="section-row">
            <div className="section-row__heading">
              <span className="section-icon-badge" aria-hidden="true">
                <IconCalendarEvent size={19} stroke={1.8} />
              </span>
              <div>
                <h2>Recent events</h2>
                <p>Your latest campus activity</p>
              </div>
            </div>
            <Link className="text-action" to="/organizer/events">
              View all <IconArrowUpRight size={15} stroke={1.9} />
            </Link>
          </div>

          {recentEvents.length ? (
            <div className="recent-events-list">
              {recentEvents.map((event) => {
                const isPublished = event.status === "PUBLISHED";
                const appCount = applicantCounts[event.id];
                const statusLower = (event.status || "draft").toLowerCase();
                const hasStartDate =
                     event.startTime &&
                         !Number.isNaN(new Date(event.startTime).getTime());

                return (
                  <div className="recent-event" key={event.id}>
                    <div className="recent-event__main">
                      
                      <div className={`recent-date ${!hasStartDate ? "recent-date--tba" : ""}`}>
                        {hasStartDate ? (
                          <>
                            <span>
                              {formatDate(event.startTime, {
                                month: "short",
                              }).toUpperCase()}
                            </span>
                            <strong>
                              {formatDate(event.startTime, {
                                day: "2-digit",
                              })}
                            </strong>
                          </>
                        ) : (
                          <>
                            <span>TBA</span>
                            <strong>--</strong>
                          </>
                        )}
                      </div>

                      <div className="recent-info">
                        <Link
                          className="recent-info__title"
                          to={`/organizer/events/${event.id}/edit`}
                        >
                          {event.name}
                        </Link>
                        <div className="recent-info__meta">
                          <small>
                            <IconMapPin size={14} stroke={1.8} />
                            <span>{event.location || "Location TBA"}</span>
                          </small>
                          {isPublished && (
                            <span className="applicant-chip">
                              <IconUsers size={13} stroke={1.8} />
                              {appCount === null || appCount === undefined
                                ? "—"
                                : appCount}{" "}
                              applicants
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="recent-event__aside">
                      <span className={`status-pill status-${statusLower}`}>
                        {event.status}
                      </span>

                      <div className="recent-event__links">
                        <Link
                          className="quick-link"
                          to={`/organizer/events/${event.id}/edit`}
                        >
                          <IconEdit size={14} stroke={1.8} />
                          Manage
                        </Link>
                        {isPublished && (
                          <Link
                            className="quick-link quick-link--gold"
                            to={`/organizer/events/${event.id}/applicants`}
                          >
                            <IconUsers size={14} stroke={1.8} />
                            Applicants
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-inline">
              <h3>Your first event starts here</h3>
              <p>Create an event to bring your campus community together.</p>
            </div>
          )}
        </div>

        <div
          className="surface dashboard-registration kyc-reveal"
          style={{ transitionDelay: "180ms" }}
        >
          <div className="section-row">
            <div className="section-row__heading">
              <span className="section-icon-badge" aria-hidden="true">
                <IconUsers size={19} stroke={1.8} />
              </span>
              <div>
                <h2>Registration overview</h2>
                <p>Registered students per published event</p>
              </div>
            </div>
          </div>

          {publishedEvents.length ? (
            <div className="registration-list">
              {publishedEvents.slice(0, 5).map((event) => {
                const count = applicantCounts[event.id];
                return (
                  <Link
                    className="registration-row"
                    key={event.id}
                    to={`/organizer/events/${event.id}/applicants`}
                  >
                    <span className="registration-row__name">{event.name}</span>
                    <strong className="registration-row__count">
                      {count === null || count === undefined ? "—" : count}
                    </strong>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="empty-inline">
              <p>Registration totals will appear when you publish events.</p>
            </div>
          )}

          <Link
            className="button button-outline full-width"
            to="/organizer/events"
          >
            Manage events
            <IconArrowUpRight size={16} stroke={1.8} />
          </Link>
        </div>
      </div>

      <div
        className="dashboard-actions kyc-reveal"
        style={{ transitionDelay: "220ms" }}
      >
        <span className="dashboard-actions__badge" aria-hidden="true">
          <IconSparkles size={20} stroke={1.8} />
        </span>
        <div className="dashboard-actions__copy">
          <strong>Keep your campus growing.</strong>
          <span>Every event is a chance to make a connection.</span>
        </div>
        <div className="dashboard-actions__btns">
          <Link className="button button-outline" to="/organizer/events">
            My Events
          </Link>
          <button
            type="button"
            className="button button-primary"
            onClick={() => navigate("/organizer/events/new")}
          >
            <IconPlus size={17} stroke={2} />
            Create an event
          </button>
        </div>
      </div>
    </section>
  );
}
