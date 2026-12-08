import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./components/HomePage/HomePage/HomePage";
import AppShell from "./components/common/AppShell/AppShell";
import { ToastProvider } from "./components/common/ToastProvider/ToastProvider";
import StudentEvents from "./components/Student/StudentEvents/StudentEvents";
import StudentProfile from "./components/Student/StudentProfile/StudentProfile";
import OrganizerDashboard from "./components/Organizer/OrganizerDashboard/OrganizerDashboard";
import OrganizerEvents from "./components/Organizer/OrganizerEvents/OrganizerEvents";
import OrganizerForm from "./components/Organizer/OrganizerForm/OrganizerForm";
import Applicants from "./components/Organizer/Applicants/Applicants";
import OrganizerProfile from "./components/Organizer/OrganizerProfile/OrganizerProfile";
import Login from "./pages/Login/Login";
import Signup from "./pages/signup/signup";
import { readSession } from "./components/common/session";
import "./App.css";

function Protected({ role, children }) {
  const session = readSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (session.role !== role) {
    return (
      <Navigate
        to={
          session.role === "STUDENT"
            ? "/student/events"
            : "/organizer/dashboard"
        }
        replace
      />
    );
  }

  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/student"
          element={
            <Protected role="STUDENT">
              <AppShell role="STUDENT" />
            </Protected>
          }
        >
          <Route index element={<Navigate to="events" replace />} />
          <Route path="events" element={<StudentEvents view="find" />} />
          <Route
            path="events/:eventId"
            element={<StudentEvents view="detail" />}
          />
          <Route path="my-events" element={<StudentEvents view="mine" />} />
          <Route path="profile" element={<StudentProfile />} />
        </Route>

        <Route
          path="/organizer"
          element={
            <Protected role="ORGANIZER">
              <AppShell role="ORGANIZER" />
            </Protected>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<OrganizerDashboard />} />
          <Route path="events" element={<OrganizerEvents />} />
          <Route path="events/new" element={<OrganizerForm />} />
          <Route path="events/:eventId/edit" element={<OrganizerForm />} />
          <Route path="events/:eventId/applicants" element={<Applicants />} />
          <Route path="profile" element={<OrganizerProfile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  );
}
