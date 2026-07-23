import Link from "next/link";

import { LandingMotion } from "@/app/landing-motion";

import styles from "./home.module.css";

const lifecycle = [
  {
    step: "01",
    phase: "Before",
    title: "Start from material the company already has.",
    body: "A website, brochure or catalogue becomes a private pre-draft. Extraction proposes claims; it never publishes them.",
    signal: "Private draft",
  },
  {
    step: "02",
    phase: "Review",
    title: "The owner decides what represents the business.",
    body: "Capabilities, evidence, products and commercial intent stay private until an authorised representative approves them.",
    signal: "Owner controlled",
  },
  {
    step: "03",
    phase: "During",
    title: "The same profile becomes the digital booth.",
    body: "A QR code or direct link opens a mobile-first commercial decision interface—not another event-only microsite.",
    signal: "Event projection",
  },
  {
    step: "04",
    phase: "After",
    title: "The company remains discoverable after the stand closes.",
    body: "Commercial context survives direct sharing, marketplace discovery and the relationship that follows.",
    signal: "Permanent identity",
  },
];

const profileSignals = [
  ["Capability", "Turnkey liquid packaging"],
  ["Strongest proof", "28 line upgrades"],
  ["Current intent", "Regional service partners"],
];

export default function HomePage() {
  return (
    <LandingMotion>
      <main className={styles.page}>
        <section className={styles.hero} id="top">
          <header className={styles.nav}>
            <Link className={styles.wordmark} href="#top">
              Business Graph
            </Link>
            <nav aria-label="Primary navigation">
              <a href="#lifecycle">How it works</a>
              <a href="#profile-preview">Commercial Profile</a>
              <a href="#for-you">For companies</a>
            </nav>
            <Link className={styles.signIn} href="/login">
              Sign in <span aria-hidden="true">↗</span>
            </Link>
          </header>

          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.kicker} data-landing-reveal>
                Commercial infrastructure for Indian business
              </p>
              <h1 data-landing-reveal>
                One company profile.
                <span>Working everywhere.</span>
              </h1>
              <p className={styles.heroIntro} data-landing-reveal>
                Create one owner-controlled Commercial Profile that helps other
                companies evaluate your capability, evidence and current intent
                before, during and after an exhibition.
              </p>
              <div className={styles.heroActions} data-landing-reveal>
                <Link className={styles.primaryAction} href="/login">
                  Create or claim your profile
                  <span aria-hidden="true">→</span>
                </Link>
                <a className={styles.textAction} href="#profile-preview">
                  See the working idea
                </a>
              </div>
              <p className={styles.channelNote} data-landing-reveal>
                Exhibitions are the entry gate. The company remains the
                permanent network entity.
              </p>
            </div>

            <CommercialSignal />
          </div>

          <div className={styles.heroLedger} aria-label="Product principles">
            <div>
              <span>01</span>
              <strong>Owner controlled</strong>
              <small>Nothing publishes from extraction alone.</small>
            </div>
            <div>
              <span>02</span>
              <strong>Reusable</strong>
              <small>One identity across commercial contexts.</small>
            </div>
            <div>
              <span>03</span>
              <strong>Relationship ready</strong>
              <small>Intent survives the introduction.</small>
            </div>
          </div>
        </section>

        <section className={styles.statement} data-landing-section>
          <p>Websites explain. Directories list. Event scanners capture.</p>
          <h2>
            Business Graph helps another company decide whether there is
            something worth building together.
          </h2>
        </section>

        <section className={styles.lifecycle} id="lifecycle">
          <header className={styles.sectionHeader} data-landing-section>
            <p className={styles.kicker}>
              One identity · four commercial moments
            </p>
            <h2>Your company does not end when the exhibition does.</h2>
            <p>
              The same approved Commercial Profile moves through every scene.
              Event presentation adds context; it never replaces the business.
            </p>
          </header>

          <div className={styles.lifecycleStage}>
            <div className={styles.lifecycleTrack} aria-hidden="true">
              <i data-lifecycle-line />
              <span className={styles.trackSignal}>BG</span>
            </div>
            <div className={styles.lifecycleSteps}>
              {lifecycle.map((item) => (
                <article data-lifecycle-step key={item.step}>
                  <div className={styles.stepMeta}>
                    <span>{item.step}</span>
                    <strong>{item.phase}</strong>
                  </div>
                  <div className={styles.stepCopy}>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                  <div className={styles.stepState}>
                    <i aria-hidden="true" />
                    {item.signal}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.profileStory} id="profile-preview">
          <header className={styles.sectionHeader} data-landing-section>
            <p className={styles.kicker}>Not a second company website</p>
            <h2>A commercial decision interface.</h2>
            <p>
              Company branding shapes the presentation. Business Graph keeps
              capability, proof, freshness and intent comparable.
            </p>
          </header>

          <div className={styles.profileDemo} data-profile-demo>
            <div className={styles.profileChrome}>
              <span>Business Graph</span>
              <span>Owner approved · demonstration data</span>
            </div>
            <div className={styles.profileIdentity}>
              <div className={styles.demoMark}>KP</div>
              <div>
                <small>Manufacturer · Liquid packaging · Pune</small>
                <h3>Kaveri Process Systems</h3>
                <p>
                  Packaging lines and hygienic process systems for dairy,
                  beverage and personal-care producers.
                </p>
              </div>
            </div>
            <div className={styles.signalMap}>
              <svg aria-hidden="true" viewBox="0 0 1000 360">
                <path d="M500 180C350 180 340 78 176 78" />
                <path d="M500 180C660 180 672 70 830 70" />
                <path d="M500 180C650 180 674 294 830 294" />
                <circle cx="500" cy="180" r="8" />
                <circle cx="176" cy="78" r="5" />
                <circle cx="830" cy="70" r="5" />
                <circle cx="830" cy="294" r="5" />
              </svg>
              <div className={styles.mapCompany}>
                <span>Permanent company signal</span>
                <strong>Kaveri</strong>
              </div>
              {profileSignals.map(([label, value], index) => (
                <div
                  className={styles.mapSignal}
                  data-map-index={index}
                  key={label}
                >
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <div className={styles.profileDecision}>
              <div>
                <span>Visitor lens</span>
                <strong>Evaluate as a buyer</strong>
              </div>
              <p>Can Kaveri help us scale this packaging line?</p>
              <span className={styles.demoAction}>Trace commercial fit →</span>
            </div>
          </div>
        </section>

        <section className={styles.trustSection}>
          <header className={styles.sectionHeader} data-landing-section>
            <p className={styles.kicker}>The publication boundary</p>
            <h2>AI assists. The business remains accountable.</h2>
          </header>
          <div className={styles.trustFlow}>
            <article data-landing-section>
              <span>01 · Extract</span>
              <h3>Material becomes a draft.</h3>
              <p>
                Website and document extraction only propose structured claims.
              </p>
              <small>Private by default</small>
            </article>
            <div className={styles.flowArrow} aria-hidden="true">
              →
            </div>
            <article data-landing-section>
              <span>02 · Review</span>
              <h3>An owner corrects and approves.</h3>
              <p>
                Source context, visibility and missing evidence remain visible.
              </p>
              <small>Human decision</small>
            </article>
            <div className={styles.flowArrow} aria-hidden="true">
              →
            </div>
            <article data-landing-section>
              <span>03 · Publish</span>
              <h3>One revision becomes public.</h3>
              <p>
                Draft, restricted, contact and identifier data stay outside the
                projection.
              </p>
              <small>Controlled visibility</small>
            </article>
          </div>
        </section>

        <section className={styles.eventGate}>
          <div
            className={styles.eventVisual}
            aria-hidden="true"
            data-landing-section
          >
            <svg viewBox="0 0 800 520">
              <path d="M90 408h620M156 408V166h240v242M430 408V110h214v298" />
              <path d="M122 166h306M470 110h134M204 214h144M204 260h144" />
              <circle cx="276" cy="326" r="52" />
              <path d="M276 274V112C276 70 330 70 330 112v48" />
              <circle className={styles.eventSignal} cx="276" cy="326" r="16" />
              <path d="M328 326c102 0 104-102 214-102" />
              <circle cx="542" cy="224" r="18" />
            </svg>
            <span>Exhibition entry</span>
            <strong>Permanent Commercial Profile</strong>
          </div>
          <div className={styles.eventCopy} data-landing-section>
            <p className={styles.kicker}>Why exhibitions first?</p>
            <h2>The best acquisition gate—not the product boundary.</h2>
            <p>
              Exhibitions concentrate companies already investing in visibility,
              partnerships and new business. Business Graph uses that moment to
              activate a profile that keeps working afterward.
            </p>
            <dl>
              <div>
                <dt>For exhibitors</dt>
                <dd>Show commercial fit, not only a catalogue.</dd>
              </div>
              <div>
                <dt>For organisers</dt>
                <dd>
                  Turn temporary participation into reusable company supply.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={styles.forYou} id="for-you">
          <div data-landing-section>
            <p className={styles.kicker}>For company teams</p>
            <h2>Build it once. Improve it as the business changes.</h2>
          </div>
          <div className={styles.audienceList}>
            <article data-landing-section>
              <span>Exhibiting now</span>
              <p>
                Create a credible QR destination before the next booth
                conversation.
              </p>
            </article>
            <article data-landing-section>
              <span>Between events</span>
              <p>
                Remain discoverable through capability, evidence and active
                intent.
              </p>
            </article>
            <article data-landing-section>
              <span>Building relationships</span>
              <p>
                Keep the purpose and context behind every commercial
                introduction.
              </p>
            </article>
          </div>
        </section>

        <section className={styles.finalCta} data-landing-section>
          <p className={styles.kicker}>
            One company · one living commercial identity
          </p>
          <h2>Make the next introduction start with understanding.</h2>
          <div>
            <Link className={styles.primaryAction} href="/login">
              Create or claim your profile <span aria-hidden="true">→</span>
            </Link>
            <p>Passwordless access · owner review before publication</p>
          </div>
        </section>

        <footer className={styles.footer}>
          <Link className={styles.wordmark} href="#top">
            Business Graph
          </Link>
          <p>Commercial Profile-first product architecture</p>
          <div>
            <a href="#lifecycle">How it works</a>
            <Link href="/login">Sign in</Link>
          </div>
        </footer>
      </main>
    </LandingMotion>
  );
}

function CommercialSignal() {
  return (
    <div
      className={styles.heroVisual}
      aria-label="One company identity connecting to multiple commercial contexts"
      role="img"
      data-hero-visual
    >
      <div className={styles.signalGrid} aria-hidden="true" />
      <svg aria-hidden="true" viewBox="0 0 700 700">
        <path d="M350 350C226 350 206 160 82 160" />
        <path d="M350 350C486 350 510 108 632 108" />
        <path d="M350 350C496 350 504 558 636 558" />
        <path d="M350 350C210 350 214 578 72 578" />
        <circle cx="350" cy="350" r="120" />
        <circle cx="350" cy="350" r="76" />
        <circle cx="350" cy="350" r="14" />
        <circle cx="82" cy="160" r="8" />
        <circle cx="632" cy="108" r="8" />
        <circle cx="636" cy="558" r="8" />
        <circle cx="72" cy="578" r="8" />
      </svg>
      <div className={styles.coreCard}>
        <span>Owner-approved object</span>
        <strong>
          Commercial
          <br />
          Profile
        </strong>
        <small>Persistent company signal</small>
      </div>
      <div className={`${styles.orbitLabel} ${styles.labelDraft}`}>
        <span>01</span>Pre-draft
      </div>
      <div className={`${styles.orbitLabel} ${styles.labelEvent}`}>
        <span>02</span>Exhibition
      </div>
      <div className={`${styles.orbitLabel} ${styles.labelDiscovery}`}>
        <span>03</span>Discovery
      </div>
      <div className={`${styles.orbitLabel} ${styles.labelRelationship}`}>
        <span>04</span>Relationship
      </div>
      <p>One identity · multiple commercial contexts</p>
    </div>
  );
}
