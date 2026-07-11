import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DailyReports from "./pages/DailyReports";
import Budget from "./pages/Budget";
import Register from "./pages/Register";

function App() {
  const isAuthenticated = () => !!localStorage.getItem("token");

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={isAuthenticated() ? <Dashboard /> : <Navigate to="/login" />}
      />
      <Route
        path="/"
        element={<Navigate to={isAuthenticated() ? "/dashboard" : "/login"} />}
      />
      <Route
        path="/reports"
        element={
          isAuthenticated() ? <DailyReports /> : <Navigate to="/login" />
        }
      />
      <Route path="/register" element={<Register />} />
      <Route
        path="/budget"
        element={isAuthenticated() ? <Budget /> : <Navigate to="/login" />}
      />
    </Routes>
  );
}

export default App;
