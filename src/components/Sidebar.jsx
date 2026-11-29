
import { NavLink } from 'react-router-dom';

function Sidebar({ isOpen, onNavigate }) {

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { name: 'Analytics', path: '/analytics', icon: '📊' },
    { name: 'Task Manager', path: '/tasks', icon: '📝' },
    { name: 'Expiry Tracker', path: '/expiry', icon: '⏰' },
    { name: 'Resource Sharing', path: '/sharing', icon: '♻️' },
    { name: 'My Profile', path: '/profile', icon: '👤' },
    { name: 'Notifications', path: '/notifications', icon: '🔔' }
  ];

  return (
    <aside
      className={`
        fixed md:sticky top-0 left-0 z-40
        w-64 max-w-[85vw] min-h-screen
        bg-gradient-to-b from-slate-900 via-green-950 to-emerald-950
        text-white p-5 flex flex-col
        transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0
      `}
    >

      {/* SIDEBAR HEADING */}

      <div className="mb-8">

        <p className="text-xs font-bold tracking-widest text-emerald-300 mb-3">
          MAIN MENU
        </p>

        <h2 className="text-2xl font-bold text-white">
          Workspace
        </h2>

        <div className="w-14 h-1 bg-emerald-400 rounded-full mt-4"></div>

      </div>

      {/* NAVIGATION */}

      <nav className="flex flex-col gap-3">

        {menuItems.map((item) => (

          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard'}
            onClick={onNavigate}
            className={({ isActive }) => `
              flex items-center gap-3
              px-4 py-3 rounded-xl
              text-base font-semibold
              transition-all duration-200
              ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-lg'
                  : 'text-white hover:bg-emerald-900 hover:text-white'
              }
            `}
          >

            <span className="text-lg">
              {item.icon}
            </span>

            <span>
              {item.name}
            </span>

          </NavLink>

        ))}

      </nav>

      {/* BOTTOM MESSAGE */}

      <div className="mt-auto bg-green-900/80 p-4 rounded-xl">

        <h3 className="font-bold text-emerald-300 text-base">
          🌿 Go Green!
        </h3>

        <p className="text-xs text-gray-300 mt-2 leading-relaxed">
          Small actions create a better tomorrow.
        </p>

      </div>

      <p className="text-xs text-gray-400 text-center mt-4">
        LifeLoop © 2026
      </p>

    </aside>
  );
}

export default Sidebar;
