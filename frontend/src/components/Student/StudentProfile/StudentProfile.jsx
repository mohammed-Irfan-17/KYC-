import { useEffect, useMemo, useState } from "react";
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBriefcase,
  IconBuildingBank,
  IconCheck,
  IconCode,
  IconExternalLink,
  IconId,
  IconMail,
  IconPhone,
  IconSchool,
  IconSparkles,
  IconUser,
} from "@tabler/icons-react";
import { useToast } from "../../common/ToastProvider/ToastProvider";
import { readSession } from "../../common/session";
import ImagePicker from "../../common/ImagePicker/ImagePicker";
import {
  getStudentProfile,
  updateStudentProfile,
} from "../../../services/StudentService";
import {
  deleteProfileImage,
  uploadProfileImage,
} from "../../../services/ImageService";
import "./StudentProfile.css";

const emptyStudent = {
  fullName: "",
  email: "",
  phoneNumber: "",
  bio: "",
  collegeName: "",
  department: "",
  yearOfStudy: "",
  githubUrl: "",
  linkedinUrl: "",
  skils: "",
  profileImageUrl: "",
};

function LoadingBlock({ label = "Loading your profile…" }) {
  return (
    <div className="loading-state">
      <span className="loader" />
      <p>{label}</p>
    </div>
  );
}

