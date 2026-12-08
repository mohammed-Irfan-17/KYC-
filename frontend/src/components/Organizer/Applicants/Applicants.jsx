import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  IconArrowLeft,
  IconCalendarEvent,
  IconCircleCheck,
  IconMail,
  IconMapPin,
  IconPhone,
  IconSchool,
  IconSearch,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { formatDate } from "../../common/EventCard/EventCard";
import {
  getApplicants,
  getEventById,
} from "../../../services/OrganizerService";
import "./Applicants.css";

function getInitials(name) {
  if (!name || !name.trim()) {
    return "?";
  }
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function Busy({ text = "Loading registrations…" }) {
  return (
    <section className="page-content organizer-applicants-page">
      <div className="loading-state">
        <span className="loader" />
        <p>{text}</p>
      </div>
    </section>
  );
}

function Problem({ message }) {
  return <div className="error-panel">{message}</div>;
}

export default function Applicants() {
  const { eventId } = useParams();

  const [event, setEvent] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [expandedRows, setExpandedRows] = useState({});

  useEffect(() => {
    let active = true;

    Promise.all([getEventById(eventId), getApplicants(eventId)])
      .then(([eventData, people]) => {
        if (!active) {
          return;
        }
        setEvent(eventData);
        setApplicants(Array.isArray(people) ? people : []);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load registered students.");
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
  }, [eventId]);

  const yearOptions = useMemo(
    () =>
      [
        ...new Set(applicants.map((person) => person.year).filter(Boolean)),
      ].sort(),
    [applicants]
  );

  const filteredApplicants = useMemo(() => {
    const term = query.trim().toLowerCase();
    return applicants.filter((person) => {
      if (yearFilter !== "ALL" && person.year !== yearFilter) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        person.name?.toLowerCase().includes(term) ||
        person.email?.toLowerCase().includes(term) ||
        person.college?.toLowerCase().includes(term)
      );
    });
  }, [applicants, query, yearFilter]);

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
      ".organizer-applicants-page .kyc-reveal"
    );
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [loading, filteredApplicants.length]);

  const toggleExpand = (rowKey) => {
    setExpandedRows((current) => ({
      ...current,
      [rowKey]: !current[rowKey],
    }));
  };

  if (loading) {
    return <Busy text="Loading registrations…" />;
  }

  const hasFilters = query.trim() !== "" || yearFilter !== "ALL";

  return (
    <section className="page-content organizer-applicants-page">
      <Link className="back-button kyc-reveal" to="/organizer/events">
        <IconArrowLeft size={17} stroke={1.8} />
        Back to My Events
      </Link>

      {error ? (
        <Problem message={error} />
      ) : (
        <>
          <div className="page-heading applicants-header kyc-reveal">
            <div className="applicants-header__main">
              <span className="eyebrow">REGISTRATIONS &amp; ATTENDEES</span>
              <h1>{event?.name}</h1>
              <div className="applicants-event-meta">
                {event?.location && (
                  <span className="meta-pill">
                    <IconMapPin size={15} stroke={1.8} />
                    {event.location}
                  </span>
                )}
                {event?.startTime && (
                  <span className="meta-pill">
                    <IconCalendarEvent size={15} stroke={1.8} />
                    {formatDate(event.startTime)}
                  </span>
                )}
              </div>
            </div>

            <div className="applicants-summary-pill">
              <span className="summary-pill__icon" aria-hidden="true">
                <IconUsers size={18} stroke={1.8} />
              </span>
              <div className="summary-pill__text">
                <strong>{applicants.length}</strong>
                <span>
                  {applicants.length === 1 ? "Applicant" : "Applicants"}
                </span>
              </div>
            </div>
          </div>

          {applicants.length > 0 && (
            <div
              className="applicants-filter-bar kyc-reveal"
              style={{ transitionDelay: "50ms" }}
            >
              <label className="search-field">
                <IconSearch size={18} stroke={1.8} className="filter-icon" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by student name, email, or college…"
                  aria-label="Search applicants"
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

              <label className="filter-select-wrap">
                <IconSchool size={17} stroke={1.8} className="filter-icon" />
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  aria-label="Filter by academic year"
                >
                  <option value="ALL">All years</option>
                  {yearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <div
            className="surface applicants-card kyc-reveal"
            style={{ transitionDelay: "90ms" }}
          >
            <div className="section-row">
              <div className="section-row__title">
                <h2>Registered students</h2>
                <p>
                  {hasFilters
                    ? `Showing ${filteredApplicants.length} of ${applicants.length} registered students`
                    : "Applicant details submitted during event registration"}
                </p>
              </div>
              <div className="section-row__right">
                {hasFilters && (
                  <button
                    type="button"
                    className="text-action"
                    onClick={() => {
                      setQuery("");
                      setYearFilter("ALL");
                    }}
                  >
                    <IconX size={14} stroke={2} />
                    Reset filters
                  </button>
                )}
                <span className="count-badge">{filteredApplicants.length}</span>
              </div>
            </div>

            {filteredApplicants.length ? (
              <div className="applicants-table-wrap">
                <table className="applicants-table">
                  <thead>
                    <tr>
                      <th scope="col">Student</th>
                      <th scope="col">Phone Number</th>
                      <th scope="col">College &amp; Year</th>
                      <th scope="col">Reason to Join</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplicants.map((person, index) => {
                      const rowKey = `${person.email || "applicant"}-${index}`;
                      const reason = person.reasonToJoin || "";
                      const isLongReason = reason.length > 100;
                      const isExpanded = Boolean(expandedRows[rowKey]);

                      return (
                        <tr key={rowKey}>
                          <td className="cell-student" data-label="Student">
                            <div className="student-cell">
                              <span
                                className="applicant-avatar"
                                aria-hidden="true"
                              >
                                {getInitials(person.name)}
                              </span>
                              <div className="student-cell__info">
                                <span className="student-cell__name">
                                  {person.name || "—"}
                                </span>
                                {person.email ? (
                                  <a
                                    className="student-cell__email"
                                    href={`mailto:${person.email}`}
                                  >
                                    <IconMail size={13} stroke={1.8} />
                                    <span>{person.email}</span>
                                  </a>
                                ) : (
                                  <span className="student-cell__muted">—</span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="cell-phone" data-label="Phone Number">
                            {person.phoneNumber ? (
                              <span className="phone-text">
                                <IconPhone size={14} stroke={1.8} />
                                {person.phoneNumber}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>

                          <td
                            className="cell-college"
                            data-label="College & Year"
                          >
                            <div className="college-cell">
                              <span className="college-cell__name">
                                {person.college || "—"}
                              </span>
                              {person.year && (
                                <span className="year-pill">{person.year}</span>
                              )}
                            </div>
                          </td>

                          <td
                            className="cell-reason"
                            data-label="Reason to Join"
                            title={reason || undefined}
                          >
                            {reason ? (
                              <div className="reason-wrap">
                                <p
                                  className={`reason-text${
                                    isLongReason && !isExpanded
                                      ? " is-clamped"
                                      : ""
                                  }`}
                                >
                                  {reason}
                                </p>
                                {isLongReason && (
                                  <button
                                    type="button"
                                    className="reason-toggle"
                                    onClick={() => toggleExpand(rowKey)}
                                  >
                                    {isExpanded ? "Show less" : "Read more"}
                                  </button>
                                )}
                              </div>
                            ) : (
                              "—"
                            )}
                          </td>

                          <td className="cell-status" data-label="Status">
                            <span className="reg-status-pill">
                              <IconCircleCheck size={13} stroke={2} />
                              Registered
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-inline">
                <span className="empty-icon">
                  <IconUsers size={22} stroke={1.8} />
                </span>
                <h3>
                  {hasFilters
                    ? "No matching applicants"
                    : "No students registered yet"}
                </h3>
                <p>
                  {hasFilters
                    ? "Try adjusting your search keyword or selected year filter."
                    : "Student registrations for this event will appear here automatically."}
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
