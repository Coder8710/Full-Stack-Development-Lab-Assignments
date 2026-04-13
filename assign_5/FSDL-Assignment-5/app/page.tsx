import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white flex flex-col">
      {/* Navbar */}
      <nav className="px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✈️</span>
          <span className="font-bold text-xl text-sky-700">TravelBook</span>
        </div>
        <div className="flex gap-3">
          <Link
            href="/auth/signin"
            className="text-sm font-medium text-sky-700 border border-sky-300 px-4 py-2 rounded-full hover:bg-sky-50 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/auth/signup"
            className="text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 px-4 py-2 rounded-full transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pb-20">
        <span className="text-6xl mb-6">🌍</span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-sky-800 mb-4 leading-tight">
          Your Journey Starts Here
        </h1>
        <p className="text-lg text-zinc-500 max-w-md mb-8">
          Book travel tickets easily, track your booking history, and travel with confidence.
        </p>
        <div className="flex gap-4 flex-col sm:flex-row">
          <Link
            href="/auth/signup"
            className="bg-sky-600 hover:bg-sky-700 text-white font-semibold px-8 py-3 rounded-full text-base transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/auth/signin"
            className="border border-sky-300 text-sky-700 hover:bg-sky-50 font-semibold px-8 py-3 rounded-full text-base transition-colors"
          >
            Sign In
          </Link>
        </div>
      </main>

      {/* Features */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto px-6 pb-16">
        {[
          { icon: "", title: "Easy Booking", desc: "Book tickets in seconds with a simple form." },
          { icon: "", title: "Booking History", desc: "View all your past and upcoming trips." },
          { icon: "", title: "Secure Auth", desc: "Your data is protected with JWT + bcrypt." },
        ].map((f) => (
          <div key={f.title} className="bg-white rounded-2xl shadow-sm p-5 text-center">
            <div className="text-3xl mb-2">{f.icon}</div>
            <h3 className="font-semibold text-zinc-800 mb-1">{f.title}</h3>
            <p className="text-sm text-zinc-500">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
