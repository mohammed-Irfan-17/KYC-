import { useState } from "react";
import { loginUser } from "../../services/AuthService";
import "../../pages/Auth/Auth.css"
import { useNavigate } from "react-router-dom";

function Login() {

  const [showPassword, setShowPassword] = useState(false);
  const[message,setmessage]=useState("");
  const navigate = useNavigate();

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

          try {

              const response = await loginUser(formData);

              setmessage("Login successful!");

              console.log("JWT Token:", response.accessToken);

         navigate("/")

              // Later: Navigate to the appropriate dashboard

          } catch (error) {

              setmessage(error.message);

          }

      };

  return (

    <div className="auth-container">

      <div className="auth-card">

        <div className="auth-brand">

          <div className="brand-logo">K</div>

          <h1  >KnowYourCampus</h1>

          <p  >

            Your campus. Your community.

            Discover opportunities and connect

            with your campus.

          </p>

          <span className="brand-footer"  >

            © 2026 KnowYourCampus

          </span>

        </div  >

        <div className  ="auth-form-section"  >

          <div className  ="form-wrapper"  >

            <span className  ="welcome-text"  >

              WELCOME BACK

            </span >

            <h2>Login to your account</h2 >

            <p className ="form-description"  >

              Enter your credentials to continue.

            </p  >

            <form onSubmit  ={handleLogin}  >

              <div className  ="form-group"  >

                <label  > Username</label  >

                <input

                  type  ="text"

                  name  ="username"

                  placeholder  ="Enter your  username"

                  value  ={formData.username}

                  onChange  ={handleChange}

                  required

                />

              </div  >

              <div className  ="form-group"  >

                <label  >Password</label  >

                <div className  ="password-wrapper"  >

                  <input

                    type  ={showPassword ? "text" : "password"}

                    name  ="password"

                    placeholder  ="Enter your password"

                    value  ={formData.password}

                    onChange  ={handleChange}

                    required

                  />

                  <button

                    type  ="button"

                    onClick  ={()   => setShowPassword(!showPassword)}

                    >

                    {showPassword ? "Hide" : "Show"}

                  </button  >

                </div  >

              </div  >

              <button type  ="submit" className  ="auth-submit"  >

                Login

              </button  >

            </form  >

            <p className  ="auth-switch"  >

              Don't have an account?

              <a href  ="/signup"  > Sign up</a  >

            </p  >

          </div  >

        </div  >

      </div  >

    </div  >

  );

}

export default Login;