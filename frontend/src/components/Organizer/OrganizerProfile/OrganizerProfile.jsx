import { useEffect, useMemo, useState } from "react";
import {
  IconBriefcase,
  IconBuilding,
  IconCheck,
  IconExternalLink,
  IconFileDescription,
  IconId,
  IconMail,
  IconPhone,
  IconSparkles,
  IconUser,
  IconUsers,
  IconWorld,
} from "@tabler/icons-react";
import { useToast } from "../../common/ToastProvider/ToastProvider";
import { readSession } from "../../common/session";
import ImagePicker from "../../common/ImagePicker/ImagePicker";
import {
  getOrganizerProfile,
  updateOrganizerProfile,
} from "../../../services/OrganizerService";
import {
  deleteProfileImage,
  uploadProfileImage,
} from "../../../services/ImageService";
import "./OrganizerProfile.css";

const organizerFieldKeys = [
  "fullName",
  "email",
  "phoneNumber",
  "organizationName",
  "position",
  "websiteUrl",
  "organizationDescription",
  "bio",
];

const blankOrganizer = {
  ...Object.fromEntries(organizerFieldKeys.map((key) => [key, ""])),
  profileImageUrl: "",
};

function Busy({ text = "Loading your profile…" }) {
  return (
    <section className="page-content organizer-profile-page">
      <div className="loading-state">
        <span className="loader" />
        <p>{text}</p>
      </div>
    </section>
  );
}

