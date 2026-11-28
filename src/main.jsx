import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Search,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Compass,
  Bookmark,
  Clock3,
  ChevronDown,
  ChevronRight,
  X,
  SlidersHorizontal,
  Upload,
  FileText,
  Check,
  Download,
  Heart,
  Menu,
  Atom,
  FlaskConical,
  Calculator,
  Leaf,
  Lightbulb,
  Github,
  ShieldCheck,
  Sparkles,
  Globe2,
  GraduationCap,
  ArrowLeft,
  ExternalLink,
  LibraryBig,
  BookMarked,
  CircleHelp,
  Loader2,
} from "lucide-react";
import "./styles.css";
import AdminPanel from "./AdminPanel.jsx";
import { subjectRoutes } from "../data/subjects.js";
import { appUrl, appPath, libraryRequest, fileUrl } from "./platform.js";

const subjects = [
  { name: "All subjects", icon: Compass },
  { name: "Physics", icon: Atom },
  { name: "Chemistry", icon: FlaskConical },
  { name: "Mathematics", icon: Calculator },
  { name: "Biology", icon: Leaf },
  { name: "Study skills", icon: Lightbulb },
];
const readLocal = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};
function CoverArt({ symbol }) {
  if (symbol === "atomic")
    return (
      <svg viewBox="0 0 180 135" fill="none">
        <g stroke="currentColor" strokeWidth="1.1">
          <ellipse
            cx="90"
            cy="67"
            rx="66"
            ry="24"
            transform="rotate(-35 90 67)"
          />
          <ellipse
            cx="90"
            cy="67"
            rx="66"
            ry="24"
            transform="rotate(35 90 67)"
          />
          <ellipse
            cx="90"
            cy="67"
            rx="66"
            ry="24"
            transform="rotate(90 90 67)"
          />
        </g>
        <circle cx="90" cy="67" r="7" fill="currentColor" />
        <circle cx="40" cy="95" r="4" fill="currentColor" />
        <circle cx="143" cy="94" r="4" fill="currentColor" />
        <circle cx="93" cy="3" r="4" fill="currentColor" />
      </svg>
    );
  if (symbol === "motion")
    return (
      <svg viewBox="0 0 180 135" fill="none" stroke="currentColor">
        <path d="M17 112H163M31 112V16" opacity=".5" />
        <path d="M35 106Q75 101 101 63T158 20" strokeWidth="2" />
        <path d="m151 20 8-2-1 9" strokeWidth="2" />
        <path
          d="M61 112V95M101 112V63M140 112V28"
          strokeDasharray="3 4"
          opacity=".4"
        />
        <circle cx="101" cy="63" r="6" fill="currentColor" />
        <text
          x="19"
          y="16"
          fill="currentColor"
          stroke="none"
          fontFamily="Georgia"
          fontStyle="italic"
          fontSize="14"
        >
          v
        </text>
        <text
          x="160"
          y="127"
          fill="currentColor"
          stroke="none"
          fontFamily="Georgia"
          fontStyle="italic"
          fontSize="14"
        >
          t
        </text>
      </svg>
    );
  if (symbol === "calculus")
    return (
      <div className="formula">
        ∫<span>f(x) dx</span>
      </div>
    );
  if (symbol === "cell")
    return (
      <svg
        viewBox="0 0 180 135"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M39 33C55 7 107 9 138 36s35 59 4 77-86 15-110-9-11-49 7-71Z" />
        <path
          d="M44 40C59 17 104 19 132 42s30 48 4 64-76 14-96-8-9-39 4-58Z"
          opacity=".5"
        />
        <ellipse cx="94" cy="69" rx="23" ry="24" />
        <ellipse cx="96" cy="69" rx="9" ry="10" />
        <path d="M49 59q9-18 14-7t-9 15-5-8Zm71 27q9-18 14-7t-9 15-5-8ZM59 92q9-18 14-7t-9 15-5-8Z" />
        <path d="m116 46 10 6m-65-9 7-6m12 75 5-8" />
      </svg>
    );
  if (symbol === "bond")
    return (
      <svg
        viewBox="0 0 180 135"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="m51 84 39-50 40 50M56 90h69" />
        <circle cx="90" cy="30" r="17" />
        <circle cx="43" cy="93" r="22" />
        <circle cx="138" cy="93" r="22" />
        <text x="84" y="36" stroke="none" fill="currentColor">
          O
        </text>
        <text x="38" y="98" stroke="none" fill="currentColor">
          H
        </text>
        <text x="133" y="98" stroke="none" fill="currentColor">
          H
        </text>
      </svg>
    );
  if (symbol === "algebra")
    return <div className="formula algebra">x² + bx + c</div>;
  if (symbol === "electric")
    return (
      <svg
        viewBox="0 0 180 135"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M81 30H33v73h48m18 0h48V30H99M81 15v30m18-22v14M73 103h35" />
        <circle cx="147" cy="66" r="15" fill="var(--cover-bg)" />
        <path d="m138 55 18 22m0-22-18 22" />
      </svg>
    );
  return (
    <div className="cover-book">
      <BookOpen strokeWidth={1} />
    </div>
  );
}
const coverTitles = {
  "periodic-properties": "The Periodic Table",
  "laws-of-motion": "Laws of Motion",
  "calculus-essentials": "A Little Calculus",
  "cell-biology": "Cell Biology",
  "chemical-bonding": "Chemical Bonding",
  "algebra-practice": "Quadratic Equations",
  electricity: "Electricity & Circuits",
  "study-smarter": "The Art of Learning",
};
function BookCover({ doc, hero = false }) {
  return (
    <div className={`book-cover ${doc.color} ${hero ? "hero-book" : ""}`}>
      <div className="cover-top">
        <span>
          padhai<span className="tiny-dot">.</span>
        </span>
        <span>OPEN LIBRARY</span>
      </div>
      <div className="cover-label">{doc.label}</div>
      <h3>{coverTitles[doc.id] || doc.title}</h3>
      <div className="cover-art">
        <CoverArt symbol={doc.symbol} />
      </div>
      <div className="cover-subtitle">{doc.subtitle}</div>
      <div className="cover-bottom">
        <span>{doc.level}</span>
        <span>
          {doc.subject} <span>↗</span>
        </span>
      </div>
    </div>
  );
}
function App() {
  const [docs, setDocs] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [view, setView] = useState("Explore"),
    [subject, setSubject] = useState(
      subjectRoutes[appPath()]?.subject || "All subjects",
    ),
    [exam, setExam] = useState("All resources"),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState("Recommended");
  const [saved, setSaved] = useState(() => readLocal("padhai-saved", [])),
    [recent, setRecent] = useState(() => readLocal("padhai-recent", []));
  const [modal, setModal] = useState(null),
    [selected, setSelected] = useState(null),
    [menu, setMenu] = useState(false),
    [filters, setFilters] = useState(false),
    [level, setLevel] = useState("All classes"),
    [kind, setKind] = useState("All types");
  const searchRef = useRef(),
    modalRef = useRef(),
    modalTrigger = useRef();
  useEffect(() => {
    libraryRequest("/api/documents")
      .then((r) => {
        if (!r.ok)
          throw Error(
            "Could not load the library. Please refresh to try again.",
          );
        return r.json();
      })
      .then(setDocs)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    const refreshLibrary = () => {
      if (document.visibilityState === "visible")
        libraryRequest("/api/documents")
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d) setDocs(d);
          })
          .catch(() => {});
    };
    window.addEventListener("focus", refreshLibrary);
    return () => window.removeEventListener("focus", refreshLibrary);
  }, []);
  useEffect(() => {
    localStorage.setItem("padhai-saved", JSON.stringify(saved));
  }, [saved]);
  useEffect(() => {
    localStorage.setItem("padhai-recent", JSON.stringify(recent));
  }, [recent]);
  useEffect(() => {
    const sync = () => {
      const id = appPath().match(/^\/document\/([^/]+)$/)?.[1];
      setSelected(id || null);
      if (!id) setSubject(subjectRoutes[appPath()]?.subject || "All subjects");
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    if (selected) {
      setRecent((r) =>
        [selected, ...r.filter((id) => id !== selected)].slice(0, 30),
      );
      window.scrollTo(0, 0);
    }
  }, [selected]);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setModal(null);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!modal) return;
    modalTrigger.current = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalRef.current?.querySelector("button,input")?.focus();
    const trap = (e) => {
      if (e.key !== "Tab") return;
      const els = [
        ...modalRef.current.querySelectorAll(
          "button:not([disabled]),a[href],input,select,textarea",
        ),
      ];
      if (e.shiftKey && document.activeElement === els[0]) {
        e.preventDefault();
        els.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === els.at(-1)) {
        e.preventDefault();
        els[0]?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", trap);
      modalTrigger.current?.focus();
    };
  }, [modal]);
  const openDoc = (id) => {
    history.pushState({}, "", appUrl(`/document/${id}`));
    setSelected(id);
    setMenu(false);
  };
  const goHome = (v = "Explore") => {
    history.pushState({}, "", appUrl("/"));
    setSelected(null);
    setView(v);
    setMenu(false);
    setQuery("");
    setExam("All resources");
    setSubject("All subjects");
    setLevel("All classes");
    setKind("All types");
  };
  const toggleSave = (id) => {
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };
  const selectSubject = (s) => {
    const route =
      Object.keys(subjectRoutes).find(
        (route) => subjectRoutes[route].subject === s,
      ) || "/";
    history.pushState({}, "", appUrl(route));
    setSelected(null);
    setSubject(s);
    setView("Explore");
    setMenu(false);
  };
  let filtered = docs.filter(
    (d) =>
      (subject === "All subjects" || d.subject === subject) &&
      (exam === "All resources" || d.exam === exam) &&
      (level === "All classes" || d.level === level) &&
      (kind === "All types" || d.type === kind) &&
      `${d.title} ${d.subject} ${d.description} ${d.level} ${d.author}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (view !== "Saved resources" || saved.includes(d.id)) &&
      (view !== "Recently read" || recent.includes(d.id)),
  );
  if (sort === "Newest first")
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (sort === "Title A–Z")
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (view === "Recently read" && sort === "Recommended")
    filtered.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  const current = docs.find((d) => d.id === selected);
  return (
    <div className="app-shell">
      {menu && (
        <div className="sidebar-overlay" onClick={() => setMenu(false)} />
      )}
      <aside className={`sidebar ${menu ? "is-open" : ""}`}>
        <a
          href={appUrl("/")}
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            goHome();
          }}
        >
          <span className="brand-icon">
            <BookOpen size={25} strokeWidth={1.8} />
          </span>
          <span>
            padhai<span className="brand-dot">.</span>
          </span>
        </a>
        <span className="brand-caption">A little learning. Every day.</span>
        <nav aria-label="Main navigation" className="primary-nav">
          {[
            { name: "Explore", icon: Compass },
            { name: "Saved resources", icon: Bookmark },
            { name: "Recently read", icon: Clock3 },
          ].map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${view === name && !selected ? "active" : ""}`}
              onClick={() => goHome(name)}
            >
              <Icon size={19} />
              <span>{name}</span>
              {name === "Saved resources" && saved.length > 0 && (
                <small>{saved.length}</small>
              )}
              {name === "Explore" && <span className="active-indicator" />}
            </button>
          ))}
        </nav>
        <div className="nav-heading">
          YOUR CLASSROOM <span>✧</span>
        </div>
        <nav className="subject-nav" aria-label="Subjects">
          {subjects.slice(1).map(({ name, icon: Icon }) => (
            <button
              className={`nav-item ${subject === name ? "subject-active" : ""}`}
              onClick={() => selectSubject(name)}
              key={name}
            >
              <Icon size={18} />
              <span>{name}</span>
            </button>
          ))}
        </nav>
        <div className="give-card">
          <span className="give-icon">
            <BookMarked size={23} />
            <span>✦</span>
          </span>
          <h3>
            Good notes deserve
            <br />
            good company.
          </h3>
          <p>
            Share what you know.
            <br />
            Help someone grow.
          </p>
          <button onClick={() => window.location.assign(appUrl("/admin"))}>
            Share a resource <Plus size={16} />
          </button>
        </div>
        <div className="sidebar-bottom">
          <button onClick={() => setModal("about")}>
            <CircleHelp size={17} />
            About Padhai <ArrowUpRight size={14} />
          </button>
          <div>
            <span className="status-dot" />
            Free. Open. For everyone.
          </div>
          <span className="made-with">
            Made for curious minds <Heart size={11} />
          </span>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            aria-label="Open navigation"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Your open library <ChevronRight size={13} />
            <span>{selected ? "Reading room" : view}</span>
          </div>
          <div className="header-actions">
            <span className="open-badge">
              <span />
              100% free & open
            </span>
            <button
              className="upload-top"
              aria-label="Upload a resource"
              onClick={() => window.location.assign(appUrl("/admin"))}
            >
              <Upload size={16} />
              <span>Upload a resource</span>
            </button>
            <button
              className="avatar"
              aria-label="Open your saved library"
              title="Your local saved library"
              onClick={() => goHome("Saved resources")}
            >
              S<span />
            </button>
          </div>
        </header>
        <main id="main-content">
          {selected ? (
            loading ? (
              <div className="loading-state">
                <Loader2 className="spin" />
                Opening your reading room…
              </div>
            ) : current ? (
              <Reader
                doc={current}
                saved={saved.includes(current.id)}
                toggleSave={() => toggleSave(current.id)}
                goBack={() => goHome()}
                openDoc={openDoc}
                docs={docs}
              />
            ) : (
              <div className="empty-state">
                <FileText />
                <h2>That resource isn’t here.</h2>
                <p>
                  {error ||
                    "It may have been removed, or the link may be incorrect."}
                </p>
                <button className="primary-button" onClick={() => goHome()}>
                  Back to the library
                </button>
              </div>
            )
          ) : (
            <>
              <section className="hero">
                <div className="hero-content">
                  <div className="eyebrow">
                    <span />
                    BIG DREAMS. OPEN DOORS.
                  </div>
                  <h1>
                    A little curiosity.
                    <br />A world of <em>knowledge.</em>
                    <svg
                      className="heading-spark"
                      viewBox="0 0 45 45"
                      fill="none"
                    >
                      <path
                        d="m20 4 2 12M38 13l-10 8M40 30l-13-3"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </h1>
                  <p>
                    Great learning shouldn’t come with a price tag.
                    <br />
                    Discover notes, books and ideas. All free. All yours.
                  </p>
                  <form
                    className="hero-search"
                    onSubmit={(e) => {
                      e.preventDefault();
                      document
                        .getElementById("resource-library")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <Search size={20} />
                    <input
                      ref={searchRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="What do you want to learn today?"
                      aria-label="Search resources"
                    />
                    {query ? (
                      <button
                        type="button"
                        className="search-clear"
                        aria-label="Clear search"
                        onClick={() => setQuery("")}
                      >
                        <X size={16} />
                      </button>
                    ) : (
                      <kbd>⌘ K</kbd>
                    )}
                    <button
                      className="search-submit"
                      type="submit"
                      aria-label="Search library"
                    >
                      <ArrowRight size={19} />
                    </button>
                  </form>
                  <div className="popular">
                    A little inspiration <span>↗</span>
                    {["JEE", "NEET", "CBSE"].map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setExam(t);
                          setView("Explore");
                          setSubject("All subjects");
                          document
                            .getElementById("resource-library")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                      >
                        {t}
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        selectSubject("Chemistry");
                        document
                          .getElementById("resource-library")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      Chemistry
                    </button>
                  </div>
                </div>
                <div className="hero-illustration" aria-hidden="true">
                  <div className="hero-orbit orbit-one" />
                  <div className="hero-orbit orbit-two" />
                  <span className="float-spark spark-one">✳</span>
                  <span className="float-spark spark-two">✧</span>
                  <span className="scribble">
                    a new chapter
                    <br />
                    <span>starts here</span>
                    <svg width="65" height="31" viewBox="0 0 65 31">
                      <path
                        d="M3 3c12 27 44 25 55 11m-13 0 15-3-1 14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                      />
                    </svg>
                  </span>
                  <div className="hero-stack-back" />
                  <div className="hero-stack-mid" />
                  {docs[0] && <BookCover hero doc={docs[0]} />}
                  <div className="floating-note">
                    <span className="note-icon">
                      <BookOpen size={18} />
                    </span>
                    <span>
                      A little wiser,
                      <br />
                      <strong>one page at a time.</strong>
                    </span>
                    <span className="note-heart">♡</span>
                  </div>
                </div>
              </section>
              <section className="values-strip" aria-label="Our promise">
                <div>
                  <span className="value-icon">
                    <LibraryBig />
                  </span>
                  <span>
                    <strong>Knowledge without limits</strong>
                    <small>No subscriptions. No paywalls.</small>
                  </span>
                </div>
                <div>
                  <span className="value-icon">
                    <GraduationCap />
                  </span>
                  <span>
                    <strong>Made for your next chapter</strong>
                    <small>From classroom to competitive exams.</small>
                  </span>
                </div>
                <div>
                  <span className="value-icon">
                    <Globe2 />
                  </span>
                  <span>
                    <strong>Open by nature</strong>
                    <small>Built to share. Free to explore.</small>
                  </span>
                </div>
              </section>
              <section className="library-section" id="resource-library">
                <div className="section-heading">
                  <div>
                    <div className="section-eyebrow">
                      FIND YOUR NEXT AHA! MOMENT
                    </div>
                    <h2>
                      {view === "Saved resources"
                        ? "Your little collection"
                        : view === "Recently read"
                          ? "Pick up where you left off"
                          : query
                            ? `Results for “${query}”`
                            : subject !== "All subjects"
                              ? `${subject} notes, made clearer.`
                              : "Good reads. Great possibilities."}
                      <span className="heading-flower">✳</span>
                    </h2>
                    <p>
                      {view === "Saved resources"
                        ? "Your bookmarked resources, saved on this device."
                        : view === "Recently read"
                          ? "Your reading history, right here on this device."
                          : "Handpicked ideas to help you understand more and worry less."}
                    </p>
                  </div>
                  <button
                    className={`filter-button ${filters ? "selected" : ""}`}
                    onClick={() => setFilters(!filters)}
                  >
                    <SlidersHorizontal size={16} />
                    Filters
                    {(level !== "All classes" || kind !== "All types") && (
                      <span className="filter-dot" />
                    )}
                  </button>
                </div>
                <div className="library-toolbar">
                  <div
                    className="tabs"
                    role="group"
                    aria-label="Resource categories"
                  >
                    {["All resources", "JEE", "NEET", "CBSE"].map((t) => (
                      <button
                        className={exam === t ? "tab active" : "tab"}
                        key={t}
                        onClick={() => setExam(t)}
                      >
                        {t}
                        {t === "All resources" && <span>{docs.length}</span>}
                      </button>
                    ))}
                  </div>
                  <label className="sort-label">
                    Sort by:
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      aria-label="Sort resources"
                    >
                      <option>Recommended</option>
                      <option>Newest first</option>
                      <option>Title A–Z</option>
                    </select>
                    <ChevronDown size={13} />
                  </label>
                </div>
                <div className="subject-chips">
                  {subjects.map(({ name, icon: Icon }) => (
                    <button
                      key={name}
                      className={subject === name ? "chip selected" : "chip"}
                      onClick={() => selectSubject(name)}
                    >
                      <Icon size={14} />
                      {name}
                    </button>
                  ))}
                </div>
                {filters && (
                  <div className="filter-panel">
                    <label>
                      Class
                      <select
                        aria-label="Class"
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                      >
                        {[
                          "All classes",
                          "Class 10",
                          "Class 11",
                          "Class 12",
                          "All levels",
                        ].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Resource type
                      <select
                        value={kind}
                        onChange={(e) => setKind(e.target.value)}
                      >
                        {[
                          "All types",
                          "Study notes",
                          "Quick revision",
                          "Practice set",
                          "Guide",
                          "Community PDF",
                        ].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      onClick={() => {
                        setLevel("All classes");
                        setKind("All types");
                        setSubject("All subjects");
                        setExam("All resources");
                      }}
                    >
                      Reset filters
                    </button>
                  </div>
                )}
                {loading ? (
                  <div className="loading-state">
                    <Loader2 className="spin" />A world of knowledge, on its
                    way…
                  </div>
                ) : error ? (
                  <div className="empty-state">
                    <CircleHelp />
                    <h3>We couldn’t open the library.</h3>
                    <p>{error}</p>
                    <button
                      className="primary-button"
                      onClick={() => location.reload()}
                    >
                      Try again
                    </button>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="empty-state">
                    <BookOpen />
                    <h3>
                      {view === "Saved resources"
                        ? "Make a little room for inspiration."
                        : "No resources found just yet."}
                    </h3>
                    <p>
                      {view === "Saved resources"
                        ? "Tap the bookmark on any resource to add it to your collection."
                        : "Try a different search, or reset your filters to explore more."}
                    </p>
                    <button className="primary-button" onClick={() => goHome()}>
                      Explore all resources <ArrowRight size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="document-grid">
                    {filtered.map((doc, i) => (
                      <article
                        className="document-card"
                        key={doc.id}
                        style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}
                      >
                        <a
                          href={appUrl(`/document/${doc.id}`)}
                          className="cover-link"
                          onClick={(e) => {
                            e.preventDefault();
                            openDoc(doc.id);
                          }}
                          aria-label={`Read ${doc.title}`}
                        >
                          <BookCover doc={doc} />
                          <span className="cover-read">
                            Start reading <ArrowUpRight size={16} />
                          </span>
                        </a>
                        <div className="card-meta">
                          <span>{doc.subject}</span>
                          <span className="meta-dot">•</span>
                          <span>{doc.level}</span>
                          <button
                            className={`bookmark-button ${saved.includes(doc.id) ? "is-saved" : ""}`}
                            aria-label={`${saved.includes(doc.id) ? "Unsave" : "Save"} ${doc.title}`}
                            aria-pressed={saved.includes(doc.id)}
                            onClick={() => toggleSave(doc.id)}
                          >
                            <Bookmark
                              size={18}
                              fill={
                                saved.includes(doc.id) ? "currentColor" : "none"
                              }
                            />
                          </button>
                        </div>
                        <h3 className="card-title">
                          <a
                            href={appUrl(`/document/${doc.id}`)}
                            onClick={(e) => {
                              e.preventDefault();
                              openDoc(doc.id);
                            }}
                          >
                            {doc.title}
                          </a>
                        </h3>
                        <div className="card-footer">
                          <span>
                            <FileText size={12} />
                            {doc.format === "PDF"
                              ? "PDF"
                              : `${doc.sections?.length || doc.pages} sections`}
                          </span>
                          <span>
                            {doc.minutes ? (
                              <>
                                <Clock3 size={12} />
                                {doc.minutes} min read
                              </>
                            ) : (
                              `${(doc.size / 1024 / 1024).toFixed(1)} MB`
                            )}
                          </span>
                          <span className="free-label">
                            FREE <ArrowUpRight size={12} />
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                <div className="library-end">
                  <span />
                  <p>A little more knowledge. A lot more possibility.</p>
                  <span />
                </div>
              </section>
              <section className="community-banner">
                <div className="banner-art">
                  <BookOpen />
                  <Sparkles />
                </div>
                <div>
                  <span>KNOWLEDGE GROWS WHEN WE SHARE IT</span>
                  <h2>Your notes could be someone’s breakthrough.</h2>
                  <p>
                    Have something helpful? Pass it on. That’s how we all move
                    forward.
                  </p>
                </div>
                <button
                  onClick={() => window.location.assign(appUrl("/admin"))}
                >
                  Share a resource <ArrowUpRight size={17} />
                </button>
              </section>
            </>
          )}
          <footer>
            <a
              className="footer-brand"
              href={appUrl("/")}
              onClick={(e) => {
                e.preventDefault();
                goHome();
              }}
            >
              padhai<span>.</span>
            </a>
            <span>A free library. A fairer chance.</span>
            <div>
              <a href={appUrl("/admin")}>Admin panel</a>
              <button onClick={() => setModal("about")}>Our story</button>
              <button onClick={() => setModal("guidelines")}>
                Sharing guidelines
              </button>
              <a
                href="https://github.com/sanjeettiwari1299-eng/periodic-properties2"
                target="_blank"
                rel="noreferrer"
              >
                <Github size={14} />
                Open source <ArrowUpRight size={12} />
              </a>
            </div>
            <span className="footer-love">
              Made with <Heart size={12} /> for learners.
            </span>
          </footer>
        </main>
      </div>
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            ref={modalRef}
          >
            <button
              className="modal-close icon-button"
              onClick={() => setModal(null)}
              aria-label="Close dialog"
            >
              <X size={21} />
            </button>
            {modal === "about" ? (
              <>
                <span className="modal-symbol">
                  <BookOpen />
                </span>
                <div className="section-eyebrow">
                  A LITTLE LEARNING. EVERY DAY.
                </div>
                <h2 id="modal-title">
                  Knowledge belongs
                  <br />
                  to everyone.
                </h2>
                <p>
                  Padhai is an independent, open-source student library. No
                  subscriptions, no locked pages—just a quieter place to learn.
                </p>
                <p>
                  Our starter notes are original resources, shared under{" "}
                  <strong>Creative Commons Attribution 4.0</strong>. Community
                  contributors must own their work or have permission to share
                  it.
                </p>
                <div className="about-points">
                  <span>
                    <Check size={17} />
                    Free reading and downloads
                  </span>
                  <span>
                    <Check size={17} />
                    Bookmarks stored on your device
                  </span>
                  <span>
                    <Check size={17} />
                    Backblaze B2-ready document storage
                  </span>
                </div>
                <a
                  className="primary-button"
                  href="https://github.com/sanjeettiwari1299-eng/periodic-properties2"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github size={17} />
                  Explore the source <ArrowUpRight size={16} />
                </a>
                <a
                  className="legacy-link"
                  href={appUrl("/periodic-table.html")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open the original chemistry presentation{" "}
                  <ExternalLink size={13} />
                </a>
              </>
            ) : (
              <>
                <span className="modal-symbol">
                  <ShieldCheck />
                </span>
                <h2 id="modal-title">
                  Share generously.
                  <br />
                  Share responsibly.
                </h2>
                <p>
                  Upload original notes, public-domain resources or documents
                  whose licence permits redistribution. Don’t upload paid books,
                  private information, or documents copied from another service
                  without permission.
                </p>
                <h3>Keep it useful</h3>
                <p>
                  Use a clear title, the right subject and class, and a readable
                  PDF. Each file can be up to 20 MB.
                </p>
                <h3>Need a correction or removal?</h3>
                <p>
                  Open a repository issue with the resource URL and the reason
                  for your request. Do not include personal or confidential
                  information in a public issue.
                </p>
                <a
                  className="primary-button"
                  href="https://github.com/sanjeettiwari1299-eng/periodic-properties2/issues"
                  target="_blank"
                  rel="noreferrer"
                >
                  Report an issue <ArrowUpRight size={16} />
                </a>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
function Reader({ doc, saved, toggleSave, goBack, openDoc, docs }) {
  const [section, setSection] = useState(0);
  useEffect(() => setSection(0), [doc.id]);
  useEffect(() => {
    const old = document.title;
    document.title = `${doc.title} | Padhai`;
    return () => {
      document.title = old;
    };
  }, [doc.id]);
  const download = () => {
    if (doc.format === "PDF") {
      window.open(fileUrl(doc.id), "_blank", "noopener");
      return;
    }
    const text = `${doc.title}\n${doc.author} · ${doc.license}\n\n${doc.sections.map(([h, p]) => `${h}\n\n${p}`).join("\n\n")}\n\nSource: ${location.href}`;
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.id}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <section className="reader">
      <button className="back-link" onClick={goBack}>
        <ArrowLeft size={16} />
        Back to the library
      </button>
      <div className="reader-header">
        <div>
          <div className="section-eyebrow">
            {doc.subject.toUpperCase()} <span> / </span>{" "}
            {doc.level.toUpperCase()}
          </div>
          <h1>{doc.title}</h1>
          <p>{doc.description}</p>
          <div className="reader-byline">
            <span className="author-avatar">P</span>
            <span>
              {doc.author}
              <small>
                {doc.license} ·{" "}
                {doc.format === "PDF"
                  ? "Community PDF"
                  : `${doc.minutes} min read`}
              </small>
            </span>
          </div>
        </div>
        <div className="reader-actions">
          <button
            className={saved ? "filter-button selected" : "filter-button"}
            onClick={toggleSave}
          >
            <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save"}
          </button>
          <button className="primary-button" onClick={download}>
            <Download size={16} />
            {doc.format === "PDF" ? "Open / Download PDF" : "Download notes"}
          </button>
        </div>
      </div>
      {doc.format === "PDF" ? (
        <div className="pdf-container">
          <div>
            <ShieldCheck size={15} />
            Community-contributed PDF ·{" "}
            <a href={fileUrl(doc.id)} target="_blank" rel="noreferrer">
              Open in a new tab <ExternalLink size={13} />
            </a>
          </div>
          <iframe title={doc.title} src={fileUrl(doc.id)} />
        </div>
      ) : (
        <div className="reading-layout">
          <aside className="contents">
            <div>IN THIS RESOURCE</div>
            {doc.sections.map(([h], i) => (
              <button
                className={i === section ? "selected" : ""}
                key={h}
                onClick={() => {
                  setSection(i);
                  document
                    .getElementById(`section-${i}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {h}
              </button>
            ))}
            {doc.id === "periodic-properties" && (
              <a
                href={appUrl("/periodic-table.html")}
                target="_blank"
                rel="noreferrer"
              >
                View original slide deck <ExternalLink size={13} />
              </a>
            )}
            <div className="contents-note">
              <Leaf size={20} />
              <p>
                Take your time.
                <br />
                Understanding isn’t a race.
              </p>
            </div>
          </aside>
          <article className="reading-paper">
            <div className="paper-brand">
              <BookOpen size={18} />
              PADHAI OPEN LIBRARY<span>FREE TO LEARN</span>
            </div>
            {doc.sections.map(([h, p], i) => (
              <section id={`section-${i}`} key={h}>
                <span className="paper-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2>{h}</h2>
                <p>{p}</p>
              </section>
            ))}
            <div className="reading-complete">
              <span>✳</span>
              <h3>A little wiser than before.</h3>
              <p>
                Keep the momentum. Save this resource or explore something new.
              </p>
              <button className="filter-button" onClick={toggleSave}>
                <Bookmark size={15} />
                {saved ? "Saved to your collection" : "Save for another day"}
              </button>
            </div>
          </article>
        </div>
      )}
      <div className="related">
        <h2>Keep your curiosity going.</h2>
        <div>
          {docs
            .filter((d) => d.id !== doc.id)
            .sort(
              (a, b) =>
                Number(b.subject === doc.subject) -
                Number(a.subject === doc.subject),
            )
            .slice(0, 3)
            .map((d) => (
              <a
                key={d.id}
                href={appUrl(`/document/${d.id}`)}
                onClick={(e) => {
                  e.preventDefault();
                  openDoc(d.id);
                }}
              >
                <span className={`related-icon ${d.color}`}>
                  <BookOpen size={22} />
                </span>
                <span>
                  <small>
                    {d.subject} · {d.level}
                  </small>
                  <strong>{d.title}</strong>
                </span>
                <ArrowUpRight size={18} />
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}

createRoot(document.getElementById("root")).render(
  appPath() === "/admin" || appPath().startsWith("/admin/") ? (
    <AdminPanel />
  ) : (
    <App />
  ),
);
