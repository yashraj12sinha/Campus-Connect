
import React, { useEffect, useMemo, useState } from "react";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ShieldCheck,
  Search,
  UserCheck,
  UserX,
  Trash2,
  RefreshCw,
  LogOut,
  Menu,
  X,
  Shield,
  Building2,
  AlertCircle,
  CalendarDays,
  Clock,
  Check,
  XCircle,
  Plus
} from "lucide-react";

import api from "./services/api";
import "./AdminPortal.css";

function AdminPortal({ onLogout }) {
  // ==============================
  // STATES
  // ==============================

  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");

  const [search, setSearch] = useState("");
  const [eventSearch, setEventSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [busyId, setBusyId] = useState(null);
  const [eventBusyId, setEventBusyId] = useState(null);

  // CREATE EVENT FORM
  const [showEventForm, setShowEventForm] = useState(false);
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    category: "Technical",
    venue: "",
    startsAt: "",
    endsAt: "",
    capacity: 100
  });

  const [mobileMenu, setMobileMenu] = useState(false);

  // ==============================
  // CURRENT ADMIN
  // ==============================

  const currentUser = JSON.parse(
    localStorage.getItem("campusUser") || "{}"
  );

  const currentUserId = String(
    currentUser.id || currentUser._id || ""
  );

  // ==============================
  // FETCH USERS
  // ==============================

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users");

      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // FETCH EVENTS
  // ==============================

  const fetchEvents = async () => {
    try {
      setEventsLoading(true);

      const response = await api.get("/admin/events");

      setEvents(response.data.events || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load events."
      );
    } finally {
      setEventsLoading(false);
    }
  };

  // ==============================
  // INITIAL DATA LOADING
  // ==============================

  useEffect(() => {
    fetchUsers();
    fetchEvents();
  }, []);

  // ==============================
  // USER STATISTICS
  // ==============================

  const stats = useMemo(() => ({
    total: users.length,

    students: users.filter(
      user => user.role === "student"
    ).length,

    faculty: users.filter(
      user => user.role === "faculty"
    ).length,

    admins: users.filter(
      user => user.role === "admin"
    ).length,

    active: users.filter(
      user => user.isActive !== false
    ).length,

    inactive: users.filter(
      user => user.isActive === false
    ).length

  }), [users]);

  // ==============================
  // EVENT STATISTICS
  // ==============================

  const eventStats = useMemo(() => ({
    total: events.length,

    pending: events.filter(
      event => event.status === "pending"
    ).length,

    approved: events.filter(
      event => event.status === "approved"
    ).length,

    rejected: events.filter(
      event => event.status === "rejected"
    ).length,

    registrations: events.reduce(
      (total, event) =>
        total + (event.registrations?.length || 0),
      0
    )

  }), [events]);

  // ==============================
  // SEARCH USERS
  // ==============================

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return users.filter(user =>
      [
        user.name,
        user.email,
        user.studentId,
        user.department,
        user.role
      ]
        .filter(Boolean)
        .some(value =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [users, search]);

  // ==============================
  // SEARCH EVENTS
  // ==============================

  const filteredEvents = useMemo(() => {
    const query = eventSearch.toLowerCase().trim();

    return events.filter(event =>
      [
        event.title,
        event.venue,
        event.category,
        event.status
      ]
        .filter(Boolean)
        .some(value =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [events, eventSearch]);

  // ==============================
  // UPDATE USER ROLE
  // ==============================

  const changeRole = async (userId, role) => {
    try {
      setBusyId(userId);
      setMessage("");
      setError("");

      const response = await api.patch(
        `/admin/users/${userId}/role`,
        { role }
      );

      const updatedUser = response.data.user;

      setUsers(previous =>
        previous.map(user =>
          String(user._id || user.id) === String(userId)
            ? { ...user, ...updatedUser }
            : user
        )
      );

      setMessage("User role updated successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update user role."
      );

      await fetchUsers();

    } finally {
      setBusyId(null);
    }
  };

  // ==============================
  // ACTIVATE / DEACTIVATE USER
  // ==============================

  const toggleStatus = async (user) => {
    const userId = user._id || user.id;

    const nextStatus = user.isActive === false;

    const action = nextStatus
      ? "activate"
      : "deactivate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} this account?`
      )
    ) {
      return;
    }

    try {
      setBusyId(userId);
      setMessage("");
      setError("");

      const response = await api.patch(
        `/admin/users/${userId}/status`,
        { isActive: nextStatus }
      );

      const updatedUser = response.data.user;

      setUsers(previous =>
        previous.map(item =>
          String(item._id || item.id) === String(userId)
            ? { ...item, ...updatedUser }
            : item
        )
      );

      setMessage(
        `Account ${action}d successfully.`
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update account status."
      );

      await fetchUsers();

    } finally {
      setBusyId(null);
    }
  };

  // ==============================
  // DELETE USER
  // ==============================

  const deleteUser = async (user) => {
    const userId = user._id || user.id;

    if (
      !window.confirm(
        `Delete ${user.name}'s account permanently? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setBusyId(userId);
      setMessage("");
      setError("");

      await api.delete(`/admin/users/${userId}`);

      setUsers(previous =>
        previous.filter(
          item =>
            String(item._id || item.id) !== String(userId)
        )
      );

      setMessage("User deleted successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not delete user."
      );

    } finally {
      setBusyId(null);
    }
  };

  // ==============================
  // UPDATE EVENT STATUS
  // ==============================

  const updateEventStatus = async (eventId, status) => {
    try {
      setEventBusyId(eventId);
      setMessage("");
      setError("");

      await api.patch(
        `/admin/events/${eventId}/status`,
        { status }
      );

      setEvents(previous =>
        previous.map(event =>
          String(event._id) === String(eventId)
            ? { ...event, status }
            : event
        )
      );

      setMessage(
        `Event ${status} successfully.`
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update event status."
      );

    } finally {
      setEventBusyId(null);
    }
  };

  // ==============================
  // CREATE EVENT
  // ==============================

  const handleCreateEvent = async (e) => {
    e.preventDefault();

    if (eventForm.endsAt && new Date(eventForm.endsAt) < new Date(eventForm.startsAt)) {
      setError("End date and time cannot be earlier than the start date and time.");
      return;
    }

    try {
      setCreatingEvent(true);
      setMessage("");
      setError("");

      const payload = {
        title: eventForm.title.trim(),
        description: eventForm.description.trim(),
        category: eventForm.category,
        venue: eventForm.venue.trim(),
        startsAt: new Date(eventForm.startsAt).toISOString(),
        endsAt: eventForm.endsAt
          ? new Date(eventForm.endsAt).toISOString()
          : undefined,
        capacity: Number(eventForm.capacity)
      };

      await api.post("/events", payload);

      setMessage("Event created successfully. It is approved and visible to students.");
      setEventForm({
        title: "",
        description: "",
        category: "Technical",
        venue: "",
        startsAt: "",
        endsAt: "",
        capacity: 100
      });
      setShowEventForm(false);

      await fetchEvents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create event. Please check the event details and try again."
      );
    } finally {
      setCreatingEvent(false);
    }
  };

  // ==============================
  // NAVIGATION
  // ==============================

  const navigate = (tab) => {
    setActiveTab(tab);
    setMobileMenu(false);
    setMessage("");
    setError("");
  };

  // ==============================
  // HELPER FUNCTIONS
  // ==============================

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join("")
      .toUpperCase();

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );
  };

  const refreshAll = () => {
    fetchUsers();
    fetchEvents();
  };

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <div className="admin-layout">

      {/* MOBILE HEADER */}

      <header className="admin-mobile-header">
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

        <span>Campus Connect Admin</span>
      </header>

      {/* SIDEBAR */}

      <aside
        className={`admin-sidebar ${
          mobileMenu ? "mobile-open" : ""
        }`}
      >

        <div className="admin-brand">

          <div className="admin-brand-icon">
            <GraduationCap size={25} />
          </div>

          <div>
            <h2>Campus Connect</h2>
            <span>ADMINISTRATION</span>
          </div>

        </div>

        <div className="admin-sidebar-label">
          WORKSPACE
        </div>

        {/* OVERVIEW BUTTON */}

        <button
          className={`admin-nav-item ${
            activeTab === "overview" ? "active" : ""
          }`}
          onClick={() => navigate("overview")}
        >
          <LayoutDashboard size={19} />
          Overview
        </button>

        {/* USER MANAGEMENT BUTTON */}

        <button
          className={`admin-nav-item ${
            activeTab === "users" ? "active" : ""
          }`}
          onClick={() => navigate("users")}
        >
          <Users size={19} />
          User Management
        </button>

        {/* EVENT MANAGEMENT BUTTON */}

        <button
          className={`admin-nav-item ${
            activeTab === "events" ? "active" : ""
          }`}
          onClick={() => navigate("events")}
        >
          <CalendarDays size={19} />
          Event Management
        </button>

        {/* SIDEBAR BOTTOM */}

        <div className="admin-sidebar-bottom">

          <div className="admin-profile">

            <div className="admin-avatar">
              {getInitials(currentUser.name || "Admin")}
            </div>

            <div className="admin-profile-info">
              <strong>
                {currentUser.name || "Administrator"}
              </strong>

              <span>Administrator</span>
            </div>

          </div>

          <button
            className="admin-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="admin-main">

        {/* TOP BAR */}

        <header className="admin-topbar">

          <div>
            <span className="admin-breadcrumb">
              Campus Connect / Admin
            </span>

            <h1>
              {activeTab === "overview"
                ? "Dashboard Overview"
                : activeTab === "users"
                ? "User Management"
                : "Event Management"}
            </h1>
          </div>

          <div className="admin-topbar-right">

            <span className="admin-role-tag">
              <ShieldCheck size={16} />
              ADMIN
            </span>

            <button
              className="admin-refresh"
              onClick={refreshAll}
              disabled={loading || eventsLoading}
              title="Refresh data"
            >
              <RefreshCw size={18} />
            </button>

          </div>

        </header>

        {/* SUCCESS MESSAGE */}

        {message && (
          <div className="admin-alert success-alert">
            <UserCheck size={18} />

            {message}

            <button
              onClick={() => setMessage("")}
            >
              ×
            </button>
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="admin-alert error-alert">
            <AlertCircle size={18} />

            {error}

            <button
              onClick={() => setError("")}
            >
              ×
            </button>
          </div>
        )}

        {/* LOADING */}

        {loading ? (

          <div className="admin-loading">
            <RefreshCw
              className="admin-spinner"
              size={28}
            />

            <p>Loading administration data...</p>
          </div>

        ) : (

          <>

            {/* ==================================
                OVERVIEW
            ================================== */}

            {activeTab === "overview" && (

              <>

                <section className="admin-welcome">

                  <div>
                    <span>ADMINISTRATION CENTER</span>

                    <h2>
                      Welcome back,{" "}
                      {currentUser.name || "Admin"}.
                    </h2>

                    <p>
                      Manage your campus community
                      from one place.
                    </p>
                  </div>

                  <ShieldCheck size={65} />

                </section>

                {/* USER STATISTICS */}

                <section className="admin-stats-grid">

                  <StatCard
                    icon={<Users />}
                    label="Total Users"
                    value={stats.total}
                    detail="Registered accounts"
                    color="purple"
                  />

                  <StatCard
                    icon={<GraduationCap />}
                    label="Students"
                    value={stats.students}
                    detail="Student accounts"
                    color="blue"
                  />

                  <StatCard
                    icon={<Building2 />}
                    label="Faculty"
                    value={stats.faculty}
                    detail="Faculty accounts"
                    color="orange"
                  />

                  <StatCard
                    icon={<Shield />}
                    label="Administrators"
                    value={stats.admins}
                    detail="Admin accounts"
                    color="green"
                  />

                </section>

                {/* ACCOUNT STATUS */}

                <section className="admin-secondary-stats">

                  <div>
                    <span className="status-dot active-dot"></span>

                    <div>
                      <strong>{stats.active}</strong>
                      <p>Active Accounts</p>
                    </div>
                  </div>

                  <div>
                    <span className="status-dot inactive-dot"></span>

                    <div>
                      <strong>{stats.inactive}</strong>
                      <p>Inactive Accounts</p>
                    </div>
                  </div>

                </section>

                {/* RECENT USERS */}

                <section className="admin-panel">

                  <div className="admin-panel-heading">

                    <div>
                      <h3>Recently Registered Users</h3>

                      <p>
                        Latest accounts registered on Campus Connect
                      </p>
                    </div>

                    <button
                      className="admin-view-all"
                      onClick={() => navigate("users")}
                    >
                      View all users
                    </button>

                  </div>

                  <UserTable
                    users={users.slice(0, 5)}
                    getInitials={getInitials}
                    formatDate={formatDate}
                    currentUserId={currentUserId}
                    busyId={busyId}
                    changeRole={changeRole}
                    toggleStatus={toggleStatus}
                    deleteUser={deleteUser}
                  />

                </section>

              </>

            )}

            {/* ==================================
                USER MANAGEMENT
            ================================== */}

            {activeTab === "users" && (

              <section className="admin-panel user-management-panel">

                <div className="admin-panel-heading">

                  <div>
                    <h3>All Registered Users</h3>

                    <p>
                      Manage accounts, permissions and user access.
                    </p>
                  </div>

                  <span className="admin-count">
                    {filteredUsers.length} users
                  </span>

                </div>

                {/* USER SEARCH */}

                <div className="admin-search-box">

                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search by name, email, student ID or department..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                </div>

                {/* USER TABLE */}

                <UserTable
                  users={filteredUsers}
                  getInitials={getInitials}
                  formatDate={formatDate}
                  currentUserId={currentUserId}
                  busyId={busyId}
                  changeRole={changeRole}
                  toggleStatus={toggleStatus}
                  deleteUser={deleteUser}
                />

              </section>

            )}

            {/* ==================================
                EVENT MANAGEMENT
            ================================== */}

            {activeTab === "events" && (

              <section className="admin-panel">

                <div className="admin-panel-heading">

                  <div>
                    <h3>Manage Campus Events</h3>

                    <p>
                      Create events, review submissions and manage approvals.
                    </p>
                  </div>

                  <div className="admin-event-heading-actions">
                    <button
                      className="admin-create-event-btn"
                      onClick={() => {
                        setError("");
                        setMessage("");
                        setShowEventForm(true);
                      }}
                    >
                      <Plus size={17} />
                      Create Event
                    </button>

                    <button
                      className="admin-refresh-btn"
                      onClick={fetchEvents}
                      disabled={eventsLoading}
                    >
                      <RefreshCw size={16} />
                      Refresh
                    </button>
                  </div>

                </div>

                {/* CREATE EVENT FORM */}
                {showEventForm && (
                  <div className="admin-modal-overlay">
                    <div
                      className="admin-event-modal"
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="admin-create-event-title"
                    >
                      <div className="admin-modal-heading">
                        <div>
                          <h2 id="admin-create-event-title">Create New Event</h2>
                          <p>Add a new event to Campus Connect.</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Close form"
                          onClick={() => setShowEventForm(false)}
                        >
                          <X size={21} />
                        </button>
                      </div>

                      <form onSubmit={handleCreateEvent}>
                        <label htmlFor="admin-event-title">Event Title</label>
                        <input
                          id="admin-event-title"
                          type="text"
                          placeholder="Enter event title"
                          value={eventForm.title}
                          onChange={e => setEventForm({ ...eventForm, title: e.target.value })}
                          maxLength={120}
                          required
                        />

                        <label htmlFor="admin-event-description">Description</label>
                        <textarea
                          id="admin-event-description"
                          placeholder="Describe your event"
                          value={eventForm.description}
                          onChange={e => setEventForm({ ...eventForm, description: e.target.value })}
                          maxLength={3000}
                          rows={4}
                          required
                        />

                        <label htmlFor="admin-event-category">Category</label>
                        <select
                          id="admin-event-category"
                          value={eventForm.category}
                          onChange={e => setEventForm({ ...eventForm, category: e.target.value })}
                        >
                          <option value="Technical">Technical</option>
                          <option value="Cultural">Cultural</option>
                          <option value="Sports">Sports</option>
                          <option value="Workshop">Workshop</option>
                          <option value="General">General</option>
                        </select>

                        <label htmlFor="admin-event-venue">Venue</label>
                        <input
                          id="admin-event-venue"
                          type="text"
                          placeholder="Enter event venue"
                          value={eventForm.venue}
                          onChange={e => setEventForm({ ...eventForm, venue: e.target.value })}
                          required
                        />

                        <label htmlFor="admin-event-start">Start Date and Time</label>
                        <input
                          id="admin-event-start"
                          type="datetime-local"
                          value={eventForm.startsAt}
                          onChange={e => setEventForm({ ...eventForm, startsAt: e.target.value })}
                          required
                        />

                        <label htmlFor="admin-event-end">End Date and Time (optional)</label>
                        <input
                          id="admin-event-end"
                          type="datetime-local"
                          min={eventForm.startsAt || undefined}
                          value={eventForm.endsAt}
                          onChange={e => setEventForm({ ...eventForm, endsAt: e.target.value })}
                        />

                        <label htmlFor="admin-event-capacity">Maximum Participants</label>
                        <input
                          id="admin-event-capacity"
                          type="number"
                          min="1"
                          step="1"
                          value={eventForm.capacity}
                          onChange={e => setEventForm({ ...eventForm, capacity: e.target.value })}
                          required
                        />

                        <div className="admin-modal-actions">
                          <button
                            type="button"
                            className="admin-cancel-btn"
                            onClick={() => setShowEventForm(false)}
                            disabled={creatingEvent}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="admin-submit-event-btn"
                            disabled={creatingEvent}
                          >
                            {creatingEvent ? "Creating..." : "Create Event"}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* EVENT STATISTICS */}

                <div className="admin-stats-grid">

                  <StatCard
                    icon={<CalendarDays size={22} />}
                    label="Total Events"
                    value={eventStats.total}
                    detail="All submitted events"
                    color="purple"
                  />

                  <StatCard
                    icon={<Clock size={22} />}
                    label="Pending"
                    value={eventStats.pending}
                    detail="Awaiting approval"
                    color="orange"
                  />

                  <StatCard
                    icon={<Check size={22} />}
                    label="Approved"
                    value={eventStats.approved}
                    detail="Approved events"
                    color="green"
                  />

                  <StatCard
                    icon={<XCircle size={22} />}
                    label="Rejected"
                    value={eventStats.rejected}
                    detail="Rejected events"
                    color="blue"
                  />

                </div>

                {/* EVENT SEARCH */}

                <div className="admin-search-box">

                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search events by title, venue or category..."
                    value={eventSearch}
                    onChange={(e) => setEventSearch(e.target.value)}
                  />

                </div>

                {/* EVENT TABLE */}

                {eventsLoading ? (

                  <div className="admin-loading">
                    <RefreshCw
                      className="admin-spinner"
                      size={25}
                    />

                    <p>Loading events...</p>
                  </div>

                ) : filteredEvents.length === 0 ? (

                  <div className="admin-empty">
                    <CalendarDays size={35} />

                    <h3>No events found</h3>

                    <p>
                      There are no matching events to display.
                    </p>
                  </div>

                ) : (

                  <div className="admin-table-wrapper">

                    <table className="admin-users-table">

                      <thead>
                        <tr>
                          <th>EVENT</th>
                          <th>VENUE</th>
                          <th>DATE</th>
                          <th>REGISTRATIONS</th>
                          <th>STATUS</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>

                      <tbody>

                        {filteredEvents.map(event => {

                          const id = String(event._id);

                          const busy = eventBusyId === id;

                          const status = event.status || "pending";

                          return (

                            <tr key={id}>

                              {/* EVENT TITLE */}

                              <td>
                                <div className="admin-user-cell">

                                  <div className="admin-user-avatar">
                                    <CalendarDays size={19} />
                                  </div>

                                  <div>
                                    <strong>
                                      {event.title}
                                    </strong>

                                    <span>
                                      {event.category || "General"}
                                    </span>
                                  </div>

                                </div>
                              </td>

                              {/* VENUE */}

                              <td>
                                {event.venue || "—"}
                              </td>

                              {/* DATE */}

                              <td>
                                {formatDate(event.startsAt)}
                              </td>

                              {/* REGISTRATIONS */}

                              <td>
                                {event.registrations?.length || 0}
                              </td>

                              {/* STATUS */}

                              <td>
                                <span
                                  className={`admin-status ${
                                    status === "approved"
                                      ? "active"
                                      : status === "rejected"
                                      ? "inactive"
                                      : "pending"
                                  }`}
                                >
                                  {status.charAt(0).toUpperCase() +
                                    status.slice(1)}
                                </span>
                              </td>

                              {/* ACTIONS */}

                              <td>

                                <div className="admin-action-buttons">

                                  <button
                                    title="Approve event"
                                    disabled={
                                      busy || status === "approved"
                                    }
                                    onClick={() =>
                                      updateEventStatus(id, "approved")
                                    }
                                  >
                                    <Check size={17} />
                                  </button>

                                  <button
                                    title="Reject event"
                                    disabled={
                                      busy || status === "rejected"
                                    }
                                    onClick={() =>
                                      updateEventStatus(id, "rejected")
                                    }
                                  >
                                    <XCircle size={17} />
                                  </button>

                                </div>

                              </td>

                            </tr>

                          );

                        })}

                      </tbody>

                    </table>

                  </div>

                )}

              </section>

            )}

          </>

        )}

        {/* FOOTER */}

        <footer className="admin-footer">
          Campus Connect Administration · Manage your campus responsibly.
        </footer>

      </main>

    </div>
  );
}

// ==================================
// STATISTICS CARD
// ==================================

function StatCard({
  icon,
  label,
  value,
  detail,
  color
}) {
  return (

    <div className="admin-stat-card">

      <div className={`admin-stat-icon ${color}`}>
        {icon}
      </div>

      <div>
        <p>{label}</p>
        <h2>{value}</h2>
        <span>{detail}</span>
      </div>

    </div>

  );
}

// ==================================
// REUSABLE USER TABLE
// ==================================

function UserTable({
  users,
  getInitials,
  formatDate,
  currentUserId,
  busyId,
  changeRole,
  toggleStatus,
  deleteUser
}) {

  if (!users.length) {
    return (

      <div className="admin-empty">

        <Users size={35} />

        <h3>No users found</h3>

        <p>
          There are no matching registered users.
        </p>

      </div>

    );
  }

  return (

    <div className="admin-table-wrapper">

      <table className="admin-users-table">

        <thead>
          <tr>
            <th>USER</th>
            <th>STUDENT ID</th>
            <th>ROLE</th>
            <th>STATUS</th>
            <th>JOINED</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>

          {users.map(user => {

            const id = String(user._id || user.id);

            const isSelf = id === currentUserId;

            const isBusy = String(busyId) === id;

            return (

              <tr key={id}>

                {/* USER DETAILS */}

                <td>

                  <div className="admin-user-cell">

                    <div className="admin-user-avatar">
                      {getInitials(user.name)}
                    </div>

                    <div>
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>

                  </div>

                </td>

                {/* STUDENT ID */}

                <td>
                  {user.studentId || "—"}
                </td>

                {/* ROLE */}

                <td>

                  <select
                    className="admin-role-select"
                    value={user.role}
                    disabled={
                      isBusy || (isSelf && user.role === "admin")
                    }
                    onChange={e =>
                      changeRole(id, e.target.value)
                    }
                  >

                    <option value="student">
                      Student
                    </option>

                    <option value="faculty">
                      Faculty
                    </option>

                    <option value="admin">
                      Admin
                    </option>

                  </select>

                </td>

                {/* ACCOUNT STATUS */}

                <td>

                  <span
                    className={`admin-status ${
                      user.isActive === false
                        ? "inactive"
                        : "active"
                    }`}
                  >
                    {user.isActive === false
                      ? "Inactive"
                      : "Active"}
                  </span>

                </td>

                {/* JOINED DATE */}

                <td>
                  {formatDate(user.createdAt)}
                </td>

                {/* ACTIONS */}

                <td>

                  <div className="admin-action-buttons">

                    <button
                      title={
                        user.isActive === false
                          ? "Activate account"
                          : "Deactivate account"
                      }
                      disabled={isBusy || isSelf}
                      onClick={() => toggleStatus(user)}
                    >

                      {user.isActive === false ? (
                        <UserCheck size={17} />
                      ) : (
                        <UserX size={17} />
                      )}

                    </button>

                    <button
                      className="delete-action"
                      title="Delete user"
                      disabled={isBusy || isSelf}
                      onClick={() => deleteUser(user)}
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </td>

              </tr>

            );

          })}

        </tbody>

      </table>

    </div>

  );
}

export default AdminPortal;