export default function OrganizerProfile() {
  const toast = useToast();
  const session = readSession();

  const [profile, setProfile] = useState(blankOrganizer);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [imageKey, setImageKey] = useState(0);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    getOrganizerProfile()
      .then((data) => {
        if (active) {
          setProfile({ ...blankOrganizer, ...data });
          setNotice("");
        }
      })
      .catch((err) => {
        if (active) {
          setNotice(err.message || "Could not load your organizer profile.");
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
      ".organizer-profile-page .kyc-reveal"
    );
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [loading]);

  const completionPercent = useMemo(() => {
    const tracked = [
      profile.fullName,
      profile.email,
      profile.phoneNumber,
      profile.organizationName,
      profile.position,
      profile.websiteUrl,
      profile.organizationDescription,
      profile.bio,
      profile.profileImageUrl || pendingImage,
    ];
    const filled = tracked.filter((val) =>
      Boolean(val && String(val).trim())
    ).length;
    return Math.round((filled / tracked.length) * 100);
  }, [profile, pendingImage]);

  const change = (event) => {
    setProfile((value) => ({
      ...value,
      [event.target.name]: event.target.value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const result = await updateOrganizerProfile(profile);
      let nextProfile = { ...blankOrganizer, ...result };

      if (pendingImage) {
        try {
          const imageResult = await uploadProfileImage(pendingImage);
          nextProfile = {
            ...nextProfile,
            profileImageUrl: imageResult.profileImageUrl,
          };
          setPendingImage(null);
          setImageKey((value) => value + 1);
        } catch (imgErr) {
          setProfile(nextProfile);
          toast(
            `Profile updated, but image upload failed: ${imgErr.message}`,
            "error"
          );
          return;
        }
      }

      setProfile(nextProfile);
      setNotice("");
      toast("Organizer profile updated.");
    } catch (err) {
      toast(err.message || "Profile could not be saved.", "error");
    } finally {
      setSaving(false);
    }
  };

  const removeImage = async () => {
    setImageBusy(true);

    try {
      if (pendingImage) {
        setPendingImage(null);
        setImageKey((value) => value + 1);
        return;
      }

      await deleteProfileImage();
      setProfile((current) => ({ ...current, profileImageUrl: "" }));
      toast("Profile image removed.");
    } catch (err) {
      toast(err.message || "Could not remove profile image.", "error");
    } finally {
      setImageBusy(false);
    }
  };

  if (loading) {
    return <Busy text="Loading your profile…" />;
  }

  const displayName = profile.fullName || session?.username || "Your name";
  const websiteHref =
    profile.websiteUrl && /^https?:\/\//i.test(profile.websiteUrl)
      ? profile.websiteUrl
      : profile.websiteUrl
        ? `https://${profile.websiteUrl}`
        : "";

  return (
    <section className="page-content organizer-profile-page">
      <div className="page-heading kyc-reveal">
        <span className="eyebrow">YOUR ORGANIZER IDENTITY</span>
        <h1>Organizer profile</h1>
        <p>Help students learn who is behind the events they love.</p>
      </div>

      <div className="profile-layout">
        {/* ================= LEFT: LIVE ORGANIZER SHOWCASE CARD ================= */}
        <aside className="surface profile-intro kyc-reveal">
          <div className="profile-banner" aria-hidden="true" />

          <div className="profile-intro__inner">
            <div className="profile-avatar-row">
              {profile.profileImageUrl ? (
                <div
                  className="avatar avatar-photo"
                  style={{ backgroundImage: `url(${profile.profileImageUrl})` }}
                  role="img"
                  aria-label={displayName}
                />
              ) : (
                <div className="avatar">
                  <IconUsers size={34} stroke={1.8} />
                </div>
              )}

              <span className="role-pill">
                <span className="role-pill__dot" />
                ORGANIZER
              </span>
            </div>

            <h2 className="profile-name">{displayName}</h2>

            <p className="profile-headline">
              {profile.organizationName || "Add your organization"}
              {profile.position ? ` · ${profile.position}` : ""}
            </p>

            {profile.position && (
              <div className="org-badge">
                <IconBriefcase size={15} stroke={1.8} />
                <span>{profile.position}</span>
              </div>
            )}

            {(profile.organizationDescription || profile.bio) && (
              <p className="profile-bio-preview">
                {profile.organizationDescription || profile.bio}
              </p>
            )}

            {/* Live Profile Strength Meter */}
            <div className="profile-strength">
              <div className="profile-strength__head">
                <span>Profile strength</span>
                <strong>{completionPercent}%</strong>
              </div>
              <div className="profile-strength__track">
                <div
                  className="profile-strength__fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>

            {/* Website / Social Chip */}
            {websiteHref && (
              <div className="profile-socials">
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noreferrer"
                  className="social-chip"
                >
                  <IconWorld size={16} stroke={1.8} />
                  <span>Official Website</span>
                  <IconExternalLink size={13} stroke={1.8} />
                </a>
              </div>
            )}

            {/* Account Identity Metadata */}
            <div className="profile-identities">
              {profile.email && (
                <div className="account-identity">
                  <span className="identity-icon">
                    <IconMail size={16} stroke={1.8} />
                  </span>
                  <div className="identity-text">
                    <small>Email</small>
                    <span>{profile.email}</span>
                  </div>
                </div>
              )}

              {profile.phoneNumber && (
                <div className="account-identity">
                  <span className="identity-icon">
                    <IconPhone size={16} stroke={1.8} />
                  </span>
                  <div className="identity-text">
                    <small>Phone number</small>
                    <span>{profile.phoneNumber}</span>
                  </div>
                </div>
              )}

              {session?.username && (
                <div className="account-identity">
                  <span className="identity-icon">
                    <IconId size={16} stroke={1.8} />
                  </span>
                  <div className="identity-text">
                    <small>Account username</small>
                    <span>@{session.username}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* ================= RIGHT: STRUCTURED PROFILE EDITOR ================= */}
        <div
          className="surface profile-form-card kyc-reveal"
          style={{ transitionDelay: "80ms" }}
        >
          <div className="section-row">
            <div>
              <span className="eyebrow">PROFILE STUDIO</span>
              <h2>Organization details</h2>
              <p>Share the information students need to connect.</p>
            </div>
          </div>

          {notice && <div className="inline-notice">{notice}</div>}

          <form onSubmit={submit} className="profile-form-sections">
            {/* Section 1: Identity & Logo/Photo */}
            <div className="form-section-block">
              <div className="form-section-title">
                <span className="section-title-icon" aria-hidden="true">
                  <IconUser size={17} stroke={1.8} />
                </span>
                <h3>Identity &amp; Logo/Photo</h3>
              </div>

              <div className="form-grid">
                <div className="field field-wide">
                  <ImagePicker
                    key={imageKey}
                    label="Profile photo"
                    currentUrl={profile.profileImageUrl}
                    onFileChange={setPendingImage}
                    onRemoveExisting={removeImage}
                    disabled={saving || imageBusy}
                    round
                  />
                </div>

                <label className="field">
                  <span className="field-label">
                    <IconUser size={14} stroke={1.8} /> Full name
                  </span>
                  <input
                    name="fullName"
                    type="text"
                    value={profile.fullName || ""}
                    onChange={change}
                    placeholder="Enter your full name"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconBriefcase size={14} stroke={1.8} /> Your position
                  </span>
                  <input
                    name="position"
                    type="text"
                    value={profile.position || ""}
                    onChange={change}
                    placeholder="e.g. Club President, Coordinator"
                  />
                </label>
              </div>
            </div>

            {/* Section 2: Organization & Contact Details */}
            <div className="form-section-block">
              <div className="form-section-title">
                <span className="section-title-icon" aria-hidden="true">
                  <IconBuilding size={17} stroke={1.8} />
                </span>
                <h3>Organization &amp; Contact Details</h3>
              </div>

              <div className="form-grid">
                <label className="field field-wide">
                  <span className="field-label">
                    <IconBuilding size={14} stroke={1.8} /> Organization name
                  </span>
                  <input
                    name="organizationName"
                    type="text"
                    value={profile.organizationName || ""}
                    onChange={change}
                    placeholder="Club, society, or department name"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconMail size={14} stroke={1.8} /> Email
                  </span>
                  <input
                    name="email"
                    type="email"
                    value={profile.email || ""}
                    onChange={change}
                    placeholder="events@college.edu"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconPhone size={14} stroke={1.8} /> Phone number
                  </span>
                  <input
                    name="phoneNumber"
                    type="text"
                    value={profile.phoneNumber || ""}
                    onChange={change}
                    placeholder="+91 98765 43210"
                  />
                </label>
              </div>
            </div>

            {/* Section 3: About & Social Links */}
            <div className="form-section-block">
              <div className="form-section-title">
                <span className="section-title-icon" aria-hidden="true">
                  <IconSparkles size={17} stroke={1.8} />
                </span>
                <h3>About &amp; Social Links</h3>
              </div>

              <div className="form-grid">
                <label className="field field-wide">
                  <span className="field-label">
                    <IconWorld size={14} stroke={1.8} /> Website URL
                  </span>
                  <input
                    name="websiteUrl"
                    type="url"
                    value={profile.websiteUrl || ""}
                    onChange={change}
                    placeholder="https://yourclub.campus.edu"
                  />
                </label>

                <label className="field field-wide">
                  <span className="field-label">
                    <IconFileDescription size={14} stroke={1.8} /> Organization
                    description
                  </span>
                  <textarea
                    name="organizationDescription"
                    value={profile.organizationDescription || ""}
                    onChange={change}
                    rows="4"
                    placeholder="Describe your club or organization’s mission and signature events…"
                  />
                </label>

                <label className="field field-wide">
                  <span className="field-label">
                    <IconUser size={14} stroke={1.8} /> About you
                  </span>
                  <textarea
                    name="bio"
                    value={profile.bio || ""}
                    onChange={change}
                    rows="4"
                    placeholder="Tell students a little about yourself as an organizer…"
                  />
                </label>
              </div>
            </div>

            <div className="profile-submit-bar">
              <span className="profile-submit-hint">
                Your organizer showcase updates across all hosted events.
              </span>
              <button
                type="submit"
                className="button button-primary"
                disabled={saving || imageBusy}
              >
                <IconCheck size={17} stroke={2} />
                {saving ? "Updating…" : "Update Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
