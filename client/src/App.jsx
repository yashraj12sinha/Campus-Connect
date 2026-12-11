import FacultyPortal from "./FacultyPortal.jsx";
import AdminPortal from "./AdminPortal.jsx";
import api from "./services/api";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Users,
  MessageCircle,
  Search,
  Bell,
  Menu,
  X,
  Sun,
  Moon,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Globe,
  ChevronRight,
} from "lucide-react";

import AuthPage from "./Auth.jsx";
import Dashboard from "./Dashboard.jsx";
import "./App.css";

const features = [
  {
    icon: CalendarDays,
    number: "01",
    title: "Campus Events",
    description:
      "Discover upcoming college events, workshops, fests and activities. Never miss an opportunity to participate.",
    color: "blue",
  },
  {
    icon: Users,
    number: "02",
    title: "Student Clubs",
    description:
      "Find communities that match your interests, join clubs and connect with people who share your passion.",
    color: "purple",
  },
  {
    icon: MessageCircle,
    number: "03",
    title: "Community Hub",
    description:
      "Share ideas, ask questions, discuss campus life and stay connected with your college community.",
    color: "orange",
  },
  {
    icon: Search,
    number: "04",
    title: "Lost & Found",
    description:
      "Lost something on campus? Post missing items and help fellow students find their belongings.",
    color: "green",
  },
];

