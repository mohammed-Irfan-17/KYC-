import { useState } from "react";
import { loginUser } from "../../services/AuthService";
import "../Auth/Auth.css"
import "./Login.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBookmark,
  IconCalendarEvent,
  IconCircleCheck,
  IconEye,
  IconEyeOff,
  IconLock,
  IconSchool,
  IconUser,
} from "@tabler/icons-react";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setmessage] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const signupBanner =
    location.state?.signupSuccess && location.state?.signupMessage
      ? location.state.signupMessage
      : "";

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setmessage("");
    setSubmitting(true);

    try {
      await loginUser(formData);
      setmessage("Login successful!");
      navigate("/");
    } catch (error) {
      setmessage(error.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-page--login">
      <header className="auth-nav">
        <Link to="/" className="auth-brand">
          <span className="auth-brand__icon">
            <IconSchool size={20} />
          </span>
          <span>
            KnowYour<span className="auth-brand__gold">Campus</span>
          </span>
        </Link>

        <div className="auth-nav__actions">
          <Link to="/" className="auth-nav__link">
            <IconArrowLeft size={15} /> Home
          </Link>
          <Link to="/signup" className="auth-nav__link auth-nav__link--primary">
            Sign up
          </Link>
        </div>
      </header>

      <main className="auth-split">
        <section className="auth-showcase">
          <div className="auth-eyebrow">
            <span className="auth-dot" />
            WELCOME BACK TO CAMPUS
          </div>

          <h1>
            Pick Up Right Where <span className="gold">You Left Off.</span>
          </h1>

          <p className="auth-showcase__desc">
            Log in to track your registered hackathons, saved workshops, and
            upcoming campus opportunities in one unified workspace.
          </p>

          <div className="login-highlights">
            <div className="login-highlight-card">
              <span className="login-highlight-card__icon">
                <IconCalendarEvent size={19} />
              </span>
              <div>
                <strong>Live Event Schedule</strong>
                <span>Stay updated with upcoming campus activities</span>
              </div>
            </div>

            <div className="login-highlight-card">
              <span className="login-highlight-card__icon">
                <IconBookmark size={19} />
              </span>
              <div>
                <strong>Saved Shortlist &amp; Passes</strong>
                <span>Quick access to your bookmarked &amp; applied events</span>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-form-section">
          <div className="form-wrapper">
            <h2>Login to KnowYourCampus</h2>
            <p className="form-description">
              Access your account and stay connected.
            </p>

            {signupBanner ? (
              <div className="auth-success-banner" role="status">
                <IconCircleCheck size={18} />
                <span>{signupBanner}</span>
              </div>
            ) : null}

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Username</label>
                <div className="input-shell">
                  <IconUser size={16} className="field-icon" />
                  <input
                    type="text"
                    name="username"
                    placeholder="Enter your username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="password-wrapper input-shell">
                  <IconLock size={16} className="field-icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <IconEyeOff size={16} />
                    ) : (
                      <IconEye size={16} />
                    )}
                  </button>
                </div>
              </div>

              <div className="auth-row">
                <label className="auth-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting ? "Logging in…" : "Login"}{" "}
                <IconArrowRight size={17} />
              </button>
            </form>

            {message ? (
              <p
                className={`auth-message${
                  message === "Login successful!" ? "" : " is-error"
                }`}
              >
                {message}
              </p>
            ) : null}

            <p className="auth-switch">
              Don&apos;t have an account?
              <Link to="/signup">Sign Up</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Login;