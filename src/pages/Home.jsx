
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100">

      {/* NAVBAR */}
      <header className="bg-white shadow-sm px-6 md:px-12 py-5
                          flex justify-between items-center">

        <Link to="/" className="text-2xl md:text-3xl font-extrabold text-green-800">
          ♻️ Life<span className="text-emerald-500">Loop</span>
        </Link>

        <div className="flex items-center gap-5">
          <a href="#features" className="hidden sm:block text-gray-600 hover:text-green-700 font-semibold">
            Features
          </a>

          <Link
            to="/login"
            className="bg-green-600 hover:bg-green-700
                       text-white px-5 py-2.5 rounded-xl
                       font-bold transition"
          >
            Login
          </Link>
        </div>

      </header>

      {/* HERO SECTION */}
      <main>

        <section className="max-w-7xl mx-auto px-6 py-20 md:py-28
                            grid grid-cols-1 md:grid-cols-2
                            items-center gap-12">

          <div>

            <p className="inline-block bg-green-100 text-green-800
                          px-4 py-2 rounded-full font-semibold text-sm mb-6">
              🌱 Smart Living, Less Waste
            </p>

            <h1 className="text-4xl md:text-6xl font-extrabold
                           text-green-950 leading-tight">
              Make Your Life
              <span className="text-emerald-600"> Greener </span>
              Every Day!
            </h1>

            <p className="text-gray-600 text-lg leading-relaxed mt-6">
              Manage your products, track expiry dates,
              organize daily tasks and share useful resources
              with your community.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">

              <Link
                to="/login"
                className="bg-gradient-to-r from-green-600 to-emerald-500
                           hover:from-green-700 hover:to-emerald-600
                           text-white px-8 py-4 rounded-xl
                           font-bold shadow-lg transition"
              >
                Get Started →
              </Link>

              <a
                href="#features"
                className="border-2 border-green-700 text-green-800
                           hover:bg-green-50 px-8 py-4 rounded-xl
                           font-bold transition"
              >
                Explore Features
              </a>

            </div>

          </div>

          {/* HERO VISUAL */}
          <div className="flex justify-center">

            <div className="bg-white rounded-[2rem] shadow-2xl
                            border border-green-100 p-10 md:p-16
                            text-center w-full max-w-md">

              <div className="text-8xl md:text-9xl mb-7">
                🌍
              </div>

              <h2 className="text-3xl font-extrabold text-green-800">
                Live Sustainably
              </h2>

              <p className="text-gray-500 mt-4 leading-relaxed">
                Small actions create a better tomorrow.
                Start your sustainable journey with LifeLoop.
              </p>

              <div className="flex justify-center gap-5 mt-8 text-4xl">
                ♻️ 🌿 🌱
              </div>

            </div>

          </div>

        </section>

        {/* FEATURES */}
        <section id="features" className="bg-white py-20 px-6">

          <div className="max-w-7xl mx-auto">

            <div className="text-center mb-12">

              <h2 className="text-3xl md:text-4xl font-extrabold text-green-900">
                What You Can Do with LifeLoop
              </h2>

              <p className="text-gray-600 mt-4">
                Everything you need for smarter and more sustainable living.
              </p>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2
                            lg:grid-cols-3 gap-7">

              <Feature
                icon="⏰"
                title="Expiry Tracker"
                description="Track product expiry dates and reduce unnecessary waste."
              />

              <Feature
                icon="📝"
                title="Task Manager"
                description="Organize your daily activities and monitor task progress."
              />

              <Feature
                icon="♻️"
                title="Resource Sharing"
                description="Share useful resources and support your community."
              />

              <Feature
                icon="📊"
                title="Dashboard"
                description="View your products, tasks and resources in one place."
              />

              <Feature
                icon="🔔"
                title="Notifications"
                description="Stay updated with important activities and reminders."
              />

              <Feature
                icon="👤"
                title="User Profile"
                description="Manage your personal details and preferences."
              />

            </div>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-green-950 text-white text-center px-6 py-8">

        <h2 className="text-xl font-bold">
          ♻️ LifeLoop
        </h2>

        <p className="text-green-200 mt-2">
          Smart Living, Less Waste
        </p>

        <p className="text-sm text-gray-400 mt-5">
          LifeLoop © 2026 | Together for a greener tomorrow 🌱
        </p>

      </footer>

    </div>
  );
}

function Feature({ icon, title, description }) {
  return (
    <div className="bg-green-50 rounded-2xl p-7
                    border border-green-100
                    hover:shadow-lg hover:-translate-y-1
                    transition duration-200">

      <span className="text-4xl">{icon}</span>

      <h3 className="text-xl font-bold text-green-900 mt-5">
        {title}
      </h3>

      <p className="text-gray-600 mt-3 leading-relaxed">
        {description}
      </p>

    </div>
  );
}

export default Home;
