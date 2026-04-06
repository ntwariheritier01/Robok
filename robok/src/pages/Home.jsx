const partnerLogos = ["Fintrox", "Query", "Atomiq", "AiGene", "Dialog"];

const services = [
  {
    title: "AI Development",
    text: "Build tailored AI products for workflows, support systems, and smart digital tools.",
    accent: "gradient",
  },
  {
    title: "Data Science",
    text: "Turn complex datasets into decisions through modeling, forecasting, and analysis.",
    accent: "dark",
  },
  {
    title: "Machine Learning",
    text: "Train systems that improve over time with prediction, automation, and adaptive logic.",
    accent: "dark",
  },
  {
    title: "Chatbot Solutions",
    text: "Launch branded conversational assistants for sales, onboarding, and customer care.",
    accent: "dark",
  },
  {
    title: "AI Community",
    text: "Connect product thinkers, engineers, and operators around practical AI adoption.",
    accent: "blue",
  },
];

const processSteps = [
  {
    number: "01",
    title: "Discovery & Strategy",
    text: "We map business goals, user needs, and high-impact opportunities before writing code.",
  },
  {
    number: "02",
    title: "Custom AI Development",
    text: "Then we design, prototype, and integrate AI systems around your exact workflow.",
  },
  {
    number: "03",
    title: "Optimization & Support",
    text: "After launch we monitor usage, improve results, and support long-term adoption.",
  },
];

const team = [
  { name: "Aleesha Brown", role: "AI Programmer" },
  { name: "Kevin Martin", role: "Data Analyst" },
  { name: "Sarah Albert", role: "Robotics Engineer" },
  { name: "Amanulla Joey", role: "Data Collector" },
];

const faqs = [
  {
    question: "What is Artificial Intelligence?",
    answer:
      "Artificial intelligence refers to software systems that can learn patterns, automate tasks, and support better decisions using data.",
    open: true,
  },
  {
    question: "What It Takes to Create an Image?",
    answer:
      "We combine brand direction, prompts, iteration, and generation tooling to produce assets that fit the product experience.",
    open: false,
  },
  {
    question: "How does AI convert text to video?",
    answer:
      "Text-to-video systems use prompt guidance, motion generation, and visual synthesis to create animated scenes from language.",
    open: false,
  },
];

const posts = [
  {
    category: "Technology",
    date: "06 December, 2025",
    title: "Considered imprudence of technical friendship experience.",
  },
  {
    category: "Artificial",
    date: "14 August, 2025",
    title: "Expression acceptance imprudence particular experience turn.",
  },
  {
    category: "Integration",
    date: "12 October, 2025",
    title: "Considered imprudence of technical friendship in custom subscription.",
  },
];

const footerColumns = [
  {
    title: "Company",
    links: ["About", "Expertise", "Sustainability", "News & Media", "Case Studies", "Contact"],
  },
  {
    title: "Services",
    links: ["Machine Learning", "Chatbot", "AI Development", "Data Science", "Predictive Analytics", "Machine Learning"],
  },
  {
    title: "Resources",
    links: ["Events", "Community", "Social Media", "Plans & Pricing", "Newsletter", "Career"],
  },
];

