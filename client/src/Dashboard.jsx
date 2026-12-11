
import { useEffect, useState } from "react";
import api from "./services/api";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  MessageSquare,
  Search,
  Bell,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  Clock3,
  MapPin,
  ChevronRight,
  GraduationCap,
  Sparkles,
  TrendingUp,
  ArrowRight,
  UsersRound,
  Tag,
  Heart,
  Send,
  RefreshCw,
  PackageSearch,
  CheckCircle2,
  Filter,
  Phone,
} from "lucide-react";
import "./Dashboard.css";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Events", icon: CalendarDays },
  { label: "Clubs", icon: Users },
  { label: "Community", icon: MessageSquare },
  { label: "Lost & Found", icon: Search },
  { label: "Announcements", icon: Bell },
];

const previewAnnouncements = [
  {
    title: "Semester examination timetable",
    description: "Check the latest examination schedule and important dates.",
    time: "Recently posted",
    type: "Academic",
  },
  {
    title: "Library working hours updated",
    description: "Revised library timings are now available.",
    time: "Recently posted",
    type: "Notice",
  },
  {
    title: "Student club registrations",
    description: "Registrations are open for campus clubs.",
    time: "Recently posted",
    type: "Campus",
  },
];

export default function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [registeringEvent, setRegisteringEvent] = useState("");
  const [eventMessage, setEventMessage] = useState("");
  const [clubs, setClubs] = useState([]);
  const [clubsLoading, setClubsLoading] = useState(false);
  const [clubsError, setClubsError] = useState("");
  const [clubMessage, setClubMessage] = useState("");
  const [joiningClub, setJoiningClub] = useState("");
  const [clubForm, setClubForm] = useState({ name: "", description: "", category: "General" });
  const [creatingClub, setCreatingClub] = useState(false);
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState("");
  const [postContent, setPostContent] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);
  const [postMessage, setPostMessage] = useState("");
  const [likingPost, setLikingPost] = useState("");
  const [lostFoundItems, setLostFoundItems] = useState([]);
  const [lostFoundLoading, setLostFoundLoading] = useState(false);
  const [lostFoundError, setLostFoundError] = useState("");
  const [lostFoundMessage, setLostFoundMessage] = useState("");
  const [lostFoundFilter, setLostFoundFilter] = useState("all");
  const [lostFoundStatusFilter, setLostFoundStatusFilter] = useState("open");
  const [creatingLostFound, setCreatingLostFound] = useState(false);
  const [updatingLostFound, setUpdatingLostFound] = useState("");
  const [lostFoundForm, setLostFoundForm] = useState({
    title: "", description: "", type: "lost", location: "", eventDate: "", contactInfo: ""
  });
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [announcementsError, setAnnouncementsError] = useState("");
  const [announcementMessage, setAnnouncementMessage] = useState("");
  const [creatingAnnouncement, setCreatingAnnouncement] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({ title: "", message: "", audience: "all" });

  useEffect(() => {
    let isMounted = true;

    const fetchEvents = async () => {
      try {
        setEventsLoading(true);
        setEventsError("");
        const response = await api.get("/events");
        if (isMounted) {
          setEvents(Array.isArray(response.data.events) ? response.data.events : []);
        }
      } catch (error) {
        if (isMounted) {
          setEventsError(
            error.response?.data?.message || "Unable to load events. Please try again."
          );
        }
      } finally {
        if (isMounted) setEventsLoading(false);
      }
    };

    fetchEvents();
    return () => { isMounted = false; };
  }, []);

  const fetchClubs = async () => {
    try {
      setClubsLoading(true);
      setClubsError("");
      const response = await api.get("/clubs");
      setClubs(Array.isArray(response.data.clubs) ? response.data.clubs : []);
    } catch (error) {
      setClubsError(error.response?.data?.message || "Unable to load clubs. Please try again.");
    } finally {
      setClubsLoading(false);
    }
  };

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchPosts = async () => {
    try {
      setPostsLoading(true);
      setPostsError("");
      const response = await api.get("/posts");
      setPosts(Array.isArray(response.data.posts) ? response.data.posts : []);
    } catch (error) {
      setPostsError(error.response?.data?.message || "Unable to load community posts. Please try again.");
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCreatePost = async (event) => {
    event.preventDefault();
    if (!postContent.trim()) return;
    try {
      setCreatingPost(true);
      setPostMessage("");
      await api.post("/posts", { content: postContent.trim() });
      setPostContent("");
      setPostMessage("Your post has been published.");
      await fetchPosts();
    } catch (error) {
      setPostMessage(error.response?.data?.message || "Could not publish your post. Please try again.");
    } finally {
      setCreatingPost(false);
    }
  };

  const handleToggleLike = async (postId) => {
    try {
      setLikingPost(postId);
      const response = await api.post(`/posts/${postId}/like`);
      const userId = storedUser.id || storedUser._id;
      setPosts((current) => current.map((post) => {
        if (post._id !== postId) return post;
        const currentLikes = Array.isArray(post.likes) ? post.likes : [];
        const nextLikes = response.data.liked
          ? [...currentLikes, userId]
          : currentLikes.filter((like) => String(typeof like === "string" ? like : like?._id || like?.id) !== String(userId));
        return { ...post, likes: nextLikes };
      }));
    } catch (error) {
      setPostMessage(error.response?.data?.message || "Could not update your like. Please try again.");
    } finally {
      setLikingPost("");
    }
  };

  const isPostLiked = (post) => {
    const userId = storedUser.id || storedUser._id;
    return Boolean(userId && Array.isArray(post.likes) && post.likes.some((like) => {
      const likeId = typeof like === "string" ? like : like?._id || like?.id;
      return String(likeId) === String(userId);
    }));
  };

  const formatPostDate = (value) => {
    if (!value) return "Recently";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Recently";
    return date.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const isClubMember = (club) => {
    const userId = storedUser.id || storedUser._id;
    return Boolean(userId && Array.isArray(club.members) && club.members.some((member) => {
      const memberId = typeof member === "string" ? member : member?._id || member?.id;
      return String(memberId) === String(userId);
    }));
  };

  const handleJoinClub = async (clubId) => {
    try {
      setJoiningClub(clubId);
      setClubMessage("");
      const response = await api.post(`/clubs/${clubId}/join`);
      setClubMessage(response.data.message || "You have joined the club.");
      await fetchClubs();
    } catch (error) {
      setClubMessage(error.response?.data?.message || "Could not join this club. Please try again.");
    } finally {
      setJoiningClub("");
    }
  };

  const handleLeaveClub = async (clubId) => {
    try {
      setJoiningClub(clubId);
      setClubMessage("");
      const response = await api.delete(`/clubs/${clubId}/leave`);
      setClubMessage(response.data.message || "You have left the club.");
      await fetchClubs();
    } catch (error) {
      setClubMessage(error.response?.data?.message || "Could not leave this club. Please try again.");
    } finally {
      setJoiningClub("");
    }
  };

  const handleCreateClub = async (event) => {
    event.preventDefault();
    try {
      setCreatingClub(true);
      setClubMessage("");
      const response = await api.post("/clubs", clubForm);
      setClubMessage(`Club "${response.data.club?.name || clubForm.name}" created successfully.`);
      setClubForm({ name: "", description: "", category: "General" });
      await fetchClubs();
    } catch (error) {
      setClubMessage(error.response?.data?.message || "Could not create club. Please try again.");
    } finally {
      setCreatingClub(false);
    }
  };

  const formatEventDate = (value) => {
    if (!value) return { day: "--", month: "TBA", date: "Date to be announced" };
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return { day: "--", month: "TBA", date: "Invalid date" };
    return {
      day: date.toLocaleDateString("en-IN", { day: "2-digit" }),
      month: date.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
      date: date.toLocaleDateString("en-IN", {
        weekday: "short", day: "numeric", month: "long", year: "numeric"
      }),
      time: date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    };
  };

  const isRegistered = (event) => {
    const userId = storedUser.id || storedUser._id;
    if (!userId || !Array.isArray(event.registrations)) return false;
    return event.registrations.some((registration) => {
      const registrationId = typeof registration === "string"
        ? registration
        : registration?._id || registration?.id;
      return String(registrationId) === String(userId);
    });
  };

  const handleEventRegistration = async (eventId) => {
    try {
      setRegisteringEvent(eventId);
      setEventMessage("");
      const response = await api.post(`/events/${eventId}/register`);
      setEventMessage(response.data.message || "Successfully registered.");
      const refreshed = await api.get("/events");
      setEvents(Array.isArray(refreshed.data.events) ? refreshed.data.events : []);
    } catch (error) {
      setEventMessage(
        error.response?.data?.message || "Could not register for this event. Please try again."
      );
    } finally {
      setRegisteringEvent("");
    }
  };

  const fetchLostFound = async () => {
    try {
      setLostFoundLoading(true);
      setLostFoundError("");
      const response = await api.get("/lost-found");
      setLostFoundItems(Array.isArray(response.data.items) ? response.data.items : []);
    } catch (error) {
      setLostFoundError(error.response?.data?.message || "Unable to load Lost & Found reports. Please try again.");
    } finally {
      setLostFoundLoading(false);
    }
  };

  useEffect(() => {
    fetchLostFound();
  }, []);

  const handleCreateLostFound = async (event) => {
    event.preventDefault();
    if (!lostFoundForm.title.trim() || !lostFoundForm.description.trim() || !lostFoundForm.location.trim() || !lostFoundForm.contactInfo.trim()) return;
    try {
      setCreatingLostFound(true);
      setLostFoundMessage("");
      const payload = {
        ...lostFoundForm,
        title: lostFoundForm.title.trim(),
        description: lostFoundForm.description.trim(),
        location: lostFoundForm.location.trim(),
        contactInfo: lostFoundForm.contactInfo.trim(),
        eventDate: lostFoundForm.eventDate || undefined,
      };
      await api.post("/lost-found", payload);
      setLostFoundForm({ title: "", description: "", type: "lost", location: "", eventDate: "", contactInfo: "" });
      setLostFoundMessage("Your report has been submitted successfully.");
      await fetchLostFound();
    } catch (error) {
      setLostFoundMessage(error.response?.data?.message || "Could not submit your report. Please try again.");
    } finally {
      setCreatingLostFound(false);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      setAnnouncementsLoading(true);
      setAnnouncementsError("");
      const response = await api.get("/announcements");
      setAnnouncements(Array.isArray(response.data.announcements) ? response.data.announcements : []);
    } catch (error) {
      setAnnouncementsError(error.response?.data?.message || "Unable to load announcements. Please try again.");
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreateAnnouncement = async (event) => {
    event.preventDefault();
    if (!announcementForm.title.trim() || !announcementForm.message.trim()) return;
    try {
      setCreatingAnnouncement(true);
      setAnnouncementMessage("");
      await api.post("/announcements", {
        title: announcementForm.title.trim(),
        message: announcementForm.message.trim(),
        audience: announcementForm.audience,
      });
      setAnnouncementForm({ title: "", message: "", audience: "all" });
      setAnnouncementMessage("Announcement published successfully.");
      await fetchAnnouncements();
    } catch (error) {
      setAnnouncementMessage(error.response?.data?.message || "Could not publish announcement. Please try again.");
    } finally {
      setCreatingAnnouncement(false);
    }
  };

  const formatAnnouncementDate = (value) => {
    if (!value) return "Recently posted";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Recently posted" : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  };

  const canUpdateLostFound = (item) => {
    const userId = storedUser.id || storedUser._id;
    const reporterId = typeof item.reportedBy === "string" ? item.reportedBy : item.reportedBy?._id || item.reportedBy?.id;
    return String(storedUser.role || "").toLowerCase() === "admin" || Boolean(userId && String(userId) === String(reporterId));
  };

  const handleLostFoundStatus = async (item, status) => {
    try {
      setUpdatingLostFound(item._id);
      setLostFoundMessage("");
      await api.patch(`/lost-found/${item._id}/status`, { status });
      setLostFoundMessage(`Report marked as ${status}.`);
      await fetchLostFound();
    } catch (error) {
      setLostFoundMessage(error.response?.data?.message || "Could not update this report. Please try again.");
    } finally {
      setUpdatingLostFound("");
    }
  };

  const formatLostFoundDate = (value) => {
    if (!value) return "Date not provided";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Date not provided" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const storedUser = JSON.parse(
    localStorage.getItem("campusUser") || "{}"
  );

  const firstName = storedUser.name
    ? storedUser.name.split(" ")[0]
    : "Student";

  const initials = storedUser.name
    ? storedUser.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "ST";

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("campusToken");
      localStorage.removeItem("campusUser");
      window.location.hash = "#login";
    }
  };

  const handleNavigation = (label) => {
    setActivePage(label);
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="dashboard-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>

        <div className="dashboard-brand">
          <div className="dashboard-brand-icon">
            <GraduationCap size={24} />
          </div>

          <span>
            Campus<span>Connect</span>
          </span>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">
          MENU
        </div>

        <nav className="dashboard-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`dashboard-nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.label)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {activePage === item.label && (
                  <ChevronRight size={16} className="nav-arrow" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-section-label">
            ACCOUNT
          </div>

          <button
            className={`dashboard-nav-item ${
              activePage === "My Profile" ? "active" : ""
            }`}
            onClick={() => handleNavigation("My Profile")}
          >
            <UserRound size={19} />
            <span>My Profile</span>
          </button>

          <button
            className={`dashboard-nav-item ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => handleNavigation("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-user">
            <div className="user-avatar">{initials}</div>

            <div className="sidebar-user-info">
              <strong>{storedUser.name || "Student"}</strong>
              <span>Student Account</span>
            </div>

            <button
              className="logout-icon"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <main className="dashboard-main">

        {/* Topbar */}
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="topbar-breadcrumb">
                Campus Connect / {activePage}
              </div>
              <h2>{activePage}</h2>
            </div>
          </div>

          <div className="topbar-right">
            <button
              className="notification-button"
              onClick={() => handleNavigation("Announcements")}
              title="Announcements"
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="topbar-avatar">{initials}</div>
          </div>
        </header>

        {/* Dashboard content */}
        <div className="dashboard-content">

          {activePage === "Overview" ? (
            <>
              {/* Welcome */}
              <section className="dashboard-welcome">
                <div>
                  <div className="welcome-eyebrow">
                    <Sparkles size={15} />
                    YOUR CAMPUS, YOUR COMMUNITY
                  </div>

                  <h1>
                    Welcome back, {firstName}!
                  </h1>

                  <p>
                    Here's what's happening around your campus.
                  </p>
                </div>

                <div className="welcome-decoration">
                  <GraduationCap size={75} />
                </div>
              </section>

              {/* Statistics */}
              <section className="dashboard-stats">

                <div className="stat-card">
                  <div className="stat-icon purple">
                    <CalendarDays size={21} />
                  </div>
                  <span className="stat-label">Upcoming Events</span>
                  <strong>--</strong>
                  <small>Campus events</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">
                    <Users size={21} />
                  </div>
                  <span className="stat-label">Campus Clubs</span>
                  <strong>--</strong>
                  <small>Explore communities</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon orange">
                    <MessageSquare size={21} />
                  </div>
                  <span className="stat-label">Community Posts</span>
                  <strong>--</strong>
                  <small>Student discussions</small>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">
                    <TrendingUp size={21} />
                  </div>
                  <span className="stat-label">My Registrations</span>
                  <strong>--</strong>
                  <small>Your event activity</small>
                </div>

              </section>

              {/* Main dashboard grid */}
              <section className="dashboard-grid">

                {/* Events */}
                <div className="dashboard-panel events-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="panel-eyebrow">DON'T MISS OUT</span>
                      <h3>Upcoming Events</h3>
                    </div>

                    <button
                      className="panel-link"
                      onClick={() => handleNavigation("Events")}
                    >
                      View all <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="event-list">
                    {eventsLoading ? (
                      <p className="event-state">Loading upcoming events...</p>
                    ) : eventsError ? (
                      <p className="event-state event-error">{eventsError}</p>
                    ) : events.filter((event) => new Date(event.startsAt) >= new Date()).length === 0 ? (
                      <p className="event-state">No upcoming events have been posted yet.</p>
                    ) : (
                      events
                        .filter((event) => new Date(event.startsAt) >= new Date())
                        .slice(0, 3)
                        .map((event) => {
                          const date = formatEventDate(event.startsAt);
                          return (
                            <article className="event-item" key={event._id}>
                              <div className="event-date">
                                <strong>{date.day}</strong>
                                <span>{date.month}</span>
                              </div>
                              <div className="event-details">
                                <span className="event-category">{event.category || "General"}</span>
                                <h4>{event.title}</h4>
                                <div className="event-meta">
                                  <span><Clock3 size={13} />{date.time || "Time TBA"}</span>
                                  <span><MapPin size={13} />{event.venue}</span>
                                </div>
                              </div>
                              <ArrowUpRight size={18} className="event-arrow" />
                            </article>
                          );
                        })
                    )}
                  </div>
                </div>

                {/* Announcements */}
                <div className="dashboard-panel announcements-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="panel-eyebrow">STAY INFORMED</span>
                      <h3>Announcements</h3>
                    </div>

                    <button
                      className="panel-link"
                      onClick={() => handleNavigation("Announcements")}
                    >
                      View all <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="announcement-list">
                    {previewAnnouncements.map((announcement) => (
                      <article
                        className="announcement-item"
                        key={announcement.title}
                      >
                        <div className="announcement-dot" />

                        <div>
                          <span className="announcement-type">
                            {announcement.type}
                          </span>

                          <h4>{announcement.title}</h4>

                          <p>{announcement.description}</p>

                          <small>{announcement.time}</small>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

              </section>

              {/* Community CTA */}
              <section className="community-banner">
                <div className="community-banner-icon">
                  <Users size={26} />
                </div>

                <div>
                  <h3>Be part of your campus community</h3>
                  <p>
                    Connect with students, discover clubs and share what's happening.
                  </p>
                </div>

                <button
                  onClick={() => handleNavigation("Community")}
                >
                  Explore community <ArrowUpRight size={17} />
                </button>
              </section>
            </>
          ) : activePage === "Events" ? (
            <section className="events-page">
              <div className="events-page-heading">
                <div>
                  <span className="panel-eyebrow">CAMPUS CALENDAR</span>
                  <h1>Discover campus events</h1>
                  <p>Explore upcoming activities and register for the ones you like.</p>
                </div>
                <div className="events-count">{events.length} {events.length === 1 ? "event" : "events"}</div>
              </div>

              {eventMessage && <div className="event-feedback" role="status">{eventMessage}</div>}
              {eventsLoading ? (
                <div className="events-state">Loading events...</div>
              ) : eventsError ? (
                <div className="events-state event-error">{eventsError}</div>
              ) : events.length === 0 ? (
                <div className="events-state">No events are available right now.</div>
              ) : (
                <div className="events-card-grid">
                  {events.map((event) => {
                    const date = formatEventDate(event.startsAt);
                    const registered = isRegistered(event);
                    const full = Number(event.capacity || 100) <= (event.registrations?.length || 0);
                    const past = new Date(event.startsAt) < new Date();
                    return (
                      <article className="event-full-card" key={event._id}>
                        <div className="event-full-card-top">
                          <div className="event-date">
                            <strong>{date.day}</strong>
                            <span>{date.month}</span>
                          </div>
                          <span className="event-category">{event.category || "General"}</span>
                        </div>
                        <h3>{event.title}</h3>
                        <p className="event-full-description">{event.description}</p>
                        <div className="event-full-meta">
                          <span><CalendarDays size={15} />{date.date}</span>
                          <span><Clock3 size={15} />{date.time || "Time TBA"}</span>
                          <span><MapPin size={15} />{event.venue}</span>
                        </div>
                        <div className="event-capacity">
                          {(event.registrations?.length || 0)} / {event.capacity || 100} registrations
                        </div>
                        <button
                          className={`event-register-button ${registered ? "registered" : ""}`}
                          onClick={() => handleEventRegistration(event._id)}
                          disabled={registered || full || past || registeringEvent === event._id}
                        >
                          {registeringEvent === event._id ? "Registering..." : registered ? "Already registered" : full ? "Event full" : past ? "Event ended" : "Register for event"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ) : activePage === "Clubs" ? (
            <section className="clubs-page">
              <div className="clubs-page-heading">
                <div>
                  <span className="panel-eyebrow">FIND YOUR PEOPLE</span>
                  <h1>Explore campus clubs</h1>
                  <p>Discover communities, meet people and take part in what you love.</p>
                </div>
                <div className="events-count">{clubs.length} {clubs.length === 1 ? "club" : "clubs"}</div>
              </div>

              {clubMessage && <div className="event-feedback" role="status">{clubMessage}</div>}

              {String(storedUser.role || "").toLowerCase() === "admin" || String(storedUser.role || "").toLowerCase() === "faculty" ? (
                <form className="club-create-panel" onSubmit={handleCreateClub}>
                  <div className="club-create-heading">
                    <div><span className="panel-eyebrow">ADMINISTRATION</span><h3>Create a club</h3></div>
                    <Plus size={20} />
                  </div>
                  <div className="club-form-grid">
                    <label>Club name<input required maxLength={100} value={clubForm.name} onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })} placeholder="e.g. Robotics Club" /></label>
                    <label>Category<input value={clubForm.category} onChange={(e) => setClubForm({ ...clubForm, category: e.target.value })} placeholder="Technology, Arts, Sports..." /></label>
                    <label className="club-description-field">Description<textarea required maxLength={2000} rows={3} value={clubForm.description} onChange={(e) => setClubForm({ ...clubForm, description: e.target.value })} placeholder="What is this club about?" /></label>
                  </div>
                  <button className="club-primary-button" type="submit" disabled={creatingClub}>{creatingClub ? "Creating..." : "Create club"}</button>
                </form>
              ) : null}

              {clubsLoading ? <div className="events-state">Loading clubs...</div> : clubsError ? <div className="events-state event-error">{clubsError}</div> : clubs.length === 0 ? (
                <div className="events-state">No clubs have been created yet.</div>
              ) : (
                <div className="clubs-card-grid">
                  {clubs.map((club) => {
                    const member = isClubMember(club);
                    return <article className="club-card" key={club._id}>
                      <div className="club-card-icon"><UsersRound size={23} /></div>
                      <span className="club-category"><Tag size={13} />{club.category || "General"}</span>
                      <h3>{club.name}</h3>
                      <p>{club.description}</p>
                      <div className="club-card-footer">
                        <span><Users size={15} />{club.members?.length || 0} members</span>
                        {member ? (
                          <button
                            className="club-join-button joined"
                            onClick={() => handleLeaveClub(club._id)}
                            disabled={joiningClub === club._id}
                          >
                            {joiningClub === club._id ? "Leaving..." : "Leave club"}
                          </button>
                        ) : (
                          <button
                            className="club-join-button"
                            onClick={() => handleJoinClub(club._id)}
                            disabled={joiningClub === club._id}
                          >
                            {joiningClub === club._id ? "Joining..." : "Join club"}
                          </button>
                        )}
                      </div>
                    </article>;
                  })}
                </div>
              )}
            </section>
          ) : activePage === "Community" ? (
            <section className="community-page">
              <div className="community-page-heading">
                <div>
                  <span className="panel-eyebrow">CAMPUS CONVERSATIONS</span>
                  <h1>Community feed</h1>
                  <p>Share updates, ask questions and connect with fellow students.</p>
                </div>
                <div className="events-count">{posts.length} {posts.length === 1 ? "post" : "posts"}</div>
              </div>

              {postMessage && <div className="event-feedback" role="status">{postMessage}</div>}

              <form className="community-compose" onSubmit={handleCreatePost}>
                <div className="community-compose-avatar">{initials}</div>
                <div className="community-compose-main">
                  <label htmlFor="community-post-content">What's happening on campus?</label>
                  <textarea id="community-post-content" value={postContent} onChange={(event) => setPostContent(event.target.value)} maxLength={3000} rows={4} placeholder="Share something with your campus community..." required />
                  <div className="community-compose-footer">
                    <span>{postContent.length}/3000 characters</span>
                    <button className="community-publish-button" type="submit" disabled={creatingPost || !postContent.trim()}>
                      <Send size={15} /> {creatingPost ? "Publishing..." : "Publish post"}
                    </button>
                  </div>
                </div>
              </form>

              <div className="community-feed-heading">
                <h2>Recent posts</h2>
                <button className="community-refresh-button" onClick={fetchPosts} disabled={postsLoading} type="button"><RefreshCw size={15} /> Refresh</button>
              </div>

              {postsLoading ? (
                <div className="events-state">Loading community posts...</div>
              ) : postsError ? (
                <div className="events-state event-error">{postsError}</div>
              ) : posts.length === 0 ? (
                <div className="events-state">No posts yet. Be the first to start a conversation.</div>
              ) : (
                <div className="community-feed">
                  {posts.map((post) => {
                    const authorName = post.author?.name || "Campus member";
                    const liked = isPostLiked(post);
                    return (
                      <article className="community-post-card" key={post._id}>
                        <div className="community-post-header">
                          <div className="community-post-avatar">{authorName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div>
                          <div className="community-post-author">
                            <strong>{authorName}</strong>
                            <span>{post.author?.role || "Student"} · {formatPostDate(post.createdAt)}</span>
                          </div>
                        </div>
                        <p className="community-post-content">{post.content}</p>
                        <div className="community-post-actions">
                          <button type="button" className={`community-like-button ${liked ? "liked" : ""}`} onClick={() => handleToggleLike(post._id)} disabled={likingPost === post._id} aria-label={liked ? "Unlike post" : "Like post"}>
                            <Heart size={17} fill={liked ? "currentColor" : "none"} />
                            {likingPost === post._id ? "Updating..." : liked ? "Liked" : "Like"}
                          </button>
                          <span>{post.likes?.length || 0} {(post.likes?.length || 0) === 1 ? "like" : "likes"}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ) : activePage === "Lost & Found" ? (
            <section className="lostfound-page">
              <div className="lostfound-heading">
                <div>
                  <span className="panel-eyebrow">CAMPUS LOST PROPERTY</span>
                  <h1>Lost something? Found something?</h1>
                  <p>Report missing belongings and help return found items to their owners.</p>
                </div>
                <div className="lostfound-heading-icon"><PackageSearch size={27} /></div>
              </div>

              {lostFoundMessage && <div className="event-feedback" role="status">{lostFoundMessage}</div>}

              <form className="lostfound-compose" onSubmit={handleCreateLostFound}>
                <div className="lostfound-form-heading">
                  <div><span className="panel-eyebrow">NEW REPORT</span><h2>Submit a lost or found item</h2></div>
                  <Plus size={20} />
                </div>
                <div className="lostfound-form-grid">
                  <label>Report type
                    <select value={lostFoundForm.type} onChange={(e) => setLostFoundForm({ ...lostFoundForm, type: e.target.value })}>
                      <option value="lost">I lost an item</option>
                      <option value="found">I found an item</option>
                    </select>
                  </label>
                  <label>Item title
                    <input required maxLength={120} value={lostFoundForm.title} onChange={(e) => setLostFoundForm({ ...lostFoundForm, title: e.target.value })} placeholder="e.g. Black wallet" />
                  </label>
                  <label>Location
                    <input required value={lostFoundForm.location} onChange={(e) => setLostFoundForm({ ...lostFoundForm, location: e.target.value })} placeholder="Where was it lost or found?" />
                  </label>
                  <label>Incident date (optional)
                    <input type="date" value={lostFoundForm.eventDate} onChange={(e) => setLostFoundForm({ ...lostFoundForm, eventDate: e.target.value })} />
                  </label>
                  <label className="lostfound-wide">Contact information
                    <input required value={lostFoundForm.contactInfo} onChange={(e) => setLostFoundForm({ ...lostFoundForm, contactInfo: e.target.value })} placeholder="Phone number or email" />
                  </label>
                  <label className="lostfound-wide">Description
                    <textarea required maxLength={2000} rows={3} value={lostFoundForm.description} onChange={(e) => setLostFoundForm({ ...lostFoundForm, description: e.target.value })} placeholder="Add identifying details, colour, brand or other useful information." />
                  </label>
                </div>
                <button className="lostfound-submit" type="submit" disabled={creatingLostFound}>
                  <Plus size={16} /> {creatingLostFound ? "Submitting report..." : "Submit report"}
                </button>
              </form>

              <div className="lostfound-list-heading">
                <div><span className="panel-eyebrow">COMMUNITY REPORTS</span><h2>Browse reports</h2></div>
                <button className="community-refresh-button" onClick={fetchLostFound} disabled={lostFoundLoading} type="button"><RefreshCw size={15} /> Refresh</button>
              </div>

              <div className="lostfound-filters">
                <label><Filter size={15} /> Type
                  <select value={lostFoundFilter} onChange={(e) => setLostFoundFilter(e.target.value)}>
                    <option value="all">All reports</option><option value="lost">Lost items</option><option value="found">Found items</option>
                  </select>
                </label>
                <label>Status
                  <select value={lostFoundStatusFilter} onChange={(e) => setLostFoundStatusFilter(e.target.value)}>
                    <option value="open">Open</option><option value="resolved">Resolved</option><option value="all">All statuses</option>
                  </select>
                </label>
                <span>{lostFoundItems.filter((item) => (lostFoundFilter === "all" || item.type === lostFoundFilter) && (lostFoundStatusFilter === "all" || item.status === lostFoundStatusFilter)).length} reports</span>
              </div>

              {lostFoundLoading ? <div className="events-state">Loading Lost & Found reports...</div> : lostFoundError ? <div className="events-state event-error">{lostFoundError}</div> : lostFoundItems.filter((item) => (lostFoundFilter === "all" || item.type === lostFoundFilter) && (lostFoundStatusFilter === "all" || item.status === lostFoundStatusFilter)).length === 0 ? (
                <div className="lostfound-empty"><PackageSearch size={30} /><h3>No matching reports</h3><p>Try another filter or submit a new report above.</p></div>
              ) : (
                <div className="lostfound-grid">
                  {lostFoundItems.filter((item) => (lostFoundFilter === "all" || item.type === lostFoundFilter) && (lostFoundStatusFilter === "all" || item.status === lostFoundStatusFilter)).map((item) => (
                    <article className="lostfound-card" key={item._id}>
                      <div className="lostfound-card-top">
                        <span className={`lostfound-type ${item.type}`}>{item.type === "lost" ? "Lost item" : "Found item"}</span>
                        <span className={`lostfound-status ${item.status}`}>{item.status === "resolved" ? "Resolved" : "Open"}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p className="lostfound-description">{item.description}</p>
                      <div className="lostfound-meta"><span><MapPin size={15} />{item.location}</span><span><CalendarDays size={15} />{formatLostFoundDate(item.eventDate)}</span><span><UserRound size={15} />{item.reportedBy?.name || "Campus member"}</span><span><Phone size={15} />{item.contactInfo}</span></div>
                      {canUpdateLostFound(item) && <button type="button" className={`lostfound-status-button ${item.status === "resolved" ? "reopen" : "resolve"}`} onClick={() => handleLostFoundStatus(item, item.status === "resolved" ? "open" : "resolved")} disabled={updatingLostFound === item._id}>
                        <CheckCircle2 size={15} /> {updatingLostFound === item._id ? "Updating..." : item.status === "resolved" ? "Reopen report" : "Mark as resolved"}
                      </button>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : activePage === "Announcements" ? (
            <section className="announcements-page">
              <div className="announcements-heading">
                <div>
                  <span className="panel-eyebrow">CAMPUS NOTICES</span>
                  <h1>Announcements</h1>
                  <p>Important updates and messages from your campus.</p>
                </div>
                <div className="announcements-heading-icon"><Bell size={27} /></div>
              </div>

              {announcementMessage && <div className="event-feedback" role="status">{announcementMessage}</div>}

              {(String(storedUser.role || "").toLowerCase() === "admin" || String(storedUser.role || "").toLowerCase() === "faculty") && (
                <form className="announcement-compose" onSubmit={handleCreateAnnouncement}>
                  <div className="announcement-compose-heading"><div><span className="panel-eyebrow">FACULTY / ADMIN</span><h2>Publish an announcement</h2></div><Plus size={20} /></div>
                  <label>Title
                    <input required maxLength={150} value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} placeholder="Enter announcement title" />
                  </label>
                  <label>Message
                    <textarea required maxLength={5000} rows={5} value={announcementForm.message} onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })} placeholder="Write the announcement details..." />
                  </label>
                  <label>Audience
                    <select value={announcementForm.audience} onChange={(e) => setAnnouncementForm({ ...announcementForm, audience: e.target.value })}>
                      <option value="all">Everyone</option><option value="students">Students</option><option value="faculty">Faculty</option>
                    </select>
                  </label>
                  <button className="announcement-submit" type="submit" disabled={creatingAnnouncement}><Send size={15} /> {creatingAnnouncement ? "Publishing..." : "Publish announcement"}</button>
                </form>
              )}

              <div className="announcement-list-heading">
                <div><span className="panel-eyebrow">LATEST UPDATES</span><h2>Campus announcements</h2></div>
                <button className="community-refresh-button" onClick={fetchAnnouncements} disabled={announcementsLoading} type="button"><RefreshCw size={15} /> Refresh</button>
              </div>
              {announcementsLoading ? <div className="events-state">Loading announcements...</div> : announcementsError ? <div className="events-state event-error">{announcementsError}</div> : announcements.length === 0 ? (
                <div className="announcement-empty"><Bell size={30} /><h3>No announcements yet</h3><p>New campus updates will appear here.</p></div>
              ) : (
                <div className="announcement-list">
                  {announcements.map((item) => (
                    <article className="announcement-card" key={item._id}>
                      <div className="announcement-card-top"><span className="announcement-audience">{item.audience === "all" ? "Everyone" : item.audience === "students" ? "Students" : "Faculty"}</span><span className="announcement-date">{formatAnnouncementDate(item.createdAt)}</span></div>
                      <h3>{item.title}</h3>
                      <p>{item.message}</p>
                      <div className="announcement-author"><UserRound size={15} /> Posted by {item.createdBy?.name || "Campus administration"}{item.createdBy?.role ? ` · ${item.createdBy.role}` : ""}</div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section className="dashboard-placeholder">
              <div className="placeholder-icon">
                {(() => {
                  const selected = navigation.find(
                    (item) => item.label === activePage
                  );
                  const Icon = selected?.icon || UserRound;
                  return <Icon size={32} />;
                })()}
              </div>

              <span className="panel-eyebrow">CAMPUS CONNECT</span>
              <h1>{activePage}</h1>
              <p>
                This section will be connected to your Campus Connect
                backend in the next development stage.
              </p>

              <button
                className="placeholder-back"
                onClick={() => handleNavigation("Overview")}
              >
                Back to Overview <ArrowRight size={17} />
              </button>
            </section>
          )}

        </div>

        <footer className="dashboard-footer">
          <span>Campus Connect</span>
          <span>Connecting campus life, one student at a time.</span>
        </footer>

      </main>
    </div>
  );
}

