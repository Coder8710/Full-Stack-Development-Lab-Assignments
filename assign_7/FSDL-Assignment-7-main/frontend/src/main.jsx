import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import App from "./App";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminPanel from "./pages/AdminPanel";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import Navbar from "./components/Navbar";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <div className="gradient-bg min-h-screen transition-colors duration-300">
            <Navbar />
            <Toaster
              position="top-right"
              toastOptions={{
                className: "!bg-white dark:!bg-gray-800 !text-gray-900 dark:!text-white !shadow-xl !rounded-xl !border !border-gray-200/50 dark:!border-gray-700/50",
                duration: 3000,
              }}
            />
            <Routes>
              <Route path="/" element={<App />} />
              <Route path="/events" element={<Events />} />
              <Route path="/event/:id" element={<EventDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </div>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