function App() {
  const [theme, setTheme] = useState("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("student");

  // Determine the initial page
  const [page, setPage] = useState(() => {
  const token = localStorage.getItem("campusToken");

  if (token) return "checking";

  if (window.location.hash === "#register") return "register";
  if (window.location.hash === "#login") return "login";

  return "home";
});

  // Handle navigation and browser refresh
  useEffect(() => {
  let cancelled = false;

  const handleHashChange = () => {
    const hash = window.location.hash;
    const token = localStorage.getItem("campusToken");

    if (hash === "#register") {
      setPage("register");
    } else if (hash === "#login") {
      setPage("login");
    } else if (hash === "#dashboard" && token) {
      setPage("dashboard");
    } else {
      setPage("home");
    }
  };

  window.addEventListener("hashchange", handleHashChange);

  const verifySession = async () => {
    const token = localStorage.getItem("campusToken");

    if (!token) {
      handleHashChange();
      return;
    }

    try {
      const response = await api.get("/auth/me");

      if (cancelled) return;

      if (!response.data?.user) {
        throw new Error("Invalid session response.");
      }

      localStorage.setItem(
        "campusUser",
        JSON.stringify(response.data.user)
      );

      setPage("dashboard");
      window.location.hash = "dashboard";

    } catch (error) {
      if (cancelled) return;

      console.error("Session verification failed:", error);

      localStorage.removeItem("campusToken");
      localStorage.removeItem("campusUser");

      const hash = window.location.hash;

      setPage(
        hash === "#login"
          ? "login"
          : hash === "#register"
            ? "register"
            : "home"
      );

      window.location.hash =
        hash === "#login" || hash === "#register" ? hash : "home";
    }
  };

  verifySession();

  return () => {
    cancelled = true;
    window.removeEventListener("hashchange", handleHashChange);
  };
}, []);
  // Called after successful login or registration
  const handleAuthSuccess = (user, token) => {
  const actualRole = String(user.role || "").toLowerCase();

  if (selectedRole && actualRole !== selectedRole) {
    alert(
      `This account is registered as ${actualRole}. Please select the correct portal.`
    );
    return;
  }

  localStorage.setItem("campusToken", token);
  localStorage.setItem("campusUser", JSON.stringify(user));

  setPage("dashboard");
  window.location.hash = "dashboard";
};

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("campusToken");
    localStorage.removeItem("campusUser");

    setPage("home");
    window.location.hash = "home";
  };

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  const closeMenu = () => setMenuOpen(false);
  const openRoleLogin = (role) => {
  setSelectedRole(role);
  setPage("login");
  window.location.hash = "login";
};

  
  // Show dashboard
  if (page === "dashboard") {
  const storedUser = JSON.parse(
    localStorage.getItem("campusUser") || "{}"
  );

  const role = String(storedUser.role || "student").toLowerCase();

  if (role === "faculty") {
    return <FacultyPortal onLogout={handleLogout} />;
  }

  if (role === "admin") {
    return <AdminPortal onLogout={handleLogout} />;
  }

  return <Dashboard onLogout={handleLogout} />;
}

  // Show authentication page
  if (page === "login" || page === "register") {
    return (
      <AuthPage
        mode={page}
        theme={theme}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  // Landing page
  return (
    <div className={`app ${theme}`}>
      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="brand" onClick={closeMenu}>
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>

          <span>
            Campus<span className="brand-highlight">Connect</span>
          </span>
        </a>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>

          <div className="mobile-actions">
            <button className="theme-button" onClick={toggleTheme}>
              {theme === "light" ? (
                <Moon size={18} />
              ) : (
                <Sun size={18} />
              )}

              {theme === "light" ? "Dark mode" : "Light mode"}
            </button>

            <a
              href="#register"
              className="mobile-login"
              onClick={closeMenu}
            >
              Get Started <ArrowRight size={16} />
            </a>
          </div>
        </nav>

        <div className="nav-actions">
          <button
            className="theme-button desktop-theme"
            onClick={toggleTheme}
            aria-label="Toggle colour theme"
            title="Toggle theme"
          >
            {theme === "light" ? (
              <Moon size={19} />
            ) : (
              <Sun size={19} />
            )}
          </button>

          <a href="#login" className="nav-login">
            Log in
          </a>

          <a href="#register" className="nav-cta">
            Get Started <ArrowUpRight size={16} />
          </a>
        </div>

        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>

      <main>
        {/* HERO */}
        <section className="hero section-container" id="home">
          <div className="hero-content">
            <div className="announcement">
              <span className="announcement-dot"></span>
              YOUR CAMPUS. YOUR COMMUNITY.
              <ArrowUpRight size={14} />
            </div>

            <h1>
              Your campus life,
              <br />
              <span>all connected.</span>
            </h1>

            <p className="hero-description">
              One platform for everything happening around your campus.
              Discover events, join communities, connect with students and
              make your college experience count.
            </p>

            <div className="hero-buttons">
              <a href="#register" className="primary-button">
                Explore Campus <ArrowRight size={18} />
              </a>

              <a href="#features" className="secondary-button">
                Discover features
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">
                <ShieldCheck size={18} />
              </div>

              <span>
                Built for students. Designed for campus life.
              </span>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="dashboard-card">
              <div className="dashboard-top">
                <div>
                  <span className="dashboard-label">
                    CAMPUS OVERVIEW
                  </span>
                  <h3>Your campus, at a glance.</h3>
                </div>

                <div className="dashboard-avatar">
                  <GraduationCap size={21} />
                </div>
              </div>

              <div className="welcome-banner">
                <div>
                  <span>WELCOME TO YOUR CAMPUS</span>
                  <h2>Make every day count.</h2>
                  <p>Discover what's happening around you.</p>
                </div>

                <Sparkles size={35} />
              </div>

              <div className="dashboard-section-heading">
                <span>Explore your campus</span>

                <span className="live-label">
                  <span></span> LIVE
                </span>
              </div>

              <div className="mini-feature-grid">
                <div className="mini-feature mini-blue">
                  <CalendarDays size={22} />
                  <strong>Events</strong>
                  <span>What's happening</span>
                </div>

                <div className="mini-feature mini-purple">
                  <Users size={22} />
                  <strong>Clubs</strong>
                  <span>Find your people</span>
                </div>

                <div className="mini-feature mini-orange">
                  <MessageCircle size={22} />
                  <strong>Community</strong>
                  <span>Join conversations</span>
                </div>

                <div className="mini-feature mini-green">
                  <Search size={22} />
                  <strong>Lost & Found</strong>
                  <span>Find what matters</span>
                </div>
              </div>

              <div className="dashboard-footer">
                <Globe size={17} />
                <span>Everything connected. One campus.</span>
                <ArrowUpRight size={16} />
              </div>
            </div>

            <div className="floating-card floating-notification">
              <div className="floating-icon">
                <Bell size={18} />
              </div>

              <div>
                <strong>Stay in the loop</strong>
                <span>Campus updates, all in one place</span>
              </div>
            </div>

            <div className="floating-card floating-community">
              <div className="community-avatars">
                <span>Y</span>
                <span>A</span>
                <span>R</span>
              </div>

              <div>
                <strong>Find your community</strong>
                <span>Connect and grow together</span>
              </div>
            </div>
          </div>
        </section>
        
{/* ROLE SELECTION */}
<section
  className="section-container"
  id="access"
  style={{ paddingTop: "65px", paddingBottom: "65px" }}
>
  <div className="section-heading">
    <div className="section-eyebrow">CHOOSE YOUR ACCESS</div>
    <h2>
      Welcome to <span>your campus.</span>
    </h2>
    <p>Select your role to access your dedicated Campus Connect portal.</p>
  </div>

  <div className="role-selection-grid">
    {[
      {
        role: "student",
        title: "Student Portal",
        description: "Explore events, clubs, community and campus life.",
        icon: GraduationCap,
        color: "#8b7cff",
      },
      {
        role: "faculty",
        title: "Faculty Portal",
        description: "Manage events, clubs and campus announcements.",
        icon: Users,
        color: "#55a6ff",
      },
      {
        role: "admin",
        title: "Admin Portal",
        description: "Manage users, permissions and campus activities.",
        icon: ShieldCheck,
        color: "#43c6a5",
      },
    ].map((item) => {
      const Icon = item.icon;

      return (
        <button
          key={item.role}
          className="role-card"
          onClick={() => {
            setSelectedRole(item.role);
            setPage("login");
            window.location.hash = "login";
          }}
        >
          <Icon size={32} color={item.color} />
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <span>Continue to login →</span>
        </button>
      );
    })}
  </div>
</section>

        {/* ROLE SELECTION */}
        <section
          className="section-container"
          id="access"
          style={{ paddingTop: "65px", paddingBottom: "65px" }}
        >
          <div className="section-heading">
            <div className="section-eyebrow">CHOOSE YOUR ACCESS</div>

            <h2>
              Welcome to <span>your campus.</span>
            </h2>

            <p>
              Select your role to access your dedicated Campus Connect portal.
            </p>
          </div>

          <div className="role-selection-grid">
            {[
              {
                role: "student",
                title: "Student Portal",
                description:
                  "Explore events, clubs, community and campus life.",
                icon: GraduationCap,
                color: "#8b7cff",
              },
              {
                role: "faculty",
                title: "Faculty Portal",
                description:
                  "Manage events, clubs and campus announcements.",
                icon: Users,
                color: "#55a6ff",
              },
              {
                role: "admin",
                title: "Admin Portal",
                description:
                  "Manage users, permissions and campus activities.",
                icon: ShieldCheck,
                color: "#43c6a5",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  type="button"
                  key={item.role}
                  className="role-card"
                  onClick={() => openRoleLogin(item.role)}
                >
                  <Icon size={32} color={item.color} />

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  <span>Continue to login →</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="trust-strip">
          <div className="section-container trust-strip-inner">
            <span>ONE PLATFORM</span>
            <span className="trust-divider"></span>
            <span>ENDLESS POSSIBILITIES</span>
            <span className="trust-divider"></span>
            <span>BUILT AROUND YOU</span>
          </div>
        </section>

        {/* FEATURES */}
        <section
          className="features-section section-container"
          id="features"
        >
          <div className="section-heading">
            <div className="section-eyebrow">WHAT YOU CAN DO</div>

            <h2>
              Everything campus.
              <br />
              <span>All in one place.</span>
            </h2>

            <p>
              From discovering your next event to finding your people,
              everything you need for a better campus experience starts here.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article className="feature-card" key={feature.number}>
                  <div className="feature-card-top">
                    <div className={`feature-icon ${feature.color}`}>
                      <Icon size={24} />
                    </div>

                    <span className="feature-number">
                      {feature.number}
                    </span>
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>

                  <a href="#register" className="feature-link">
                    Explore feature <ArrowUpRight size={17} />
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        {/* ABOUT */}
        <section className="about-section" id="about">
          <div className="section-container about-content">
            <div className="about-badge">
              <Sparkles size={15} /> THE CAMPUS CONNECT DIFFERENCE
            </div>

            <h2>
              College is more than
              <br />
              <span>just classrooms.</span>
            </h2>

            <p>
              It's the events you attend, the people you meet, the ideas you
              share and the memories you create. Campus Connect brings those
              experiences together in one digital space.
            </p>

            <a href="#register" className="about-link">
              Be part of the community <ChevronRight size={18} />
            </a>
          </div>
        </section>

        {/* CTA */}
        <section
          className="cta-section section-container"
          id="get-started"
        >
          <div className="cta-card">
            <div className="cta-decoration cta-decoration-one"></div>
            <div className="cta-decoration cta-decoration-two"></div>

            <div className="cta-content">
              <span>YOUR CAMPUS JOURNEY STARTS HERE</span>

              <h2>
                Ready to connect
                <br />
                with your campus?
              </h2>

              <p>
                Join the community. Discover opportunities. Make college
                unforgettable.
              </p>

              <a href="#register" className="cta-button">
                Get started today <ArrowRight size={18} />
              </a>
            </div>

            <div className="cta-icon">
              <GraduationCap size={105} strokeWidth={1.1} />
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="section-container footer-inner">
          <a href="#home" className="brand footer-brand">
            <div className="brand-icon">
              <GraduationCap size={24} />
            </div>

            <span>
              Campus<span className="brand-highlight">Connect</span>
            </span>
          </a>

          <p>Connecting campus. Creating possibilities.</p>

          <span className="copyright">
            © {new Date().getFullYear()} Campus Connect. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