const Home = () => {
  return (
    <div className="bg-[var(--color-page)] text-white">
      <section id="top" className="hero-section">
        <div className="hero-glow hero-glow-left" />
        <div className="hero-glow hero-glow-right" />
        <div className="hero-orbit" />

        <div className="section-shell hero-content">
          <div className="eyebrow">AI automation Partner</div>

          <h1 className="hero-title">
            Elevate your business
            <br />
            with <span className="">AI-Power</span>
          </h1>

          <p className="hero-copy">
            Technologies into businesses to enhance efficiency, decision-making,
            and overall performance. They offer services such as AI
            implementation.
          </p>

          <a className="primary-button light" href="#about">
            Join Today <span>-&gt;</span>
          </a>
        </div>

        <div className="partner-strip">
          <div className="partner-track">
            {partnerLogos.concat(partnerLogos).map((logo, index) => (
              <span key={`${logo}-${index}`} className="partner-item">
                <span className="partner-mark">*</span>
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="section-dark">
        <div className="section-shell">
          <div className="about-grid">
            <article className="panel about-panel">
              <div className="eyebrow blue">ABOUT ROBOK</div>
              <h2 className="section-title left">
                Unlock limitless
                <br />
                possibilities with our
                <br />
                intelligent solutions
              </h2>
              <p className="section-text">
                This focus on leveraging advanced technology like AI,
                automation, and data-driven insights helps businesses overcome
                challenges and achieve unprecedented growth. AI algorithms
                analyze your needs automatically and tailor responses based on
                user behavior to create better customer experiences.
              </p>
              <div className="watermark">Robok</div>
            </article>

            <div className="about-side">
              <article className="panel promo-card">
                <h3>API integration to your business</h3>
                <p>
                  Application programming interface integration has become
                  essential for modern machines businesses.
                </p>
                <a className="primary-button solid" href="#services">
                  Explore More <span>-&gt;</span>
                </a>
                <div className="orb-card-shape" />
              </article>

              <article className="panel stat-card">
                <div>
                  <h3>Seamless Integration</h3>
                  <div className="stat-rule" />
                </div>
                <div className="stat-row">
                  <div className="stat-token" />
                  <strong>28K</strong>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="section-dark services-section">
        <div className="section-shell">
          <div className="section-heading">
            <div className="eyebrow blue">SERVICES</div>
            <h2 className="section-title">AI-optimized design for innovative futures</h2>
          </div>

          <div className="services-grid">
            <article className="service-visual">
              <div className="service-visual-disc">
                <div className="service-bot-core">AI</div>
              </div>
            </article>

            {services.map((service) => (
              <article
                key={service.title}
                className={`panel service-card ${service.accent}`}
              >
                <div className="service-icon">*</div>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                {service.title === "AI Community" && (
                  <div className="community-strip">
                    <div className="avatars">
                      <span />
                      <span />
                      <span />
                      <span className="plus">+</span>
                    </div>
                    <strong>Over 40M+ users</strong>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="process-section">
        <div className="section-shell">
          <div className="section-heading narrow">
            <div className="eyebrow">HOW IT WORKS</div>
            <h2 className="section-title left">Crafting smarter AI through our process</h2>
          </div>

          <div className="process-board">
            {processSteps.map((step) => (
              <article key={step.number} className="process-card">
                <span className="process-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-dark projects-section">
        <div className="section-shell projects-grid">
          <div className="projects-copy">
            <div className="eyebrow blue">LATEST PROJECTS</div>
            <h2 className="section-title left">
              Best projects
              <br />
              for intelligent
            </h2>
            <div className="metric-box">2,650+</div>
            <p className="metric-text">
              Finished creative projects successfully using AI support
            </p>
          </div>

          <div className="project-stack">
            <article className="panel project-card">
              <div className="project-art" />
              <div className="project-content">
                <h3>Advanced predictive maintenance for tech-driven AI machinery</h3>
                <a href="#blog">EXPLORE MORE -&gt;</a>
                <div className="tag-row">
                  <span>Artificial</span>
                  <span>Technology</span>
                  <span>Machine</span>
                </div>
              </div>
              <div className="project-orb" />
            </article>
          </div>
        </div>
      </section>

      <section className="section-dark team-section">
        <div className="section-shell">
          <div className="section-heading">
            <div className="eyebrow blue">AI DEVELOPER</div>
            <h2 className="section-title">Meet our talent for intelligent solutions</h2>
          </div>

          <div className="team-grid">
            {team.map((member, index) => (
              <article key={member.name} className={`team-card team-tone-${index + 1}`}>
                <div className="team-photo">
                  <span className="team-plus">+</span>
                </div>
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonial-section">
        <div className="section-shell testimonial-grid">
          <div className="testimonial-art">
            <div className="testimonial-face" />
          </div>
          <div className="testimonial-copy">
            <div className="eyebrow blue">TESTIMONIALS</div>
            <h2 className="section-title left">What People Say</h2>
            <div className="quote-box">&quot;</div>
            <h3>Michel Dark</h3>
            <div className="stars">*****</div>
            <p>
              Targeting consultation discover apartments. Indulgence under
              fully death is wrote causes maintaing way spite. Plan upon yet
              way get coldest spot its week. Almost do am or limits hearts
              resolve parties the regular intention.
            </p>
            <div className="testimonial-nav">
              <button type="button">&lt;</button>
              <div className="testimonial-line" />
              <button type="button">&gt;</button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-dark faq-section">
        <div className="section-shell faq-grid">
          <div className="faq-copy">
            <div className="eyebrow blue">QUESTION & ANSWER</div>
            <h2 className="section-title left">
              AI queries? expert
              <br />
              responses await
            </h2>
            <a className="primary-button light" href="#blog">
              All Questions <span>-&gt;</span>
            </a>
            <div className="" />
          </div>

          <div className="faq-list">
            {faqs.map((faq) => (
              <article key={faq.question} className={`faq-item ${faq.open ? "open" : ""}`}>
                <div className="faq-head">
                  <h3>{faq.question}</h3>
                  <span>{faq.open ? "-" : "+"}</span>
                </div>
                {faq.open && <p>{faq.answer}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="blog" className="section-dark blog-section">
        <div className="section-shell">
          <div className="section-heading">
            <div className="eyebrow blue">LATEST BLOG</div>
            <h2 className="section-title">News & Update</h2>
          </div>

          <div className="blog-list">
            {posts.map((post, index) => (
              <article key={post.title} className="blog-card">
                <div className={`blog-thumb blog-thumb-${index + 1}`} />
                <div className="blog-content">
                  <div className="blog-meta">
                    <span className="blog-badge">{post.category}</span>
                    <span>{post.date}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <a href="#footer">EXPLORE MORE -&gt;</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer id="footer" className="footer-section">
        <div className="section-shell footer-grid">
          <div className="footer-contact">
            <h3>Contact</h3>
            <p>128 Kuaram old Road, parkvenue, Greater London, NW18JR Puran, United Kingdom</p>
            <div>
              <span>Phone Number</span>
              <strong>+012-3455700</strong>
            </div>
            <div>
              <span>Email</span>
              <strong>info@robok.com</strong>
            </div>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title} className="footer-column">
              <h3>{column.title}</h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="/">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="section-shell footer-bottom">
          <div className="footer-brand">ROBOK</div>
          <div className="footer-socials">
            <a href="/">f</a>
            <a href="/">x</a>
            <a href="/">ig</a>
            <a href="/">in</a>
          </div>
        </div>

        <div className="section-shell footer-legal">
          <span>(c) validthemes 2025. All Rights Reserved</span>
          <div>
            <a href="/">Terms</a>
            <a href="/">Privacy</a>
            <a href="/">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
