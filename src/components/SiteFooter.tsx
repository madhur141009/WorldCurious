import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Clock, Compass, Mail, MapPin, Phone, Send, X } from "lucide-react";
import { STATIONS, CONTACT_SCROLL_ID, FINALE_SCROLL_ID } from "@/data/editionsData";
import { Marquee, Reveal, RevealTitle, scrollBehavior } from "@/components/motion";

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

type Topic = "education" | "partnerships" | "photography" | "press" | "other";

const TOPICS: { id: Topic; label: string }[] = [
  { id: "education", label: "Classroom & education" },
  { id: "partnerships", label: "Partnerships" },
  { id: "photography", label: "Photography" },
  { id: "press", label: "Press" },
  { id: "other", label: "Something else" },
];

const TOPIC_PLACEHOLDER: Record<Topic, string> = {
  education: "Tell us about your class — age group, subject and how you'd like to use the atlas.",
  partnerships: "What are you working on, and how could we explore it together?",
  photography: "Where were your photographs taken? Share a portfolio link or a few frames.",
  press: "Your outlet, your deadline and what you'd like to cover.",
  other: "How can we help?",
};

const FURTHER_READING = [
  { label: "NOAA Ocean Service", href: "https://oceanservice.noaa.gov/" },
  { label: "NASA Earth Observatory", href: "https://earthobservatory.nasa.gov/" },
  { label: "Global Forest Watch", href: "https://www.globalforestwatch.org/" },
  { label: "National Snow & Ice Data Center", href: "https://nsidc.org/" },
  { label: "UNCCD · Land & drought", href: "https://www.unccd.int/" },
];

const BASES = [
  { city: "Reykjavík", region: "Iceland", tz: "Atlantic/Reykjavik" },
  { city: "Nairobi", region: "Kenya", tz: "Africa/Nairobi" },
  { city: "Vancouver", region: "Canada", tz: "America/Vancouver" },
];

const SocialIcon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

/** Add an `href` to any entry to turn it into a real outbound link. */
const SOCIALS: { label: string; href?: string; icon: React.ReactNode }[] = [
  {
    label: "Instagram",
    icon: (
      <SocialIcon>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
      </SocialIcon>
    ),
  },
  {
    label: "YouTube",
    icon: (
      <SocialIcon>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor" stroke="none" />
      </SocialIcon>
    ),
  },
  {
    label: "LinkedIn",
    icon: (
      <SocialIcon>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M7.8 10.5V16M7.8 7.7v.01M11.4 16v-5.5M11.4 13a2.4 2.4 0 0 1 4.8 0V16" />
      </SocialIcon>
    ),
  },
  {
    label: "X",
    icon: (
      <SocialIcon>
        <path d="M4.5 4h3.7l11.3 16h-3.7z" />
        <path d="M19.3 4l-6.2 7M10.9 13 4.7 20" />
      </SocialIcon>
    ),
  },
];

type InfoKey = "privacy" | "terms" | "accessibility" | "credits";

const LEGAL: { key: InfoKey; label: string }[] = [
  { key: "privacy", label: "Privacy" },
  { key: "terms", label: "Terms" },
  { key: "accessibility", label: "Accessibility" },
  { key: "credits", label: "Photo credits" },
];

