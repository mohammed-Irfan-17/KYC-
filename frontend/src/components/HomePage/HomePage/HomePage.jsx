import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IconAlertCircle,
  IconArrowRight,
  IconArrowUpRight,
  IconBolt,
  IconCheck,
  IconCode,
  IconHeartHandshake,
  IconLayoutDashboard,
  IconLoader2,
  IconMicrophone2,
  IconMusic,
  IconPlayerPlay,
  IconTool,
  IconTrophy,
  IconX,
  IconBallFootball,
  IconBookmark,
  IconCalendarEvent,
  IconCompass,
  IconDotsVertical,
  IconHelpCircle,
  IconLogout,
  IconSchool,
  IconSparkles,
} from "@tabler/icons-react";
import { readSession } from "../../common/session";
import { useToast } from "../../common/ToastProvider/ToastProvider";
import { loginUser, logoutUser } from "../../../services/AuthService";
import "./HomePage.css";

const categoryItems = [
  {
    name: "Hackathons",
    key: "HACKATHON",
    photo: "photo-1518770660439-4636190af475",
    description:
      "24-to-48-hour coding sprints, product builds, and rapid prototyping challenges.",
    Icon: IconCode,
  },
  {
    name: "Workshops",
    key: "WORKSHOP",
    photo: "photo-1516321318423-f06f85e504b3",
    description:
      "Hands-on technical labs, design bootcamps, and practical skill-building sessions.",
    Icon: IconTool,
  },
  {
    name: "Seminars",
    key: "SEMINAR",
    photo: "photo-1475721027785-f74eccf877e2",
    description:
      "Industry keynotes, research symposiums, and fireside talks with domain leaders.",
    Icon: IconMicrophone2,
  },
  {
    name: "Competitions",
    key: "COMPETITION",
    photo: "photo-1521737711867-e3b97375f902",
    description:
      "Case challenges, debate tournaments, robotics battles, and innovation contests.",
    Icon: IconTrophy,
  },
  {
    name: "Cultural Events",
    key: "CULTURAL",
    photo: "photo-1501386761578-eac5c94b800a",
    description:
      "Music nights, theatre showcases, dance festivals, and campus-wide celebrations.",
    Icon: IconMusic,
  },
  {
    name: "Sports",
    key: "SPORTS",
    photo: "photo-1461896836934-ffe607ba8211",
    description:
      "Inter-college tournaments, athletic meets, esports leagues, and fitness drives.",
    Icon: IconBallFootball,
  },
];

const campusFeedTypes = [
  {
    id: "feed-hackathon",
    type: "Hackathons",
    tag: "HACKATHON",
    tagline: "Build, ship & compete in high-energy campus coding sprints.",
    image:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "feed-workshop",
    type: "Workshops",
    tag: "WORKSHOP",
    tagline: "Hands-on technical labs and peer-led builder bootcamps.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "feed-seminar",
    type: "Seminars",
    tag: "SEMINAR",
    tagline: "Founder keynotes, research talks, and industry roundtables.",
    image:
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "feed-cultural",
    type: "Cultural Events",
    tag: "CULTURAL",
    tagline: "Live concerts, art exhibitions, and flagship campus fests.",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80",
  },
];

const heroPulseTracks = [
  {
    title: "Hackathons & Sprints",
    subtitle: "48h builder challenges & product showcases",
    badge: "Open",
    Icon: IconCode,
  },
  {
    title: "Skill Workshops",
    subtitle: "Peer-led coding, AI & design bootcamps",
    badge: "Hands-on",
    Icon: IconTool,
  },
  {
    title: "Campus Fests & Talks",
    subtitle: "Cultural nights, keynotes & tournaments",
    badge: "Featured",
    Icon: IconTrophy,
  },
];

const valuePillars = [
  {
    num: "01",
    title: "Discover Events Easily",
    description:
      "Find campus events across departments and clubs without searching through scattered platforms.",
    Icon: IconCompass,
  },
  {
    num: "02",
    title: "Save Your Favourite Events",
    description:
      "Bookmark opportunities that match your goals and access your curated shortlist anytime.",
    Icon: IconBookmark,
  },
  {
    num: "03",
    title: "Simple Event Registration",
    description:
      "Apply for events in seconds and track all your active registrations from one clean space.",
    Icon: IconHeartHandshake,
  },
  {
    num: "04",
    title: "Easy Event Management",
    description:
      "Organizers can create, publish, and manage campus events with effortless attendee tracking.",
    Icon: IconCalendarEvent,
  },
];

