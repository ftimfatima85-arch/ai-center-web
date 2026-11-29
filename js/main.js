/**
 * Arkaan AI Center – Main Application Script (v=7)
 * Auto-Swiping Carousel & Smooth Interactions inspired by http://arkaan.so/
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initMobileDrawer();
  initHeroSlider();
  initNewsCarousel();
  initImpactCounters();
  initArticlePage();
  initNewsGridPage();
  initAdminPanel();
});

/* --------------------------------------------------------------------------
   NAVBAR & SCROLL BEHAVIOR
-------------------------------------------------------------------------- */
function initNavbar() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 30) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });
}

/* --------------------------------------------------------------------------
   MOBILE NAV DRAWER
-------------------------------------------------------------------------- */
function initMobileDrawer() {
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileBackdrop = document.getElementById("mobileBackdrop");

  if (!hamburgerBtn || !mobileDrawer || !mobileBackdrop) return;

  function openDrawer() {
    mobileDrawer.classList.add("open");
    mobileBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    mobileDrawer.classList.remove("open");
    mobileBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  hamburgerBtn.addEventListener("click", openDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeDrawer);
  mobileBackdrop.addEventListener("click", closeDrawer);

  const drawerLinks = mobileDrawer.querySelectorAll("a");
  drawerLinks.forEach(link => {
    link.addEventListener("click", closeDrawer);
  });
}

/* --------------------------------------------------------------------------
   HERO SLIDER WITH AUTO-SWIPE & MOTION PAUSE
-------------------------------------------------------------------------- */
function initHeroSlider() {
  const dots = document.querySelectorAll(".hero-dot");
  const pauseBtn = document.getElementById("heroPauseBtn");
  if (!dots.length) return;

  let currentSlide = 0;
  let isPaused = false;
  let slideInterval = null;

  function setActiveSlide(index) {
    currentSlide = index;
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === currentSlide);
    });
  }

  function nextSlide() {
    if (isPaused) return;
    const next = (currentSlide + 1) % dots.length;
    setActiveSlide(next);
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => {
      setActiveSlide(idx);
    });
  });

  slideInterval = setInterval(nextSlide, 5000);

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      isPaused = !isPaused;
      pauseBtn.innerHTML = isPaused
        ? '<i class="fa-solid fa-play"></i> Resume motion'
        : '<i class="fa-solid fa-pause"></i> Pause motion';
    });
  }
}

