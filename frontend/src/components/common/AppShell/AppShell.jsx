import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  IconBookmark,
  IconCalendarEvent,
  IconCompass,
  IconDotsVertical,
  IconLayoutDashboard,
  IconLogout,
  IconSchool,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { logoutUser } from "../../../services/AuthService";
import "./AppShell.css";

const studentLinks = [
  ["Find Events", "/student/events", IconCompass],
  ["Saved & Applied", "/student/my-events", IconBookmark],
  ["Profile", "/student/profile", IconUser],
];

const organizerLinks = [
  ["Dashboard", "/organizer/dashboard", IconLayoutDashboard],
  ["My Events", "/organizer/events", IconCalendarEvent],
  ["Profile", "/organizer/profile", IconUser],
];

export default function AppShell({ role }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const links = role === "STUDENT" ? studentLinks : organizerLinks;

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth > 820) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const signOut = () => {
    logoutUser();
    navigate("/");
  };

  return (
    <div className="workspace">
      <header className="workspace-top">
        <Link className="brand" to="/">
          <span className="brand-icon">
            <IconSchool size={22} />
          </span>
          <span>
            KnowYour<span className="brand-accent">Campus</span>
          </span>
        </Link>

        <span className="top-role">
          <span className="top-role__dot" aria-hidden="true" />
          {role === "STUDENT" ? "Student space" : "Organizer space"}
        </span>

        <button
          type="button"
          className="mobile-menu-trigger"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <IconDotsVertical size={21} />
        </button>
      </header>

      <aside className="sidebar">
        <div className="sidebar-label">
          {role === "STUDENT" ? "STUDENT" : "ORGANIZER"}
        </div>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {links.map(([label, href, Icon]) => (
            <NavLink
              key={href}
              to={href}
              end={href.endsWith("events") || href.endsWith("dashboard")}
              className={({ isActive }) =>
                `workspace-nav-item${isActive ? " is-active" : ""}`
              }
            >
              <span className="workspace-nav-item__icon">
                <Icon size={19} stroke={1.8} />
              </span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            {role === "STUDENT"
              ? "Find the moments that shape your campus story."
              : "Bring great campus ideas to life."}
          </div>
          <button type="button" className="quiet-button" onClick={signOut}>
            <span className="workspace-nav-item__icon">
              <IconLogout size={19} stroke={1.8} />
            </span>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {open && (
        <div
          className="workspace-mobile-backdrop"
          onClick={() => setOpen(false)}
        >
          <div
            className="workspace-mobile-card"
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="workspace-mobile-card__top">
              <Link className="brand" to="/" onClick={() => setOpen(false)}>
                <span className="brand-icon">
                  <IconSchool size={20} />
                </span>
                <span>
                  KnowYour<span className="brand-accent">Campus</span>
                </span>
              </Link>

              <button
                type="button"
                className="workspace-mobile-card__close"
                aria-label="Close navigation"
                onClick={() => setOpen(false)}
              >
                <IconX size={20} />
              </button>
            </div>

            <div className="workspace-mobile-card__body">
              <div className="sidebar-label workspace-mobile-card__label">
                {role === "STUDENT" ? "STUDENT" : "ORGANIZER"}
              </div>

              <nav
                className="workspace-mobile-card__links"
                aria-label="Mobile workspace navigation"
              >
                {links.map(([label, href, Icon]) => (
                  <NavLink
                    key={href}
                    to={href}
                    end={href.endsWith("events") || href.endsWith("dashboard")}
                    className={({ isActive }) =>
                      `workspace-nav-item workspace-nav-item--mobile${
                        isActive ? " is-active" : ""
                      }`
                    }
                    onClick={() => setOpen(false)}
                  >
                    <span className="workspace-nav-item__icon">
                      <Icon size={19} stroke={1.8} />
                    </span>
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="workspace-mobile-card__footer">
              <button
                type="button"
                className="workspace-mobile-pill-btn"
                onClick={() => {
                  setOpen(false);
                  signOut();
                }}
              >
                <IconLogout size={18} stroke={2} />
                <span>Log out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="workspace-main">
        <Outlet />
      </main>
    </div>
  );
}
