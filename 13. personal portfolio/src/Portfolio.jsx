import React, { useState } from 'react';
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Asterisk, Code2,
  Dribbble, Github, Linkedin, Menu, MoveUpRight, Palette, Sparkles, X,
} from 'lucide-react';

const projects = [
  {
    id: 'morrow',
    name: 'Morrow',
    type: 'Brand + Digital',
    year: '2025',
    category: 'Branding',
    description: 'A new kind of daily ritual for people who want to feel a little more like themselves.',
    image: 'photo-1490481651871-ab68de25d43d',
    className: 'project-morrow',
    number: '01',
  },
  {
    id: 'fieldnotes',
    name: 'Fieldnotes',
    type: 'Product design',
    year: '2024',
    category: 'Product',
    description: 'Making the great outdoors feel a little more accessible, one trail at a time.',
    image: 'photo-1472396961693-142e6e269027',
    className: 'project-fieldnotes',
    number: '02',
  },
  {
    id: 'common',
    name: 'Common Ground',
    type: 'Web experience',
    year: '2024',
    category: 'Web',
    description: 'A warmer, more human way to discover the makers behind the things we love.',
    image: 'photo-1441986300917-64674bd600d8',
    className: 'project-common',
    number: '03',
  },
];

const filters = ['All work', 'Branding', 'Product', 'Web'];