export default function StudentProfile() {
  const toast = useToast();
  const session = readSession();

  const [profile, setProfile] = useState(emptyStudent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [imageKey, setImageKey] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getStudentProfile()
      .then((data) => {
        if (active) {
          setProfile({ ...emptyStudent, ...data });
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load your profile.");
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
      { threshold: 0.08 }
    );

    const targets = document.querySelectorAll(".kyc-reveal");
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [loading]);

  const parsedSkills = useMemo(() => {
    if (!profile.skils) return [];
    return profile.skils
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }, [profile.skils]);

  const completionPercent = useMemo(() => {
    const tracked = [
      profile.fullName,
      profile.email,
      profile.phoneNumber,
      profile.collegeName,
      profile.department,
      profile.yearOfStudy,
      profile.skils,
      profile.bio,
      profile.githubUrl || profile.linkedinUrl,
      profile.profileImageUrl || pendingImage,
    ];
    const filled = tracked.filter((val) =>
      typeof val === "number" ? val > 0 : Boolean(val && String(val).trim())
    ).length;
    return Math.round((filled / tracked.length) * 100);
  }, [profile, pendingImage]);

  const change = (event) => {
    setProfile((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();

    if (
      profile.yearOfStudy &&
      (+profile.yearOfStudy < 1 || +profile.yearOfStudy > 10)
    ) {
      toast("Year of study must be between 1 and 10.", "error");
      return;
    }

    const payload = {
      ...profile,
      yearOfStudy: profile.yearOfStudy ? Number(profile.yearOfStudy) : null,
    };

    setSaving(true);

    try {
      const updated = await updateStudentProfile(payload);
      let nextProfile = { ...emptyStudent, ...updated };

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
      setError("");
      toast("Your profile has been updated.");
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
    return <LoadingBlock label="Loading your profile…" />;
  }

  const displayName = profile.fullName || session?.username || "Your name";

  return (
    <section className="page-content student-profile-page">
      <div className="page-heading kyc-reveal">
        <span className="eyebrow">A little more about you</span>
        <h1>Your profile</h1>
        <p>Share your story, skills, and campus identity with organizers.</p>
      </div>

      <div className="profile-layout">
        {/* ================= LEFT: LIVE CAMPUS PROFILE CARD ================= */}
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
                  <IconUser size={34} stroke={1.8} />
                </div>
              )}

              <span className="role-pill">
                <span className="role-pill__dot" />
                STUDENT
              </span>
            </div>

            <h2 className="profile-name">{displayName}</h2>

            <p className="profile-headline">
              {profile.department || "Add your department"}
              {profile.collegeName ? ` · ${profile.collegeName}` : ""}
            </p>

            {profile.yearOfStudy && (
              <div className="year-badge">
                <IconSchool size={15} />
                <span>Year {profile.yearOfStudy} Undergraduate</span>
              </div>
            )}

            {profile.bio && (
              <p className="profile-bio-preview">{profile.bio}</p>
            )}

            {/* Profile Strength Meter */}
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

            {/* Live Skills Preview */}
            {parsedSkills.length > 0 && (
              <div className="profile-skills-box">
                <span className="profile-mini-label">Skills &amp; Stack</span>
                <div className="skill-chips">
                  {parsedSkills.map((skill, index) => (
                    <span className="skill-chip" key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Social Links Preview */}
            {(profile.githubUrl || profile.linkedinUrl) && (
              <div className="profile-socials">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="social-chip"
                  >
                    <IconBrandGithub size={16} />
                    <span>GitHub</span>
                    <IconExternalLink size={13} />
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="social-chip"
                  >
                    <IconBrandLinkedin size={16} />
                    <span>LinkedIn</span>
                    <IconExternalLink size={13} />
                  </a>
                )}
              </div>
            )}

            {/* Account Identity Metadata */}
            <div className="profile-identities">
              {profile.email && (
                <div className="account-identity">
                  <span className="identity-icon">
                    <IconMail size={16} />
                  </span>
                  <div className="identity-text">
                    <small>Email</small>
                    <span>{profile.email}</span>
                  </div>
                </div>
              )}

              {session?.username && (
                <div className="account-identity">
                  <span className="identity-icon">
                    <IconId size={16} />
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
              <span className="eyebrow">Profile studio</span>
              <h2>Personal &amp; academic details</h2>
              <p>
                Organizers see this information when you register for campus
                events.
              </p>
            </div>
          </div>

          {error && <div className="inline-notice">{error}</div>}

          <form onSubmit={submit} className="profile-form-sections">
            {/* Section 1: Photo & Basic Identity */}
            <div className="form-section-block">
              <div className="form-section-title">
                <IconUser size={17} />
                <h3>Identity &amp; Contact</h3>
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
                    <IconUser size={14} /> Full name
                  </span>
                  <input
                    name="fullName"
                    type="text"
                    value={profile.fullName ?? ""}
                    onChange={change}
                    placeholder="Enter your full name"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconMail size={14} /> Email
                  </span>
                  <input
                    name="email"
                    type="email"
                    value={profile.email ?? ""}
                    onChange={change}
                    placeholder="you@college.edu"
                  />
                </label>

                <label className="field field-wide">
                  <span className="field-label">
                    <IconPhone size={14} /> Phone number
                  </span>
                  <input
                    name="phoneNumber"
                    type="text"
                    value={profile.phoneNumber ?? ""}
                    onChange={change}
                    placeholder="+91 98765 43210"
                  />
                </label>
              </div>
            </div>

            {/* Section 2: Academic Details */}
            <div className="form-section-block">
              <div className="form-section-title">
                <IconSchool size={17} />
                <h3>Academic Background</h3>
              </div>

              <div className="form-grid">
                <label className="field field-wide">
                  <span className="field-label">
                    <IconBuildingBank size={14} /> College
                  </span>
                  <input
                    name="collegeName"
                    type="text"
                    value={profile.collegeName ?? ""}
                    onChange={change}
                    placeholder="Your university or institute name"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconBriefcase size={14} /> Department
                  </span>
                  <input
                    name="department"
                    type="text"
                    value={profile.department ?? ""}
                    onChange={change}
                    placeholder="e.g. Computer Science"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconSchool size={14} /> Year of study
                  </span>
                  <input
                    name="yearOfStudy"
                    type="number"
                    value={profile.yearOfStudy ?? ""}
                    onChange={change}
                    min="1"
                    max="10"
                    placeholder="1 – 10"
                  />
                </label>
              </div>
            </div>

            {/* Section 3: Portfolio, Skills & Bio */}
            <div className="form-section-block">
              <div className="form-section-title">
                <IconSparkles size={17} />
                <h3>Skills, Links &amp; Bio</h3>
              </div>

              <div className="form-grid">
                <label className="field field-wide">
                  <span className="field-label">
                    <IconCode size={14} /> Skills (comma separated)
                  </span>
                  <input
                    name="skils"
                    type="text"
                    value={profile.skils ?? ""}
                    onChange={change}
                    placeholder="React, Spring Boot, UI/UX, Python"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconBrandGithub size={14} /> GitHub URL
                  </span>
                  <input
                    name="githubUrl"
                    type="url"
                    value={profile.githubUrl ?? ""}
                    onChange={change}
                    placeholder="https://github.com/username"
                  />
                </label>

                <label className="field">
                  <span className="field-label">
                    <IconBrandLinkedin size={14} /> LinkedIn URL
                  </span>
                  <input
                    name="linkedinUrl"
                    type="url"
                    value={profile.linkedinUrl ?? ""}
                    onChange={change}
                    placeholder="https://linkedin.com/in/username"
                  />
                </label>

                <label className="field field-wide">
                  <span className="field-label">About you</span>
                  <textarea
                    name="bio"
                    value={profile.bio || ""}
                    onChange={change}
                    rows="4"
                    maxLength="2000"
                    placeholder="Tell organizers and teammates what you love building or exploring…"
                  />
                </label>
              </div>
            </div>

            <div className="profile-submit-bar">
              <span className="profile-submit-hint">
                Changes reflect immediately across your event registrations.
              </span>
              <button
                type="submit"
                className="button button-primary"
                disabled={saving || imageBusy}
              >
                <IconCheck size={17} />
                {saving ? "Updating…" : "Update Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}