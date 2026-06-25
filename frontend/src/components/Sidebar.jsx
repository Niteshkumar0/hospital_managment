import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "01", end: true },
  { to: "/patients", label: "Patients", icon: "02" },
  { to: "/doctors", label: "Doctors", icon: "03" },
  { to: "/visits", label: "OPD Visits", icon: "04" },
  { to: "/prescriptions", label: "Prescriptions", icon: "05" },
  { to: "/billing", label: "Billing", icon: "06" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">Sehat OPD</div>
      <div className="sidebar-tag">Outpatient Register</div>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            "sidebar-link" + (isActive ? " active" : "")
          }
        >
          <span className="icon">{link.icon}</span>
          {link.label}
        </NavLink>
      ))}
    </aside>
  );
}
