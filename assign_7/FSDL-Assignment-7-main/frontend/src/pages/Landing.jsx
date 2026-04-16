import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays, Star, MessageSquare, Users, Shield,
  BarChart3, Sparkles, ArrowRight, Zap, Globe, Heart,
} from "lucide-react";

const features = [
  {
    icon: Star,
    title: "Rate & Review",
    desc: "Share your honest experience with star ratings and detailed feedback.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Visualize rating distributions, trends, and sentiment breakdowns.",
    color: "from-indigo-500 to-purple-500",
  },
  {
    icon: Sparkles,
    title: "AI Summaries",
    desc: "Get instant AI-powered sentiment analysis of all event reviews.",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: Users,
    title: "Community Driven",
    desc: "Like, dislike, and engage with reviews from fellow students.",
    color: "from-pink-500 to-rose-500",
  },
  {
    icon: Shield,
    title: "Secure Auth",
    desc: "JWT-based authentication with role-based access for admins.",
    color: "from-cyan-500 to-blue-500",
  },
  {
    icon: Zap,
    title: "Real-Time Updates",
    desc: "See new reviews appear instantly without refreshing the page.",
    color: "from-violet-500 to-fuchsia-500",
  },
];

const stats = [
  { value: "12+", label: "Campus Events", icon: CalendarDays },
  { value: "500+", label: "Student Reviews", icon: MessageSquare },
  { value: "4.5", label: "Average Rating", icon: Star },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 dark:from-indigo-500/20 dark:via-purple-500/10 dark:to-pink-500/20" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="badge-glow mb-6 inline-flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" />
              Campus Voice Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight mb-6">
              <span className="gradient-text">Discover & Review</span>
              <br />
              <span className="text-gray-900 dark:text-white">Campus Events</span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              The all-in-one platform for students to explore events, share experiences,
              rate with stars, and help build a better campus community.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/events">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary px-8 py-4 text-base flex items-center gap-2 rounded-2xl shadow-xl shadow-indigo-500/25"
                >
                  Browse Events
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
              <Link to="/signup">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-secondary px-8 py-4 text-base rounded-2xl"
                >
                  Create Account
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card-solid p-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="text-center"
              >
                <stat.icon className="w-8 h-8 mx-auto mb-2 text-indigo-500" />
                <p className="text-3xl font-extrabold gradient-text">{stat.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <div className="badge-glow mb-4">Features</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-3">
            Everything You Need
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            A complete platform built for students, by students.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="glass-card-solid p-6 group hover:shadow-xl transition-shadow duration-300"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-10 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10" />
          <div className="relative">
            <Heart className="w-10 h-10 mx-auto mb-4 text-pink-500" />
            <h2 className="text-2xl sm:text-3xl font-extrabold gradient-text mb-3">
              Ready to Share Your Voice?
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6">
              Join hundreds of students already reviewing campus events and making a difference.
            </p>
            <Link to="/events">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-primary px-8 py-4 text-base rounded-2xl inline-flex items-center gap-2 shadow-xl shadow-indigo-500/25"
              >
                Explore Events
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200/50 dark:border-gray-700/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Built with React, Tailwind CSS, and Framer Motion
          </p>
        </div>
      </footer>
    </div>
  );
}
