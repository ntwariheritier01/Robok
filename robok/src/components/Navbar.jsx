import { useEffect, useState } from "react";


const navItems = ["DEMOS", "PAGES", "PROJECTS", "SERVICES", "BLOG", "CONTACT"];

const Navbar = ({ user, onLogout }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isPanelOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isPanelOpen]);

  return (
    <>
      <header className="site-header">
        <div className="section-shell nav-row">
          <a className="brand" href="#top" aria-label="Robok home">
            <span className="brand-mark">R</span>
            <span className="brand-word">OBOK</span>
          </a>

          <nav className="nav-menu" aria-label="Primary navigation">
            {navItems.map((item) => (
              <a key={item} href="/" className="nav-link">
                {item}
                {item !== "CONTACT" && <span className="nav-caret">v</span>}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className={`menu-toggle ${isPanelOpen ? "active" : ""}`}
              aria-label={isPanelOpen ? "Close menu" : "Open menu"}
              aria-expanded={isPanelOpen}
              aria-controls="side-panel"
              onClick={() => setIsPanelOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
            <a className="primary-button header-button" href="#footer">
              Get Started <span>-&gt;</span>
            </a>
          </div>
        </div>
      </header>

      <button
        type="button"
        className={`side-panel-overlay ${isPanelOpen ? "open" : ""}`}
        aria-label="Close side panel"
        aria-hidden={!isPanelOpen}
        onClick={() => setIsPanelOpen(false)}
      />

      <aside
        id="side-panel"
        className={`side-panel ${isPanelOpen ? "open" : ""}`}
        aria-hidden={!isPanelOpen}
      >
        <div className="side-panel-top">
          <a className="brand side-panel-brand" href="#top" aria-label="Robok home">
            <span className="brand-mark">R</span>
            <span className="brand-word">OBOK</span>
          </a>

          <button
            type="button"
            className="side-panel-close"
            aria-label="Close menu"
            onClick={() => setIsPanelOpen(false)}
          >
            x
          </button>
        </div>

        <div className="side-panel-body">
          <p className="side-panel-intro">
            Arrived compass prepare an on as. Reasonable particular on my it in
            sympathize. Size now easy eat hand how. Unwilling he departure
            elsewhere dejection at. Heart large seems may purse means.
          </p>

          <div className="side-panel-user">
            <span>LOGGED IN AS</span>
            <strong>{user?.email}</strong>
            <button
              type="button"
              className="side-panel-logout"
              onClick={() => {
                setIsPanelOpen(false);
                onLogout?.();
              }}
            >
              Logout
            </button>
          </div>

          <div className="side-panel-block">
            <span>ADDRESS</span>
            <strong>California, TX 70240</strong>
          </div>

          <div className="side-panel-block">
            <span>EMAIL</span>
            <strong>support@validtheme.com</strong>
          </div>

          <div className="side-panel-block">
            <span>CONTACT</span>
            <strong>+44-20-7328-4499</strong>
          </div>

          <div className="side-panel-subscribe">
            <h3>Get Subscribed!</h3>
            <form className="side-panel-form">
              <input type="email" placeholder="Enter your e-mail" />
              <button type="submit" aria-label="Submit email">
                -&gt;
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
