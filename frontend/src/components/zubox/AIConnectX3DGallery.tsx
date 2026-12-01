import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Sparkles,
  ArrowUpRight,
  X,
} from "lucide-react";

const RAINBOW_CONIC_GRADIENT =
  "conic-gradient(from var(--beam-ambient-angle, 0deg), #ff0055 0deg, #ff3b30 40deg, #ff9500 75deg, #00e676 130deg, #00b0ff 190deg, #2979ff 250deg, #d500f9 305deg, #ff0055 360deg)";

// Helper to parse markdown links [label](url) in event descriptions
function renderFormattedText(text: string) {
  const parts: (string | React.ReactNode)[] = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    const [_, label, url] = match;
    parts.push(
      <a
        key={match.index}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 font-medium"
      >
        {label}
      </a>
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }
  return parts.length > 0 ? parts : text;
}

interface GalleryEvent {
  id: number;
  tag: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  image: string;
  fullImage?: string;
  images?: string[];
  date: string;
  location: string;
  highlights: string[];
  panelists?: string[];
  mentors?: string[];
  closingNote?: string;
}

function getEventPhotos(event: GalleryEvent): string[] {
  if (event.images && event.images.length > 0) {
    return event.images;
  }
  return [event.fullImage || event.image];
}

export default function AIConnectX3DGallery() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [virtualIdx, setVirtualIdx] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<GalleryEvent | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isSectionInView, setIsSectionInView] = useState(false);
  const [isStageHovered, setIsStageHovered] = useState(false);

  const openEventModal = useCallback((evt: GalleryEvent) => {
    setActivePhotoIdx(0);
    setSelectedEvent(evt);
  }, []);

  // Drag interaction states for left-to-right gesture tracking
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Scroll-lock body cleanly when modal is open and portal to document.body
  useEffect(() => {
    if (!selectedEvent) return;

    const scrollY = window.scrollY;
    const originalStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      overflow: document.body.style.overflow,
      width: document.body.style.width,
    };

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.overflow = "hidden";
    document.body.style.width = "100%";
    document.body.classList.add("media-modal-open");

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedEvent(null);
        return;
      }
      const photos = getEventPhotos(selectedEvent);
      if (photos.length <= 1) return;
      if (e.key === "ArrowRight") {
        setActivePhotoIdx((prev) => (prev + 1) % photos.length);
      } else if (e.key === "ArrowLeft") {
        setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.position = originalStyles.position;
      document.body.style.top = originalStyles.top;
      document.body.style.left = originalStyles.left;
      document.body.style.right = originalStyles.right;
      document.body.style.overflow = originalStyles.overflow;
      document.body.style.width = originalStyles.width;
      document.body.classList.remove("media-modal-open");
      window.scrollTo(0, scrollY);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedEvent]);

  const events: GalleryEvent[] = [
    {
      id: 1,
      tag: "AI ENGINEERING × AGENTIC SYSTEMS",
      title: "AI ENGINEERING ’26",
      subtitle: "MASTERCLASS BY MR. DIPAN MEHTA",
      summary:
        "Frontier Masterclass on AI Engineering & Agentic Systems hosted by Mr. Dipan Mehta at Universal AI University.",
      description:
        "Turning industry expertise into student experiences. 🤝\n\n[AI ConnectX](https://www.linkedin.com/company/ai-connectx-ai/) was proud to support and contribute to the successful execution of the insightful session on AI Engineering × Agentic Systems by Mr. [Dipan Mehta](https://www.linkedin.com/in/dipanmehta/) at [Universal Ai University](https://www.linkedin.com/school/universalaiuniversity/).\n\nFrom coordination to execution, our team worked to create a platform where industry expertise meets student curiosity, enabling meaningful learning and interaction.",
      image: "/gallery/agentic_systems.jpg",
      fullImage: "/gallery/agentic_systems_full.jpg",
      images: [
        "/gallery/agentic_systems_full.jpg",
        "/gallery/agentic_systems_2.jpg",
        "/gallery/agentic_systems_3.jpg",
        "/gallery/agentic_systems_poster.jpg",
      ],
      date: "Campus Masterclass · 2026",
      location: "Universal Ai University Auditorium & Innovation Stage",
      highlights: [
        "Insightful session on AI Engineering × Agentic Systems by Mr. Dipan Mehta",
        "Created a collaborative platform where industry expertise meets student curiosity",
        "End-to-end event coordination and seamless execution by the AI ConnectX team",
        "Direct guidance & mentorship by Mr. Pranav More, Patron of AI CONNECTX",
      ],
      panelists: [
        "Mr. Dipan Mehta – Industry Leader & AI Engineering Expert",
      ],
      mentors: [
        "Mr. Pranav More – Patron of AI CONNECTX, for continued guidance & creating industry bridges",
      ],
      closingNote:
        "A special note of appreciation to Mr. [Pranav More](https://www.linkedin.com/in/pranav-more-892a14131/), Patron AI CONNECTX, for his continued support and guidance in creating opportunities that connect students with industry.\n\nAI CONNECTX | Connecting Students • Industry • Ideas • Impact. 🚀",
    },
    {
      id: 2,
      tag: "SIP EVALUATION 2026",
      title: "SIP EVALUATION ’26",
      subtitle: "INDUSTRY JURY & MENTORSHIP",
      summary:
        "Industry Summer Internship Project evaluation session orchestrated by the AI ConnectX team with distinguished corporate jury pioneers.",
      description:
        "🙌 Behind every successful initiative is a team that makes it happen! The successful completion of SIP Evaluation 2026 at Universal Ai University was made possible through the dedication, coordination, and hard work of the Ai ConnectX team.\n\nFrom coordinating with industry professionals to managing evaluation sessions and ensuring smooth execution, our team worked together behind the scenes to make the process successful.",
      image: "/gallery/sip_evaluation.jpg",
      fullImage: "/gallery/sip_evaluation_full.jpg",
      images: [
        "/gallery/sip_evaluation_full.jpg",
        "/gallery/sip_evaluation_2.jpg",
        "/gallery/sip_evaluation_poster.jpg",
      ],
      date: "Saturday, 26/09/2026 · 01:00 PM",
      location: "Universal AI University Campus, Kushiwali, Maharashtra",
      highlights: [
        "Dedicated coordination and execution by the AI ConnectX team",
        "Comprehensive Summer Internship Project evaluations by leading industry pioneers",
        "Direct corporate insights, feedback loops and real-world evaluation benchmarks",
      ],
      panelists: [
        "Roshan Joshi – Founder, Value Nova Ventures",
        "Mandar Chiplunkar – Product Manager, Xplor Technologies",
        "Vivek Yadav – Founder, Ocean AI",
        "Varun Mishra – Vice President, Navdhan Capital",
        "Sanket Thete – Senior Software Engineer",
        "Abhijeet Gosavi – Team Lead",
      ],
      mentors: [
        "Dr. Shivaji Pawar for his support and guidance",
        "Mr. Akash Kadam for his valuable support",
        "Mr. Pranav More, Patron of Ai ConnectX, for his continued guidance and encouragement",
      ],
      closingNote:
        "And most importantly, a big shoutout to every member of the Ai ConnectX team who contributed their time, effort, and commitment.\n\nA shared effort, a successful SIP Evaluation, and another step towards stronger industry connections! 🚀\n\nAi ConnectX | Connecting Students • Industry • Ideas • Impact.",
    },
    {
      id: 3,
      tag: "FLAGSHIP ANNUAL CONCLAVE",
      title: "AI CONCLAVE 4.0",
      subtitle: "UNIVERSAL AI AUDITORIUM",
      summary:
        "Marquee annual convention packed with 500+ student innovators, foundation model keynotes, and neural gaming arenas.",
      description:
        "The marquee annual convention of the AI Club. Packed auditorium with 500+ builders, industry keynotes from Google & Nvidia alumni, and our interactive neural gaming arena.",
      image: "/gallery/conclave.jpg",
      date: "February 5–7, 2024",
      location: "Central Auditorium & Innovation Amphitheater",
      highlights: [
        "500+ student attendees & delegates",
        "Keynotes on Frontier Foundation Models & Multi-Agent Loops",
        "Interactive Neural Chess & Vision Pong exhibits",
      ],
    },
    {
      id: 4,
      tag: "24-HOUR BUILDATHON",
      title: "AI CODE SPRINT",
      subtitle: "MIDNIGHT HACK LAB",
      summary:
        "High-intensity 24-hour sprint where student cohorts engineered, fine-tuned, and deployed production-grade AI systems.",
      description:
        "Non-stop 24-hour sprint where student teams architected, fine-tuned, and served production-grade AI systems under strict latency and accuracy benchmarks.",
      image: "/gallery/hackathon.jpg",
      date: "March 15–16, 2024",
      location: "Tech Hub High-Performance Computing Lab",
      highlights: [
        "42 teams submitted functional open-source prototypes",
        "Direct midway architectural code reviews with senior mentors",
        "Cloud compute GPU credits provided for all participants",
      ],
    },
    {
      id: 5,
      tag: "AWARD CEREMONY",
      title: "PODIUM CELEBRATION",
      subtitle: "₹1,00,000 GRAND PRIZE",
      summary:
        "Triumphant conclusion to the AI Buildathon honoring breakthrough autonomous cohorts with bounties and incubation fast-tracks.",
      description:
        "Triumphant conclusion to the AI Buildathon with cash bounties, certificates of merit, and direct internship fast-tracks for the winning autonomous diagnostic team.",
      image: "/gallery/trophy.jpg",
      date: "April 21, 2024",
      location: "Main Stage Auditorium & Valedictory Arena",
      highlights: [
        "₹1,00,000 prize pool awarded to top 3 winning cohorts",
        "Direct incubator mentorship & industry fast-tracks",
        "Seed grant opportunities with university incubator",
      ],
    },
  ];

  const total = events.length;
  const activeIdx = virtualIdx === 0 ? -1 : (virtualIdx - 1) % total;

  const isDesktop = windowWidth >= 1280;
  const isLaptop = windowWidth >= 1024;
  const isTablet = windowWidth >= 640;

  // Keep cards aligned to center; virtual slots flow strictly from right -> center -> left.
  const stepX = isDesktop ? 390 : isLaptop ? 340 : isTablet ? 270 : 180;
  const outerRadius = isTablet ? 28 : 24;
  const innerRadius = outerRadius - 3;

  const handlePrev = useCallback(() => {
    setVirtualIdx((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setVirtualIdx((prev) => prev + 1);
  }, []);

  // ─── HORIZONTAL WHEEL SCROLL (Snappy response) ───
  const isWheelingRef = useRef(false);
  const wheelCooldownTimerRef = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);

      // ONLY trigger when horizontally dominant (scrolling left or right)
      // Scrolling down is completely ignored so page scrolls down naturally
      if (absX > 10 && absX > absY) {
        e.preventDefault();

        if (isWheelingRef.current) return;
        isWheelingRef.current = true;

        if (e.deltaX > 0) {
          handleNext();
        } else {
          handlePrev();
        }

        if (wheelCooldownTimerRef.current) clearTimeout(wheelCooldownTimerRef.current);
        wheelCooldownTimerRef.current = setTimeout(() => {
          isWheelingRef.current = false;
        }, 220);
      }
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      stage.removeEventListener("wheel", onWheel);
      if (wheelCooldownTimerRef.current) clearTimeout(wheelCooldownTimerRef.current);
    };
  }, [handleNext, handlePrev]);

  // ─── DRAG / SWIPE GESTURE SUPPORT ───
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const diff = e.clientX - dragStartXRef.current;
    const multiplier = virtualIdx === 0 && diff > 0 ? 0.22 : 0.6;
    setDragOffset(diff * multiplier);
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    const threshold = 35;
    if (dragOffset < -threshold) {
      handleNext();
    } else if (dragOffset > threshold) {
      handlePrev();
    }

    setDragOffset(0);
  };

  const handlePointerCancel = () => {
    isDraggingRef.current = false;
    setIsDragging(false);
    setDragOffset(0);
  };

  // Track when gallery section is in viewport so auto-turn begins at the starting card
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionInView(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Auto-turn from "Event and gallery" to the right across event cards
  useEffect(() => {
    if (
      prefersReducedMotion ||
      !isSectionInView ||
      isStageHovered ||
      isDragging ||
      Boolean(selectedEvent)
    ) {
      return;
    }
    const delay = virtualIdx === 0 ? 2200 : 3800;
    const timer = window.setTimeout(() => {
      setVirtualIdx((prev) => prev + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion, isSectionInView, isStageHovered, isDragging, selectedEvent, virtualIdx]);

  // ─── Keyboard Arrow Navigation ───
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedEvent) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrev, handleNext, selectedEvent]);

  return (
    <section
      id="gallery"
      ref={containerRef}
      className={`relative w-full bg-transparent text-neutral-900 select-none scroll-mt-0 font-sans z-30 ${
        prefersReducedMotion ? "min-h-screen min-h-[100dvh]" : "min-h-[160vh]"
      }`}
    >
      <span id="chronicles" className="sr-only" />

      {/* ─── Fullscreen Sticky Stage (Frosted glass surface over background) ─── */}
      <div className="sticky top-0 h-screen h-[100dvh] w-full flex flex-col justify-between py-4 sm:py-8 lg:py-10 px-4 sm:px-12 lg:px-16 overflow-hidden z-20 bg-white/30 backdrop-blur-2xl border-y border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
        {/* Subtle Glass Ambient Orbs (Royal Blue & Cyan refraction behind glass) */}
        <div className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#1D4ED8]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-[#00B4D8]/15 blur-3xl" />

        {/* ─── Top Section Header ─── */}
        <div className="w-full max-w-[1600px] mx-auto flex flex-col sm:flex-row items-start justify-between gap-2.5 sm:gap-6 z-20 shrink-0 no-text-shadow [text-shadow:none] [&_*]:[text-shadow:none]" style={{ textShadow: "none" }}>
          <div>
            <div className="flex items-center gap-2 mb-1.5 sm:mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1D4ED8] shadow-[0_0_8px_rgba(29,78,216,0.5)]" />
              <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#1D4ED8]" style={{ textShadow: "none" }}>
                MOMENTS &amp; SPRINTS · LINKEDIN ARCHIVE
              </span>
            </div>
            <h2
              className="text-3xl sm:text-5xl lg:text-6xl font-['Outfit',sans-serif] font-extrabold tracking-[-0.03em] text-[#1D4ED8] drop-shadow-none leading-none select-none"
              style={{ textShadow: "none" }}
            >
              Club Chronicles
            </h2>
          </div>

          <div className="flex items-center sm:items-end justify-between sm:justify-start w-full sm:w-auto gap-3.5">
            <p className="max-w-xs sm:max-w-md text-xs sm:text-sm text-[#1D4ED8]/85 font-medium leading-relaxed text-left sm:text-right hidden sm:block" style={{ textShadow: "none" }}>
              Captured moments from our flagship AI Conclaves, hackathons, robotics
              deployments, and technical summits.
            </p>

            {/* Navigation Circular Arrows */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handlePrev}
                disabled={virtualIdx === 0}
                aria-label="Previous event"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#1D4ED8]/30 bg-white/95 backdrop-blur-md flex items-center justify-center text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white hover:border-[#1D4ED8] active:scale-95 transition-all cursor-pointer shadow-xs disabled:opacity-35 disabled:pointer-events-none"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next event"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#1D4ED8]/30 bg-white/95 backdrop-blur-md flex items-center justify-center text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white hover:border-[#1D4ED8] active:scale-95 transition-all cursor-pointer shadow-xs"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* ─── 3D Card Stage (Center-aligned; cards enter only from right & move left on swipe) ─── */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onPointerEnter={() => setIsStageHovered(true)}
          onPointerLeave={() => setIsStageHovered(false)}
          style={{ touchAction: "pan-y" }}
          className="relative w-full flex-1 flex items-center justify-center [perspective:1400px] overflow-visible my-auto select-none cursor-grab active:cursor-grabbing"
        >
          {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
            const slotIdx = virtualIdx + offset;
            // Slots before 0 never render, keeping the left side blank until the user swipes.
            if (slotIdx < 0) return null;

            const isStartingCard = slotIdx === 0;
            const evt = events[(Math.max(0, slotIdx - 1)) % total];
            const absDiff = Math.abs(offset);

            const isCenter = offset === 0;
            const isAbsOne = absDiff === 1;
            const isInteractiveVisible = absDiff <= 2;

            const currentTranslateX = offset * stepX + dragOffset;
            const translateZ = isCenter ? 80 : isAbsOne ? -60 : absDiff === 2 ? -160 : -220;
            const rotateY = offset * -16;
            const scale = isCenter ? 1.0 : isAbsOne ? 0.88 : absDiff === 2 ? 0.74 : 0.62;
            const opacity = isCenter ? 1 : isAbsOne ? 0.7 : absDiff === 2 ? 0.3 : 0;
            const zIndex = 30 - absDiff * 10;

            return (
              <div
                key={slotIdx}
                onClick={() => {
                  if (isInteractiveVisible && Math.abs(dragOffset) < 5) {
                    setVirtualIdx((prev) => Math.max(0, prev + offset));
                  }
                }}
                style={{
                  transform: `translateX(${currentTranslateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                  pointerEvents: isInteractiveVisible ? "auto" : "none",
                  borderRadius: `${outerRadius}px`,
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  willChange: !prefersReducedMotion && isInteractiveVisible ? "transform, opacity" : "auto",
                  transition: prefersReducedMotion
                    ? "none"
                    : isDragging
                      ? "opacity 0.15s ease-out, transform 0.04s ease-out"
                      : "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className={`absolute w-[calc(100vw-40px)] max-w-[340px] sm:max-w-none sm:w-[460px] md:w-[580px] lg:w-[680px] xl:w-[720px] h-[225px] sm:h-[300px] md:h-[370px] lg:h-[420px] xl:h-[440px] max-h-[54dvh] sm:max-h-[58dvh] cursor-pointer group ${
                  isCenter
                    ? "shadow-[0_20px_45px_rgba(0,0,0,0.75)]"
                    : "shadow-[0_15px_40px_rgba(0,0,0,0.7)]"
                }`}
              >
                {isStartingCard ? (
                  <div
                    style={{
                      borderRadius: `${outerRadius}px`,
                      clipPath: `inset(0 round ${outerRadius}px)`,
                      WebkitClipPath: `inset(0 round ${outerRadius}px)`,
                      transform: "translateZ(0)",
                    }}
                    className={`relative w-full h-full bg-white/35 backdrop-blur-2xl border border-white/65 shadow-[0_24px_60px_rgba(29,78,216,0.16),inset_0_1.5px_2px_rgba(255,255,255,0.85),inset_0_-1px_2px_rgba(29,78,216,0.12)] flex items-center justify-center px-6 ${
                      prefersReducedMotion ? "" : "transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    }`}
                  >
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/55 via-white/15 to-cyan-100/20" />
                    <span className="relative z-10 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-['Space_Grotesk',sans-serif] font-bold tracking-[-0.04em] leading-[1.02] text-[#1D4ED8] text-center select-none">
                      Event and gallery
                    </span>
                  </div>
                ) : isCenter ? (
                  <div
                    style={{
                      animation: prefersReducedMotion ? "none" : "beam-ambient-spin 7s linear infinite",
                    }}
                    className={`relative w-full h-full ${
                      prefersReducedMotion ? "" : "transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    }`}
                  >
                    {/* Soft ambient light falloff */}
                    <div
                      className="ambient-beam-shadow-wide absolute -inset-4 sm:-inset-6 rounded-[38px] -z-10 pointer-events-none"
                      style={{
                        background: RAINBOW_CONIC_GRADIENT,
                        filter: "blur(28px) brightness(1.15) saturate(1.35)",
                        opacity: 0.38,
                      }}
                    />
                    {/* Near ambient halo hugging the rounded border */}
                    <div
                      className="ambient-beam-shadow-near absolute -inset-1 sm:-inset-1.5 rounded-[34px] -z-10 pointer-events-none"
                      style={{
                        background: RAINBOW_CONIC_GRADIENT,
                        filter: "blur(10px) brightness(1.25) saturate(1.45)",
                        opacity: 0.5,
                      }}
                    />

                    {/* Crisp concentric 3px rainbow border ring */}
                    <div
                      style={{
                        background: RAINBOW_CONIC_GRADIENT,
                        borderRadius: `${outerRadius}px`,
                        clipPath: `inset(0 round ${outerRadius}px)`,
                        WebkitClipPath: `inset(0 round ${outerRadius}px)`,
                        transform: "translateZ(0)",
                      }}
                      className="relative w-full h-full p-[3px]"
                    >
                      <div
                        style={{
                          borderRadius: `${innerRadius}px`,
                          clipPath: `inset(0 round ${innerRadius}px)`,
                          WebkitClipPath: `inset(0 round ${innerRadius}px)`,
                          transform: "translateZ(0)",
                        }}
                        className="relative w-full h-full bg-zinc-950 overflow-hidden"
                      >
                        {/* Background Image - Positioned to keep people's faces visible in landscape */}
                        <img
                          src={evt.image}
                          alt={evt.title}
                          draggable={false}
                          className={`w-full h-full object-cover object-[center_20%] sm:object-[center_25%] pointer-events-none ${
                            prefersReducedMotion ? "" : "transition-transform duration-700 ease-out group-hover:scale-105"
                          }`}
                        />

                        {/* Top Soft Gradient Scrim for Tag Legibility */}
                        <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-black/75 via-black/25 to-transparent pointer-events-none" />

                        {/* Top Tag Pill */}
                        <div className="absolute top-4 sm:top-5 left-4 sm:left-5 z-10 pointer-events-none">
                          <span className="px-3 sm:px-3.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono tracking-widest uppercase bg-black/75 backdrop-blur-md border border-white/20 text-white font-bold shadow-lg flex items-center gap-1.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r from-red-500 via-green-400 to-blue-500 ${
                                prefersReducedMotion ? "" : "animate-pulse"
                              }`}
                            />
                            #{evt.tag}
                          </span>
                        </div>

                        {/* Bottom Editorial Content Overlay in Landscape Layout (Clean, compact height) */}
                        <div className="absolute bottom-0 left-0 right-0 pt-10 sm:pt-14 pb-3.5 sm:pb-5 px-4 sm:px-6 flex flex-col justify-end z-10 bg-gradient-to-t from-black/95 via-black/70 to-transparent">
                          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-6">
                            <div className="flex-1 min-w-0">
                              <h3 className="text-base sm:text-2xl md:text-3xl font-['Space_Grotesk',sans-serif] font-bold text-white tracking-tight uppercase leading-tight drop-shadow-md">
                                {evt.title}
                              </h3>
                              <p className="text-[10px] sm:text-xs font-mono font-bold tracking-wider mt-0.5 uppercase bg-gradient-to-r from-red-400 via-emerald-400 to-blue-400 bg-clip-text text-transparent">
                                // {evt.subtitle}
                              </p>
                              <p className="text-[11px] sm:text-xs text-white/80 line-clamp-1 sm:line-clamp-2 leading-relaxed font-light mt-1 drop-shadow-sm max-w-xl hidden sm:block">
                                {evt.summary}
                              </p>
                            </div>

                            {/* Action CTA Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEventModal(evt);
                              }}
                              className="relative group/btn shrink-0 w-full sm:w-auto p-[1px] rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer shadow-[0_0_20px_rgba(255,0,85,0.25),0_0_25px_rgba(0,255,102,0.2),0_0_30px_rgba(0,102,255,0.25)]"
                            >
                              <span className="absolute inset-0 bg-gradient-to-r from-red-500 via-emerald-400 to-blue-500 opacity-80 group-hover/btn:opacity-100 transition-opacity" />
                              <div className="relative px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-[11px] bg-zinc-950/90 group-hover/btn:bg-zinc-900/90 flex items-center justify-center gap-2 transition-colors">
                                <span className="text-white text-[10px] sm:text-xs font-bold tracking-wider uppercase whitespace-nowrap">View Event Story</span>
                                <ArrowUpRight className="w-3.5 h-3.5 text-white/90 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                              </div>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      borderRadius: `${outerRadius}px`,
                      clipPath: `inset(0 round ${outerRadius}px)`,
                      WebkitClipPath: `inset(0 round ${outerRadius}px)`,
                      transform: "translateZ(0)",
                    }}
                    className={`w-full h-full bg-zinc-950 overflow-hidden border border-white/15 hover:border-white/40 relative ${
                      prefersReducedMotion ? "" : "transition-all duration-500 ease-out hover:scale-[1.03]"
                    }`}
                  >
                    {/* Background Image */}
                    <img
                      src={evt.image}
                      alt={evt.title}
                      draggable={false}
                      className={`w-full h-full object-cover object-[center_20%] sm:object-[center_25%] pointer-events-none ${
                        prefersReducedMotion ? "" : "transition-transform duration-700 ease-out group-hover:scale-105"
                      }`}
                    />

                    {/* Subtle top scrim for tag */}
                    <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

                    {/* Top Tag Pill */}
                    <div className="absolute top-4 sm:top-5 left-4 sm:left-5 z-10 pointer-events-none">
                      <span className="px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono tracking-widest uppercase bg-black/60 backdrop-blur-md border border-white/20 text-white/80 font-semibold shadow-md">
                        #{evt.tag}
                      </span>
                    </div>

                    {/* Bottom Editorial Content Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 flex flex-col justify-end z-10 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                      <div className="mb-0.5">
                        <h3 className="text-base sm:text-xl md:text-2xl font-['Space_Grotesk',sans-serif] font-bold text-white tracking-tight uppercase leading-tight drop-shadow-md">
                          {evt.title}
                        </h3>
                        <p className="text-[10px] sm:text-xs font-mono font-bold text-white/60 tracking-wider mt-0.5 uppercase">
                          // {evt.subtitle}
                        </p>
                      </div>

                      <span className="text-[10px] text-white/50 font-mono tracking-wider uppercase mt-1">
                        Click to Focus
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ─── Bottom Pagination Dots ─── */}
        <div className="w-full flex items-center justify-center gap-2 pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+3.5rem)] lg:pb-2 z-20 shrink-0 [text-shadow:none]">
          {events.map((evt, idx) => (
            <button
              key={evt.id}
              onClick={() => {
                setVirtualIdx((prev) => {
                  if (prev === 0) return idx + 1;
                  const curActive = (prev - 1) % total;
                  let delta = (idx - curActive + total) % total;
                  if (delta > total / 2 && prev + (delta - total) >= 1) {
                    delta -= total;
                  }
                  return Math.max(1, prev + delta);
                });
              }}
              aria-label={`Go to event ${idx + 1}`}
              className={`transition-all duration-300 cursor-pointer rounded-full ${
                idx === activeIdx
                  ? "w-7 h-1.5 bg-[#1D4ED8] shadow-sm"
                  : "w-1.5 h-1.5 bg-[#1D4ED8]/25 hover:bg-[#1D4ED8]/50"
              }`}
            />
          ))}
        </div>
      </div>

      {/* ─── Event Details Modal Dossier (Portaled to document.body to prevent 3D perspective glitching) ─── */}
      {selectedEvent &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            data-media-modal="true"
            data-lenis-prevent
            className="media-modal-active fixed inset-0 z-[99999] flex items-center justify-center p-3 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] sm:p-6 bg-black/50 backdrop-blur-xl animate-in fade-in duration-200 select-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedEvent(null);
            }}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            <div
              role="dialog"
              aria-modal="true"
              data-lenis-prevent
              className="relative w-full max-w-3xl max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden overscroll-contain touch-pan-y rounded-2xl sm:rounded-3xl bg-[#050507]/55 backdrop-blur-3xl border border-white/25 p-5 sm:p-8 shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1.5px_1px_rgba(255,255,255,0.28)] text-white focus:outline-none"
            >
              {/* Crisp Glassy Royal Blue -> Cyan top architectural accent */}
              <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-2xl sm:rounded-t-3xl bg-gradient-to-r from-[#1D4ED8]/55 via-[#00B4D8]/55 to-white/50" />

              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/15 mb-5">
                <div>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1D4ED8]/20 backdrop-blur-md border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] text-[11px] font-mono uppercase text-[#22D3EE] font-semibold tracking-widest mb-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00B4D8]" />
                    #{selectedEvent.tag}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-['Space_Grotesk',sans-serif] font-bold text-white tracking-tight uppercase leading-tight">
                    {selectedEvent.title}
                  </h3>
                  <p className="text-xs text-white/60 font-mono mt-1 tracking-wider uppercase">
                    {selectedEvent.subtitle}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedEvent(null)}
                  className="shrink-0 w-9 h-9 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-[#1D4ED8]/45 hover:border-white/35 transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-5">
                {/* Event Image Banner - Multi-Photo Carousel */}
                {(() => {
                  const eventPhotos = getEventPhotos(selectedEvent);
                  const safeIdx = Math.min(activePhotoIdx, eventPhotos.length - 1);
                  const activeSrc = eventPhotos[safeIdx];
                  const hasMultiple = eventPhotos.length > 1;
                  return (
                    <div className="space-y-3">
                      <div className="relative w-full aspect-[16/9] sm:aspect-[16/10] max-h-80 sm:max-h-96 rounded-2xl overflow-hidden border border-white/20 bg-black/40 backdrop-blur-md flex items-center justify-center">
                        <img
                          src={activeSrc}
                          alt={`${selectedEvent.title}${hasMultiple ? ` (${safeIdx + 1} of ${eventPhotos.length})` : ""}`}
                          onError={(e) => {
                            if (!e.currentTarget.src.endsWith(selectedEvent.image)) {
                              e.currentTarget.src = selectedEvent.image;
                            }
                          }}
                          className="w-full h-full object-contain object-center"
                        />

                        {hasMultiple && (
                          <>
                            <span className="absolute top-3 right-3 z-20 px-3 py-1 rounded-full bg-[#050507]/90 backdrop-blur-md border border-[#00B4D8]/40 text-[11px] font-mono font-semibold text-white">
                              {safeIdx + 1} / {eventPhotos.length}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setActivePhotoIdx((prev) => (prev - 1 + eventPhotos.length) % eventPhotos.length)
                              }
                              aria-label="Previous photo"
                              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#050507]/85 hover:bg-[#00B4D8] hover:text-[#050507] border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
                            >
                              <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setActivePhotoIdx((prev) => (prev + 1) % eventPhotos.length)
                              }
                              aria-label="Next photo"
                              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#050507]/85 hover:bg-[#00B4D8] hover:text-[#050507] border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>

                      {hasMultiple && (
                        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                          {eventPhotos.map((photoSrc, idx) => (
                            <button
                              key={`${photoSrc}-${idx}`}
                              type="button"
                              onClick={() => setActivePhotoIdx(idx)}
                              aria-label={`View photo ${idx + 1}`}
                              className={`relative shrink-0 w-20 h-14 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                                idx === safeIdx
                                  ? "border-[#00B4D8] ring-2 ring-[#00B4D8]/40 opacity-100"
                                  : "border-white/15 opacity-55 hover:opacity-90 hover:border-white/40"
                              }`}
                            >
                              <img
                                src={photoSrc}
                                alt={`${selectedEvent.title} thumbnail ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Meta Chips */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/85 font-mono">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10">
                    <Calendar className="w-3.5 h-3.5 text-[#00B4D8]" />
                    {selectedEvent.date}
                  </span>
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10">
                    <MapPin className="w-3.5 h-3.5 text-[#3B82F6]" />
                    {selectedEvent.location}
                  </span>
                </div>

                <p className="text-sm sm:text-[15px] text-white/85 leading-relaxed font-normal whitespace-pre-line">
                  {renderFormattedText(selectedEvent.description)}
                </p>

                {/* Key Event Highlights */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/15 border-l-2 border-l-[#00B4D8] space-y-2.5">
                  <span className="text-[11px] font-mono uppercase text-[#22D3EE] tracking-widest block font-bold">
                    KEY EVENT HIGHLIGHTS
                  </span>
                  {selectedEvent.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-white/90">
                      <Sparkles className="w-3.5 h-3.5 text-[#00B4D8] mt-0.5 shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                {/* Industry Experts & Jury */}
                {selectedEvent.panelists && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#1D4ED8]/12 backdrop-blur-2xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] space-y-2.5">
                    <span className="text-[11px] font-mono uppercase text-[#22D3EE] tracking-widest block font-bold">
                      INDUSTRY EXPERTS &amp; EVALUATION JURY
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {selectedEvent.panelists.map((p, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-white/90">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00B4D8] mt-1.5 shrink-0" />
                          <span>{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sincere Gratitude & Mentorship */}
                {selectedEvent.mentors && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/20 space-y-2.5">
                    <span className="text-[11px] font-mono uppercase text-white tracking-widest block font-bold">
                      SINCERE GRATITUDE &amp; GUIDANCE
                    </span>
                    <div className="space-y-1.5 pt-1">
                      {selectedEvent.mentors.map((m, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-white/90">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]/80 mt-1.5 shrink-0" />
                          <span>{m}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Closing Note */}
                {selectedEvent.closingNote && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#1D4ED8]/15 backdrop-blur-2xl border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-xs text-white/95 font-mono leading-relaxed whitespace-pre-line">
                    {renderFormattedText(selectedEvent.closingNote)}
                  </div>
                )}
              </div>

              <div className="mt-7 pt-5 border-t border-white/15 flex justify-end">
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="px-6 py-2.5 rounded-full bg-[#1D4ED8]/45 hover:bg-[#00B4D8]/55 backdrop-blur-xl border border-white/30 shadow-[0_8px_24px_rgba(29,78,216,0.28),inset_0_1px_1px_rgba(255,255,255,0.38)] text-white font-bold text-xs tracking-wider uppercase active:scale-95 transition-all cursor-pointer"
                >
                  Close Story
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
