import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AddEmployee from "./pages/AddEmployee";
import Navbar from "./components/NavBar";
import CreateService from "./pages/CreateService";
import ServicesList from "./pages/ServicesList";
import EditService from "./pages/EditService";
import ServiceRequests from "./pages/ServiceRequests";
import EmployeesList from "./pages/EmployeesList";
import WeeklySchedule from "./pages/WeeklySchedule";
import EmployeeSchedule from "./pages/EmployeeSchedule";
import ClientBookings from "./pages/ClientBookings";
import EmployeeDailySchedule from "./pages/EmployeeDailySchedule";
import Location from "./pages/Location";
import { useAuth } from "./context/AuthContext";
import { AuthProvider } from "./context/AuthContext";

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading)
    return (
      <div className="p-20 text-center font-serif italic text-pink-800 animate-pulse">
        Učitavanje...
      </div>
    );

  return (
    <>
      {user && <Navbar />}

      <Routes>
        {!user && (
          <>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}

        {user && (
          <>
            <Route path="/add-employee" element={<AddEmployee />} />
            <Route path="/services" element={<ServicesList />} />
            <Route path="/create-service" element={<CreateService />} />
            <Route path="/services/edit" element={<EditService />} />
            <Route path="/service-requests" element={<ServiceRequests />} />
            <Route path="/employees" element={<EmployeesList />} />
            <Route path="/schedule" element={<WeeklySchedule />} />
            <Route path="/employee-schedule" element={<EmployeeSchedule />} />
            <Route path="/my-bookings" element={<ClientBookings />} />
            <Route
              path="/my-daily-schedule"
              element={<EmployeeDailySchedule />}
            />
            <Route path="location" element={<Location />} />
            <Route path="*" element={<Navigate to="/services" />} />
          </>
        )}
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
