import { BrowserRouter, Route, Routes, Navigate } from "react-router";
import LoginPage from "./pages/loginPage";
import SignupPage from "./pages/signupPage";
import TasksPage from "./pages/tasksPage";
import PatientsPage from "./pages/patientsPage";
import BedsPage from "./pages/bedsPage";
import StartPage from "./pages/startPage";
import ProfilePage from "./pages/profilePage";
import AuthContextProvider from "./contexts/authContext";
import ProtectedRoutes from "./protectedRoutes";
import Grid from '@mui/material/Grid';
import { Typography } from "@mui/material";
import Container from '@mui/material/Container';
import './App.css';
import Header from "./components/SiteHeader";

const App = () => {
  return (
    <BrowserRouter>
      <AuthContextProvider>
        {/* App Header */}
          <Header />
        {/* End App Header */}
        <Routes>
          <Route path="/" element={< StartPage />} />
          <Route path="/login" element={< LoginPage />} />
          <Route path="/signup" element={< SignupPage />} />
          <Route path="/profile" element={< ProfilePage />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/tasks" element={< TasksPage />} />
            <Route path="/patients" element={< PatientsPage />} />
            <Route path="/beds" element={< BedsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthContextProvider>
    </BrowserRouter>
  );
};

export default App;
