import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand">
          <div className="brand-icon">🏦</div>
          <span className="brand-name">BankTransactionApp</span>
        </NavLink>
        <ul className="navbar-nav">
          <li>
            <NavLink
              to="/"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              end
            >
              📊 Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/accounts"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              💳 Konton
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/accounts/new"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              ➕ Nytt Konto
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
}