const INFO: Record<InfoKey, { title: string; body: React.ReactNode }> = {
  privacy: {
    title: "Privacy",
    body: (
      <>
        <p>Field Atlas doesn't use advertising or tracking cookies, and we never sell or share personal information.</p>
        <p>
          If you send a message or join Field Dispatches, we use your name and email only to reply or to send the
          newsletter. Unsubscribe from any dispatch, or ask us to delete your details at any time by writing to
          hello@fieldatlas.earth.
        </p>
      </>
    ),
  },
  terms: {
    title: "Terms of use",
    body: (
      <>
        <p>
          Field Atlas is an educational project. You're welcome to share the written field notes for non-commercial
          learning, with credit to Field Atlas.
        </p>
        <p>
          Photographs remain the property of their creators and are used under their respective licences — please check
          the photo credits before reusing any image.
        </p>
      </>
    ),
  },
  accessibility: {
    title: "Accessibility",
    body: (
      <>
        <p>
          We aim to meet WCAG 2.2 AA. Every control can be reached with the keyboard, ⌘/Ctrl + K opens search from
          anywhere, and every photograph carries descriptive alternative text.
        </p>
        <p>
          If your device is set to reduce motion, the flight, particles and camera movement calm down automatically.
          Found a barrier? Tell us and we'll fix it.
        </p>
      </>
    ),
  },
  credits: {
    title: "Photo credits",
    body: (
      <ul className="space-y-2">
        <li><span className="text-white">Desert dunes</span> — Francesco Ungaro / Pexels</li>
        <li><span className="text-white">Polar icebergs</span> — Jonathan Cooper / Pexels</li>
        <li><span className="text-white">Earth from above</span> — Nothing Ahead / Pexels</li>
        <li><span className="text-white">Ocean &amp; forest</span> — imagery generated for Field Atlas</li>
      </ul>
    ),
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function timeIn(d: Date, tz: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(d);
  } catch {
    return "--:--";
  }
}

function isStudioOpen(d: Date, tz: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      hour: "numeric",
      hourCycle: "h23",
      timeZone: tz,
    }).formatToParts(d);
    const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
    const hour = parseInt(parts.find((p) => p.type === "hour")?.value ?? "-1", 10);
    return weekday !== "Sat" && weekday !== "Sun" && hour >= 9 && hour < 17;
  } catch {
    return false;
  }
}

