
import { useState } from "react";
import "../../pages/Auth/Auth.css"

import { registerUser } from "../../services/AuthService";
import { useNavigate } from "react-router-dom";

function Signup() {
  const [role, setRole] = useState("STUDENT");
  const [showPassword, setShowPassword] = useState(false);

  const navigate =useNavigate();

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

  // HANDLE FORM SUBMISSION

    const handleSignup = async (e) => {

        e.preventDefault();

        try {

          const response = await registerUser({
    username: Userdata.name,
    email: Userdata.email,
    password: Userdata.password,
    role: { rolename: role }
});

         

            setUserdata({

                name: "",

                email: "",

                password: "",

                role: ""

            });

            console.log("Backend Response:", response);

            navigate("/");

        } catch (error) {

        

            console.error("Registration Error:", error);

        }
    }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="brand-logo">K</div>
          <h1>KnowYourCampus</h1>
          <p>
            Your campus. Your community.
            Discover opportunities and connect
            with your campus.
          </p>
          <span className="brand-footer">
            © 2026 KnowYourCampus
          </span>
        </div>

        <div className="auth-form-section">
          <div className="form-wrapper">

            <span className="welcome-text">
              GET STARTED
            </span>

            <h2>Create your account</h2>
            <p className="form-description">
              Join your campus community today.
            </p>

            <form onSubmit={handleSignup}>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={Userdata.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={Userdata.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="password-wrapper">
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
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Select Account Type</label>

                <div className="role-options">
                  <button
                    type="button"
                    className={role === "STUDENT" ? "role-option active" : "role-option"}
                    onClick={() => setRole("STUDENT")}
                  >
                    Student
                  </button>

                  <button
                    type="button"
                    className={role === "ORGANIZER" ? "role-option active" : "role-option"}
                    onClick={() => setRole("ORGANIZER")}
                  >
                    Organizer
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit">
                Create Account
              </button>

            </form>

            <p className="auth-switch">
              Already have an account?
              <a href="/login"> Login</a>
            </p>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Signup;
