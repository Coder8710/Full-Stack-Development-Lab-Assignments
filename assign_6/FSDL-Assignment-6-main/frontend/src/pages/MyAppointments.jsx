import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import AppointmentList from "../components/AppointmentList";
import Pagination from "../components/Pagination";
import { CalendarCheck, Filter, Download } from "lucide-react";

function MyAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = { userId: user._id, page, limit: 5 };
      if (statusFilter) params.status = statusFilter;

      const data = await api.getAppointments(params);
      setAppointments(data.appointments);
      setPagination(data.pagination);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchAppointments();
  }, [user, page, statusFilter]);

  const handleCancel = async (id) => {
    try {
      await api.cancelAppointment(id);
      fetchAppointments();
    } catch (error) {
      console.error("Failed to cancel:", error);
    }
  };

  const exportCSV = async () => {
    try {
      const data = await api.getAppointments({ userId: user._id, limit: 1000 });
      const rows = [["Date", "Time", "Doctor", "Specialization", "Patient", "Email", "Reason", "Status"]];
      data.appointments.forEach((a) => {
        rows.push([
          a.date,
          a.slot,
          a.doctor?.name || "",
          a.doctor?.specialization || "",
          a.patientName,
          a.patientEmail,
          a.reason || "",
          a.status
        ]);
      });
      const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `appointments_${new Date().toISOString().split("T")[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarCheck className="w-7 h-7 text-blue-600" />
            My Appointments
          </h1>
          <p className="text-slate-500 mt-1">
            {pagination.total} appointment{pagination.total !== 1 ? "s" : ""} found
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-green-50 text-green-600 text-sm font-medium rounded-xl hover:bg-green-100 border-none cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-slate-500 mt-2">Loading appointments...</p>
        </div>
      ) : (
        <>
          <AppointmentList
            appointments={appointments}
            onCancel={handleCancel}
            onReschedule={fetchAppointments}
          />
          <Pagination pagination={pagination} onPageChange={handlePageChange} />
        </>
      )}
    </div>
  );
}

export default MyAppointments;
