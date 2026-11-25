
import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login/Login";
import Signup from "./pages/signup/signup";
import HomePage from "./components/HomePage/HomePage";


function App() {

    return (
        <div>
            {/* <Login/> */}
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<Login/>} />
                 <Route path="/signup" element={<Signup/>} />
            </Routes>
            
        </div>
    );
}

export default App;
