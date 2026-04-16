import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "./services/api";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import CalendarStrip from "./components/CalendarStrip";
import DoctorCards from "./components/DoctorCards";
import SlotGrid from "./components/SlotGrid";
import BookingForm from "./components/BookingForm";
import AppointmentList from "./components/AppointmentList";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AdminDashboard from "./pages/AdminDashboard";
import MyAppointments from "./pages/MyAppointments";
import DoctorProfilePage from "./pages/DoctorProfilePage";
import ProfilePage from "./pages/ProfilePage";
import NotificationsPage from "./pages/NotificationsPage";
import FavoritesPage from "./pages/FavoritesPage";
import AdminDoctorManagement from "./pages/AdminDoctorManagement";
import AdminUserManagement from "./pages/AdminUserManagement";
import AboutPage from "./pages/AboutPage";
import DoctorDashboard from "./pages/DoctorDashboard";
import LandingPage from "./pages/LandingPage";

const formatLocalDate = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

function App() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState("landing");
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [selectedDate, setSelectedDate] = useState(formatLocalDate(new Date()));
  const [selectedSlot, setSelectedSlot] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [viewDoctorId, setViewDoctorId] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved === "true") setDarkMode(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(""), 4000);
  };

  const loadDoctors = async () => {
    try {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (selectedSpecialization) params.specialization = selectedSpecialization;
      const data = await api.getDoctors(params);
      setDoctors(data);
      if (data.length > 0 && !selectedDoctorId) {
        setSelectedDoctorId(data[0]._id);
      }
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  const loadAppointments = async () => {
    if (!selectedDoctorId || !selectedDate) return;
    try {
      const data = await api.getAppointments({
        doctorId: selectedDoctorId,
        date: selectedDate,
        limit: 50
      });
      setAppointments(data.appointments);
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  useEffect(() => {
    loadDoctors();
  }, [searchQuery, selectedSpecialization]);

  useEffect(() => {
    loadAppointments();
  }, [selectedDoctorId, selectedDate]);

  useEffect(() => {
    setSelectedSlot("");
  }, [selectedDoctorId, selectedDate]);

  const handleBook = async (payload) => {
    try {
      await api.createAppointment(payload);
      showMessage("Appointment booked successfully! Confirmation email sent.", "success");
      await loadAppointments();
      setSelectedSlot("");
      return true;
    } catch (error) {
      showMessage(error.message, "error");
      return false;
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.cancelAppointment(id);
      showMessage("Appointment cancelled", "success");
      await loadAppointments();
    } catch (error) {
      showMessage(error.message, "error");
    }
  };

  const handleNavigate = (page, data) => {
    if (page === "doctor-profile" && data) {
      setViewDoctorId(data);
    }
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const specializations = [...new Set(doctors.map((d) => d.specialization))].sort();
  const selectedDoctor = doctors.find((d) => d._id === selectedDoctorId);

  const renderHomePage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 rounded-3xl p-8 mb-8 shadow-xl shadow-blue-500/20"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
        <div className="relative">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Book Your Appointment</h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-lg">
            Choose from our expert doctors, pick a convenient time slot, and get instant confirmation — all in seconds.
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            <span className="flex items-center gap-1.5 text-xs bg-white/20 text-white px-3 py-1.5 rounded-full backdrop-blur-sm">
              <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full"></span>
              {doctors.length} Doctors Available
            </span>
            <span className="flex items-center gap-1.5 text-xs bg-white/20 text-white px-3 py-1.5 rounded-full backdrop-blur-sm">
              <span className="w-1.5 h-1.5 bg-amber-300 rounded-full"></span>
              Instant Booking
            </span>
            <span className="flex items-center gap-1.5 text-xs bg-white/20 text-white px-3 py-1.5 rounded-full backdrop-blur-sm">
              <span className="w-1.5 h-1.5 bg-purple-300 rounded-full"></span>
              Email Confirmation
            </span>
          </div>
        </div>
      </motion.div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          className={`mb-6 p-4 rounded-2xl text-sm font-medium flex items-center gap-2 shadow-sm ${
            messageType === "success"
              ? "bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 text-emerald-700"
              : messageType === "error"
              ? "bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 text-red-700"
              : "bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 text-blue-700"
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${
            messageType === "success" ? "bg-emerald-500" : messageType === "error" ? "bg-red-500" : "bg-blue-500"
          }`}></span>
          {message}
        </motion.div>
      )}

      <CalendarStrip selectedDate={selectedDate} onDateChange={setSelectedDate} />

      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">2</span>
          Choose a Doctor
          {selectedSpecialization && (
            <span className="text-xs font-normal text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg ml-1">
              {selectedSpecialization}
            </span>
          )}
        </h2>
        <DoctorCards
          doctors={doctors}
          selectedDoctorId={selectedDoctorId}
          onSelect={(id) => {
            setSelectedDoctorId(id);
            handleNavigate("doctor-profile", id);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          specializations={specializations}
          selectedSpecialization={selectedSpecialization}
          onSpecializationChange={setSelectedSpecialization}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SlotGrid
          doctorId={selectedDoctorId}
          date={selectedDate}
          selectedSlot={selectedSlot}
          onSlotChange={setSelectedSlot}
        />
        <BookingForm
          selectedDoctorId={selectedDoctorId}
          selectedDate={selectedDate}
          selectedSlot={selectedSlot}
          doctorInfo={selectedDoctor}
          onBook={handleBook}
        />
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
          Today's Appointments
          {selectedDoctor && (
            <span className="text-sm font-normal text-slate-500 ml-2">
              for {selectedDoctor.name}
            </span>
          )}
        </h2>
        <AppointmentList appointments={appointments} onCancel={handleCancel} />
      </div>
    </div>
  );

  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 }
  };

  return (
    <div className={`min-h-screen ${darkMode ? "dark bg-slate-900" : "bg-slate-50"}`}>
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(!darkMode)}
      />

      <AnimatePresence mode="wait">
        {currentPage === "landing" && (
          <motion.div key="landing" {...pageVariants}>
            <LandingPage onNavigate={handleNavigate} />
          </motion.div>
        )}

        {currentPage === "home" && (
          <motion.div key="home" {...pageVariants}>
            {renderHomePage()}
          </motion.div>
        )}

        {currentPage === "doctor-profile" && viewDoctorId && (
          <motion.div key="doctor-profile" {...pageVariants}>
            <DoctorProfilePage
              doctorId={viewDoctorId}
              onNavigate={handleNavigate}
              onBook={handleBook}
            />
          </motion.div>
        )}

        {currentPage === "login" && (
          <motion.div key="login" {...pageVariants}>
            <LoginPage onNavigate={handleNavigate} />
          </motion.div>
        )}

        {currentPage === "signup" && (
          <motion.div key="signup" {...pageVariants}>
            <SignupPage onNavigate={handleNavigate} />
          </motion.div>
        )}

        {currentPage === "profile" && (
          <motion.div key="profile" {...pageVariants}>
            <ProfilePage />
          </motion.div>
        )}

        {currentPage === "my-appointments" && (
          <motion.div key="my-appointments" {...pageVariants}>
            <MyAppointments />
          </motion.div>
        )}

        {currentPage === "notifications" && (
          <motion.div key="notifications" {...pageVariants}>
            <NotificationsPage />
          </motion.div>
        )}

        {currentPage === "favorites" && (
          <motion.div key="favorites" {...pageVariants}>
            <FavoritesPage onSelectDoctor={(id) => handleNavigate("doctor-profile", id)} />
          </motion.div>
        )}

        {currentPage === "about" && (
          <motion.div key="about" {...pageVariants}>
            <AboutPage />
          </motion.div>
        )}

        {currentPage === "doctor-analytics" && (
          <motion.div key="doctor-analytics" {...pageVariants}>
            <DoctorDashboard doctorId={viewDoctorId} onNavigate={handleNavigate} />
          </motion.div>
        )}

        {currentPage === "admin" && (
          <motion.div key="admin" {...pageVariants}>
            <AdminDashboard />
          </motion.div>
        )}

        {currentPage === "admin-doctors" && (
          <motion.div key="admin-doctors" {...pageVariants}>
            <AdminDoctorManagement />
          </motion.div>
        )}

        {currentPage === "admin-users" && (
          <motion.div key="admin-users" {...pageVariants}>
            <AdminUserManagement />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
