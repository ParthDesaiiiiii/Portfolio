import { FormEvent, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import {
  coursework,
  education,
  experience,
  marquee,
  profile,
  projects,
  roles,
  simulations,
  skillGroups,
  stats,
} from "../data";
import { Count, Magnetic, Reveal } from "./ui";

const links = [
  { href: "#work", id: "work", label: "Work" },
  { href: "#experience", id: "experience", label: "Experience" },
  { href: "#skills", id: "skills", label: "Skills" },
  { href: "#record", id: "record", label: "Education" },
  { href: "#resume", id: "resume", label: "Résumé" },
];

export default function Site({ booted }: { booted: boolean }) {
  const { scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("top");
  const [menu, setMenu] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [roleIndex, setRoleIndex] = useState(0);
  const [formError, setFormError] = useState("");
  const loop = useMemo(() => [...marquee, ...marquee], []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = ["top", "about", "experience", "work", "skills", "record", "resume", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.15, 0.4] },
    );
    ids.forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!booted) return;
    const id = window.setInterval(() => setRoleIndex((index) => (index + 1) % roles.length), 2400);
    return () => window.clearInterval(id);
  }, [booted]);

  useEffect(() => {
    document.body.classList.toggle("locked", menu || resumeOpen);
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (event.key === "Escape") {
        setMenu(false);
        setResumeOpen(false);
      }
      if (event.key.toLowerCase() === "r" && tag !== "INPUT" && tag !== "TEXTAREA" && !event.metaKey && !event.ctrlKey) {
        setResumeOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [menu, resumeOpen]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const openResume = () => {
    setMenu(false);
    setResumeOpen(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setToast("Email copied");
    } catch {
      setToast(profile.email);
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message) {
      setFormError("Add your name, email, and a short note.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("That email doesn’t look complete.");
      return;
    }
    setFormError("");
    const subject = encodeURIComponent(`Portfolio note from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  const onPortraitMove = (event: React.MouseEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--px", `${x * 14}px`);
    event.currentTarget.style.setProperty("--py", `${y * 10}px`);
  };

  return (
    <div className="shell">
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <a className="skip" href="#work">
        Skip to work
      </a>
      <header className={`nav${scrolled ? " scrolled" : ""}`}>
        <a className="brand" href="#top" aria-label="Back to top">
          <span className="mark">PD</span>
          <span className="brand-copy">
            <strong>Parth Desai</strong>
            <span>Software</span>
          </span>
        </a>
        <nav className="nav-links" aria-label="Primary">
          {links.map((link) => (
            <a key={link.id} href={link.href} className={active === link.id ? "active" : ""}>
              {link.label}
            </a>
          ))}
          <a className="nav-cta" href="#contact">
            Contact
          </a>
        </nav>
        <button
          className={`menu-btn${menu ? " open" : ""}`}
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          onClick={() => setMenu((open) => !open)}
        >
          <span />
        </button>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.nav
            className="menu-panel"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            {links.map((link) => (
              <a key={link.id} href={link.href} onClick={() => setMenu(false)}>
                {link.label}
              </a>
            ))}
            <a href="#contact" onClick={() => setMenu(false)}>
              Contact
            </a>
          </motion.nav>
        )}
      </AnimatePresence>

      <main>
        <section className="hero" id="top">
          <div>
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={booted ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              <span className="dot" />
              Open to software roles · {profile.location}
            </motion.p>
            <h1 className="display">
              <span className="mask">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={booted ? { y: "0%" } : {}}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  {profile.first}
                </motion.span>
              </span>
              <span className="mask">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={booted ? { y: "0%" } : {}}
                  transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <em>{profile.last}</em>
                </motion.span>
              </span>
            </h1>
            <motion.p
              className="lede"
              initial={{ opacity: 0, y: 16 }}
              animate={booted ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.35, duration: 0.7 }}
            >
              I build{" "}
              <span className="role" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={roles[roleIndex]}
                    initial={{ y: "80%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-80%", opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {roles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>{" "}
              — storefronts, data tools, and verification software — with the same care on the interface and the query underneath.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={booted ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.48, duration: 0.7 }}
            >
              <Magnetic>
                <a className="btn" href="#work">
                  See the work
                </a>
              </Magnetic>
              <Magnetic>
                <button className="btn ghost" onClick={openResume}>
                  View résumé
                </button>
              </Magnetic>
            </motion.div>
            <div className="meta-row">
              <div>
                <small>Now</small>
                <strong>M.S. Computer Science</strong>
              </div>
              <div>
                <small>School</small>
                <strong>Pace University</strong>
              </div>
              <div>
                <small>Focus</small>
                <strong>Software development</strong>
              </div>
            </div>
          </div>

          <motion.div
            className="portrait-wrap"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={booted ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="ring" aria-hidden="true" />
            <figure className="portrait" onMouseMove={onPortraitMove} onMouseLeave={(event) => {
              event.currentTarget.style.setProperty("--px", "0px");
              event.currentTarget.style.setProperty("--py", "0px");
            }}>
              <img src="/parth.png" alt="Parth Desai standing on a city street at night" />
              <figcaption>
                <span>Parth Desai</span>
                <span>New York</span>
              </figcaption>
            </figure>
            <motion.aside
              className="float-card"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <b>IEEE</b>
              <span>GCAT 2023 author</span>
            </motion.aside>
            <motion.aside
              className="float-card low"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <b>3.6</b>
              <span>GPA · Pace University</span>
            </motion.aside>
            <div className="orbit-pills">
              {["React", "PHP", "MySQL", "CLIP", "Node.js"].map((item) => (
                <span className="pill" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="block" id="about">
          <div className="section-kicker">
            <span>01 — About</span>
          </div>
          <div className="about-grid">
            <Reveal>
              <h2 className="statement">Software that is clear in the interface and strict underneath.</h2>
              <div className="prose" style={{ marginTop: 22 }}>
                <p>
                  I’m a software developer in Jersey City. I earned an M.S. in Computer Science at Pace University, with a concentration in software development, and a B.Tech in Information Technology at KJ Somaiya College of Engineering.
                </p>
                <p>
                  The work I like sits between a screen and a database: an e-commerce flow that actually checks out, a loyalty tool people return to, a news reader that stays fast, or an image check that can separate a real photo from a synthetic one.
                </p>
                <p>
                  At TGS Technology I shipped web features, tuned SQL, and sat in code review. Before that I built client sites at Tara Web Studio and a loyalty simulator at Hansa Cequity.
                </p>
              </div>
            </Reveal>
            <div className="stats">
              {stats.map((stat) => (
                <Reveal key={stat.label} className="stat">
                  <b>
                    <Count to={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
                  </b>
                  <span>{stat.label}</span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="block" id="experience">
          <div className="section-kicker">
            <span>02 — Experience</span>
            <strong>Three teams, shipped software.</strong>
          </div>
          <div className="timeline">
            {experience.map((job, index) => (
              <Reveal key={job.company} delay={index * 0.05} className="job">
                <div>
                  <time>{job.dates}</time>
                  <div className="where">{job.place}</div>
                </div>
                <div>
                  <h3>{job.title}</h3>
                  <div className="where">{job.company}</div>
                  <ul>
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <div className="chips">
                    {job.chips.map((chip) => (
                      <span className="pill" key={chip}>
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="block" id="work">
          <div className="section-kicker">
            <span>03 — Selected work</span>
            <strong>Projects & publication.</strong>
          </div>
          <div className="work-grid">
            {projects.map((project) => (
              <article
                key={project.title}
                className={`project${project.featured ? " featured" : ""}`}
                onMouseMove={(event) => {
                  if (!window.matchMedia("(pointer: fine)").matches) return;
                  const box = event.currentTarget.getBoundingClientRect();
                  const px = (event.clientX - box.left) / box.width - 0.5;
                  const py = (event.clientY - box.top) / box.height - 0.5;
                  event.currentTarget.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg)`;
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.transform = "none";
                }}
              >
                <div className="shine" />
                <div className="kicker">
                  {project.kicker} · {project.date}
                </div>
                <div className="idx">{project.index}</div>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <ul>
                  {project.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div className="foot">
                  <div className="chips">
                    {project.stack.map((item) => (
                      <span className="pill" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                  {project.href && (
                    <a className="linkish" href={project.href} target="_blank" rel="noreferrer">
                      Source
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="block" id="skills">
          <div className="section-kicker">
            <span>04 — Capabilities</span>
            <strong>The stack I actually use.</strong>
          </div>
          <div className="marquee-wrap" aria-hidden="true">
            <div className="marquee">
              {loop.map((item, index) => (
                <span key={`${item}-${index}`}>
                  {item} <i>✦</i>
                </span>
              ))}
            </div>
          </div>
          <div className="skill-grid">
            {skillGroups.map((group) => (
              <Reveal key={group.title} className="skill-card">
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="block" id="record">
          <div className="section-kicker">
            <span>05 — Record</span>
            <strong>School, paper, simulations.</strong>
          </div>
          <div className="record">
            <div>
              {education.map((item) => (
                <Reveal key={item.school} className="edu">
                  <div className="date-tag">{item.date}</div>
                  <h3>{item.degree}</h3>
                  <p>
                    {item.school} · {item.place}
                  </p>
                  <p>{item.detail}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="edu">
              <div className="date-tag">Coursework</div>
              <h3>What the degree was built on.</h3>
              <div className="courses">
                {coursework.map((course) => (
                  <span className="pill" key={course}>
                    {course}
                  </span>
                ))}
              </div>
              <div className="sims">
                {simulations.map((item) => (
                  <article className="sim" key={item.title}>
                    <div className="date-tag">{item.org}</div>
                    <h3 style={{ fontSize: "1.05rem" }}>{item.title}</h3>
                  </article>
                ))}
              </div>
            </Reveal>
            <Reveal className="paper">
              <div className="date-tag">Publication · IEEE GCAT 2023</div>
              <h3>Expense Management System</h3>
              <p>
                <em>
                  E. Johri, P. Desai, P. Soni, H. Jain, and N. Sanganeria. 2023 4th IEEE Global Conference for Advancement in Technology (GCAT), Bangalore, pp. 1–6.
                </em>
              </p>
              <p style={{ marginTop: 10 }}>
                I surveyed the literature, contributed the application flowchart, and wrote the algorithm described in the paper.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="block" id="resume">
          <div className="resume-layout">
            <div className="resume-copy">
              <div className="section-kicker">
                <span>06 — Résumé</span>
              </div>
              <h2>The same record, on one page.</h2>
              <p className="prose">
                This is the résumé PDF, ready to read here or save. It matches the experience, projects, publication, and skills on this site.
              </p>
              <div className="hero-actions">
                <Magnetic>
                  <button className="btn" onClick={openResume}>
                    Open full screen
                  </button>
                </Magnetic>
                <Magnetic>
                  <a className="btn ghost" href={profile.resume} download>
                    Download PDF
                  </a>
                </Magnetic>
              </div>
              <p className="keys">
                Press <kbd>R</kbd> anywhere to open it. <kbd>Esc</kbd> closes it.
              </p>
            </div>
            <Reveal className="frame">
              <iframe title="Parth Desai résumé" src={`${profile.resume}#toolbar=0&navpanes=0`} />
            </Reveal>
          </div>
        </section>

        <section className="block" id="contact">
          <div className="contact-grid">
            <div>
              <div className="section-kicker">
                <span>07 — Contact</span>
              </div>
              <h2>Tell me what you’re building.</h2>
              <p className="prose">
                I’m in Jersey City and open to software engineering roles. Write directly, or use the note — it opens your email with the message ready.
              </p>
              <div className="contact-list">
                <button className="copy-mail" onClick={copyEmail}>
                  <span>
                    <small>Email</small>
                    <br />
                    {profile.email}
                  </span>
                  <span>Copy</span>
                </button>
                <a href={profile.phoneHref}>
                  <span>
                    <small>Phone</small>
                    <br />
                    {profile.phoneDisplay}
                  </span>
                  <span>Call</span>
                </a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  <span>
                    <small>LinkedIn</small>
                    <br />
                    parth-desai28
                  </span>
                  <span>Open</span>
                </a>
                <a href={profile.github} target="_blank" rel="noreferrer">
                  <span>
                    <small>GitHub</small>
                    <br />
                    ParthDesaiiiiii
                  </span>
                  <span>Open</span>
                </a>
              </div>
            </div>
            <form onSubmit={onSubmit} noValidate>
              <label>
                Name
                <input name="name" autoComplete="name" placeholder="Your name" />
              </label>
              <label>
                Email
                <input name="email" type="email" autoComplete="email" placeholder="you@company.com" />
              </label>
              <label>
                Note
                <textarea name="message" placeholder="A role, a project, or a question." />
              </label>
              {formError && <p className="form-error">{formError}</p>}
              <div>
                <button className="btn" type="submit">
                  Send a note
                </button>
              </div>
              <p className="form-note">This opens your mail app addressed to {profile.email}. Nothing is stored on a server.</p>
            </form>
          </div>
        </section>
      </main>

      <footer>
        <span>© {new Date().getFullYear()} Parth Desai</span>
        <span>Jersey City, NJ · Software developer</span>
      </footer>

      <AnimatePresence>
        {resumeOpen && (
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Résumé"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResumeOpen(false)}
          >
            <motion.div
              className="modal-card"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="modal-bar">
                <strong>Parth Desai — Résumé</strong>
                <div style={{ display: "flex", gap: 8 }}>
                  <a className="icon-btn" href={profile.resume} download>
                    Download
                  </a>
                  <button className="icon-btn" onClick={() => setResumeOpen(false)}>
                    Close
                  </button>
                </div>
              </div>
              <iframe title="Parth Desai résumé full screen" src={profile.resume} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
