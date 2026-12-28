import Link from "next/link";
import {
  BrainCircuit, ChevronRight, Database, Globe, GraduationCap, Heart, LayoutTemplate, Link2,
  NotebookPen, Play, TestTube2, Timer, Users, Video,
} from "lucide-react";
import Logo from "@/components/logo";
import { ChainingSlide, CollisionSlide } from "@/components/lecture-slide";
import styles from "./landing.module.css";

// Real moments of the built-in sample lecture (ml/sample_lecture.json), which Watch Demo opens
const BEFORE = [
  { time: "00:16", title: "The problem", length: "28 sec" },
  { time: "00:44", title: "Hash functions", length: "56 sec" },
];
const AFTER = [
  { time: "02:30", title: "Load factor and resizing", length: "45 sec" },
  { time: "03:15", title: "Cost", length: "19 sec" },
  { time: "03:34", title: "Recap", length: "18 sec" },
];
// The sample's own notes, and a question with the answer demo mode gives
const OUTPUTS = [
  ["Note", "A collision happens when two different keys land in the same bucket."],
  ["Question", "What happens when two keys land in the same bucket?"],
  [
    "Answer",
    "That is called a collision. The table keeps both entries by using separate chaining, a small linked list in the bucket, or open addressing, which looks for the next free bucket.",
  ],
];

const CORE_FEATURES = [
  {
    title: "Multimodal AI Analysis",
    Icon: BrainCircuit,
    description: "Simultaneous processing of audio, visuals, and transcripts",
  },
  {
    title: "Timestamped Q&A",
    Icon: Timer,
    description: "Instant answers with direct video navigation",
  },
  {
    title: "Smart Note Generation",
    Icon: NotebookPen,
    description: "Automated summaries & structured study guides",
  },
  {
    title: "Contextual Linking",
    Icon: Link2,
    description: "Related concepts and resource discovery",
  },
];

const WORKFLOW_STEPS = [
  {
    title: "Content Ingestion",
    description: "Upload or link any educational video",
    Icon: Video,
  },
  {
    title: "AI Processing",
    description: "Multimodal analysis and indexing",
    Icon: LayoutTemplate,
  },
  {
    title: "Interactive Learning",
    description: "Engage with AI-enhanced tools",
    Icon: GraduationCap,
  },
];

const PREMIUM_FEATURES = [
  {
    title: "Dynamic Knowledge Base",
    Icon: Database,
    description: "Continuous updates from verified sources",
  },
  {
    title: "AI Test Generator",
    Icon: TestTube2,
    description: "Personalized quizzes based on content",
  },
  {
    title: "Collaborative Learning",
    Icon: Users,
    description: "Shared notes and group discussions",
  },
  {
    title: "Global Resources",
    Icon: Globe,
    description: "Multilingual content support",
  },
];

const FOOTER_LINKS = [
  ["Product", [["Features", "/features"], ["Pricing", "/pricing"], ["Demo", "/demo"], ["Status", "/status"]]],
  ["Resources", [["Documentation", "/docs"], ["Blog", "/blog"], ["Webinars", "/webinars"], ["API", "/api"]]],
  ["Company", [["About", "/about"], ["Careers", "/careers"], ["Contact", "/contact"], ["Privacy", "/privacy"]]],
];

