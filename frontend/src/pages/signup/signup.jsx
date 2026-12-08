import { useState } from "react";
import "../Auth/Auth.css"
import "./Signup.css";

import { registerUser } from "../../services/AuthService";
import { useToast } from "../../components/common/ToastProvider/ToastProvider";
import { Link, useNavigate } from "react-router-dom";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBuildingCommunity,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconSchool,
  IconUser,
} from "@tabler/icons-react";

function signup() {
  const [role, setRole] = useState("Student");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const toast = useToast();

  const [Userdata, setUserdata] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setUserdata({
      ...Userdata,
      [e.target.name]: e.target.value,
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!Userdata.name.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!Userdata.email.trim()) {
      setMessage("Please enter your email address.");
      return;
    }

    if (confirmPassword !== Userdata.password) {
      setMessage("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await registerUser({
        username: Userdata.name.trim(),
        email: Userdata.email.trim(),
        password: Userdata.password,
        role: { rolename: role },
      });

      setUserdata({
        name: "",
        email: "",
        password: "",
      });
      setConfirmPassword("");

      toast("Account created successfully! Please log in.");
      navigate("/login", {
        replace: true,
        state: {
          signupSuccess: true,
          signupMessage:
            "Account created successfully! Please log in with your credentials.",
        },
      });
    } catch (error) {
      setMessage(error.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-page--signup">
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
          <Link to="/login" className="auth-nav__link auth-nav__link--primary">
            Log in
          </Link>
        </div>
      </header>

      <main className="auth-split">
        <section className="auth-showcase">
          <div className="auth-eyebrow">
            <span className="auth-dot" />
            JOIN THE CAMPUS NETWORK
          </div>

          <h1>
            Your Campus. <span className="gold">Your Community.</span>
          </h1>

          <p className="auth-showcase__desc">
            Connect, participate, and grow together at KnowYourCampus — built
            for students discovering opportunities and organizers hosting them.
          </p>

          <div className="signup-perks">
            <div className="signup-perk-pill">
              <IconCheck size={16} />
              <span>1-Click Event Registration</span>
            </div>
            <div className="signup-perk-pill">
              <IconCheck size={16} />
              <span>Curated Campus Feed</span>
            </div>
            <div className="signup-perk-pill">
              <IconCheck size={16} />
              <span>Host &amp; Track Rosters</span>
            </div>
            <div className="signup-perk-pill">
              <IconCheck size={16} />
              <span>Save Favourite Events</span>
            </div>
          </div>
        </section>

        <section className="auth-form-section">
          <div className="form-wrapper">
            <h2>Create Your Account</h2>
            <p className="form-description">
              Join our campus community today.
            </p>

            <form onSubmit={handleSignup}>
              <div className="form-group">
                <label>Full Name</label>
                <div className="input-shell">
                  <IconUser size={16} className="field-icon" />
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={Userdata.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <div className="input-shell">
                  <IconMail size={16} className="field-icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={Userdata.email}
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
                    placeholder="Create a password"
                    value={Userdata.password}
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

              <div className="form-group">
                <label>Confirm Password</label>
                <div className="password-wrapper input-shell">
                  <IconLock size={16} className="field-icon" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <IconEyeOff size={16} />
                    ) : (
                      <IconEye size={16} />
                    )}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Select Role</label>
                <div className="role-options">
                  <button
                    type="button"
                    className={
                      role === "STUDENT" ? "role-option active" : "role-option"
                    }
                    onClick={() => setRole("Student")}
                  >
                    <span className="role-option__icon">
                      <IconSchool size={17} />
                    </span>
                    <span className="role-option__text">
                      <strong>Student</strong>
                      <span>Explore &amp; join</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={
                      role === "Organizer"
                        ? "role-option active"
                        : "role-option"
                    }
                    onClick={() => setRole("Organizer")}
                  >
                    <span className="role-option__icon">
                      <IconBuildingCommunity size={17} />
                    </span>
                    <span className="role-option__text">
                      <strong>Organizer</strong>
                      <span>Host &amp; manage</span>
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting ? "Creating Account…" : "Create Account"}{" "}
                <IconArrowRight size={17} />
              </button>
            </form>

            {message ? <p className="auth-message is-error">{message}</p> : null}

            <p className="auth-switch">
              Already have an account?
              <Link to="/login">Login</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default signup;