/* --------------------------------------------------------------------------
   LATEST FROM ARKAAN – AUTO-SWIPING NEWS CAROUSEL
-------------------------------------------------------------------------- */
function initNewsCarousel() {
  const track = document.getElementById("newsCarouselTrack");
  const prevBtn = document.getElementById("carouselPrevBtn");
  const nextBtn = document.getElementById("carouselNextBtn");
  const pauseBtn = document.getElementById("carouselPauseBtn");
  if (!track) return;

  const articles = typeof getNews === "function" ? getNews() : [];
  if (articles.length === 0) return;

  // Render cards with direct click navigation to story
  track.innerHTML = articles.map(item => `
    <article class="news-card" onclick="window.location.href='news-article.html?id=${item.id}'" role="button" tabindex="0">
      <div class="news-card-img">
        <img src="${item.image}" alt="${item.title}" onerror="this.src='images/arkaan_hero_bg.jpg'">
        <span class="news-category-badge" style="background:${item.categoryColor || '#00A3E0'}">${item.category}</span>
      </div>
      <div class="news-card-body">
        <h3 class="news-card-title">
          <a href="news-article.html?id=${item.id}" onclick="event.stopPropagation();">${item.title}</a>
        </h3>
        <p class="news-card-desc">${item.excerpt}</p>
        <div class="news-card-footer">
          <span class="news-card-date">${item.date}</span>
          <span class="read-story-link">
            Read story <i class="fa-solid fa-arrow-right"></i>
          </span>
        </div>
      </div>
    </article>
  `).join("");

  let currentIndex = 0;
  let isAutoPlay = true;
  let carouselInterval = null;

  function getCardsPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function getMaxIndex() {
    const cardsPerView = getCardsPerView();
    return Math.max(0, articles.length - cardsPerView);
  }

  function updateCarousel() {
    const card = track.querySelector(".news-card");
    if (!card) return;
    const cardWidth = card.offsetWidth;
    const gap = 26;
    const offset = currentIndex * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;
  }

  function moveNext() {
    const maxIndex = getMaxIndex();
    if (currentIndex >= maxIndex) {
      currentIndex = 0;
    } else {
      currentIndex++;
    }
    updateCarousel();
  }

  function movePrev() {
    const maxIndex = getMaxIndex();
    if (currentIndex <= 0) {
      currentIndex = maxIndex;
    } else {
      currentIndex--;
    }
    updateCarousel();
  }

  if (nextBtn) nextBtn.addEventListener("click", (e) => { e.stopPropagation(); moveNext(); });
  if (prevBtn) prevBtn.addEventListener("click", (e) => { e.stopPropagation(); movePrev(); });

  // Automatic swiping continuous animation
  function startAutoPlay() {
    if (carouselInterval) clearInterval(carouselInterval);
    carouselInterval = setInterval(() => {
      if (isAutoPlay) moveNext();
    }, 4000);
  }

  startAutoPlay();

  if (pauseBtn) {
    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      isAutoPlay = !isAutoPlay;
      pauseBtn.innerHTML = isAutoPlay
        ? '<i class="fa-solid fa-pause"></i> Pause'
        : '<i class="fa-solid fa-play"></i> Play';
    });
  }

  // Pause on hover, resume on mouse leave
  const viewport = document.querySelector(".news-carousel-viewport");
  if (viewport) {
    viewport.addEventListener("mouseenter", () => { isAutoPlay = false; });
    viewport.addEventListener("mouseleave", () => { 
      if (pauseBtn && !pauseBtn.innerHTML.includes("Play")) {
        isAutoPlay = true; 
      }
    });
  }

  
  // Mobile touch swiping support
  let touchStartX = 0;
  let touchEndX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 40) {
      moveNext();
    } else if (touchEndX - touchStartX > 40) {
      movePrev();
    }
  }, { passive: true });


  // Mouse-drag swipe support (desktop)
  let isDragging = false;
  let dragStartX = 0;
  let dragDelta  = 0;
  track.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragDelta  = 0;
    track.style.cursor = 'grabbing';
    isAutoPlay = false;
  });
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    dragDelta = e.clientX - dragStartX;
    const card = track.querySelector('.news-card');
    const cardWidth = card ? card.offsetWidth + 26 : 0;
    track.style.transform = `translateX(${-(currentIndex * cardWidth) + dragDelta}px)`;
  });
  document.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    track.style.cursor = 'grab';
    if (dragDelta < -50) moveNext();
    else if (dragDelta > 50) movePrev();
    else updateCarousel();
    isAutoPlay = true;
  });
  track.style.cursor = 'grab';
  track.addEventListener('dragstart', e => e.preventDefault());

  window.addEventListener("resize", updateCarousel);
}