function Portfolio() {
  const [filter, setFilter] = useState('All work');
  const [menuOpen, setMenuOpen] = useState(false);
  const visibleProjects = filter === 'All work'
    ? projects
    : projects.filter((project) => project.category === filter);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="portfolio">
      <header className="topbar">
        <a className="monogram" href="#home" aria-label="Alex Morgan, home">am<span>.</span></a>
        <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <a href="#work" onClick={closeMenu}>Selected work <span>03</span></a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#experience" onClick={closeMenu}>Experience</a>
        </nav>
        <a className="nav-contact" href="mailto:hello@alexmorgan.design">Let’s talk <ArrowUpRight size={15} /></a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-topline"><span>INDEPENDENT DESIGNER & DEVELOPER</span><span>BASED IN BROOKLYN, NY&nbsp; ↗</span></div>
          <div className="hero-content">
            <div className="hero-title-wrap">
              <span className="hero-hello"><Asterisk size={18} /> GOOD TO HAVE YOU HERE</span>
              <h1>Making the<br />internet feel<br /><em>a little more</em><br /><span className="hero-human">human<span className="hero-period">.</span></span></h1>
              <span className="hero-sticker"><Sparkles size={17} /> NICE TO MEET YOU</span>
            </div>
            <div className="hero-side">
              <div className="hero-portrait">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85" alt="Portrait of Alex Morgan" />
                <span className="portrait-caption">ALEX, ON A GOOD HAIR DAY</span>
                <span className="portrait-star"><Asterisk size={24} /></span>
              </div>
              <p className="hero-intro">I’m Alex — a digital designer and front-end developer who turns complex ideas into clear, useful experiences.</p>
              <a className="hero-work-link" href="#work"><span>Have a look around</span><ArrowDownRight size={17} /></a>
            </div>
          </div>
          <div className="hero-bottomline"><span>DESIGN WITH A POINT OF VIEW</span><span>SCROLL A LITTLE <ArrowDown size={13} /></span><span>AVAILABLE FOR SELECT PROJECTS</span></div>
        </section>

        <section className="work-section section-pad" id="work">
          <div className="section-topline"><span className="section-index">01 / A FEW GOOD PROJECTS</span><span>SELECTED WORK&nbsp; · &nbsp;2023—25</span></div>
          <div className="work-heading"><h2>Some things<br />I’ve <em>put out there.</em></h2><p>A small collection of collaborations, experiments, and ideas made real with good people.</p></div>
          <div className="work-filters" role="group" aria-label="Filter projects">
            {filters.map((item) => <button key={item} className={filter === item ? 'filter-button chosen' : 'filter-button'} onClick={() => setFilter(item)}>{item}{item === 'All work' && <span>03</span>}</button>)}
          </div>
          <div className="project-grid">
            {visibleProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
          <div className="work-footnote"><span>MORE IN THE WORKS, ALWAYS</span><span className="footnote-line" /><span>THE GOOD STUFF TAKES TIME&nbsp; ✳</span></div>
        </section>

        <section className="about-section" id="about">
          <div className="section-pad about-inner">
            <div className="section-topline"><span className="section-index">02 / A BIT ABOUT ME</span><span>THE PERSON BEHIND THE PIXELS</span></div>
            <div className="about-grid">
              <div className="about-heading"><span className="about-doodle"><Asterisk size={21} /></span><h2>Curious by<br />nature. <em>Kind by</em><br /><em>design.</em></h2></div>
              <div className="about-copy">
                <p className="about-lead">I believe the best digital experiences don’t just work well — they make you feel something, too.</p>
                <p>I’m an independent designer and developer partnering with thoughtful people to make the internet more useful, more inclusive, and more human. I move between strategy, design, and code, bringing a little curiosity to every part of the process.</p>
                <p>When I’m not moving pixels, you’ll find me collecting cookbooks, taking the long way home, or trying to keep one very dramatic houseplant alive.</p>
                <a className="inline-link" href="mailto:hello@alexmorgan.design">A little more about me <ArrowUpRight size={15} /></a>
              </div>
            </div>
            <div className="principles">
              <div><span>01</span><strong>Make it matter</strong><p>Thoughtful work starts with asking better questions.</p></div>
              <div><span>02</span><strong>Keep it human</strong><p>Good design makes room for real people and real life.</p></div>
              <div><span>03</span><strong>Stay curious</strong><p>The best ideas often begin a little outside the brief.</p></div>
            </div>
          </div>
        </section>

        <section className="experience-section section-pad" id="experience">
          <div className="section-topline"><span className="section-index">03 / THE SHORT VERSION</span><span>THINGS I DO, PLACES I’VE BEEN</span></div>
          <div className="experience-grid">
            <div><h2>A little<br />experience, a lot<br /><em>of curiosity.</em></h2><p className="experience-intro">The path so far — always learning, usually making something.</p></div>
            <div className="experience-details">
              <div className="experience-row"><span className="experience-years">2022 — NOW</span><div><h3>Independent designer & developer</h3><p>Working with kind people on useful things. Brand, product, web, and the glue in between.</p></div><span className="experience-place">BROOKLYN, NY</span></div>
              <div className="experience-row"><span className="experience-years">2020 — 2022</span><div><h3>Product designer <span>·</span> Goodside Studio</h3><p>Led product design for early-stage teams finding their voice and their users.</p></div><span className="experience-place">NEW YORK, NY</span></div>
              <div className="experience-row"><span className="experience-years">2016 — 2020</span><div><h3>BFA, Communication Design</h3><p>Learning to notice things, make things, and ask “what if?”</p></div><span className="experience-place">RISD</span></div>
              <div className="skills-block"><span className="skills-label">A FEW TOOLS OF THE TRADE</span><div className="skills-list"><span><Palette size={14} /> Visual design</span><span><Code2 size={14} /> React & front-end</span><span><Sparkles size={14} /> Prototyping</span><span><ArrowRight size={14} /> Creative direction</span></div></div>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-orbit orbit-one" /><div className="contact-orbit orbit-two" />
          <div className="contact-content"><span className="contact-kicker"><Asterisk size={16} /> GOT A GOOD ONE?</span><h2>Let’s make<br /><em>something</em><br />matter.</h2><a className="contact-button" href="mailto:hello@alexmorgan.design">Tell me what you’re thinking <ArrowUpRight size={17} /></a><p>Currently booking select projects for summer 2025.</p></div>
          <span className="contact-aside">GOOD WORK STARTS WITH A GOOD CONVERSATION</span>
        </section>
      </main>

      <footer className="footer">
        <a className="monogram" href="#home">am<span>.</span></a><span>MADE WITH CARE & A LITTLE TOO MUCH COFFEE</span>
        <div className="socials"><a href="https://www.linkedin.com/" aria-label="LinkedIn"><Linkedin size={16} /></a><a href="https://github.com/" aria-label="GitHub"><Github size={16} /></a><a href="https://dribbble.com/" aria-label="Dribbble"><Dribbble size={16} /></a></div>
        <span>© 2025 ALEX MORGAN</span><a className="back-top" href="#home">BACK TO TOP <ArrowUpRight size={13} /></a>
      </footer>
    </div>
  );
}

function ProjectCard({ project }) {
  return <article className={`project-card ${project.className}`}>
    <a className="project-visual" href={`#${project.id}`} aria-label={`View ${project.name} project`}>
      <img src={`https://images.unsplash.com/${project.image}?auto=format&fit=crop&w=1200&q=85`} alt={`${project.name} project`} loading="lazy" />
      <span className="project-number">{project.number} / 03</span>
      <span className="project-arrow"><MoveUpRight size={19} /></span>
      <span className="project-image-word">{project.name}</span>
    </a>
    <div className="project-info"><div><h3>{project.name}</h3><span>{project.type}</span></div><span>{project.year}</span></div>
    <p className="project-description">{project.description}</p>
  </article>;
}

export default Portfolio;