const howSteps = [
  {
    step: "01",
    title: "Create Your Account",
    text: "Sign up as a student or organizer to unlock your personalized campus workspace.",
  },
  {
    step: "02",
    title: "Explore or Publish",
    text: "Students discover events across categories while organizers publish new opportunities.",
  },
  {
    step: "03",
    title: "Participate and Manage",
    text: "Students apply and track registrations while organizers manage live event rosters.",
  },
];

const demoAccounts = [
  {
    role: "STUDENT",
    title: "Student Workspace",
    description:
      "Browse live campus events, bookmark opportunities, register with one click, and manage your student profile.",
    actionLabel: "Launch Student Demo",
    loadingLabel: "Entering Student Workspace…",
    redirectTo: "/student/events",
    credentials: {
      username: "test_user",
      password: "test_user123",
    },
    Icon: IconCompass,
  },
  {
    role: "ORGANIZER",
    title: "Organizer Workspace",
    description:
      "Manage published & draft events, create new campus listings, and inspect real student applicant tables.",
    actionLabel: "Launch Organizer Demo",
    loadingLabel: "Entering Organizer Workspace…",
    redirectTo: "/organizer/dashboard",
    credentials: {
      username: "testt_organizer",
      password: "test_organizer123",
    },
    Icon: IconLayoutDashboard,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const toast = useToast();

  const session = readSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);
  const [demoError, setDemoError] = useState("");
  const demoModalRef = useRef(null);

  const destination =
    session?.role === "STUDENT" ? "/student/events" : "/organizer/dashboard";

  const logout = () => {
    logoutUser();
    window.location.assign("/");
  };

  const handleExploreEvents = () => {
    if (session) {
      navigate(destination);
    } else {
      navigate("/login");
    }
  };

  const openDemoModal = () => {
    setMobileMenuOpen(false);
    setDemoError("");
    setDemoModalOpen(true);
  };

  const closeDemoModal = () => {
    if (demoLoadingRole) {
      return;
    }
    setDemoModalOpen(false);
    setDemoError("");
  };

  const handleDemoLogin = async (account) => {
    if (demoLoadingRole) {
      return;
    }

    setDemoError("");
    setDemoLoadingRole(account.role);

    try {
      await loginUser(account.credentials);
      const activeSession = readSession();
      const targetRoute =
        activeSession?.role === "STUDENT"
          ? "/student/events"
          : activeSession?.role === "ORGANIZER"
            ? "/organizer/dashboard"
            : account.redirectTo;

      setDemoModalOpen(false);
      toast(`Signed into ${account.title}`, "success");
      navigate(targetRoute);
    } catch (error) {
      const rawMessage = error?.message;
      const message =
        rawMessage === "Failed to fetch"
          ? "Unable to reach the authentication server. Please verify the backend is running and try again."
          : rawMessage || `Unable to launch ${account.title}. Please try again.`;
      setDemoError(message);
      toast(message, "error");
    } finally {
      setDemoLoadingRole(null);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock background page scroll whenever mobile menu or demo modal is open
  useEffect(() => {
    if (mobileMenuOpen || demoModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, demoModalOpen]);

  // Focus demo dialog when opened
  useEffect(() => {
    if (demoModalOpen) {
      demoModalRef.current?.focus();
    }
  }, [demoModalOpen]);

  // Close demo dialog on Escape when no login request is in flight
  useEffect(() => {
    if (!demoModalOpen) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === "Escape" && !demoLoadingRole) {
        setDemoModalOpen(false);
        setDemoError("");
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [demoModalOpen, demoLoadingRole]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth > 820) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12 }
    );

    const revealElements = document.querySelectorAll(".kyc-reveal");
    revealElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="kyc-landing">
      {/* SECTION 1: STICKY NAVBAR */}
      <header className={`kyc-nav ${scrolled ? "kyc-nav--scrolled" : ""}`}>
        <div className="kyc-container kyc-nav__inner">
          <Link to="/" className="kyc-brand">
            <span className="kyc-brand__icon">
              <IconSchool size={22} />
            </span>
            <span className="kyc-brand__text">
              KnowYour<span className="kyc-gold">Campus</span>
            </span>
          </Link>

          <nav className="kyc-nav__links">
            <a href="#discover">Discover</a>
            <a href="#live-feed">Live Feed</a>
            <a href="#why-kyc">Why Us</a>
            <a href="#how">How It Works</a>
          </nav>

          <div className="kyc-nav__actions">
            {session ? (
              <>
                <Link className="kyc-btn kyc-btn--ghost" to={destination}>
                  {session.role === "STUDENT"
                    ? "Student space"
                    : "Organizer space"}
                  <IconArrowUpRight size={17} />
                </Link>
                <button
                  type="button"
                  className="kyc-btn kyc-btn--outline"
                  onClick={logout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link className="kyc-btn kyc-btn--ghost" to="/login">
                  Log in
                </Link>
                <Link className="kyc-btn kyc-btn--primary" to="/signup">
                  Get started <IconArrowRight size={17} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="kyc-nav__toggle"
            aria-label="Open Navigation Menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
          >
            <IconDotsVertical size={21} />
          </button>
        </div>

      </header>

      {/* FULL-SCREEN BLURRED MOBILE NAVIGATION OVERLAY WITH CROSS CLOSE BUTTON */}
      {mobileMenuOpen && (
        <div
          className="kyc-mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="kyc-mobile-card"
            role="dialog"
            aria-modal="true"
            aria-label="Landing page navigation"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Row inside Card: Brand + Gold-Bordered X Button */}
            <div className="kyc-mobile-card__top">
              <Link
                to="/"
                className="kyc-brand"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="kyc-brand__icon">
                  <IconSchool size={20} />
                </span>
                <span className="kyc-brand__text">
                  KnowYour<span className="kyc-gold">Campus</span>
                </span>
              </Link>

              <button
                type="button"
                className="kyc-mobile-card__close"
                aria-label="Close Menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <IconX size={20} />
              </button>
            </div>

            {/* Landing Page Section Links */}
            <nav className="kyc-mobile-card__links" aria-label="Landing page sections">
              <a
                href="#discover"
                className="kyc-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="kyc-nav-item__icon">
                  <IconCompass size={19} />
                </span>
                <span>Discover</span>
              </a>

              <a
                href="#live-feed"
                className="kyc-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="kyc-nav-item__icon">
                  <IconBolt size={19} />
                </span>
                <span>Live Feed</span>
              </a>

              <a
                href="#why-kyc"
                className="kyc-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="kyc-nav-item__icon">
                  <IconSparkles size={19} />
                </span>
                <span>Why Us</span>
              </a>

              <a
                href="#how"
                className="kyc-nav-item"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="kyc-nav-item__icon">
                  <IconHelpCircle size={19} />
                </span>
                <span>How It Works</span>
              </a>
            </nav>

            {/* Bottom Action Pills */}
            <div className="kyc-mobile-card__footer">
              {session ? (
                <>
                  <Link
                    className="kyc-mobile-pill-btn"
                    to={destination}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Open Workspace <IconArrowUpRight size={17} />
                  </Link>
                  <button
                    type="button"
                    className="kyc-mobile-secondary-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                  >
                    <IconLogout size={17} /> Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    className="kyc-mobile-pill-btn"
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Get Started <IconArrowRight size={17} />
                  </Link>
                  <Link
                    className="kyc-mobile-secondary-btn"
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <main>
        {/* SECTION 2: HERO SECTION */}
        <section className="kyc-section kyc-hero">
          <div className="kyc-container kyc-hero__grid">
            <div className="kyc-hero__copy kyc-reveal">
              <div className="kyc-eyebrow">
                <span className="kyc-dot" />
                ALL-IN-ONE CAMPUS EVENT PLATFORM
              </div>

              <h1 className="kyc-hero__title">
                Your Campus.{" "}
                <span className="kyc-gold">Your Events.</span>{" "}
                Your Opportunities.
              </h1>

              <p className="kyc-hero__desc">
                Discover hackathons, workshops, seminars, competitions and
                campus activities. Stay connected with everything happening
                around your campus.
              </p>

              <div className="kyc-hero__actions">
                <Link
                  className="kyc-btn kyc-btn--primary kyc-btn--lg"
                  to={session ? destination : "/login"}
                >
                  Explore Events <IconArrowRight size={18} />
                </Link>
                <Link
                  className="kyc-btn kyc-btn--outline kyc-btn--lg"
                  to={session ? destination : "/signup"}
                >
                  {session ? "Open Your Space" : "Host an Event"}
                  <IconArrowUpRight size={18} />
                </Link>
                <button
                  type="button"
                  className="kyc-btn kyc-btn--demo kyc-btn--lg"
                  onClick={openDemoModal}
                >
                  <IconPlayerPlay size={18} aria-hidden="true" />
                  View Application Demo
                </button>
              </div>

              <div className="kyc-hero__badges">
                <span className="kyc-pill">Upcoming Events</span>
                <span className="kyc-pill">Hackathons</span>
                <span className="kyc-pill">Workshops</span>
              </div>
            </div>

            {/* RESPONSIVE CAMPUS HUB BOARD (REPLACES IMAGE & FLOATING BLOCKS) */}
            <div className="kyc-hero__visual kyc-reveal kyc-reveal--scale">
              <div className="kyc-hub-board">
                <div className="kyc-hub-board__header">
                  <span className="kyc-hub-board__status">
                    <span className="kyc-dot" />
                    Campus Activity Hub
                  </span>
                  <span className="kyc-hub-board__tag">Unified Feed</span>
                </div>

                <div className="kyc-hub-board__list">
                  {heroPulseTracks.map(({ title, subtitle, badge, Icon }) => (
                    <div key={title} className="kyc-hub-item">
                      <div className="kyc-hub-item__left">
                        <span className="kyc-hub-item__icon">
                          <Icon size={20} />
                        </span>
                        <div>
                          <p className="kyc-hub-item__title">{title}</p>
                          <p className="kyc-hub-item__sub">{subtitle}</p>
                        </div>
                      </div>
                      <span className="kyc-hub-item__badge">{badge}</span>
                    </div>
                  ))}
                </div>

                <div className="kyc-hub-board__footer">
                  <div className="kyc-hub-stat">
                    <strong>6+</strong>
                    <span>Categories</span>
                  </div>
                  <div className="kyc-hub-stat">
                    <strong>1-Click</strong>
                    <span>Registration</span>
                  </div>
                  <div className="kyc-hub-stat">
                    <strong>24/7</strong>
                    <span>Campus Sync</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: EXPLORE EVENT CATEGORIES */}
        <section className="kyc-section" id="discover">
          <div className="kyc-container">
            <div className="kyc-section__head kyc-reveal">
              <div>
                <span className="kyc-kicker">EXPLORE CATEGORIES</span>
                <h2 className="kyc-section__title">
                  Discover What <span className="kyc-gold">Excites You</span>
                </h2>
                <p className="kyc-section__subtitle">
                  Explore opportunities across different campus activities.
                </p>
              </div>
              <Link
                to={session ? destination : "/login"}
                className="kyc-text-link"
              >
                Explore campus events <IconArrowRight size={18} />
              </Link>
            </div>

            <div className="kyc-cat-grid">
              {categoryItems.map(
                ({ name, key, photo, description, Icon }, idx) => (
                  <Link
                    key={key}
                    to={session ? destination : "/signup"}
                    className="kyc-cat-card kyc-reveal"
                    style={{ transitionDelay: `${idx * 65}ms` }}
                  >
                    <div
                      className="kyc-cat-card__bg"
                      style={{
                        backgroundImage: `url(https://images.unsplash.com/${photo}?auto=format&fit=crop&w=800&q=80)`,
                      }}
                    />
                    <div className="kyc-cat-card__overlay" />
                    <div className="kyc-cat-card__body">
                      <div className="kyc-cat-card__top">
                        <span className="kyc-cat-card__icon">
                          <Icon size={24} />
                        </span>
                        <span className="kyc-cat-card__num">0{idx + 1}</span>
                      </div>
                      <div>
                        <h3 className="kyc-card-title">
                          {name} <IconArrowUpRight size={20} />
                        </h3>
                        <p className="kyc-cat-card__desc">{description}</p>
                      </div>
                    </div>
                  </Link>
                )
              )}
            </div>
          </div>
        </section>

        {/* SECTION 4: LIVE CAMPUS FEED (EVENT TYPES + AUTH-GATED EXPLORE CTA) */}
        <section className="kyc-section kyc-section--surface" id="live-feed">
          <div className="kyc-container">
            <div className="kyc-section__head kyc-reveal">
              <div>
                <span className="kyc-kicker">LIVE CAMPUS FEED</span>
                <h2 className="kyc-section__title">
                  What&apos;s Happening on{" "}
                  <span className="kyc-gold">Campus?</span>
                </h2>
                <p className="kyc-section__subtitle">
                  Browse active event streams across your campus community.
                </p>
              </div>
            </div>

            <div className="kyc-feed-grid">
              {campusFeedTypes.map((item, idx) => (
                <article
                  key={item.id}
                  className="kyc-feed-card kyc-reveal"
                  style={{ transitionDelay: `${idx * 75}ms` }}
                >
                  <div className="kyc-feed-card__media">
                    <img src={item.image} alt={item.type} />
                    <span className="kyc-feed-card__badge">{item.tag}</span>
                  </div>
                  <div className="kyc-feed-card__content">
                    <h3 className="kyc-card-title">{item.type}</h3>
                    <p>{item.tagline}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="kyc-feed-cta kyc-reveal">
              <button
                type="button"
                className="kyc-btn kyc-btn--primary kyc-btn--lg"
                onClick={handleExploreEvents}
              >
                Explore Events <IconArrowRight size={18} />
              </button>
              <span className="kyc-feed-cta__hint">
                {session
                  ? `Signed in as ${session.role} — opens your campus feed`
                  : "Sign in to view full schedules, venues & register"}
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 5: WHY KNOWYOURCAMPUS? */}
        <section className="kyc-section" id="why-kyc">
          <div className="kyc-container">
            <div className="kyc-section__head kyc-reveal">
              <div>
                <span className="kyc-kicker">WHY KNOWYOURCAMPUS</span>
                <h2 className="kyc-section__title">
                  Everything Your Campus Needs,{" "}
                  <span className="kyc-gold">In One Place.</span>
                </h2>
              </div>
            </div>

            <div className="kyc-why-grid">
              {valuePillars.map(({ num, title, description, Icon }, idx) => (
                <article
                  key={num}
                  className="kyc-why-card kyc-reveal"
                  style={{ transitionDelay: `${idx * 75}ms` }}
                >
                  <div className="kyc-why-card__head">
                    <span className="kyc-why-card__icon">
                      <Icon size={24} />
                    </span>
                    <span className="kyc-why-card__num">{num}</span>
                  </div>
                  <h3 className="kyc-card-title">{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: STUDENTS AND ORGANIZERS */}
        <section className="kyc-section kyc-section--surface">
          <div className="kyc-container">
            <div className="kyc-dual-grid">
              <article className="kyc-role-panel kyc-reveal">
                <div className="kyc-role-panel__img">
                  <img
                    src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80"
                    alt="College students on campus"
                  />
                </div>
                <div className="kyc-role-panel__body">
                  <span className="kyc-kicker">FOR STUDENTS</span>
                  <h3 className="kyc-role-panel__title">
                    Make Your Campus Life Count.
                  </h3>
                  <ul className="kyc-checklist">
                    <li>
                      <IconCheck size={18} /> Discover events across clubs &amp;
                      departments
                    </li>
                    <li>
                      <IconCheck size={18} /> Save interesting opportunities for
                      later
                    </li>
                    <li>
                      <IconCheck size={18} /> Apply for events with one unified
                      profile
                    </li>
                    <li>
                      <IconCheck size={18} /> Track registered events effortlessly
                    </li>
                  </ul>
                  <Link
                    to={
                      session
                        ? session.role === "STUDENT"
                          ? "/student/events"
                          : destination
                        : "/signup"
                    }
                    className="kyc-btn kyc-btn--primary"
                  >
                    Explore as Student <IconArrowRight size={17} />
                  </Link>
                </div>
              </article>

              <article
                className="kyc-role-panel kyc-reveal"
                style={{ transitionDelay: "100ms" }}
              >
                <div className="kyc-role-panel__img">
                  <img
                    src="https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80"
                    alt="Campus event organizers planning"
                  />
                </div>
                <div className="kyc-role-panel__body">
                  <span className="kyc-kicker">FOR ORGANIZERS</span>
                  <h3 className="kyc-role-panel__title">
                    Bring Your Events to Life.
                  </h3>
                  <ul className="kyc-checklist">
                    <li>
                      <IconCheck size={18} /> Create events with rich details
                      &amp; categories
                    </li>
                    <li>
                      <IconCheck size={18} /> Publish and manage campus-wide
                      listings
                    </li>
                    <li>
                      <IconCheck size={18} /> Track live registrations in real
                      time
                    </li>
                    <li>
                      <IconCheck size={18} /> View registered students in one
                      dashboard
                    </li>
                  </ul>
                  <Link
                    to={
                      session
                        ? session.role === "ORGANIZER"
                          ? "/organizer/dashboard"
                          : destination
                        : "/signup"
                    }
                    className="kyc-btn kyc-btn--outline"
                  >
                    Start Organizing <IconArrowUpRight size={17} />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 7: HOW IT WORKS */}
        <section className="kyc-section" id="how">
          <div className="kyc-container">
            <div className="kyc-section__head kyc-reveal">
              <div>
                <span className="kyc-kicker">HOW IT WORKS</span>
                <h2 className="kyc-section__title">
                  Getting Started Is <span className="kyc-gold">Simple</span>
                </h2>
              </div>
              <span className="kyc-badge-note">
                <IconBolt size={18} /> Three steps from signup to participation
              </span>
            </div>

            <div className="kyc-steps-grid">
              {howSteps.map(({ step, title, text }, idx) => (
                <article
                  key={step}
                  className="kyc-step-card kyc-reveal"
                  style={{ transitionDelay: `${idx * 85}ms` }}
                >
                  <div className="kyc-step-card__num">{step}</div>
                  <div className="kyc-step-card__line" />
                  <h3 className="kyc-card-title">{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 8: INSPIRATIONAL CAMPUS SECTION */}
        <section className="kyc-section kyc-inspire">
          <div className="kyc-inspire__bg" />
          <div className="kyc-inspire__overlay" />
          <div className="kyc-container kyc-inspire__content kyc-reveal kyc-reveal--scale">
            <IconSparkles size={28} className="kyc-gold" />
            <h2 className="kyc-inspire__quote">
              &ldquo;Your college life is more than{" "}
              <span className="kyc-gold">classrooms.</span>&rdquo;
            </h2>
            <p className="kyc-inspire__sub">
              Discover opportunities, build connections, and make every
              experience count.
            </p>
          </div>
        </section>

        {/* SECTION 9: FINAL CALL TO ACTION */}
        <section className="kyc-section kyc-cta">
          <div className="kyc-container kyc-cta__inner kyc-reveal">
            <span className="kyc-eyebrow">
              <span className="kyc-dot" />
              YOUR NEXT CHAPTER STARTS HERE
            </span>
            <h2 className="kyc-section__title">
              Don&apos;t Miss What&apos;s Happening on{" "}
              <span className="kyc-gold">Your Campus.</span>
            </h2>
            <p className="kyc-cta__desc">
              Start exploring events, discover new opportunities and become part
              of your campus community.
            </p>
            <div className="kyc-cta__actions">
              <Link
                className="kyc-btn kyc-btn--primary kyc-btn--lg"
                to={session ? destination : "/login"}
              >
                Explore Events <IconArrowRight size={18} />
              </Link>
              <Link
                className="kyc-btn kyc-btn--outline kyc-btn--lg"
                to={session ? destination : "/signup"}
              >
                {session ? "Open Your Space" : "Get Started"}
              </Link>
              <button
                type="button"
                className="kyc-btn kyc-btn--demo kyc-btn--lg"
                onClick={openDemoModal}
              >
                <IconPlayerPlay size={18} aria-hidden="true" />
                View Application Demo
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 10: FOOTER */}
      <footer className="kyc-footer">
        <div className="kyc-container">
          <div className="kyc-footer__grid">
            <div className="kyc-footer__brand">
              <Link to="/" className="kyc-brand">
                <span className="kyc-brand__icon">
                  <IconSchool size={22} />
                </span>
                <span className="kyc-brand__text">
                  KnowYour<span className="kyc-gold">Campus</span>
                </span>
              </Link>
              <p>
                Everything happening on your campus, all in one place. Built
                for students and organizers to connect, build, and grow.
              </p>
            </div>

            <div>
              <h4>Explore</h4>
              <ul>
                <li>
                  <Link to={session ? destination : "/login"}>
                    Browse Events
                  </Link>
                </li>
                <li>
                  <a href="#discover">Hackathons</a>
                </li>
                <li>
                  <a href="#discover">Workshops</a>
                </li>
                <li>
                  <a href="#discover">Competitions</a>
                </li>
              </ul>
            </div>

            <div>
              <h4>Account</h4>
              <ul>
                <li>
                  <Link to="/login">Student Login</Link>
                </li>
                <li>
                  <Link to="/login">Organizer Login</Link>
                </li>
                <li>
                  <Link to="/signup">Create Account</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>Support</h4>
              <ul>
                <li>
                  <a href="#why-kyc">About Us</a>
                </li>
                <li>
                  <a href="#how">How It Works</a>
                </li>
                <li>
                  <Link to="/">Privacy Policy</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="kyc-footer__bottom">
            <span>
              &copy; {new Date().getFullYear()} KnowYourCampus. All rights
              reserved.
            </span>
            <span>Find your place. Make your mark.</span>
          </div>
        </div>
      </footer>

      {/* INTERACTIVE DEMO ROLE SELECTION MODAL */}
      {demoModalOpen && (
        <div
          className="kyc-demo-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDemoModal();
            }
          }}
        >
          <div
            ref={demoModalRef}
            className="kyc-demo-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="kyc-demo-modal-title"
            aria-describedby="kyc-demo-modal-desc"
            tabIndex={-1}
          >
            <div className="kyc-demo-modal__header">
              <div className="kyc-demo-modal__heading">
                <span className="kyc-kicker kyc-demo-modal__kicker">
                  INTERACTIVE SANDBOX
                </span>
                <h2 id="kyc-demo-modal-title" className="kyc-demo-modal__title">
                  Experience KnowYour<span className="kyc-gold">Campus</span>
                </h2>
                <p id="kyc-demo-modal-desc" className="kyc-demo-modal__subtitle">
                  Explore pre-populated live campus data and real role workflows
                  in one click without creating an account.
                </p>
              </div>

              <button
                type="button"
                className="kyc-demo-modal__close"
                aria-label="Close application demo modal"
                onClick={closeDemoModal}
                disabled={Boolean(demoLoadingRole)}
              >
                <IconX size={20} />
              </button>
            </div>

            {demoError && (
              <div className="inline-notice kyc-demo-notice" role="alert">
                <IconAlertCircle size={18} aria-hidden="true" />
                <span>{demoError}</span>
              </div>
            )}

            <div className="kyc-demo-grid">
              {demoAccounts.map((account) => {
                const {
                  role,
                  title,
                  description,
                  actionLabel,
                  loadingLabel,
                  Icon,
                } = account;
                const isSubmittingThis = demoLoadingRole === role;
                const isAnySubmitting = Boolean(demoLoadingRole);

                return (
                  <article
                    key={role}
                    className={`kyc-demo-card${
                      isSubmittingThis ? " is-loading" : ""
                    }${isAnySubmitting && !isSubmittingThis ? " is-dimmed" : ""}`}
                  >
                    <div className="kyc-demo-card__top">
                      <span className="kyc-demo-card__icon" aria-hidden="true">
                        <Icon size={22} />
                      </span>
                      <span className="kyc-demo-card__role">{role}</span>
                    </div>

                    <div className="kyc-demo-card__body">
                      <h3 className="kyc-demo-card__title">{title}</h3>
                      <p className="kyc-demo-card__desc">{description}</p>
                    </div>

                    <button
                      type="button"
                      className="kyc-demo-card__btn"
                      disabled={isAnySubmitting}
                      onClick={() => handleDemoLogin(account)}
                    >
                      {isSubmittingThis ? (
                        <>
                          <IconLoader2
                            size={17}
                            className="kyc-demo-spin"
                            aria-hidden="true"
                          />
                          <span>{loadingLabel}</span>
                        </>
                      ) : (
                        <>
                          <span>{actionLabel}</span>
                          <IconArrowRight size={17} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}