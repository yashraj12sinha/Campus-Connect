
import { useEffect, useState } from "react";
import api from "./services/api";
import {
  LayoutDashboard, CalendarDays, Users, Megaphone,
  LogOut, Plus, RefreshCw, MapPin, Clock3,
  GraduationCap, Menu, X, Trash2, ShieldCheck,
  ArrowUpRight, ClipboardList
} from "lucide-react";
import "./FacultyPortal.css";

const menu = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Events", icon: CalendarDays },
  { label: "Clubs", icon: Users },
  { label: "Announcements", icon: Megaphone },
];

export default function FacultyPortal({ onLogout }) {
  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    category: "Academic",
    startsAt: "",
    venue: "",
    capacity: 100,
  });

  const [clubForm, setClubForm] = useState({
    name: "",
    description: "",
    category: "General",
  });

  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    message: "",
    audience: "all",
  });

  const user = JSON.parse(localStorage.getItem("campusUser") || "{}");
  const firstName = user.name?.split(" ")[0] || "Faculty";
  const initials = user.name
    ? user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()
    : "FC";

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [eventRes, clubRes, announcementRes] = await Promise.all([
        api.get("/events"),
        api.get("/clubs"),
        api.get("/announcements"),
      ]);

      setEvents(Array.isArray(eventRes.data.events) ? eventRes.data.events : []);
      setClubs(Array.isArray(clubRes.data.clubs) ? clubRes.data.clubs : []);
      setAnnouncements(
        Array.isArray(announcementRes.data.announcements)
          ? announcementRes.data.announcements
          : []
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load campus data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitEvent = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage("");
      await api.post("/events", {
        ...eventForm,
        title: eventForm.title.trim(),
        description: eventForm.description.trim(),
        venue: eventForm.venue.trim(),
        capacity: Number(eventForm.capacity),
      });
      setEventForm({
        title: "",
        description: "",
        category: "Academic",
        startsAt: "",
        venue: "",
        capacity: 100,
      });
      setMessage("Event created successfully.");
      await loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not create event.");
    } finally {
      setSaving(false);
    }
  };

  const submitClub = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage("");
      await api.post("/clubs", clubForm);
      setClubForm({ name: "", description: "", category: "General" });
      setMessage("Club created successfully.");
      await loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not create club.");
    } finally {
      setSaving(false);
    }
  };

  const submitAnnouncement = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage("");
      await api.post("/announcements", announcementForm);
      setAnnouncementForm({ title: "", message: "", audience: "all" });
      setMessage("Announcement published successfully.");
      await loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not publish announcement.");
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await api.delete(`/events/${id}`);
      setMessage("Event deleted successfully.");
      await loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete event.");
    }
  };

  const dateLabel = (value) => {
    if (!value) return "Date not set";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "Date not available"
      : date.toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        });
  };

  const logout = () => {
    if (onLogout) onLogout();
  };

  const pageTitle = {
    Overview: "Faculty Overview",
    Events: "Event Management",
    Clubs: "Club Management",
    Announcements: "Campus Announcements",
  }[active];

  return (
    <div className="faculty-shell">
      {mobileOpen && (
        <div className="faculty-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`faculty-sidebar ${mobileOpen ? "faculty-sidebar-open" : ""}`}>
        <div className="faculty-brand">
          <div className="faculty-brand-icon"><GraduationCap size={25} /></div>
          <div>
            <strong>CampusConnect</strong>
            <span>FACULTY PORTAL</span>
          </div>
          <button className="faculty-mobile-close" onClick={() => setMobileOpen(false)}>
            <X />
          </button>
        </div>

        <div className="faculty-menu-label">WORKSPACE</div>
        <nav className="faculty-nav">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={active === item.label ? "active" : ""}
                onClick={() => {
                  setActive(item.label);
                  setMobileOpen(false);
                  setMessage("");
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="faculty-sidebar-bottom">
          <div className="faculty-user">
            <div className="faculty-avatar">{initials}</div>
            <div className="faculty-user-details">
              <strong>{user.name || "Faculty Member"}</strong>
              <span>Faculty account</span>
            </div>
          </div>
          <button className="faculty-logout" onClick={logout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <main className="faculty-main">
        <header className="faculty-topbar">
          <div className="faculty-topbar-left">
            <button className="faculty-menu-toggle" onClick={() => setMobileOpen(true)}>
              <Menu />
            </button>
            <div>
              <span>FACULTY WORKSPACE / {active.toUpperCase()}</span>
              <h1>{pageTitle}</h1>
            </div>
          </div>
          <div className="faculty-topbar-right">
            <div className="faculty-role-chip"><ShieldCheck size={15} /> Faculty</div>
            <div className="faculty-top-avatar">{initials}</div>
          </div>
        </header>

        <div className="faculty-content">
          {message && <div className="faculty-message">{message}</div>}
          {error && <div className="faculty-error">{error}</div>}

          {active === "Overview" && (
            <>
              <section className="faculty-welcome">
                <div>
                  <span className="faculty-eyebrow">CAMPUS OPERATIONS</span>
                  <h2>Welcome back, {firstName}.</h2>
                  <p>Manage events, support student communities and keep everyone informed.</p>
                </div>
                <div className="faculty-welcome-icon"><GraduationCap size={76} /></div>
              </section>

              <section className="faculty-stats">
                <article><span>Total Events</span><strong>{events.length}</strong><small>Campus activities</small></article>
                <article><span>Student Clubs</span><strong>{clubs.length}</strong><small>Active communities</small></article>
                <article><span>Announcements</span><strong>{announcements.length}</strong><small>Published updates</small></article>
                <article><span>Registrations</span><strong>{events.reduce((sum, item) => sum + (item.registrations?.length || 0), 0)}</strong><small>Across all events</small></article>
              </section>

              <section className="faculty-quick-grid">
                <button onClick={() => setActive("Events")}>
                  <CalendarDays size={23} />
                  <strong>Manage Events</strong>
                  <span>Create events and review registrations.</span>
                  <ArrowUpRight size={18} />
                </button>
                <button onClick={() => setActive("Clubs")}>
                  <Users size={23} />
                  <strong>Manage Clubs</strong>
                  <span>Create and support campus communities.</span>
                  <ArrowUpRight size={18} />
                </button>
                <button onClick={() => setActive("Announcements")}>
                  <Megaphone size={23} />
                  <strong>Publish Updates</strong>
                  <span>Share important information with students.</span>
                  <ArrowUpRight size={18} />
                </button>
              </section>

              <section className="faculty-panel">
                <div className="faculty-panel-heading">
                  <div><span>RECENT ACTIVITY</span><h2>Upcoming events</h2></div>
                  <button onClick={() => setActive("Events")}>View all <ArrowUpRight size={15} /></button>
                </div>
                {loading ? <p className="faculty-empty">Loading events...</p> :
                  events.slice(0, 5).map((event) => (
                    <article className="faculty-event-row" key={event._id}>
                      <div className="faculty-event-symbol"><CalendarDays /></div>
                      <div className="faculty-event-info">
                        <strong>{event.title}</strong>
                        <span><Clock3 size={13} /> {dateLabel(event.startsAt)}</span>
                        <span><MapPin size={13} /> {event.venue || "Venue not set"}</span>
                      </div>
                      <span className="faculty-registration-count">{event.registrations?.length || 0} registered</span>
                    </article>
                  ))}
                {!loading && events.length === 0 && <p className="faculty-empty">No events have been created yet.</p>}
              </section>
            </>
          )}

          {active === "Events" && (
            <section className="faculty-section">
              <div className="faculty-section-heading">
                <div><span>PLAN CAMPUS ACTIVITIES</span><h2>Create and manage events</h2></div>
                <span className="faculty-count">{events.length} events</span>
              </div>

              <form className="faculty-form" onSubmit={submitEvent}>
                <h3><Plus size={19} /> Create a new event</h3>
                <div className="faculty-form-grid">
                  <label>Event title<input required maxLength="150" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} placeholder="e.g. Technical Symposium" /></label>
                  <label>Category<select value={eventForm.category} onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}><option>Academic</option><option>Technology</option><option>Cultural</option><option>Sports</option><option>Workshop</option><option>Other</option></select></label>
                  <label>Date and time<input required type="datetime-local" value={eventForm.startsAt} onChange={(e) => setEventForm({ ...eventForm, startsAt: e.target.value })} /></label>
                  <label>Venue<input required value={eventForm.venue} onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })} placeholder="Event location" /></label>
                  <label>Registration capacity<input required type="number" min="1" value={eventForm.capacity} onChange={(e) => setEventForm({ ...eventForm, capacity: e.target.value })} /></label>
                  <label className="faculty-full-field">Description<textarea required rows="3" maxLength="2000" value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} placeholder="Describe the event..." /></label>
                </div>
                <button className="faculty-primary-button" disabled={saving}>{saving ? "Creating..." : "Create event"}</button>
              </form>

              <div className="faculty-panel">
                <div className="faculty-panel-heading"><div><span>EVENT DIRECTORY</span><h2>All campus events</h2></div><button onClick={loadData} disabled={loading}><RefreshCw size={15} /> Refresh</button></div>
                {loading ? <p className="faculty-empty">Loading events...</p> :
                  events.map((event) => (
                    <article className="faculty-event-row" key={event._id}>
                      <div className="faculty-event-symbol"><CalendarDays /></div>
                      <div className="faculty-event-info">
                        <strong>{event.title}</strong>
                        <span>{event.category || "General"} · {dateLabel(event.startsAt)}</span>
                        <span><MapPin size={13} /> {event.venue || "Venue not set"}</span>
                        <span>{event.registrations?.length || 0} / {event.capacity || 100} registrations</span>
                      </div>
                      <button className="faculty-delete-button" onClick={() => deleteEvent(event._id)} title="Delete event"><Trash2 size={17} /></button>
                    </article>
                  ))}
                {!loading && events.length === 0 && <p className="faculty-empty">No events available.</p>}
              </div>
            </section>
          )}

          {active === "Clubs" && (
            <section className="faculty-section">
              <div className="faculty-section-heading"><div><span>STUDENT COMMUNITIES</span><h2>Club management</h2></div><span className="faculty-count">{clubs.length} clubs</span></div>
              <form className="faculty-form" onSubmit={submitClub}>
                <h3><Plus size={19} /> Create a campus club</h3>
                <div className="faculty-form-grid">
                  <label>Club name<input required maxLength="100" value={clubForm.name} onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })} placeholder="e.g. Robotics Club" /></label>
                  <label>Category<input value={clubForm.category} onChange={(e) => setClubForm({ ...clubForm, category: e.target.value })} placeholder="Technology, Arts, Sports..." /></label>
                  <label className="faculty-full-field">Description<textarea required rows="3" maxLength="2000" value={clubForm.description} onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })} placeholder="Describe the club..." /></label>
                </div>
                <button className="faculty-primary-button" disabled={saving}>{saving ? "Creating..." : "Create club"}</button>
              </form>
              <div className="faculty-club-grid">
                {clubs.map((club) => (
                  <article className="faculty-club-card" key={club._id}>
                    <div><Users size={22} /></div>
                    <span>{club.category || "General"}</span>
                    <h3>{club.name}</h3>
                    <p>{club.description}</p>
                    <strong>{club.members?.length || 0} members</strong>
                  </article>
                ))}
                {!loading && clubs.length === 0 && <p className="faculty-empty">No clubs available.</p>}
              </div>
            </section>
          )}

          {active === "Announcements" && (
            <section className="faculty-section">
              <div className="faculty-section-heading"><div><span>COMMUNICATE WITH CAMPUS</span><h2>Publish announcements</h2></div><span className="faculty-count">{announcements.length} updates</span></div>
              <form className="faculty-form" onSubmit={submitAnnouncement}>
                <h3><Plus size={19} /> New announcement</h3>
                <label>Title<input required maxLength="150" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} placeholder="Announcement title" /></label>
                <label>Message<textarea required rows="5" maxLength="5000" value={announcementForm.message} onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })} placeholder="Write the announcement..." /></label>
                <label>Audience<select value={announcementForm.audience} onChange={(e) => setAnnouncementForm({ ...announcementForm, audience: e.target.value })}><option value="all">Everyone</option><option value="students">Students</option><option value="faculty">Faculty</option></select></label>
                <button className="faculty-primary-button" disabled={saving}>{saving ? "Publishing..." : "Publish announcement"}</button>
              </form>
              <div className="faculty-panel">
                <div className="faculty-panel-heading"><div><span>NOTICE BOARD</span><h2>Published announcements</h2></div><button onClick={loadData}><RefreshCw size={15} /> Refresh</button></div>
                {announcements.map((item) => (
                  <article className="faculty-announcement" key={item._id}>
                    <span>{item.audience || "all"}</span>
                    <h3>{item.title}</h3>
                    <p>{item.message}</p>
                    <small>{dateLabel(item.createdAt)}</small>
                  </article>
                ))}
                {!loading && announcements.length === 0 && <p className="faculty-empty">No announcements published yet.</p>}
              </div>
            </section>
          )}
        </div>

        <footer className="faculty-footer">
          <span>Campus Connect · Faculty Workspace</span>
          <span><ShieldCheck size={14} /> Authorized faculty access</span>
        </footer>
      </main>
    </div>
  );
}
