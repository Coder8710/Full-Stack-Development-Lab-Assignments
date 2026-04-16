import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Plus, Pencil, Trash2, Calendar, MapPin, Image, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getEvents, createEvent, updateEvent, deleteEvent } from "../api";
import toast from "react-hot-toast";

export default function AdminPanel() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", date: "", venue: "", description: "", imageUrl: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadEvents(); }, []);

  async function loadEvents() {
    try { setEvents(await getEvents()); }
    catch { toast.error("Failed to load events"); }
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function resetForm() {
    setForm({ name: "", date: "", venue: "", description: "", imageUrl: "" });
    setEditing(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await updateEvent(editing, form);
        toast.success("Event updated!");
      } else {
        await createEvent(form);
        toast.success("Event created!");
      }
      resetForm();
      await loadEvents();
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }

  function startEdit(event) {
    setEditing(event._id);
    setForm({
      name: event.name,
      date: event.date ? event.date.split("T")[0] : "",
      venue: event.venue,
      description: event.description || "",
      imageUrl: event.imageUrl || "",
    });
  }

  async function handleDelete(eventId) {
    if (!window.confirm("Delete this event and all its reviews?")) return;
    try {
      await deleteEvent(eventId);
      toast.success("Event deleted!");
      await loadEvents();
    } catch (err) { toast.error(err.message); }
  }

  if (user?.role !== "admin") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card-solid p-12">
          <Shield className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Admin Access Required</h2>
          <p className="text-gray-500 dark:text-gray-400">You need admin privileges to access this panel.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="glass-card p-6 text-center">
          <div className="badge-glow mb-3">Admin</div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text">Event Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Create, update, and delete events.</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card-solid p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
          {editing ? <Pencil className="w-5 h-5 text-indigo-500" /> : <Plus className="w-5 h-5 text-indigo-500" />}
          {editing ? "Edit Event" : "Create New Event"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 block">Event Name</label>
              <input name="name" value={form.name} onChange={handleChange} required className="input-field" />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                <Calendar className="w-4 h-4" />
                Date
              </label>
              <input type="date" name="date" value={form.date} onChange={handleChange} required className="input-field" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                <MapPin className="w-4 h-4" />
                Venue
              </label>
              <input name="venue" value={form.venue} onChange={handleChange} required className="input-field" />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                <Image className="w-4 h-4" />
                Image URL
              </label>
              <input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." className="input-field" />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2 block">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input-field resize-none" />
          </div>

          <div className="flex gap-3">
            <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary px-6 py-3 flex items-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : editing ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {loading ? "Saving..." : editing ? "Update Event" : "Create Event"}
            </motion.button>
            {editing && (
              <button type="button" onClick={resetForm} className="btn-secondary px-6 py-3">
                Cancel
              </button>
            )}
          </div>
        </form>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card-solid p-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-5">
          All Events ({events.length})
        </h3>
        <div className="space-y-3">
          {events.map((event) => (
            <motion.div
              key={event._id}
              layout
              whileHover={{ y: -2 }}
              className="flex items-center justify-between gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/30 border border-gray-100 dark:border-gray-700/50 transition-shadow hover:shadow-md flex-wrap"
            >
              <div className="flex items-center gap-4">
                {event.imageUrl ? (
                  <img src={event.imageUrl} alt={event.name} className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{event.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{event.venue}</span>
                    <span>{event.date?.split("T")[0]}</span>
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <motion.button whileTap={{ scale: 0.9 }} onClick={() => startEdit(event)} className="btn-ghost px-3 py-2 text-sm flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </motion.button>
                <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleDelete(event._id)} className="btn-ghost px-3 py-2 text-sm flex items-center gap-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
