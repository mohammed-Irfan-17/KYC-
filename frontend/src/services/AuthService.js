


const Register_API = "http://localhost:8080/auth";
const Login_API = "http://localhost:8080/auth"
// REGISTER
export const registerUser = async (userData) => {
    const response = await fetch(`${Register_API}/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.text();
    console.log(data)


    if (!response.ok) {
        throw new Error(data.message || "Registration failed");
    }

    return data;
};


// LOGIN
export const loginUser = async (credentials) => {
    const response = await fetch(`${Login_API}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(credentials)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed");
    }

    // Assuming backend returns { token: "JWT_TOKEN" }
    sessionStorage.setItem("token", data.accessToken);

    return data;
};


// GET JWT TOKEN
export const getToken = () => {
    return sessionStorage.getItem("token");
};


// LOGOUT
export const logoutUser = () => {
    sessionStorage.removeItem("token");
};
