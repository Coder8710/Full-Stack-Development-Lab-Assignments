import { motion } from "framer-motion";
import { Stethoscope, Calendar, Shield, Mail, Bell, Star, Clock, Sparkles, Heart, HelpCircle, MessageCircle } from "lucide-react";

function AboutPage() {
  const features = [
    { icon: Calendar, title: "Easy Booking", desc: "Book appointments in seconds with our intuitive calendar and slot system." },
    { icon: Shield, title: "Secure & Private", desc: "Your data is protected with JWT authentication and encrypted passwords." },
    { icon: Bell, title: "Real-Time Updates", desc: "Get instant notifications when slots are booked or freed up." },
    { icon: Star, title: "Doctor Reviews", desc: "Read and write reviews to help others find the best doctors." },
    { icon: Sparkles, title: "AI Suggestions", desc: "Smart slot recommendations based on historical booking patterns." },
    { icon: Heart, title: "Favorites", desc: "Save your favorite doctors for quick access anytime." },
    { icon: Mail, title: "Email Confirmations", desc: "Receive booking and cancellation confirmations via email." },
    { icon: Clock, title: "Rescheduling", desc: "Easily reschedule appointments without cancellation hassle." }
  ];

  const faqs = [
    { q: "How do I book an appointment?", a: "Select a doctor from the home page, choose a date, pick an available time slot, fill in your details, and click Confirm Booking." },
    { q: "Can I cancel or reschedule?", a: "Yes! Go to My Appointments, find your booking, and use the Cancel or Reschedule options." },
    { q: "How does AI slot suggestion work?", a: "Our system analyzes historical booking data to find the least crowded time slots, giving you the best chance of a quick visit." },
    { q: "Is my data safe?", a: "Absolutely. We use JWT tokens for authentication and bcrypt for password hashing. Your data is never shared with third parties." },
    { q: "How do I become an admin?", a: "Contact the system administrator to get admin privileges. Admins can manage doctors, users, and view analytics." },
    { q: "Do I need an account to book?", a: "No, you can book without an account. However, creating an account lets you view your appointments, leave reviews, and save favorites." }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
          <Stethoscope className="w-10 h-10 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800">About DocBook</h1>
        <p className="text-slate-500 mt-2 max-w-xl mx-auto">
          A modern doctor appointment booking platform built with React, Node.js, Express, MongoDB, and Socket.io.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-12">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-600" /> Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="bg-white rounded-xl shadow-sm p-5 flex gap-4"
              >
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm">{f.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{f.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" /> FAQ
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="bg-white rounded-xl shadow-sm p-5"
            >
              <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-blue-500 shrink-0" />
                {faq.q}
              </h3>
              <p className="text-sm text-slate-600 mt-2 ml-6">{faq.a}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white"
      >
        <h2 className="text-xl font-bold">Tech Stack</h2>
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          {["React 18", "Vite 5", "Tailwind CSS", "Node.js", "Express", "MongoDB", "Socket.io", "JWT", "Nodemailer", "Framer Motion"].map((tech) => (
            <span key={tech} className="px-3 py-1.5 bg-white/20 rounded-lg text-sm font-medium">{tech}</span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default AboutPage;
