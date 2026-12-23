(function(){
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // header state + mobile menu
  var header = document.querySelector(".site-header");
  function onScroll(){ if (header) header.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function(){
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      menuBtn.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach(function(a){
      a.addEventListener("click", function(){ menuBtn.setAttribute("aria-expanded","false"); mobileNav.hidden = true; });
    });
  }

  // smooth anchor scrolling
  var lenis = null;
  if (!reduce && typeof window.Lenis !== "undefined" && hasGsap) {
    lenis = new Lenis({ lerp: 0.08, syncTouch: false });
    if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener("click", function(e){
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = -(header ? header.offsetHeight : 0) - 8;
      if (lenis) lenis.scrollTo(target, { offset: offset, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", id);
    });
  });

  // motion
  if (!reduce && hasGsap) {
    document.documentElement.classList.add("js-motion");
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    // hero intro
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero-title .line > span", { yPercent: 110, duration: 1.3, stagger: 0.14, delay: 0.15 })
      .from(".reveal-hero", { y: 22, opacity: 0, duration: 1, stagger: 0.12 }, "-=0.8")
      .from(".hero-mark", { opacity: 0, scale: 0.94, duration: 1.8 }, "-=1.4")
      .from(".hero-lines .lines-a path", { strokeDasharray: 2400, strokeDashoffset: 2400, duration: 2.4, stagger: 0.15, ease: "power2.inOut" }, 0.2);

    if (window.ScrollTrigger) {
      // hero parallax
      gsap.to(".hero-mark", { yPercent: 18, rotate: 4, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-lines", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-inner", { yPercent: -8, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".lines-b", { rotate: 6, transformOrigin: "75% 42%", ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      // reveals, grouped by section for a gentle stagger
      document.querySelectorAll(".section").forEach(function(sec){
        var items = sec.querySelectorAll(".reveal");
        if (!items.length) return;
        gsap.to(items, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.12,
          scrollTrigger: { trigger: sec, start: "top 78%", once: true } });
      });

      // gold band wipe
      gsap.to(".band-fill", { scaleX: 1, duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".band", start: "top 90%", once: true } });

      // approach dots light up as steps pass
      document.querySelectorAll(".step").forEach(function(step){
        ScrollTrigger.create({ trigger: step, start: "top 70%", onEnter: function(){ var d = step.querySelector(".step-dot"); if (d) { d.style.background = "#C9A96E"; } } });
      });

      // active nav link
      ["philosophy","services","approach","leadership","contact"].forEach(function(id){
        var link = document.querySelector('.nav a[href="#' + id + '"]');
        if (!link) return;
        ScrollTrigger.create({ trigger: "#" + id, start: "top 45%", end: "bottom 45%",
          onToggle: function(self){ link.classList.toggle("active", self.isActive); } });
      });
    }
  }

  // demo form
  var form = document.querySelector('form[data-handler="demo"]');
  if (form) {
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var name = form.querySelector("#f-name"), email = form.querySelector("#f-email");
      if (!name.value.trim() || !email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        if (status) status.textContent = "Please enter your name and a valid email.";
        return;
      }
      if (status) status.textContent = "Thank you. This is a demo form, so nothing was sent.";
      form.reset();
    });
  }
})();