/* --------------------------------------------------------------------------
   ANIMATED IMPACT COUNTERS
-------------------------------------------------------------------------- */
function initImpactCounters() {
  const counterElements = document.querySelectorAll(".counter-val");
  if (!counterElements.length) return;

  let animated = false;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counterElements.forEach(counter => {
          const target = parseInt(counter.getAttribute("data-target"), 10);
          const duration = 1600;
          const stepTime = 20;
          const steps = duration / stepTime;
          const increment = target / steps;
          let current = 0;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.textContent = target;
              clearInterval(timer);
            } else {
              counter.textContent = Math.floor(current);
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.querySelector(".stats-banner");
  if (statsSection) observer.observe(statsSection);
}

/* --------------------------------------------------------------------------
   DEDICATED ARTICLE PAGE
-------------------------------------------------------------------------- */
function initArticlePage() {
  const articleContainer = document.getElementById("articleDetailContainer");
  if (!articleContainer) return;

  const urlParams = new URLSearchParams(window.location.search);
  const articleId = urlParams.get("id") || "1";

  const article = typeof getArticleById === "function" ? getArticleById(articleId) : null;

  if (!article) {
    articleContainer.innerHTML = `
      <div style="text-align:center; padding: 100px 20px;">
        <h2>Article Not Found</h2>
        <p style="color:#64748B; margin: 16px 0 24px;">The story you are looking for does not exist or has been moved.</p>
        <a href="news.html" class="btn btn-baby-blue">Back to News & Updates</a>
      </div>
    `;
    return;
  }

  document.title = `${article.title} – Arkaan AI Center`;

  articleContainer.innerHTML = `
    <div class="article-header">
      <span class="news-category-badge" style="position:static; display:inline-block; margin-bottom:16px; background:${article.categoryColor || '#00A3E0'}">${article.category}</span>
      <h1 class="article-title" style="font-family:var(--font-heading); color:var(--navy); font-size:clamp(1.8rem, 3.8vw, 2.6rem); margin-bottom:18px;">${article.title}</h1>
      <div class="article-meta" style="color:var(--muted-text); font-size:0.9rem; margin-bottom:28px;">
        <span><i class="fa-regular fa-calendar"></i> ${article.date}</span> &nbsp;•&nbsp;
        <span><i class="fa-regular fa-clock"></i> ${article.readTime || '4 min read'}</span> &nbsp;•&nbsp;
        <span><i class="fa-regular fa-user"></i> ${article.author || 'Arkaan Communications'}</span>
      </div>
    </div>

    <img src="${article.image}" alt="${article.title}" style="width:100%; max-height:480px; object-fit:cover; border-radius:18px; box-shadow:var(--shadow-md); margin-bottom:34px;" onerror="this.src='images/arkaan_hero_bg.jpg'">

    <div class="article-content" style="font-size:1.08rem; line-height:1.85; color:#334155; margin-bottom:40px;">
      ${article.content}
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #E2E8F0; padding-top:24px; flex-wrap:wrap; gap:16px;">
      <a href="news.html" class="btn btn-baby-blue btn-sm"><i class="fa-solid fa-arrow-left"></i> All News & Insights</a>
      <div style="display:flex; align-items:center; gap:12px;">
        <span style="font-weight:600; font-size:0.9rem;">Share story:</span>
        <a href="https://wa.me/?text=${encodeURIComponent(article.title + ' ' + window.location.href)}" target="_blank" class="social-icon-btn whatsapp"><i class="fa-brands fa-whatsapp"></i></a>
        <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}" target="_blank" class="social-icon-btn facebook"><i class="fa-brands fa-facebook-f"></i></a>
        <a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}" target="_blank" class="social-icon-btn linkedin"><i class="fa-brands fa-linkedin-in"></i></a>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   NEWS LISTING PAGE (news.html)
-------------------------------------------------------------------------- */
function initNewsGridPage() {
  const gridContainer = document.getElementById("allNewsGrid");
  const filterPills = document.querySelectorAll(".news-filter-pill");
  if (!gridContainer) return;

  const allArticles = typeof getNews === "function" ? getNews() : [];

  function renderFiltered(category = "All") {
    const filtered = category === "All"
      ? allArticles
      : allArticles.filter(item => item.category.toLowerCase().includes(category.toLowerCase()));

    gridContainer.innerHTML = filtered.map(item => `
      <article class="news-card" onclick="window.location.href='news-article.html?id=${item.id}'">
        <div class="news-card-img">
          <img src="${item.image}" alt="${item.title}" onerror="this.src='images/arkaan_hero_bg.jpg'">
          <span class="news-category-badge" style="background:${item.categoryColor || '#00A3E0'}">${item.category}</span>
        </div>
        <div class="news-card-body">
          <h3 class="news-card-title"><a href="news-article.html?id=${item.id}">${item.title}</a></h3>
          <p class="news-card-desc">${item.excerpt}</p>
          <div class="news-card-footer">
            <span class="news-card-date">${item.date}</span>
            <span class="read-story-link">Read story <i class="fa-solid fa-arrow-right"></i></span>
          </div>
        </div>
      </article>
    `).join("");
  }

  renderFiltered("All");

  filterPills.forEach(pill => {
    pill.addEventListener("click", () => {
      filterPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      const cat = pill.getAttribute("data-category");
      renderFiltered(cat);
    });
  });
}

/* --------------------------------------------------------------------------
   ADMIN PANEL (admin.html)
-------------------------------------------------------------------------- */
function initAdminPanel() {
  const loginSection = document.getElementById("adminLoginSection");
  const dashboardSection = document.getElementById("adminDashboardSection");
  const loginForm = document.getElementById("adminLoginForm");
  const loginError = document.getElementById("loginError");
  const newsTableBody = document.getElementById("adminNewsTableBody");
  const newsForm = document.getElementById("newsArticleForm");

  if (!dashboardSection || !loginForm) return;

  if (sessionStorage.getItem("arkaan_admin_auth") === "true") {
    loginSection.style.display = "none";
    dashboardSection.style.display = "block";
    renderAdminTable();
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pass = document.getElementById("adminPassword").value;
    if (pass === "arkaan2026") {
      sessionStorage.setItem("arkaan_admin_auth", "true");
      loginSection.style.display = "none";
      dashboardSection.style.display = "block";
      renderAdminTable();
    } else {
      loginError.style.display = "block";
    }
  });

  function renderAdminTable() {
    if (!newsTableBody) return;
    const articles = typeof getNews === "function" ? getNews() : [];
    newsTableBody.innerHTML = articles.map(item => `
      <tr>
        <td><strong>#${item.id}</strong></td>
        <td>
          <div style="font-weight:600; color:var(--navy);">${item.title}</div>
        </td>
        <td><span class="news-category-badge" style="position:static; display:inline-block; background:${item.categoryColor || '#00A3E0'}">${item.category}</span></td>
        <td>${item.date}</td>
        <td>
          <button class="btn btn-sm btn-baby-blue" onclick="editNewsArticle(${item.id})"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-sm" style="background:#EF4444; color:#fff;" onclick="deleteNewsArticle(${item.id})"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>
    `).join("");
  }
}

/* --------------------------------------------------------------------------
   SERVICE CARD MODAL – click a card to see details inline
-------------------------------------------------------------------------- */
function initServiceCardModal() {
  // Service card data
  const serviceDetails = [
    {
      id: 'ai-strategy',
      icon: 'fa-chess-king',
      title: 'AI Strategy, Governance & Digital Transformation',
      fullDesc: `We work with government ministries and private institutions to design national AI strategies,
        establish regulatory frameworks for digital policy, and ensure ethical technology governance.
        Our advisory team delivers roadmaps, policy briefs, and change-management programs that align
        AI adoption with national development goals.`,
      highlights: ['National AI Policy Design', 'Digital Governance Frameworks', 'Ethical AI Audits', 'Institutional Change Management']
    },
    {
      id: 'ai-research',
      icon: 'fa-database',
      title: 'Applied AI Research, Data Systems & MERL',
      fullDesc: `We advance evidence-based decision-making through machine learning research, regional dataset
        collection, and robust performance analytics across development programs.
        Our MERL (Monitoring, Evaluation, Research & Learning) teams embed AI tools to track impact
        and drive data-driven programming.`,
      highlights: ['Machine Learning Research', 'Regional Dataset Collection', 'Performance Analytics', 'MERL Systems Integration']
    },
    {
      id: 'ai-implementation',
      icon: 'fa-layer-group',
      title: 'Intelligent Program Design & Implementation',
      fullDesc: `We co-design and deploy high-impact digital public infrastructure, enterprise automation
        platforms, and technology solutions built for the Horn of Africa context.
        From workflow digitization to AI-powered service delivery, we bridge concept and execution.`,
      highlights: ['Digital Public Infrastructure', 'Enterprise Automation', 'AI Service Delivery', 'Technology Solutions']
    },
    {
      id: 'ai-talent',
      icon: 'fa-users',
      title: 'Human Capital & AI Talent Acceleration',
      fullDesc: `We train students, university graduates, and professionals with world-class machine learning,
        cloud systems, and technical leadership skills. Our programs include bootcamps, certified courses,
        mentorship, and job-placement pipelines tailored to Somalia's growing tech economy.`,
      highlights: ['ML & Cloud Bootcamps', 'Certified AI Courses', 'Mentorship Programs', 'Job Placement Pipelines']
    },
    {
      id: 'ai-entrepreneurship',
      icon: 'fa-rocket',
      title: 'Youth Tech Skills, Startups & Entrepreneurship',
      fullDesc: `We empower young innovators, incubate student-led tech startups, and build sustainable
        career pathways in software and emerging technology. Our innovation hubs provide workspace,
        funding access, mentorship, and market-linkage support for the next generation of entrepreneurs.`,
      highlights: ['Tech Incubation', 'Startup Mentorship', 'Innovation Hubs', 'Funding Access Support']
    },
    {
      id: 'ai-enterprise',
      icon: 'fa-building',
      title: 'Enterprise Modernization & Private Sector AI',
      fullDesc: `We accelerate commercial business growth by integrating intelligent customer automation,
        data pipelines, and modern IT systems into existing enterprise operations.
        From CRM automation to AI-powered analytics dashboards, we deliver measurable ROI.`,
      highlights: ['Intelligent Automation', 'Data Pipelines', 'CRM & ERP Integration', 'AI Analytics Dashboards']
    },
    {
      id: 'ai-mega-projects',
      icon: 'fa-diagram-project',
      title: 'Digital Mega-Projects & Investment Development',
      fullDesc: `We design, structure, and deliver large-scale, complex digital initiatives and productive
        mega-projects that attract investment and catalyze national digital transformation.
        Our project management expertise spans feasibility, design, procurement, and delivery.`,
      highlights: ['Large-Scale Project Design', 'Investment Structuring', 'Feasibility Studies', 'Procurement & Delivery']
    }
  ];

  // Build modal HTML
  const modal = document.createElement('div');
  modal.id = 'serviceModal';
  modal.style.cssText = `
    display:none; position:fixed; inset:0; z-index:9000;
    background:rgba(11,37,74,0.72); backdrop-filter:blur(4px);
    align-items:center; justify-content:center; padding:20px;
  `;
  modal.innerHTML = `
    <div id="serviceModalBox" style="
      background:#fff; border-radius:20px; max-width:620px; width:100%;
      max-height:90vh; overflow-y:auto; position:relative;
      box-shadow:0 24px 64px rgba(11,37,74,0.32); animation:fadeInUp .3s ease;
    ">
      <button id="serviceModalClose" aria-label="Close" style="
        position:absolute; top:18px; right:18px; background:#F1F5F9;
        border:none; border-radius:50%; width:38px; height:38px; cursor:pointer;
        font-size:1.1rem; color:#334155; display:flex; align-items:center; justify-content:center;
      "><i class="fa-solid fa-xmark"></i></button>
      <div id="serviceModalContent" style="padding:40px 36px 36px;"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const closeBtn = document.getElementById('serviceModalClose');
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }

  function openModal(detail) {
    const content = document.getElementById('serviceModalContent');
    content.innerHTML = `
      <div style="display:flex; align-items:center; gap:14px; margin-bottom:22px;">
        <div style="width:52px; height:52px; border-radius:14px; background:#EFF6FF; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          <i class="fa-solid ${detail.icon}" style="color:#0B63CE; font-size:1.4rem;"></i>
        </div>
        <h2 style="font-family:var(--font-heading,Poppins,sans-serif); font-size:1.25rem; color:#0B254A; margin:0; line-height:1.3;">${detail.title}</h2>
      </div>
      <p style="color:#475569; font-size:1rem; line-height:1.75; margin-bottom:28px;">${detail.fullDesc}</p>
      <div style="background:#F8FAFC; border-radius:14px; padding:20px;">
        <h4 style="font-size:0.85rem; font-weight:700; color:#0B63CE; letter-spacing:.06em; text-transform:uppercase; margin:0 0 14px;">Key Services</h4>
        <ul style="list-style:none; padding:0; margin:0; display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          ${detail.highlights.map(h => `
            <li style="display:flex; align-items:center; gap:8px; color:#334155; font-size:0.93rem;">
              <i class="fa-solid fa-check-circle" style="color:#0B63CE; flex-shrink:0;"></i> ${h}
            </li>`).join('')}
        </ul>
      </div>
      <div style="margin-top:24px; display:flex; gap:12px; flex-wrap:wrap;">
        <a href="services.html#${detail.id}" class="btn btn-baby-blue" style="text-decoration:none; font-size:0.9rem;">
          <i class="fa-solid fa-arrow-right"></i> Full Details
        </a>
        <a href="contact.html" class="btn" style="background:#F1F5F9; color:#0B254A; text-decoration:none; font-size:0.9rem;">
          <i class="fa-solid fa-envelope"></i> Contact Us
        </a>
      </div>
    `;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  // Attach to service cards
  const cards = document.querySelectorAll('.service-split-card');
  cards.forEach((card, idx) => {
    const detail = serviceDetails[idx];
    if (!detail) return;
    // Override the onclick to show modal instead of navigating
    card.setAttribute('onclick', '');
    card.addEventListener('click', (e) => {
      // Allow "Learn more" links to still navigate
      if (e.target.closest('.service-learn-btn')) return;
      openModal(detail);
    });
    card.style.cursor = 'pointer';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initServiceCardModal();
});
