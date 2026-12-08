import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  IconArrowLeft,
  IconCalendarEvent,
  IconCalendarTime,
  IconCategory,
  IconCheck,
  IconClockHour4,
  IconDeviceFloppy,
  IconFileDescription,
  IconMapPin,
  IconSend,
  IconSparkles,
  IconWorld,
} from "@tabler/icons-react";
import { useToast } from "../../common/ToastProvider/ToastProvider";
import ImagePicker from "../../common/ImagePicker/ImagePicker";
import {
  createEvent,
  getEventById,
  saveDraftEvent,
  updateEvent,
} from "../../../services/OrganizerService";
import {
  deleteEventImage,
  uploadEventImage,
} from "../../../services/ImageService";
import "./OrganizerForm.css";

const blankEvent = {
  name: "",
  shortDescription: "",
  description: "",
  eventType: "WORKSHOP",
  location: "",
  startTime: "",
  endTime: "",
  registerDeadline: "",
  mode: "OFFLINE",
  eventImageUrl: "",
};

const eventTypeOptions = [
  "HACKATHON",
  "WORKSHOP",
  "SEMINAR",
  "COMPETITION",
  "CULTURAL",
  "SPORTS",
  "TECHNICAL",
  "ENTREPRENEURSHIP",
  "OTHER",
];

const modeOptions = ["ONLINE", "OFFLINE", "BOTH"];