function Row({ time, title, length, played }) {
  return (
    <li className={`${styles.row} ${played ? styles.played : ""}`}>
      <span className={styles.time}>{time}</span>
      <span className={styles.rowTitle}>{title}</span>
      <span className={styles.length}>{length}</span>
    </li>
  );
}

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <header className={styles.nav}>
        <Logo className="text-[27px]" />
        <span className={styles.tagline}>AI-Powered Learning Platform</span>
        <nav aria-label="Account">
          <Link href="/login" className={styles.navLink}>
            Login
          </Link>
          <Link href="/register" className={`${styles.button} ${styles.navButton}`}>
            Get Started
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero Section: the page as a lecture schedule */}
        <section>
          <div className={`${styles.row} ${styles.opening} ${styles.played}`}>
            <span className={styles.time}>00:00</span>
            <div>
              <h1>Transform Video Learning with AI&nbsp;Intelligence</h1>
              <div className={styles.lower}>
                <p>
                  Revolutionize educational video consumption through{" "}
                  <span className="whitespace-nowrap">AI-powered</span>{" "}
                  interactivity, intelligent navigation, and contextual knowledge
                  integration.
                </p>
                <div className={styles.actions}>
                  <Link href="/demo" className={`${styles.button} ${styles.primary}`}>
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    Watch Demo
                  </Link>
                  <Link href="/signup" className={styles.button}>
                    Start Free Trial
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <ol>
            {BEFORE.map((row) => (
              <Row key={row.time} {...row} played />
            ))}
            <li className={`${styles.row} ${styles.now}`}>
              <span className={styles.time}>01:40</span>
              <div className={styles.moment}>
                <CollisionSlide className={styles.slide} />
                <p className={styles.said}>
                  When two different keys <mark className="marker">land in the same bucket,</mark>{" "}
                  we call it a collision.
                </p>
                <dl className={styles.outputs}>
                  {OUTPUTS.map(([label, text]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
            {AFTER.map((row) => (
              <Row key={row.time} {...row} />
            ))}
          </ol>
          <div className={styles.tail} />
        </section>

        {/* Core Features Section */}
        <section id="features" className={styles.section}>
          <div className={styles.heading}>
            <h2>AI-Powered Learning Features</h2>
            <p>Transform passive watching into active knowledge acquisition</p>
          </div>
          <ul className={styles.features}>
            {CORE_FEATURES.map(({ title, Icon, description }) => (
              <li key={title}>
                <Icon strokeWidth={1.4} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Workflow Section */}
        <section className={`${styles.section} ${styles.workflow}`}>
          <div>
            <h2>Seamless Learning Workflow</h2>
            <p className={styles.intro}>
              Our AI-enhanced pipeline transforms raw video content into
              interactive learning experiences through three simple steps:
            </p>
            <ol className={styles.steps}>
              {WORKFLOW_STEPS.map(({ title, description, Icon }) => (
                <li key={title}>
                  <h3>
                    <Icon strokeWidth={1.4} aria-hidden="true" />
                    {title}
                  </h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
          <ChainingSlide className={styles.slide} />
        </section>

        {/* Premium Features Section */}
        <section className={styles.section}>
          <div className={styles.heading}>
            <h2>Advanced Learning Tools</h2>
            <p>Premium features for enhanced educational experiences</p>
          </div>
          <ul className={styles.tools}>
            {PREMIUM_FEATURES.map(({ title, Icon, description }) => (
              <li key={title}>
                <Icon strokeWidth={1.4} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
                <span className={styles.more}>
                  Learn More
                  <ChevronRight size={15} aria-hidden="true" />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA Section: where the sample lecture ends */}
        <section className={`${styles.section} ${styles.closing}`}>
          <span className={styles.time}>03:52</span>
          <div>
            <h2>Ready to Revolutionize Your Learning?</h2>
            <div className={styles.lower}>
              <p>
                Join educators and students worldwide transforming their video
                learning experience
              </p>
              <Link href="/signup" className={`${styles.button} ${styles.primary}`}>
                Start Free Trial
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerColumns}>
          <div>
            <h3>Vision</h3>
            <p>
              Empowering learners through AI-enhanced video education.
              Developed with{" "}
              <Heart size={14} fill="currentColor" role="img" aria-label="love" className="inline align-[-2px]" />{" "}
              for accessible learning.
            </p>
          </div>
          {FOOTER_LINKS.map(([title, links]) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className={styles.copyright}>© 2024 Vision. All rights reserved.</p>
      </footer>
    </div>
  );
}
