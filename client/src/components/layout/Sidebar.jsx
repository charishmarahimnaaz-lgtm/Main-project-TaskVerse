import "./Sidebar.css";
import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiColumns,
  FiUsers,
} from "react-icons/fi";

export default function Sidebar() {

  const links = [
    {
      title: "Dashboard",
      path: "/dashboard",
      icon: <FiGrid />
    },
    {
      title: "Board",
      path: "/board",
      icon: <FiColumns />
    },
    {
      title: "Team",
      path: "/team",
      icon: <FiUsers />
    }
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">

        <div className="logo">
          TV
        </div>

        <h2>TaskVerse</h2>

      </div>

      <nav className="sidebar-nav">

        {links.map((item) => (

          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive
                ? "nav-link active"
                : "nav-link"
            }
          >

            <span className="icon">
              {item.icon}
            </span>

            <span>
              {item.title}
            </span>

          </NavLink>

        ))}

      </nav>

    </aside>
  );

}