function localDateTime(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 16);
  }

  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function Busy({ text = "Loading event details…" }) {
  return (
    <section className="page-content organizer-form-page">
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

export default function OrganizerForm() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const editing = Boolean(eventId);

  const [form, setForm] = useState(blankEvent);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!eventId) {
      return;
    }

    let active = true;

    getEventById(eventId)
      .then((data) => {
        if (active) {
          setForm({
            ...blankEvent,
            ...data,
            startTime: localDateTime(data.startTime),
            endTime: localDateTime(data.endTime),
            registerDeadline: localDateTime(data.registerDeadline),
            eventImageUrl: data.eventImageUrl || "",
          });
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not find this event.");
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
      ".organizer-form-page .kyc-reveal"
    );
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [loading]);

  const change = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleImageChange = (file) => {
    setPendingImage(file);
    if (file) {
      setRemoveExistingImage(false);
    }
  };

  const handleRemoveExistingImage = async () => {
    if (!editing) {
      setPendingImage(null);
      setForm((current) => ({ ...current, eventImageUrl: "" }));
      return;
    }

    setRemoveExistingImage(true);
    setPendingImage(null);
    setForm((current) => ({ ...current, eventImageUrl: "" }));
  };

  const syncEventImage = async (savedEventId) => {
    if (removeExistingImage && editing) {
      await deleteEventImage(savedEventId);
    }

    if (pendingImage) {
      await uploadEventImage(savedEventId, pendingImage);
    }
  };

  const submit = async (event, draft = false) => {
    event.preventDefault();

    if (!draft) {
      if (!form.name.trim()) {
        return toast("Event name is required.", "error");
      }

      if (!form.shortDescription.trim()) {
        return toast("Short description is required.", "error");
      }

      if (!form.description.trim()) {
        return toast("Description is required.", "error");
      }

      if (!form.eventType) {
        return toast("Please select an event type.", "error");
      }

      if (!form.location.trim()) {
        return toast("Event location is required.", "error");
      }

      if (!form.startTime || !form.endTime) {
        return toast("Start time and end time are required.", "error");
      }

      if (!form.mode) {
        return toast("Please select an event mode.", "error");
      }

      const start = new Date(form.startTime);
      const end = new Date(form.endTime);
      const deadline = form.registerDeadline
        ? new Date(form.registerDeadline)
        : null;

      if (end <= start) {
        return toast("The end time must be after the start time.", "error");
      }

      if (deadline && deadline > start) {
        return toast(
          "The registration deadline must be before the event starts.",
          "error"
        );
      }
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      eventType: form.eventType || null,
      location: form.location.trim(),
      startTime: form.startTime || null,
      endTime: form.endTime || null,
      registerDeadline: form.registerDeadline || null,
      mode: form.mode || null,
    };

    try {
      let saved;

      if (editing) {
        saved = await updateEvent({
          ...payload,
          id: Number(eventId),
        });
      } else {
        saved = await (draft ? saveDraftEvent(payload) : createEvent(payload));
      }

      if (pendingImage || removeExistingImage) {
        setImageBusy(true);
        try {
          await syncEventImage(saved.id);
        } catch (imgErr) {
          toast(
            `Event saved, but image sync failed: ${imgErr.message}`,
            "error"
          );
          if (!editing && saved?.id) {
            navigate(`/organizer/events/${saved.id}/edit`);
          }
          return;
        }
      }

      toast(
        editing
          ? "Event details updated."
          : draft
            ? "Event saved as a draft."
            : "Event published."
      );

      navigate("/organizer/events");
    } catch (err) {
      toast(err.message || "Event could not be saved.", "error");
    } finally {
      setSaving(false);
      setImageBusy(false);
    }
  };

  if (loading) {
    return <Busy text="Loading event details…" />;
  }

  const hasSchedule = Boolean(form.startTime && form.endTime);
  const hasBanner = Boolean(form.eventImageUrl || pendingImage);
  const hasBasics = Boolean(
    form.name.trim() && form.shortDescription.trim() && form.description.trim()
  );

  return (
    <section className="page-content organizer-form-page">
      <button
        type="button"
        className="back-button kyc-reveal"
        onClick={() => navigate(-1)}
      >
        <IconArrowLeft size={17} stroke={1.8} />
        Back to My Events
      </button>

      <div className="page-heading kyc-reveal">
        <span className="eyebrow">EVENT STUDIO</span>
        <h1>{editing ? "Edit event" : "Create an event"}</h1>
        <p>
          {editing
            ? "Refine your schedule, venue, and presentation for campus students."
            : "Bring a new campus experience to life with clear details and schedule."}
        </p>
      </div>

      {error && <Problem message={error} />}

      <form
        className="surface event-form kyc-reveal"
        style={{ transitionDelay: "70ms" }}
        onSubmit={(event) => submit(event, false)}
        noValidate
      >
        <div className="form-sections">
          {/* SECTION 1: EVENT BANNER & CORE DETAILS */}
          <div className="form-section-block">
            <div className="form-section-title">
              <span className="section-title-icon" aria-hidden="true">
                <IconSparkles size={18} stroke={1.8} />
              </span>
              <div>
                <h2>Event Banner &amp; Core Details</h2>
                <p>Set your cover image, title, category, and story.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="field field-wide">
                <ImagePicker
                  label="Event cover image"
                  currentUrl={form.eventImageUrl}
                  onFileChange={handleImageChange}
                  onRemoveExisting={handleRemoveExistingImage}
                  disabled={saving || imageBusy}
                />
              </div>

              <label className="field">
                <span className="field-label">
                  <span>
                    <IconCalendarEvent size={14} stroke={1.8} /> Event name *
                  </span>
                  <small>{form.name.length}/100</small>
                </span>
                <input
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={change}
                  required
                  maxLength={100}
                  placeholder="e.g. Campus Tech Hackathon 2026"
                />
              </label>

              <label className="field">
                <span className="field-label">
                  <span>
                    <IconCategory size={14} stroke={1.8} /> Category
                  </span>
                </span>
                <select
                  name="eventType"
                  value={form.eventType}
                  onChange={change}
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {eventTypeOptions.map((item) => (
                    <option key={item} value={item}>
                      {item.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field field-wide">
                <span className="field-label">
                  <span>
                    <IconFileDescription size={14} stroke={1.8} /> Short
                    description
                  </span>
                  <small>{form.shortDescription.length}/200</small>
                </span>
                <input
                  name="shortDescription"
                  type="text"
                  value={form.shortDescription}
                  onChange={change}
                  maxLength={200}
                  placeholder="A crisp one-line hook shown on event discovery cards"
                />
              </label>

              <label className="field field-wide">
                <span className="field-label">
                  <span>
                    <IconFileDescription size={14} stroke={1.8} /> Full
                    description *
                  </span>
                </span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={change}
                  required
                  rows="6"
                  placeholder="Share the agenda, speaker highlights, rules, and what participants should bring…"
                />
              </label>
            </div>
          </div>

          {/* SECTION 2: SCHEDULE & VENUE */}
          <div className="form-section-block">
            <div className="form-section-title">
              <span className="section-title-icon" aria-hidden="true">
                <IconCalendarTime size={18} stroke={1.8} />
              </span>
              <div>
                <h2>Schedule &amp; Venue</h2>
                <p>Configure dates, registration cutoff, format, and location.</p>
              </div>
            </div>

            <div className="form-grid">
              <label className="field">
                <span className="field-label">
                  <span>
                    <IconCalendarTime size={14} stroke={1.8} /> Start time *
                  </span>
                </span>
                <input
                  name="startTime"
                  type="datetime-local"
                  value={form.startTime}
                  onChange={change}
                  required
                />
              </label>

              <label className="field">
                <span className="field-label">
                  <span>
                    <IconCalendarTime size={14} stroke={1.8} /> End time *
                  </span>
                </span>
                <input
                  name="endTime"
                  type="datetime-local"
                  value={form.endTime}
                  onChange={change}
                  required
                />
              </label>

              <label className="field">
                <span className="field-label">
                  <span>
                    <IconClockHour4 size={14} stroke={1.8} /> Registration
                    deadline *
                  </span>
                </span>
                <input
                  name="registerDeadline"
                  type="datetime-local"
                  value={form.registerDeadline}
                  onChange={change}
                  required
                />
              </label>

              <label className="field">
                <span className="field-label">
                  <span>
                    <IconWorld size={14} stroke={1.8} /> Mode
                  </span>
                </span>
                <select name="mode" value={form.mode} onChange={change}>
                  <option value="" disabled>
                    Select format
                  </option>
                  {modeOptions.map((item) => (
                    <option key={item} value={item}>
                      {item.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field field-wide">
                <span className="field-label">
                  <span>
                    <IconMapPin size={14} stroke={1.8} /> Location / Meeting
                    Link *
                  </span>
                </span>
                <input
                  name="location"
                  type="text"
                  value={form.location}
                  onChange={change}
                  required
                  placeholder={
                    form.mode === "ONLINE"
                      ? "Paste meeting or stream link (e.g. Google Meet / Zoom)"
                      : form.mode === "BOTH"
                        ? "Campus venue + online stream link"
                        : "Main Auditorium, Innovation Block, or Room 204"
                  }
                />
              </label>
            </div>
          </div>

          {/* SECTION 3: READINESS & ADDITIONAL INFO */}
          <div className="form-section-block form-section-block--summary">
            <div className="form-section-title">
              <span className="section-title-icon" aria-hidden="true">
                <IconCheck size={18} stroke={1.8} />
              </span>
              <div>
                <h2>Publishing Checklist &amp; Preview</h2>
                <p>Quick readiness check before sharing with students.</p>
              </div>
            </div>

            <div className="readiness-grid">
              <div className={`readiness-pill${hasBasics ? " is-ready" : ""}`}>
                <IconCheck size={15} stroke={2} />
                <span>Core details &amp; descriptions</span>
              </div>
              <div className={`readiness-pill${hasSchedule ? " is-ready" : ""}`}>
                <IconCheck size={15} stroke={2} />
                <span>Start &amp; end schedule</span>
              </div>
              <div
                className={`readiness-pill${form.location.trim() ? " is-ready" : ""}`}
              >
                <IconCheck size={15} stroke={2} />
                <span>Venue / meeting link</span>
              </div>
              <div className={`readiness-pill${hasBanner ? " is-ready" : ""}`}>
                <IconCheck size={15} stroke={2} />
                <span>{hasBanner ? "Cover banner attached" : "Optional cover image"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <span className="form-actions__note">
            <IconClockHour4 size={15} stroke={1.8} />
            Times are interpreted in your local time zone.
          </span>
          <div className="form-actions__buttons">
            <button
              type="button"
              className="button button-ghost"
              disabled={saving || imageBusy}
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            {!editing && (
              <button
                type="button"
                className="button button-outline"
                disabled={saving || imageBusy}
                onClick={(event) => submit(event, true)}
              >
                <IconDeviceFloppy size={17} stroke={1.8} />
                Save as Draft
              </button>
            )}
            <button
              type="submit"
              className="button button-primary"
              disabled={saving || imageBusy}
            >
              <IconSend size={17} stroke={1.8} />
              {saving || imageBusy
                ? "Saving…"
                : editing
                  ? "Save Changes"
                  : "Publish Event"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
