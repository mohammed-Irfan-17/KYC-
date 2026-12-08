import { Link } from "react-router-dom";
import {
  IconBookmark,
  IconCalendarEvent,
  IconMapPin,
  IconWorld,
} from "@tabler/icons-react";

import "./EventCard.css";

export function formatDate(
  value,
  options = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }
) {
  if (!value) {
    return "Date to be announced";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const datePart = new Intl.DateTimeFormat(undefined, {
    month: options.month,
    day: options.day,
    year: options.year,
  }).format(date);

  if (options.hour === undefined) {
    return datePart;
  }

  const timePart = new Intl.DateTimeFormat(undefined, {
    hour: options.hour,
    minute: options.minute,
    hour12: options.hour12,
  }).format(date);

  return `${datePart} · ${timePart}`;
}

function fallbackImage(eventType) {
  const imageByType = {
    HACKATHON: "photo-1518770660439-4636190af475",
    WORKSHOP: "photo-1516321318423-f06f85e504b3",
    SEMINAR: "photo-1475721027785-f74eccf877e2",
    CULTURAL: "photo-1501386761578-eac5c94b800a",
    SPORTS: "photo-1461896836934-ffe607ba8211",
    COMPETITION: "photo-1521737711867-e3b97375f902",
  };

  const photo =
    imageByType[eventType] || "photo-1523580494863-6f3031224c94";

  return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=80`;
}

function resolveStatusPill(event, management, showEventStatus, statusBadge) {
  if (statusBadge) {
    return statusBadge;
  }

  if (management && event.status) {
    return {
      label: event.status,
      variant: event.status.toLowerCase(),
    };
  }

  if (showEventStatus) {
    const status =
      event.eventStatus ||
      (event.status === "CANCELLED" ? "CANCELLED" : "UPCOMING");

    if (status === "CANCELLED") {
      return {
        label: "Cancelled by Organizer",
        variant: "cancelled-organizer",
      };
    }

    return {
      label: status,
      variant: status.toLowerCase(),
    };
  }

  return null;
}

export default function EventCard({
  event,
  saved = false,
  onSave,
  management = false,
  showEventStatus = false,
  statusBadge = null,
  extraAction = null,
  actionHref,
}) {
  const imageUrl = event.eventImageUrl || fallbackImage(event.eventType);

  // Preserve existing navigation
  const href = actionHref || `/student/events/${event.id}`;

  const pill = resolveStatusPill(
    event,
    management,
    showEventStatus,
    statusBadge
  );

  const isOnline = event.mode?.toUpperCase() === "ONLINE";

  return (
    <Link to={href} className="event-card">
      {/* ================= IMAGE SECTION ================= */}
      <div
        className="event-card-image"
        style={{
          backgroundImage: `
            linear-gradient(
              0deg,
              rgba(8,9,9,.38),
              transparent 60%
            ),
            url("${imageUrl}")
          `,
        }}
        role="img"
        aria-label={`View ${event.name}`}
      >
        {/* Event Category */}
        <span className="category-pill">
          {(event.eventType || "EVENT").replaceAll("_", " ")}
        </span>

        {/* Event Status */}
        {pill && (
          <span className={`status-pill status-${pill.variant}`}>
            {pill.label}
          </span>
        )}
      </div>

      {/* Bookmark button (prevents outer card link navigation on click) */}
      {onSave && (
        <button
          type="button"
          className={`bookmark-button${saved ? " is-saved" : ""}`}
          aria-label={
            saved ? "Remove from saved events" : "Save event"
          }
          aria-pressed={saved}
          title={saved ? "Remove saved event" : "Save event"}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSave(event);
          }}
        >
          <IconBookmark
            size={20}
            stroke={1.8}
            fill={saved ? "currentColor" : "none"}
          />
        </button>
      )}

      {/* ================= CONTENT SECTION ================= */}
      <div className="event-card-body">
        {/* Event Title and Description */}
        <div className="event-card-main">
          <h3 className="event-card-title">{event.name}</h3>

          {(event.shortDescription || event.description) && (
            <p className="event-card-description">
              {event.shortDescription || event.description}
            </p>
          )}
        </div>

        {/* Event Metadata + Mode Badge on Bottom Right */}
        <div className="event-meta">
          <div className="event-meta-list">
            {event.startTime && (
              <span className="event-meta-item">
                <IconCalendarEvent size={18} stroke={1.8} />
                <span>{formatDate(event.startTime)}</span>
              </span>
            )}

            {event.location && (
              <span className="event-meta-item">
                {isOnline ? (
                  <IconWorld size={18} stroke={1.8} />
                ) : (
                  <IconMapPin size={18} stroke={1.8} />
                )}
                <span>{event.location}</span>
              </span>
            )}
          </div>

          {event.mode && (
            <span className="mode-tag">
              <span className="mode-dot" />
              {event.mode}
            </span>
          )}
        </div>

        {/* Organizer name hidden from UI */}
        {/* {event.organizerName && (
          <span className="organizer-name">{event.organizerName}</span>
        )} */}

        {/* Optional management action (renders only when extraAction is passed) */}
        {extraAction && (
          <div
            className="event-card-extra"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {extraAction}
          </div>
        )}
      </div>
    </Link>
  );
}