/** Live local time at each field base, refreshed every 30 seconds. */
function FieldBases() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <ul className="mt-3 space-y-2.5">
      {BASES.map((b) => {
        const open = isStudioOpen(now, b.tz);
        return (
          <li key={b.city} className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-white/85">
              {b.city} <span className="hidden text-white/40 sm:inline">· {b.region}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2 font-mono text-xs text-white/75">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${open ? "bg-[#5eead4] shadow-[0_0_8px_#5eead4]" : "bg-white/25"}`}
              />
              <span>{timeIn(now, b.tz)}</span>
              <span className="min-w-[5.6rem] text-right whitespace-nowrap text-white/40">
                {open ? "Open" : "After hours"}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  optional?: boolean;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  inputRef?: React.Ref<HTMLInputElement>;
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  optional,
  multiline,
  placeholder,
  className = "",
  inputRef,
}: FieldProps) {
  const describedBy = error ? `${id}-error` : undefined;
  const base = `w-full rounded-xl border bg-white/[0.035] px-4 py-3 text-[15px] text-white placeholder:text-white/30 transition-colors focus:bg-white/[0.06] focus:ring-2 ${
    error
      ? "border-[#ff8fa3]/70 focus:border-[#ff8fa3] focus:ring-[#ff8fa3]/25"
      : "border-white/15 hover:border-white/30 focus:border-[#9de6f0] focus:ring-[#9de6f0]/25"
  }`;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-white/60 uppercase"
      >
        <span>{label}</span>
        {optional && <span className="tracking-normal text-white/35 normal-case">Optional</span>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={5}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          style={{ outline: "none" }}
          className={`${base} min-h-[140px] resize-y`}
        />
      ) : (
        <input
          ref={inputRef}
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          style={{ outline: "none" }}
          className={base}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-xs text-[#ff9fb1]">
          {error}
        </p>
      )}
    </div>
  );
}

const FooterHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="font-mono text-[9px] tracking-[0.24em] text-white/45 uppercase">{children}</h3>
);

function InfoDialog({ entry, onClose }: { entry: { title: string; body: React.ReactNode }; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div
      role="presentation"
      onMouseDown={onClose}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#030810]/80 p-4 backdrop-blur-md sm:items-center"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="footer-info-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="animate-fade-in w-full max-w-lg rounded-2xl border border-white/15 bg-[#0b1423] p-6 text-white shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="footer-info-title" className="font-geometric text-xl font-bold tracking-tight sm:text-2xl">
            {entry.title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full border border-white/20 p-2 text-white/70 transition-colors hover:border-white/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-white/75">{entry.body}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

interface SiteFooterProps {
  onJumpToStation: (id: string) => void;
  onOpenIndex: () => void;
  onOpenSearch: () => void;
  onResetToOrigin: () => void;
}

type FormErrors = Partial<Record<"name" | "email" | "message", string>>;

export const SiteFooter: React.FC<SiteFooterProps> = React.memo(
  ({ onJumpToStation, onOpenIndex, onOpenSearch, onResetToOrigin }) => {
    const [topic, setTopic] = useState<Topic>("education");
    const [values, setValues] = useState({ name: "", email: "", org: "", message: "" });
    const [errors, setErrors] = useState<FormErrors>({});
    const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
    const [announce, setAnnounce] = useState("");

    const [newsEmail, setNewsEmail] = useState("");
    const [newsState, setNewsState] = useState<"idle" | "error" | "done">("idle");
    const [socialNote, setSocialNote] = useState("");
    const [info, setInfo] = useState<InfoKey | null>(null);

    const nameRef = useRef<HTMLInputElement>(null);
    const successRef = useRef<HTMLHeadingElement>(null);
    const sendTimer = useRef<number | undefined>(undefined);
    const infoTrigger = useRef<HTMLElement | null>(null);

    const year = new Date().getFullYear();
    const topicLabel = (TOPICS.find((t) => t.id === topic)?.label ?? "your message").toLowerCase();
    const firstName = values.name.trim().split(/\s+/)[0] || "explorer";

    useEffect(() => () => window.clearTimeout(sendTimer.current), []);

    useEffect(() => {
      if (status === "sent") successRef.current?.focus();
    }, [status]);

    useEffect(() => {
      if (!socialNote) return;
      const t = window.setTimeout(() => setSocialNote(""), 4200);
      return () => window.clearTimeout(t);
    }, [socialNote]);

    useEffect(() => {
      if (!info) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setInfo(null);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
        infoTrigger.current?.focus();
      };
    }, [info]);

    const setField = (key: keyof typeof values) => (value: string) => {
      setValues((v) => ({ ...v, [key]: value }));
      if (key !== "org" && errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    };

    const resetForm = () => {
      setValues({ name: "", email: "", org: "", message: "" });
      setErrors({});
      setStatus("idle");
      setAnnounce("");
    };

    const handleSubmit = (event: React.FormEvent) => {
      event.preventDefault();
      if (status === "sending") return;

      const next: FormErrors = {};
      if (values.name.trim().length < 2) next.name = "Please tell us your name.";
      if (!EMAIL_RE.test(values.email.trim())) next.email = "Please enter a valid email address.";
      if (values.message.trim().length < 10) next.message = "A few more words, please — at least 10 characters.";
      setErrors(next);

      const firstInvalid = (["name", "email", "message"] as const).find((k) => next[k]);
      if (firstInvalid) {
        document.getElementById(`contact-${firstInvalid}`)?.focus();
        setAnnounce("Please check the highlighted fields.");
        return;
      }

      setStatus("sending");
      setAnnounce("Sending your message…");
      sendTimer.current = window.setTimeout(() => {
        setStatus("sent");
        setAnnounce("Message received. We'll reply within two working days.");
      }, 900);
    };

    const handleNewsletter = (event: React.FormEvent) => {
      event.preventDefault();
      setNewsState(EMAIL_RE.test(newsEmail.trim()) ? "done" : "error");
    };

    /** Footer shortcuts that preselect a contact topic and take you to the form. */
    const pickTopic = (t: Topic) => {
      if (status === "sent") resetForm();
      setTopic(t);
      document.getElementById(CONTACT_SCROLL_ID)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 650);
    };

    const openInfo = (key: InfoKey, event: React.MouseEvent<HTMLElement>) => {
      infoTrigger.current = event.currentTarget;
      setInfo(key);
    };

    const resources: { label: string; action: () => void; hint?: string }[] = [
      { label: "All field notes", action: onOpenIndex },
      { label: "Search the atlas", action: onOpenSearch, hint: "⌘K" },
      { label: "Classroom guide", action: () => pickTopic("education") },
      { label: "Submit your photographs", action: () => pickTopic("photography") },
      { label: "Partner with us", action: () => pickTopic("partnerships") },
      { label: "Press kit", action: () => pickTopic("press") },
    ];

    const detailLabel = "flex items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-white/50 uppercase";

    return (
      <footer className="pointer-events-auto relative z-20 overflow-hidden bg-[#040812] text-white">
        {/* Ambient light, continuing the finale's aurora */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="aurora-blob top-[6%] -left-16 h-80 w-80 bg-[#1e6fff]/20" />
          <span className="aurora-blob top-[36%] -right-20 h-96 w-96 bg-[#a855f7]/14" style={{ animationDelay: "-5s" }} />
          <span className="aurora-blob bottom-[8%] left-[30%] h-72 w-72 bg-[#2dd4bf]/12" style={{ animationDelay: "-8s" }} />
        </div>

        <Marquee
          className="relative"
          items={["Many landscapes", "One shared home", "Ocean", "Forest", "Desert", "Polar", "Earth"]}
        />

        {/* ---------------------------- CONTACT ---------------------------- */}
        <section id={CONTACT_SCROLL_ID} aria-label="Contact us" className="relative scroll-mt-16">
          <div className="mx-auto grid max-w-[1680px] gap-12 px-5 py-16 sm:px-9 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-28">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.28em] text-[#9de6f0] uppercase">
                  <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[#5eead4] text-[#5eead4]" />
                  Contact us
                </p>
              </Reveal>
              <RevealTitle
                as="h2"
                text="LET'S EXPLORE"
                className="mt-5 font-geometric text-[clamp(2.5rem,5.6vw,5.2rem)] leading-[.92] font-bold tracking-[-.06em] text-white uppercase"
              />
              <Reveal delay={240}>
                <p className="font-editorial text-[clamp(2rem,4.6vw,4.2rem)] leading-[1.02] font-light text-[#a9eaf2] italic">
                  the planet, together.
                </p>
              </Reveal>
              <Reveal delay={320}>
                <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/70">
                  Bringing Field Atlas into a classroom, sharing photographs from the field, or working to protect these
                  landscapes? We'd love to hear from you — every message is read by a person.
                </p>
              </Reveal>

              <Reveal delay={420} className="mt-10">
                <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
                  <div className="bg-[#060d1b]/95 p-5">
                    <p className={detailLabel}>
                      <Mail className="h-3.5 w-3.5 text-[#9de6f0]" /> Write to us
                    </p>
                    <a href="mailto:hello@fieldatlas.earth" className="link-sweep mt-2 inline-block text-[15px] break-words text-white">
                      hello@fieldatlas.earth
                    </a>
                  </div>
                  <div className="bg-[#060d1b]/95 p-5">
                    <p className={detailLabel}>
                      <Phone className="h-3.5 w-3.5 text-[#9de6f0]" /> Call the studio
                    </p>
                    <a href="tel:+16045550142" className="link-sweep mt-2 inline-block text-[15px] text-white">
                      +1 (604) 555-0142
                    </a>
                    <p className="mt-1 text-xs text-white/45">Mon–Fri · 9:00–17:00 PT</p>
                  </div>
                  <div className="bg-[#060d1b]/95 p-5 sm:col-span-2">
                    <p className={detailLabel}>
                      <MapPin className="h-3.5 w-3.5 text-[#9de6f0]" /> Field bases · local time
                    </p>
                    <FieldBases />
                  </div>
                  <div className="bg-[#060d1b]/95 p-5 sm:col-span-2">
                    <p className={detailLabel}>
                      <Compass className="spin-slow h-3.5 w-3.5 text-[#ffd9a9]" /> Now in the field
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-white/85">
                      Svalbard, 78°N — logging the spring sea-ice retreat alongside a polar research crew.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <Reveal delay={160}>
                <div className="relative rounded-3xl border border-white/12 bg-[#071122]/85 p-6 shadow-[0_30px_90px_-30px_rgba(0,0,0,.9)] backdrop-blur-xl sm:p-9">
                  <p className="sr-only" aria-live="polite">
                    {announce}
                  </p>

                  {status === "sent" ? (
                    <div className="flex min-h-[460px] flex-col items-center justify-center py-6 text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#9de6f0]/12 text-[#9de6f0] ring-1 ring-[#9de6f0]/40">
                        <Check className="h-7 w-7" />
                      </span>
                      <h3
                        ref={successRef}
                        tabIndex={-1}
                        className="mt-6 font-geometric text-2xl font-bold tracking-tight sm:text-3xl"
                        style={{ outline: "none" }}
                      >
                        Message received, {firstName}.
                      </h3>
                      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">
                        Thanks for getting in touch about {topicLabel}. Someone from the Field Atlas team will reply to{" "}
                        <span className="break-all text-white">{values.email.trim()}</span> within two working days.
                      </p>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors hover:border-white hover:bg-white/10"
                      >
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form noValidate onSubmit={handleSubmit}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-geometric text-xl font-bold tracking-tight sm:text-2xl">Send a message</h3>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.18em] text-white/50 uppercase">
                          <Clock className="h-3.5 w-3.5" /> Reply within 2 working days
                        </span>
                      </div>

                      <fieldset className="mt-7">
                        <legend className="mb-3 font-mono text-[9px] tracking-[0.2em] text-white/60 uppercase">
                          What's it about?
                        </legend>
                        <div className="flex flex-wrap gap-2">
                          {TOPICS.map((t) => (
                            <label key={t.id} className="cursor-pointer">
                              <input
                                type="radio"
                                name="contact-topic"
                                value={t.id}
                                checked={topic === t.id}
                                onChange={() => setTopic(t.id)}
                                className="peer sr-only"
                              />
                              <span className="inline-flex items-center rounded-full border border-white/20 px-3.5 py-2 font-mono text-[10px] tracking-[0.08em] text-white/70 uppercase transition-all peer-checked:border-[#9de6f0] peer-checked:bg-[#9de6f0] peer-checked:text-[#06121f] peer-focus-visible:ring-2 peer-focus-visible:ring-[#9de6f0]/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#071122] hover:border-white/50 hover:text-white">
                                {t.label}
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="mt-7 grid gap-5 sm:grid-cols-2">
                        <Field
                          id="contact-name"
                          label="Your name"
                          autoComplete="name"
                          value={values.name}
                          onChange={setField("name")}
                          error={errors.name}
                          inputRef={nameRef}
                        />
                        <Field
                          id="contact-email"
                          label="Email"
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={setField("email")}
                          error={errors.email}
                        />
                        <Field
                          id="contact-org"
                          label="School or organisation"
                          autoComplete="organization"
                          optional
                          value={values.org}
                          onChange={setField("org")}
                          className="sm:col-span-2"
                        />
                        <Field
                          id="contact-message"
                          label="Message"
                          multiline
                          placeholder={TOPIC_PLACEHOLDER[topic]}
                          value={values.message}
                          onChange={setField("message")}
                          error={errors.message}
                          className="sm:col-span-2"
                        />
                      </div>

                      <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-xs text-xs leading-relaxed text-white/45">
                          We only use your details to reply. No mailing lists, no tracking.
                        </p>
                        <button
                          type="submit"
                          disabled={status === "sending"}
                          className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#081127] uppercase transition-colors hover:bg-[#a9eaf2] disabled:cursor-wait disabled:opacity-70"
                        >
                          {status === "sending" ? (
                            <>
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#081127]/25 border-t-[#081127]" />
                              Sending
                            </>
                          ) : (
                            <>
                              Send message
                              <Send className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ----------------------------- LINKS ----------------------------- */}
        <div className="relative border-t border-white/10">
          <div className="mx-auto grid max-w-[1680px] grid-cols-2 gap-x-6 gap-y-12 px-5 py-14 sm:px-9 md:grid-cols-4 lg:grid-cols-12 lg:px-14 lg:py-20">
            <div className="col-span-2 md:col-span-4 lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9cdef0]/50 text-[#9cdef0]">
                  <Compass className="spin-slow h-5 w-5" />
                </span>
                <div>
                  <p className="font-geometric text-lg leading-none font-bold tracking-[-.03em]">FIELD / ATLAS</p>
                  <p className="mt-1.5 font-mono text-[9px] tracking-[0.18em] text-white/50 uppercase">A journey through Earth</p>
                </div>
              </div>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
                An immersive field guide to Earth's connected ecosystems — made for curious minds, classrooms and explorers
                everywhere.
              </p>

              <form noValidate onSubmit={handleNewsletter} className="mt-8 max-w-sm">
                <label htmlFor="newsletter-email" className="font-mono text-[9px] tracking-[0.2em] text-[#9de6f0] uppercase">
                  Field Dispatches · monthly
                </label>
                <p className="mt-1.5 text-sm text-white/55">
                  New chapters, field photography and what we're learning — one short letter a month.
                </p>
                {newsState === "done" ? (
                  <p
                    role="status"
                    className="mt-4 flex items-center gap-2 rounded-xl border border-[#5eead4]/40 bg-[#5eead4]/10 px-4 py-3 text-sm text-[#b5f5e8]"
                  >
                    <Check className="h-4 w-4 shrink-0" /> You're on the list — the first dispatch lands next month.
                  </p>
                ) : (
                  <div className="mt-4 flex gap-2">
                    <input
                      id="newsletter-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={newsEmail}
                      onChange={(e) => {
                        setNewsEmail(e.target.value);
                        if (newsState === "error") setNewsState("idle");
                      }}
                      aria-invalid={newsState === "error"}
                      aria-describedby={newsState === "error" ? "newsletter-error" : undefined}
                      style={{ outline: "none" }}
                      className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-white/30 transition-colors focus:border-[#9de6f0] focus:ring-2 focus:ring-[#9de6f0]/25"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-full bg-[#a9eaf2] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#06121f] uppercase transition-colors hover:bg-white"
                    >
                      Subscribe
                    </button>
                  </div>
                )}
                {newsState === "error" && (
                  <p id="newsletter-error" className="mt-2 text-xs text-[#ff9fb1]">
                    Please enter a valid email address.
                  </p>
                )}
              </form>

              <div className="mt-8">
                <p className="font-mono text-[9px] tracking-[0.2em] text-white/50 uppercase">Follow the expedition</p>
                <div className="mt-3 flex gap-2">
                  {SOCIALS.map((s) => {
                    const cls =
                      "flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all hover:-translate-y-0.5 hover:border-[#9de6f0] hover:text-[#9de6f0]";
                    return s.href ? (
                      <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Field Atlas on ${s.label}`} className={cls}>
                        {s.icon}
                      </a>
                    ) : (
                      <button
                        key={s.label}
                        type="button"
                        aria-label={`Field Atlas on ${s.label} (opening soon)`}
                        onClick={() =>
                          setSocialNote(`Our ${s.label} channel opens with the next dispatch — subscribe above to hear first.`)
                        }
                        className={cls}
                      >
                        {s.icon}
                      </button>
                    );
                  })}
                </div>
                <p aria-live="polite" className="mt-2 min-h-[1.25rem] max-w-sm text-xs text-[#9de6f0]">
                  {socialNote}
                </p>
              </div>
            </div>

            <nav aria-label="Explore the atlas" className="lg:col-span-2 lg:col-start-6">
              <FooterHeading>Explore</FooterHeading>
              <ul className="mt-5 space-y-3">
                {STATIONS.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => onJumpToStation(s.id)}
                      className="group inline-flex items-baseline gap-2.5 text-left text-sm text-white/75 transition-colors hover:text-white"
                    >
                      <span className="font-mono text-[10px] text-white/35 transition-colors group-hover:text-[#9de6f0]">
                        {s.index}
                      </span>
                      <span className="link-sweep">{s.title}</span>
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => onJumpToStation(FINALE_SCROLL_ID)}
                    className="group inline-flex items-baseline gap-2.5 text-left text-sm text-white/75 transition-colors hover:text-white"
                  >
                    <span className="font-mono text-[10px] text-[#ffd9a9]/70">FIN</span>
                    <span className="link-sweep">The journey continues</span>
                  </button>
                </li>
              </ul>
            </nav>

            <nav aria-label="Resources" className="lg:col-span-2">
              <FooterHeading>Resources</FooterHeading>
              <ul className="mt-5 space-y-3">
                {resources.map((r) => (
                  <li key={r.label}>
                    <button
                      type="button"
                      onClick={r.action}
                      className="inline-flex items-center gap-2 text-left text-sm text-white/75 transition-colors hover:text-white"
                    >
                      <span className="link-sweep">{r.label}</span>
                      {r.hint && (
                        <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 font-mono text-[9px] text-white/40 sm:inline">
                          {r.hint}
                        </kbd>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Further reading" className="col-span-2 md:col-span-2 lg:col-span-3">
              <FooterHeading>Further reading</FooterHeading>
              <ul className="mt-5 space-y-3">
                {FURTHER_READING.map((r) => (
                  <li key={r.href}>
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-start gap-1.5 text-sm text-white/75 transition-colors hover:text-white"
                    >
                      <span className="link-sweep">{r.label}</span>
                      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/35 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#9de6f0]" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-5 max-w-xs text-xs leading-relaxed text-white/40">
                Trusted public sources to keep exploring the science behind each landscape.
              </p>
            </nav>
          </div>
        </div>

        {/* Signature wordmark */}
        <div aria-hidden="true" className="relative overflow-hidden px-3 pb-3 sm:px-6">
          <p className="footer-wordmark text-center font-geometric leading-[0.82] font-bold tracking-[-0.05em] whitespace-nowrap select-none">
            FIELD/ATLAS
          </p>
        </div>

        {/* --------------------------- BOTTOM BAR -------------------------- */}
        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-[1680px] flex-col gap-5 px-5 py-6 sm:px-9 lg:flex-row lg:items-center lg:justify-between lg:px-14">
            <p className="font-mono text-[10px] tracking-[0.14em] text-white/50 uppercase">
              © {year} Field Atlas · Made for a living planet
            </p>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
              {LEGAL.map((l) => (
                <button
                  key={l.key}
                  type="button"
                  onClick={(e) => openInfo(l.key, e)}
                  className="link-sweep font-mono text-[10px] tracking-[0.14em] text-white/60 uppercase transition-colors hover:text-white"
                >
                  {l.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={onResetToOrigin}
              className="group inline-flex items-center gap-2 self-start font-mono text-[10px] tracking-[0.14em] text-white uppercase lg:self-auto"
            >
              Back to top
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 transition-all group-hover:-translate-y-0.5 group-hover:border-[#9de6f0] group-hover:text-[#9de6f0]">
                <ArrowUp className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>

        {info && <InfoDialog entry={INFO[info]} onClose={() => setInfo(null)} />}
      </footer>
    );
  }
);

SiteFooter.displayName = "SiteFooter";
