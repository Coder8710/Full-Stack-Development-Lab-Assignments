import { motion } from "framer-motion";
import {
  Stethoscope, Calendar, Shield, Bell, Star, Clock, Sparkles,
  Heart, ArrowRight, CheckCircle, Users, Zap
} from "lucide-react";

function LandingPage({ onNavigate }) {
  const features = [
    { icon: Calendar, title: "Easy Booking", desc: "Book appointments in seconds with our intuitive calendar and slot system." },
    { icon: Shield, title: "Secure & Private", desc: "Your data is protected with JWT authentication and encrypted passwords." },
    { icon: Bell, title: "Real-Time Updates", desc: "Get instant notifications when slots are booked or freed up." },
    { icon: Star, title: "Doctor Reviews", desc: "Read and write reviews to help others find the best doctors." },
    { icon: Sparkles, title: "AI Suggestions", desc: "Smart slot recommendations based on historical booking patterns." },
    { icon: Heart, title: "Favorites", desc: "Save your favorite doctors for quick access anytime." },
  ];

  const steps = [
    { num: "1", title: "Choose a Doctor", desc: "Browse our list of qualified doctors filtered by specialization." },
    { num: "2", title: "Pick a Time Slot", desc: "Select a convenient date and available time slot." },
    { num: "3", title: "Confirm Booking", desc: "Fill in your details and get instant email confirmation." },
  ];

  const stats = [
    { value: "50+", label: "Expert Doctors" },
    { value: "10k+", label: "Appointments Booked" },
    { value: "4.9", label: "Average Rating" },
    { value: "24/7", label: "Support Available" },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-cyan-400/20 rounded-full translate-y-1/3 -translate-x-1/4 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full mb-6"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              Trusted by 10,000+ patients
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
            >
              Your Health,{" "}
              <span className="bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
                Our Priority
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg sm:text-xl text-blue-100 mb-8 max-w-2xl leading-relaxed"
            >
              Book doctor appointments instantly. Choose from top specialists,
              pick your preferred time slot, and get confirmed — all in under a minute.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-4"
            >
              <button
                onClick={() => onNavigate("home")}
                className="flex items-center gap-2 bg-white text-blue-600 font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-all shadow-xl shadow-blue-900/20 cursor-pointer border-none text-base"
              >
                Book an Appointment
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onNavigate("about")}
                className="flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/20 transition-all cursor-pointer border border-white/20 text-base"
              >
                Learn More
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 p-6 text-center"
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4">
            Everything You Need
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto text-lg">
            A complete platform designed to make healthcare accessible and hassle-free.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg hover:shadow-slate-200/50 p-6 transition-all group border border-slate-100"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-slate-800 text-base mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4">
              How It Works
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-lg">
              Three simple steps to get the care you need.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-5 shadow-lg shadow-blue-500/20">
                  {step.num}
                </div>
                <h3 className="font-semibold text-slate-800 text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-cyan-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl"></div>

          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to Book Your Appointment?
            </h2>
            <p className="text-blue-100 text-lg mb-8 max-w-lg mx-auto">
              Join thousands of patients who trust DocBook for hassle-free healthcare scheduling.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={() => onNavigate("signup")}
                className="flex items-center gap-2 bg-white text-blue-600 font-semibold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-all shadow-xl cursor-pointer border-none text-base"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onNavigate("home")}
                className="flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/20 transition-all cursor-pointer border border-white/20 text-base"
              >
                Browse Doctors
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">DocBook</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <button onClick={() => onNavigate("home")} className="hover:text-white transition-colors bg-transparent border-none cursor-pointer text-slate-400">Doctors</button>
              <button onClick={() => onNavigate("about")} className="hover:text-white transition-colors bg-transparent border-none cursor-pointer text-slate-400">About</button>
              <button onClick={() => onNavigate("login")} className="hover:text-white transition-colors bg-transparent border-none cursor-pointer text-slate-400">Login</button>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
            &copy; {new Date().getFullYear()} DocBook. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
