import React, { useState, useEffect } from 'react';
import { motion, useScroll, useMotionValueEvent, useTransform, useSpring } from 'framer-motion';
import AttendanceChart from '../components/AttendanceChart';
import EfficiencyChart from '../components/EfficiencyChart';
import AnimatedCounter from '../components/AnimatedCounter';
import MunicipalGisMap from '../components/MunicipalGisMap';
import FieldBeatMap, { type FieldWorker } from '../components/FieldBeatMap';
import landVid from '../assets/Land_vid_01.mp4';

const Landing: React.FC = () => {
  const { scrollY } = useScroll();
  const { scrollYProgress } = useScroll();
  const rawProgressHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const progressHeight = useSpring(rawProgressHeight, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const [isNavVisible, setIsNavVisible] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [attendanceInView, setAttendanceInView] = useState(false);
  const [efficiencyInView, setEfficiencyInView] = useState(false);

  // Section 3 GIS Layer State
  const [activeGisLayers, setActiveGisLayers] = useState({
    sensors: true,
    citizenReports: true,
    loadersRoute: true
  });

  // Section 4 Worker Selection State
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [, setSelectedWorker] = useState<FieldWorker | null>(null);

  const handleGisLayerToggle = (layer: 'sensors' | 'citizenReports' | 'loadersRoute') => {
    setActiveGisLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  // Sticky Navbar Scroll Trigger Calibration:
  // The sticky navbar must only animate into the viewport exactly after
  // the user profile icon (located inside the welcome message) completely scrolls out of the vertical view.
  useMotionValueEvent(scrollY, "change", () => {
    const profileIcon = document.getElementById('user-profile-icon');
    if (profileIcon) {
      const rect = profileIcon.getBoundingClientRect();
      // Exactly after the user profile icon completely scrolls out of vertical view:
      if (rect.bottom <= 0) {
        setIsNavVisible(true);
      } else {
        setIsNavVisible(false);
      }
    } else {
      const exclusiveNav = document.getElementById('section1-exclusive-nav');
      if (exclusiveNav) {
        const rect = exclusiveNav.getBoundingClientRect();
        if (rect.bottom <= 0) {
          setIsNavVisible(true);
        } else {
          setIsNavVisible(false);
        }
      }
    }
  });

  useEffect(() => {
    const sections = document.querySelectorAll('section[id^="section-"]');
    const milestoneItems = document.querySelectorAll('.milestone-item');
    const sectionIds = ['section-about', 'section-attendance', 'section-pileups', 'section-activity', 'section-efficiency'];

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.3
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const currentId = entry.target.id;
          const currentIndex = sectionIds.indexOf(currentId);

          if (currentIndex !== -1) {
            milestoneItems.forEach((item, idx) => {
              const label = item.querySelector('.milestone-label');
              const dot = item.querySelector('.milestone-dot');
              const innerDot = dot?.querySelector('span');

              if (!label || !dot || !innerDot) return;

              if (idx === currentIndex) {
                label.className = 'milestone-label px-3.5 py-1 rounded-full text-xs font-bold text-[#A03C00] bg-white/95 shadow-md border-2 border-[#A03C00] transition-all duration-200 scale-105 opacity-100';
                dot.className = 'milestone-dot w-6 h-6 rounded-full bg-[#A03C00] border-2 border-white flex items-center justify-center transition-all duration-200 shadow pulse-ring scale-110';
                innerDot.className = 'w-2.5 h-2.5 rounded-full bg-white opacity-100 transition-opacity';
              } else if (idx < currentIndex) {
                label.className = 'milestone-label px-3 py-1 rounded-full text-xs font-semibold text-neutral-500 opacity-35 bg-white/85 shadow-sm border border-[rgba(139,114,103,0.2)] transition-all duration-200';
                dot.className = 'milestone-dot w-6 h-6 rounded-full bg-[#A03C00] border-2 border-white flex items-center justify-center transition-all duration-200 shadow';
                innerDot.className = 'w-2 h-2 rounded-full bg-white opacity-100 transition-opacity';
              } else {
                label.className = 'milestone-label px-3 py-1 rounded-full text-xs font-semibold text-neutral-500 opacity-35 bg-white/85 shadow-sm border border-[rgba(139,114,103,0.2)] transition-all duration-200';
                dot.className = 'milestone-dot w-6 h-6 rounded-full bg-white border-2 border-[#8B7268] flex items-center justify-center transition-all duration-200 shadow';
                innerDot.className = 'w-2.5 h-2.5 rounded-full bg-[#A03C00] opacity-0 transition-opacity';
              }
            });
          }

          // Persistent viewport intersection triggers for Section 2 (Attendance) and Section 5 (Efficiency)
          if (currentId === 'section-attendance') {
            setAttendanceInView(true);
          }
          if (currentId === 'section-efficiency') {
            setEfficiencyInView(true);
          }
        } else {
          // Reset viewport intersection states when leaving the viewport so animations re-trigger on subsequent scrolls
          const currentId = entry.target.id;
          if (currentId === 'section-attendance') {
            setAttendanceInView(false);
          }
          if (currentId === 'section-efficiency') {
            setEfficiencyInView(false);
          }
        }
      });
    }, observerOptions);

    sections.forEach(section => sectionObserver.observe(section));

    return () => {
      sections.forEach(section => sectionObserver.unobserve(section));
    };
  }, []);

  return (
    <div className="bg-[#F1F0EA] text-[#212429] antialiased selection:bg-[#A03C00] selection:text-white overflow-x-hidden relative">
      {/* BEGIN: UniversalScrollGuide */}
      {/* Fixed vertical milestone indicator with dynamic high-contrast & traversed trail lighting */}
      <aside aria-label="Section Navigation" className="fixed z-50 flex items-center pointer-events-auto" data-purpose="progress-tracker" id="universal-scroll-guide" style={{ right: "max(2vw, 36px)", top: "22vh", height: "56vh" }}>
        <div className="relative h-full flex flex-col justify-between items-end">
          {/* Straight vertical track line */}
          <div className="absolute right-[11px] top-0 bottom-0 w-[3px] rounded-full" style={{ background: "rgba(139, 114, 103, 0.32)" }}></div>
          {/* Active fill line dynamically animated via JS */}
          <motion.div className="absolute right-[11px] top-0 w-[3px] bg-[#A03C00] rounded-full" id="scroll-progress-fill" style={{ height: progressHeight }}></motion.div>
          {/* Milestone 1: About Us */}
          <a className="milestone-item group flex items-center gap-3 relative z-10 text-right cursor-pointer" href="#section-about" data-target="section-about" >
            <span className="milestone-label px-3.5 py-1 rounded-full text-xs font-bold text-[#A03C00] bg-white/95 shadow-md border border-[#A03C00] transition-all duration-200">About Us</span>
            <span className="milestone-dot w-6 h-6 rounded-full bg-[#A03C00] border-2 border-white flex items-center justify-center transition-all duration-200 shadow pulse-ring">
              <span className="w-2.5 h-2.5 rounded-full bg-white opacity-100 transition-opacity"></span>
            </span>
          </a>
          {/* Milestone 2: Attendance */}
          <a className="milestone-item group flex items-center gap-3 relative z-10 text-right cursor-pointer" href="#section-attendance" data-target="section-attendance" >
            <span className="milestone-label px-3 py-1 rounded-full text-xs font-semibold text-neutral-500 opacity-35 bg-white/90 shadow-sm border border-[rgba(139,114,103,0.2)] transition-all duration-200">Attendance</span>
            <span className="milestone-dot w-6 h-6 rounded-full bg-white border-2 border-[#8B7268] flex items-center justify-center transition-all duration-200 shadow">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A03C00] opacity-0 transition-opacity"></span>
            </span>
          </a>
          {/* Milestone 3: Pile Ups */}
          <a className="milestone-item group flex items-center gap-3 relative z-10 text-right cursor-pointer" href="#section-pileups" data-target="section-pileups" >
            <span className="milestone-label px-3 py-1 rounded-full text-xs font-semibold text-neutral-500 opacity-35 bg-white/90 shadow-sm border border-[rgba(139,114,103,0.2)] transition-all duration-200">Pile Ups</span>
            <span className="milestone-dot w-6 h-6 rounded-full bg-white border-2 border-[#8B7268] flex items-center justify-center transition-all duration-200 shadow">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A03C00] opacity-0 transition-opacity"></span>
            </span>
          </a>
          {/* Milestone 4: PH Worker's Activity */}
          <a className="milestone-item group flex items-center gap-3 relative z-10 text-right cursor-pointer" href="#section-activity" data-target="section-activity" >
            <span className="milestone-label px-3 py-1 rounded-full text-xs font-semibold text-neutral-500 opacity-35 bg-white/90 shadow-sm border border-[rgba(139,114,103,0.2)] transition-all duration-200">PH Worker's Activity</span>
            <span className="milestone-dot w-6 h-6 rounded-full bg-white border-2 border-[#8B7268] flex items-center justify-center transition-all duration-200 shadow">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A03C00] opacity-0 transition-opacity"></span>
            </span>
          </a>
          {/* Milestone 5: Centre's Efficiency */}
          <a className="milestone-item group flex items-center gap-3 relative z-10 text-right cursor-pointer" href="#section-efficiency" data-target="section-efficiency" >
            <span className="milestone-label px-3 py-1 rounded-full text-xs font-semibold text-neutral-500 opacity-35 bg-white/90 shadow-sm border border-[rgba(139,114,103,0.2)] transition-all duration-200">Centre's Efficiency</span>
            <span className="milestone-dot w-6 h-6 rounded-full bg-white border-2 border-[#8B7268] flex items-center justify-center transition-all duration-200 shadow">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A03C00] opacity-0 transition-opacity"></span>
            </span>
          </a>
        </div>
      </aside>
      {/* END: UniversalScrollGuide */}

      {/* BEGIN: UniversalStickyNavbar (1920x1080 Grid Architecture) */}
      {/* Full-width w-full px-10 h-[10vh] min-h-[72px] flex items-center justify-between, with center nav evenly distributed across 1920px */}
      <motion.nav
        initial="hidden"
        animate={isNavVisible ? "visible" : "hidden"}
        variants={{
          hidden: { y: "-100%", opacity: 0 },
          visible: { y: "0%", opacity: 1 }
        }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 w-full h-[10vh] min-h-[72px] bg-[#A03C00] text-white z-40 px-10 flex items-center justify-between shadow-2xl border-b-2 border-[#802f00]"
        data-purpose="persistent-global-navigation" 
        id="universal-sticky-navbar"
      >
        {/* Left Extreme: Brand Logo firmly pinned in high-contrast frame */}
        <div className="flex-shrink-0 flex items-center">
          <div className="h-14 w-48 px-4 py-1.5 rounded-xl bg-white flex items-center justify-center shadow-xl border-2 border-white/90 transition-transform hover:scale-105">
            <img alt="T.A.R.G.E.T Logo" className="h-full w-full max-h-[58px] object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBbq0DSRrx3Ob6Duz3KRnoAPSTlig_TJXNmKZekfsZ81Fkoytpd2XLQH3oyfyPdiefxJuoWX8_tsyzEQjo8Z5HCIAMOt0WfmbDGwMMZJr3FSY-ErsMvVSha_Iiy5-9Dya6UTRn1cuWc846FWrkOjhNjes1A2V23XPi1md85WBFniR1QPcWxf24A83gs0Ffi2BP8LL0vvSQ8W3PHQ2XDdBETGJP6Y7NU2nLlM5enP9oWhe8cu5tVv9l6nwWwJJ_GL5xZL90" />
          </div>
        </div>
        {/* Center: Expansive Evenly Spaced Nav Links Group across 1920px (no clumped items) */}
        <div className="flex-1 flex justify-evenly items-center px-12 max-w-6xl mx-auto text-base lg:text-lg font-semibold tracking-wide">
          <a className="nav-monumental-link flex items-center gap-2.5 text-white hover:text-amber-200 py-1.5 px-3 rounded-lg hover:bg-white/10" href="#section-about">
            <svg className="w-5 h-5 text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
            <span>Home</span>
          </a>
          <a className="nav-monumental-link flex items-center gap-2.5 text-white/90 hover:text-amber-200 py-1.5 px-3 rounded-lg hover:bg-white/10" href="#section-attendance">
            <svg className="w-5 h-5 text-amber-200/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
            <span>PH Workers Attendance</span>
          </a>
          <a className="nav-monumental-link flex items-center gap-2.5 text-white/90 hover:text-amber-200 py-1.5 px-3 rounded-lg hover:bg-white/10" href="#section-attendance">
            <svg className="w-5 h-5 text-amber-200/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
            <span>ULB Attendance</span>
          </a>
          <a className="nav-monumental-link flex items-center gap-2.5 text-white/90 hover:text-amber-200 py-1.5 px-3 rounded-lg hover:bg-white/10" href="#section-pileups">
            <svg className="w-5 h-5 text-amber-200/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
            <span>Loaders</span>
          </a>
          <a className="nav-monumental-link flex items-center gap-2.5 text-white/90 hover:text-amber-200 py-1.5 px-3 rounded-lg hover:bg-white/10" href="#section-pileups">
            <svg className="w-5 h-5 text-amber-200/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
            <span>Alerts</span>
          </a>
          <a className="nav-monumental-link flex items-center gap-2.5 text-white/90 hover:text-amber-200 py-1.5 px-3 rounded-lg hover:bg-white/10" href="#section-efficiency">
            <svg className="w-5 h-5 text-amber-200/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
            <span>Analytics</span>
          </a>
        </div>
        {/* Right Extreme: Profile Avatar/Role Container firmly pinned */}
        <div className="flex-shrink-0 flex items-center gap-4">
          <motion.button aria-label="Notifications" className="relative p-2.5 rounded-full hover:bg-white/15 transition-colors">
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-amber-300 animate-pulse"></span>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
          </motion.button>
          <div className="flex items-center gap-3 pl-3 border-l border-white/20 cursor-pointer group transition-transform hover:scale-105 active:scale-95">
            <div className="relative flex items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white flex items-center justify-center font-bold text-sm shadow pulse-ring">
                <span className="text-white font-extrabold">ULB</span>
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#A03C00]"></span>
            </div>
            <div className="text-left text-xs leading-tight hidden xl:block">
              <p className="font-bold text-white group-hover:text-amber-200 transition-colors flex items-center gap-1">
                Nodal Officer 
                <svg className="w-3 h-3 text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path></svg>
              </p>
              <span className="text-amber-100 font-medium">Zone 4 Admin • Online</span>
            </div>
          </div>
        </div>
      </motion.nav>
      {/* END: UniversalStickyNavbar */}

      {/* BEGIN: Section1AboutUs */}
      {/* Section 1: Official Civic Header, Section Navigation & Environmental Backdrop */}
      <motion.section className="w-full min-h-screen flex flex-col bg-[#F1F0EA] relative overflow-hidden" data-purpose="about-section" id="section-about">
        {/* Top 13vh: Institutional Municipal Header with 3X Logo, Atmospheric Teal Aura Title, and 2X+ Govt Emblems */}
        <header className="h-[13vh] min-h-[92px] w-full bg-[#A03C00] text-white px-8 lg:px-12 flex items-center justify-between border-b border-[#8B3400] relative z-20 shadow-lg">
          {/* Left: 3X scaled T.A.R.G.E.T Logo in an elevated frameless capsule */}
          <div className="flex items-center gap-5">
            <div className="bg-white rounded-2xl px-5 py-2 shadow-xl border-2 border-white/80 flex items-center justify-center h-[9vh] min-h-[68px] max-h-[84px] transition-transform hover:scale-105">
              <img alt="T.A.R.G.E.T Logo" className="h-full w-auto max-h-[64px] min-w-[150px] object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4UKX3UOrtGw5Tg7Rgms_aO7LYdjLigA9zrET4USy9P0GD608WP90QVy3rujV7zlhht4r4S9blA-PmQcAmAj0IqxYurtMqEOHZMs4Yp4jRUJLUnl8am61qkDe8jdNeXx_TK8dI-tMDvgbT0tpoSC8c1jmDfndJIyiHMe6lnps72sgUZsNMtHJpOBTFeSdbITR8Y_i9SYhvfnk1CniiuBItCH0jhF8Xdul4f7t5Fn3G0_n5fCjh2DWGukjf-3NbiC6k53g" />
            </div>
            <div className="hidden xl:block">
              <span className="font-mono text-[11px] tracking-wider uppercase bg-white/20 px-2.5 py-0.5 rounded text-amber-100 font-bold">Government of India Initiative</span>
              <h1 className="text-xs text-white/95 font-medium mt-0.5">Urban Development &amp; Municipal Solid Waste Portal</h1>
            </div>
          </div>
          {/* Center: Main Project Title with reduced word gap & dreamy atmospheric teal aura / fog lighting */}
          <motion.div className="text-center px-4 max-w-2xl 2xl:max-w-3xl relative teal-aura-glow">
            <h2 className="header-wide-title-tight font-serif text-lg lg:text-xl 2xl:text-2xl font-bold uppercase text-white drop-shadow-md leading-snug">
              Tag Automated Routing &amp; Garbage Efficiency Tech
            </h2>
            <p className="text-xs 2xl:text-sm text-teal-100 font-sans tracking-wide mt-1 font-medium drop-shadow-sm">
              Solid Waste Modernization &amp; GIS Route Automation System
            </p>
          </motion.div>
          {/* Right: 3 Government Logos (sbm, azm, sm) at 2X+ scale with elevated capsules */}
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-2xl px-4 py-2 flex items-center justify-center shadow-lg border-2 border-white/80 h-[9vh] min-h-[68px] max-h-[84px] transition-transform hover:scale-105">
              <img alt="Swachh Bharat Mission Logo" className="h-full w-auto max-h-[58px] min-w-[75px] object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvuBMkV5lilKS0Bv7JFesuAwAe8e8dlr78L-WK8_wQCk50wyW_OXWMCxgwYoHelXYcFFu6TpjT9UnovDYPghGFwVbc5JJGiZ1l9Kveb61fCCftxLSujJ8bONzYLlewUHlUgEayVbk-T2tdpcVyxrwlUq_cdapvhTaZ6eVnbJFbnBm2yL6ZE3vww6ESekN4pow6chngL7_QjRF6_Qi1m8Ftu2uEvtM3tQPZIjmzPMi2s7bGQZagWicr8kt1BLgRlzxLS6Q" />
            </div>
            <div className="bg-white rounded-2xl px-4 py-2 flex items-center justify-center shadow-lg border-2 border-white/80 h-[9vh] min-h-[68px] max-h-[84px] transition-transform hover:scale-105">
              <img alt="Azadi Ka Amrit Mahotsav Logo" className="h-full w-auto max-h-[58px] min-w-[70px] object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDhXL0hgjTh4S-9NbxFljMsJpu9YV3Rn2IUEp3gUEM6oXkSi3fKSps70n9Isdo3lgfkGiZlLh1vLpwnlzfwVgHEeaO2OVtIQiffhHrLcW9OAJzg1TWQgg_c0bCQYRcJIEsqphw-h8JdJsNbLXd_9B6B_K3Ivzsab2Ui65PsWDEqX5sazzhphQW5szZqjqD7lajo34ciayRybsI6H51UcW5I8lgSRj6wSt2wja7cylsVchq_1kYL1NncDFPhzdFYP22Ni0I" />
            </div>
            <div className="bg-white rounded-2xl px-3.5 py-2 flex items-center justify-center shadow-lg border-2 border-white/80 h-[9vh] min-h-[68px] max-h-[84px] transition-transform hover:scale-105">
              <img alt="State Emblem of India" className="h-full w-auto max-h-[58px] min-w-[42px] object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZxmto5WNF6htrQeCaxIIzwOJXZWG5AismkS7im5IjCW103YVgF31fTxOkvV923yhDE42j3yK540h-kRhygGP3gdqEmr6wfAE1jXjjiX3LgirpUDoxl4CNKUXo69_Nt0OV4rEjsyOqUCTynVwYZWPote6TWESZTUaX-NniNidmQvXp1leGpdNUqbswGLtBIZevng5kQerwzRBvDvTUwgD89ra5LayN5cH89q88ec1YhKhRBOwxQOvgoTlx6OY-N6ri-1A" />
            </div>
          </div>
        </header>

        {/* Section 1 Exclusive Navbar (1920x1080 Grid): Distributed space-evenly with tactile links */}
        <nav className="h-[8.5vh] min-h-[60px] w-full bg-[#F1F0EA] border-b-2 border-[rgba(139,114,103,0.28)] px-10 flex items-center justify-between relative z-20 shadow-sm" data-purpose="section1-exclusive-nav" id="section1-exclusive-nav">
          <div className="flex-1 flex justify-evenly items-center max-w-6xl mx-auto text-base lg:text-lg font-semibold tracking-wide">
            <a className="nav-monumental-link active-nav flex items-center gap-2.5 text-[#A03C00] font-bold pb-1" href="#section-about">
              <svg className="w-6 h-6 text-[#A03C00]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
              <span>Home</span>
            </a>
            <a className="nav-monumental-link flex items-center gap-2.5 text-[#57423A] hover:text-[#A03C00] transition-colors pb-1" href="#section-attendance">
              <svg className="w-6 h-6 text-[#8B7268]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
              <span>PH Workers Attendance</span>
            </a>
            <a className="nav-monumental-link flex items-center gap-2.5 text-[#57423A] hover:text-[#A03C00] transition-colors pb-1" href="#section-attendance">
              <svg className="w-6 h-6 text-[#8B7268]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
              <span>ULB Attendance</span>
            </a>
            <a className="nav-monumental-link flex items-center gap-2.5 text-[#57423A] hover:text-[#A03C00] transition-colors pb-1" href="#section-pileups">
              <svg className="w-6 h-6 text-[#8B7268]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
              <span>Loaders</span>
            </a>
            <a className="nav-monumental-link flex items-center gap-2.5 text-[#57423A] hover:text-[#A03C00] transition-colors pb-1" href="#section-pileups">
              <svg className="w-6 h-6 text-[#8B7268]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
              <span>Alerts</span>
            </a>
            <a className="nav-monumental-link flex items-center gap-2.5 text-[#57423A] hover:text-[#A03C00] transition-colors pb-1" href="#section-efficiency">
              <svg className="w-6 h-6 text-[#8B7268]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
              <span>Analytics</span>
            </a>
          </div>
          {/* Right Command Label / Welcome Message with User Profile Icon */}
          <div className="flex items-center gap-3 pl-4 border-l-2 border-[rgba(139,114,103,0.3)] flex-shrink-0" id="welcome-message-block">
            <div className="text-right text-xs">
              <p className="font-bold text-[#212429]">Welcome, Directorate</p>
              <span className="text-[#8B7268]">HQ Command Center</span>
            </div>
            <div id="user-profile-icon" className="w-10 h-10 rounded-full bg-[#A03C00] text-white flex items-center justify-center font-bold text-base shadow">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
            </div>
          </div>
        </nav>

        {/* Remaining 78.5vh: Dynamic Video Backdrop & Floating Glassmorphic Presentation */}
        <div className="relative flex-1 w-full overflow-hidden flex items-end pb-12 px-8 lg:px-12">
          {/* Hero Video Background Layer (Absolute, non-blocking) */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
            <video
              src={landVid}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover scale-105 filter brightness-90"
            />
            {/* Rich cinematic civic gradient overlay for legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#212429]/80 via-black/35 to-[#021A16]/50"></div>
            <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#F8F9FF] to-transparent"></div>
          </div>
          {/* Glassmorphic Civic Card Positioned at Section Base with Radiant CTAs */}
          <div className="relative z-10 w-full max-w-5xl civic-glass rounded-2xl p-8 shadow-2xl border border-[rgba(139,114,103,0.3)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#A03C00]/10 text-[#A03C00] text-xs font-bold uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A03C00] animate-pulse"></span>
                  Mission 2026 • Swachh Bharat Urban 2.0
                </div>
                <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#212429] tracking-tight">
                  T.A.R.G.E.T — Autonomous Municipal Operations
                </h2>
                <p className="text-sm md:text-base text-[#57423A] leading-relaxed">
                  Transformative Action for Resource Governance, Ecological Transition &amp; Technology. A mission-critical municipal operational suite providing zero-blackspot routing, real-time sanitary staff digital check-ins, automated dump pile-up detection, and live circular economy benchmarks for urban local bodies.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
                {/* CTA 1 with breathing radiant halo glow */}
                <motion.a 
                  href="#section-attendance"
                  whileHover={{ y: -2, scale: 1.02 }} 
                  whileTap={{ scale: 0.97 }} 
                  className="tactile-btn pulsating-halo inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#A03C00] text-white font-semibold text-sm rounded-xl shadow-md cursor-pointer" 
                >
                  <span>View Attendance</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 14l-7 7m0 0l-7-7m7 7V3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                </motion.a>
                {/* CTA 2 with radiant teal tactile glow */}
                <motion.a 
                  href="#section-pileups"
                  whileHover={{ y: -2, scale: 1.02 }} 
                  whileTap={{ scale: 0.97 }} 
                  className="tactile-btn-teal inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-[#006B5E] border-2 border-[#006B5E] font-semibold text-sm rounded-xl shadow-sm cursor-pointer" 
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
                  <span>Live Map Radar</span>
                </motion.a>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
      {/* END: Section1AboutUs */}

      {/* BEGIN: Section2Attendance */}
      {/* Section 2: Sanitary Worker Attendance & Historical Trend Graph */}
      {/* Directives 5 & 7: Ambient Halo on Audit Cycle + Show QR, and Interactive Chart with clean layout boundaries */}
      <motion.section 
        className="w-full min-h-screen bg-[#F8F9FF] px-8 lg:px-12 py-10 lg:py-12 flex flex-col justify-start gap-5 relative" 
        data-purpose="attendance-section" 
        id="section-attendance"
      >
        {/* Title Block with Doubled 2X Audit Cycle Container & Infinite Pulsating Ambient Motion */}
        <div className="flex items-center justify-between border-b border-[rgba(139,114,103,0.2)] pb-3">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-[#A03C00]/10 text-[#A03C00] shadow-sm">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            </div>
            <div>
              <h2 className="font-serif text-2xl lg:text-3xl font-bold text-[#212429]">Sanitary Worker Attendance</h2>
              <p className="text-xs text-[#8B7268] font-medium">Urban Local Body • Zone 4 Operations Command</p>
            </div>
          </div>
          {/* Directive 5: Audit Cycle Continuous Ambient Live Motion */}
          <motion.div 
            animate={{ 
              scale: [1, 1.018, 1],
              boxShadow: [
                "0 4px 16px rgba(0, 107, 94, 0.15), 0 0 0 0 rgba(0, 107, 94, 0.4)",
                "0 8px 24px rgba(0, 107, 94, 0.25), 0 0 0 10px rgba(156, 239, 222, 0.15)",
                "0 4px 16px rgba(0, 107, 94, 0.15), 0 0 0 0 rgba(0, 107, 94, 0.4)"
              ]
            }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            whileHover={{ y: -2, scale: 1.03 }} 
            whileTap={{ scale: 0.97 }} 
            className="flex items-center gap-3.5 bg-white px-6 py-3 rounded-2xl border-2 border-[rgba(0,107,94,0.35)] shadow-xl pulsating-halo tactile-btn cursor-pointer"
          >
            <span className="text-sm font-extrabold tracking-wider uppercase text-[#57423A]">Audit Cycle:</span>
            <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#A03C00] to-[#D86126] text-white px-5 py-2 rounded-xl text-base font-mono font-bold shadow-md">
              <span>25/09/2026</span>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3"></path></svg>
            </div>
          </motion.div>
        </div>

        {/* Brief Metrics Block with strict 3:2:2:3 ratio */}
        <div className="grid grid-cols-10 gap-4 my-1">
          {/* Part 1 (3/10): Total Staff Attendance */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="col-span-3 civic-card rounded-2xl p-4 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8B7268]">Total Staff Attendance</span>
              <span className="text-xs font-bold text-[#006B5E] bg-[#006B5E]/10 px-2.5 py-0.5 rounded-full">61.2% Present</span>
            </div>
            <div className="my-1.5">
              <span className="text-3xl lg:text-4xl font-bold font-serif text-[#212429]">79</span>
              <span className="text-base text-[#8B7268] font-normal"> / 129</span>
            </div>
            <div>
              <div className="w-full bg-[#E6E4DC] h-2 rounded-full overflow-hidden">
                <div className="bg-[#006B5E] h-full rounded-full transition-all duration-700" style={{ width: "61.2%" }}></div>
              </div>
              <div className="flex justify-between text-[11px] text-[#8B7268] mt-1 font-medium">
                <span>Present vs Total Staff</span>
                <span className="font-bold text-[#006B5E]">61% present</span>
              </div>
            </div>
          </motion.div>
          {/* Part 2 (2/10): Absent */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="col-span-2 civic-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-l-[#BA1A1A] shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8B7268]">Absent</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#BA1A1A]"></span>
            </div>
            <div className="my-1.5">
              <span className="text-3xl lg:text-4xl font-bold font-serif text-[#BA1A1A]">50</span>
              <span className="text-base text-[#8B7268] font-normal"> / 129</span>
            </div>
            <div className="text-[11px] text-[#BA1A1A] bg-[#BA1A1A]/10 px-2 py-0.5 rounded-md flex items-center gap-1 font-bold">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
              Requires Replacement
            </div>
          </motion.div>
          {/* Part 3 (2/10): On Leave */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="col-span-2 civic-card rounded-2xl p-4 flex flex-col justify-between border-l-4 border-l-[#805200] shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8B7268]">On Leave</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#805200]"></span>
            </div>
            <div className="my-1.5">
              <span className="text-3xl lg:text-4xl font-bold font-serif text-[#805200]">4</span>
              <span className="text-base text-[#8B7268] font-normal"> / 129</span>
            </div>
            <div className="text-[11px] text-[#805200] bg-[#805200]/10 px-2 py-0.5 rounded-md font-bold">
              Approved Medical &amp; Duty Leave
            </div>
          </motion.div>
          {/* Part 4 (3/10): Field Check-In Container with radiant halo on Login QR button */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="col-span-3 civic-card rounded-2xl p-4 frosted-qr-backdrop flex flex-col items-center justify-center text-center relative overflow-hidden border border-[#006B5E]/30 shadow-md">
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none select-none">
              <svg className="w-40 h-40 text-[#212429]" fill="currentColor" viewBox="0 0 100 100">
                <rect height="25" width="25" x="10" y="10"></rect>
                <rect height="25" width="25" x="65" y="10"></rect>
                <rect height="25" width="25" x="10" y="65"></rect>
                <rect height="16" width="16" x="42" y="42"></rect>
              </svg>
            </div>
            <div className="relative z-10 w-full flex flex-col items-center justify-center space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#A03C00] tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#006B5E] animate-ping"></span>
                <span>Field Terminal Check-In</span>
              </div>
              <p className="text-[11px] text-[#57423A] font-medium max-w-[220px]">Biometric geo-tagged gateway for active shift sanitary staff</p>
              {/* Directive 6: Show Login QR Continuous Ambient Live Motion */}
              <motion.button 
                id="btn-show-qr"
                onClick={() => setIsQRModalOpen(true)}
                animate={{
                  scale: [1, 1.025, 1],
                  boxShadow: [
                    "0 4px 14px rgba(160, 60, 0, 0.35), 0 0 0 0 rgba(160, 60, 0, 0.5)",
                    "0 8px 24px rgba(160, 60, 0, 0.45), 0 0 0 12px rgba(216, 97, 38, 0.15)",
                    "0 4px 14px rgba(160, 60, 0, 0.35), 0 0 0 0 rgba(160, 60, 0, 0.5)"
                  ]
                }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ y: -2, scale: 1.04 }} 
                whileTap={{ scale: 0.96 }} 
                className="tactile-btn pulsating-halo ambient-live-button px-6 py-2 bg-[#A03C00] text-white font-bold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer mt-0.5" 
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
                <span>Show Login QR</span>
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Directive 7: High Clarity Interactive Chart.js Graph with Academic Prestige Civic Design & Generous Proportions */}
        <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card rounded-2xl p-6 w-full flex flex-col justify-between shadow-sm min-h-[480px] lg:min-h-[520px]">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <div>
              <h3 className="font-serif font-bold text-lg lg:text-xl text-[#212429]">Staff Attendance Breakdown Trend</h3>
              <p className="text-xs text-[#8B7268]">Present Workers vs. Date (Last 7 Reporting Cycles • Interactive Data Telemetry)</p>
            </div>
            <div className="flex items-center gap-5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#006B5E]"></span>
                <span className="font-bold text-[#57423A]">Present Staff</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-1 bg-[#BA1A1A] border-dashed"></span>
                <span className="font-bold text-[#57423A]">Staff Threshold (75)</span>
              </div>
            </div>
          </div>
          {/* Interactive Chart Container with ample vertical space */}
          <div className="w-full h-[380px] lg:h-[420px] relative flex items-center justify-center mt-2">
            <AttendanceChart isInView={attendanceInView} />
          </div>
        </motion.div>
      </motion.section>
      {/* END: Section2Attendance */}

      {/* BEGIN: Section3PileUps */}
      {/* Section 3: Municipal GIS Map & Dustbin / Pile-Ups Realtime Alerts */}
      <motion.section 
        className="w-full min-h-screen bg-[#F1F0EA] px-8 lg:px-12 py-10 lg:py-12 flex flex-col justify-start gap-5 relative" 
        data-purpose="pileups-section" 
        id="section-pileups"
      >
        <div className="w-full min-h-[560px] lg:min-h-[620px] flex gap-6">
          {/* Left 60vw: GIS Municipal Hotspot Map */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="w-[60vw] h-full civic-card rounded-2xl overflow-hidden flex flex-col relative shadow-md min-h-[560px]">
            <div className="bg-white border-b border-[rgba(139,114,103,0.2)] px-6 py-3.5 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-[#BA1A1A] animate-ping"></span>
                <h3 className="font-serif font-bold text-xl text-[#212429]">Municipal Spatial GIS &amp; Dump Pile-Up Radar</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#8B7268] font-bold mr-2">Layers:</span>
                <motion.button 
                  onClick={() => handleGisLayerToggle('sensors')}
                  whileHover={{ y: -2, scale: 1.02 }} 
                  whileTap={{ scale: 0.97 }} 
                  className={`tactile-btn px-3 py-1 text-xs rounded-lg font-bold shadow-sm cursor-pointer transition-colors ${
                    activeGisLayers.sensors 
                      ? 'bg-[#006B5E] text-white' 
                      : 'bg-[#F1F0EA] text-[#57423A] hover:bg-gray-200'
                  }`}
                >
                  Sensors
                </motion.button>
                <motion.button 
                  onClick={() => handleGisLayerToggle('citizenReports')}
                  whileHover={{ y: -2, scale: 1.02 }} 
                  whileTap={{ scale: 0.97 }} 
                  className={`tactile-btn px-3 py-1 text-xs rounded-lg font-semibold cursor-pointer transition-colors ${
                    activeGisLayers.citizenReports 
                      ? 'bg-[#006B5E] text-white font-bold' 
                      : 'bg-[#F1F0EA] text-[#57423A] hover:bg-gray-200'
                  }`}
                >
                  Citizen Reports
                </motion.button>
                <motion.button 
                  onClick={() => handleGisLayerToggle('loadersRoute')}
                  whileHover={{ y: -2, scale: 1.02 }} 
                  whileTap={{ scale: 0.97 }} 
                  className={`tactile-btn px-3 py-1 text-xs rounded-lg font-semibold cursor-pointer transition-colors ${
                    activeGisLayers.loadersRoute 
                      ? 'bg-[#006B5E] text-white font-bold' 
                      : 'bg-[#F1F0EA] text-[#57423A] hover:bg-gray-200'
                  }`}
                >
                  Loaders Route
                </motion.button>
              </div>
            </div>
            <div className="relative flex-1 bg-[#EBE9E1] overflow-hidden min-h-[500px]">
              <MunicipalGisMap 
                activeLayers={activeGisLayers} 
                onLayerToggle={handleGisLayerToggle} 
              />
            </div>
          </motion.div>
          {/* Right 40vw: Dustbins / Pile Ups Realtime Feed */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="w-[40vw] h-full civic-card rounded-2xl flex flex-col overflow-hidden shadow-md">
            <div className="bg-[#A03C00] text-white px-6 py-4 flex items-center justify-between shrink-0 shadow">
              <div>
                <h3 className="font-serif font-bold text-xl">Dustbins / Pile Ups Alerts</h3>
                <p className="text-xs text-amber-100 font-medium">Live Telemetry &amp; Citizen Swachhata Reports</p>
              </div>
              <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-bold">4 Active</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl border-l-4 border-l-[#BA1A1A] hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#BA1A1A]"></span>
                      <span className="font-bold text-sm text-[#212429]">Ward 14 - Market Square Container</span>
                    </div>
                    <p className="text-xs text-[#57423A]">Optical Fill Sensor: 96% Overflow Detected</p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#BA1A1A] bg-[#BA1A1A]/10 px-2 py-0.5 rounded">42m ago</span>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[rgba(139,114,103,0.15)] text-xs">
                  <span className="text-[#8B7268] font-mono font-bold">Payload: ~1.8 MT</span>
                  <div className="flex gap-2">
                    <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1 bg-[#A03C00] text-white rounded-lg font-bold cursor-pointer">Dispatch Loader</motion.button>
                    <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1 bg-[#F1F0EA] text-[#57423A] rounded-lg font-semibold hover:bg-gray-200 cursor-pointer">View Cam</motion.button>
                  </div>
                </div>
              </motion.div>
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl border-l-4 border-l-[#BA1A1A] hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#BA1A1A]"></span>
                      <span className="font-bold text-sm text-[#212429]">Sector 9 - Central Park Dump Yard</span>
                    </div>
                    <p className="text-xs text-[#57423A]">Unsegregated Pile-up &gt; 1.2 Tons on roadside</p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#BA1A1A] bg-[#BA1A1A]/10 px-2 py-0.5 rounded">1h ago</span>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[rgba(139,114,103,0.15)] text-xs">
                  <span className="text-[#8B7268] font-mono font-bold">Assigned: Loader #LD-04</span>
                  <div className="flex gap-2">
                    <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1 bg-[#A03C00] text-white rounded-lg font-bold cursor-pointer">Re-route Truck</motion.button>
                    <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1 bg-[#F1F0EA] text-[#57423A] rounded-lg font-semibold hover:bg-gray-200 cursor-pointer">Citizen App</motion.button>
                  </div>
                </div>
              </motion.div>
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl border-l-4 border-l-[#805200] hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#805200]"></span>
                      <span className="font-bold text-sm text-[#212429]">Block B - Residential Enclave 3</span>
                    </div>
                    <p className="text-xs text-[#57423A]">Dual Bin Cap: 85% • Predicted full in 40 mins</p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#805200] bg-[#805200]/10 px-2 py-0.5 rounded">2h ago</span>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[rgba(139,114,103,0.15)] text-xs">
                  <span className="text-[#8B7268] font-mono font-bold">Priority: Medium</span>
                  <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1 bg-[#F1F0EA] text-[#57423A] rounded-lg font-semibold hover:bg-gray-200 cursor-pointer">Schedule Pickup</motion.button>
                </div>
              </motion.div>
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl border-l-4 border-l-[#805200] hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#805200]"></span>
                      <span className="font-bold text-sm text-[#212429]">Station Road Bulk Commercial Point</span>
                    </div>
                    <p className="text-xs text-[#57423A]">Bulk waste clearance requested by station manager</p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#805200] bg-[#805200]/10 px-2 py-0.5 rounded">3h ago</span>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[rgba(139,114,103,0.15)] text-xs">
                  <span className="text-[#8B7268] font-mono font-bold">Status: Pending Verification</span>
                  <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn-teal px-3 py-1 bg-[#006B5E] text-white rounded-lg font-bold cursor-pointer">Accept Task</motion.button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </motion.section>
      {/* END: Section3PileUps */}

      {/* BEGIN: Section4PHWorkersActivity */}
      {/* Section 4: PH Workers List & Live GPS Activity Radar */}
      <motion.section 
        className="w-full min-h-screen bg-[#F8F9FF] px-8 lg:px-12 py-10 lg:py-12 flex flex-col justify-start gap-5 relative" 
        data-purpose="activity-section" 
        id="section-activity"
      >
        <div className="w-full min-h-[560px] lg:min-h-[620px] flex gap-6">
          {/* Left 40vw: PH Workers List Panel */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="w-[40vw] h-full civic-card rounded-2xl flex flex-col overflow-hidden shadow-md min-h-[560px]">
            <div className="bg-[#006B5E] text-white px-6 py-4 flex items-center justify-between shrink-0 shadow">
              <div>
                <h3 className="font-serif font-bold text-xl">PH Workers List</h3>
                <p className="text-xs text-teal-100 font-medium">Live Sanitary Staff Field Routing &amp; Beat Status</p>
              </div>
              <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-bold">129 Deployed</span>
            </div>
            {/* Search & Status Toggles with tactile responsiveness */}
            <div className="p-4 border-b border-[rgba(139,114,103,0.18)] bg-[#F1F0EA]/50 flex items-center gap-2 shrink-0">
              <div className="relative flex-1">
                <input className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-[rgba(139,114,103,0.3)] bg-white focus:outline-none focus:border-[#006B5E]" placeholder="Search worker by ID or Beat..." type="text" />
                <svg className="w-4 h-4 absolute left-2.5 top-2.5 text-[#8B7268]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
              </div>
              <div className="flex gap-1.5">
                <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1.5 text-xs bg-[#006B5E] text-white font-bold rounded-lg cursor-pointer">All</motion.button>
                <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1.5 text-xs bg-white text-[#57423A] font-semibold rounded-lg border border-[rgba(139,114,103,0.3)] hover:bg-gray-100 cursor-pointer">Active</motion.button>
                <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn px-3 py-1.5 text-xs bg-white text-[#57423A] font-semibold rounded-lg border border-[rgba(139,114,103,0.3)] hover:bg-gray-100 cursor-pointer">Full Cart</motion.button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl hover:border-[#006B5E] transition-all cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#006B5E]/10 text-[#006B5E] flex items-center justify-center font-bold text-sm">
                      RK
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#212429]">Rajesh Kumar <span className="text-xs text-[#8B7268] font-mono">(#PH-1042)</span></h4>
                      <p className="text-xs text-[#57423A]">Beat 4B • Ring Road Junction</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 text-xs rounded-full font-bold bg-[#805200]/15 text-[#805200]">
                    Full Cart
                  </span>
                </div>
                <div className="mt-2.5 pt-2 border-t border-[rgba(139,114,103,0.1)] flex items-center justify-between text-xs text-[#8B7268]">
                  <span>Last sync: 3 min ago</span>
                  <motion.button 
                    onClick={() => setSelectedWorkerId('PH-1042')}
                    whileHover={{ y: -2, scale: 1.02 }} 
                    whileTap={{ scale: 0.97 }} 
                    className="tactile-btn text-[#006B5E] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Track Beat →
                  </motion.button>
                </div>
              </motion.div>
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl hover:border-[#006B5E] transition-all cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#006B5E]/10 text-[#006B5E] flex items-center justify-center font-bold text-sm">
                      AD
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#212429]">Anita Devi <span className="text-xs text-[#8B7268] font-mono">(#PH-0891)</span></h4>
                      <p className="text-xs text-[#57423A]">Beat 2A • Gandhi Nagar Sector 3</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 text-xs rounded-full font-bold bg-[#006B5E]/15 text-[#006B5E]">
                    Working
                  </span>
                </div>
                <div className="mt-2.5 pt-2 border-t border-[rgba(139,114,103,0.1)] flex items-center justify-between text-xs text-[#8B7268]">
                  <span>Last sync: 5 min ago</span>
                  <motion.button 
                    onClick={() => setSelectedWorkerId('PH-0891')}
                    whileHover={{ y: -2, scale: 1.02 }} 
                    whileTap={{ scale: 0.97 }} 
                    className="tactile-btn text-[#006B5E] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Track Beat →
                  </motion.button>
                </div>
              </motion.div>
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl hover:border-[#006B5E] transition-all cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#006B5E]/10 text-[#006B5E] flex items-center justify-center font-bold text-sm">
                      SS
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#212429]">Sunil Sharma <span className="text-xs text-[#8B7268] font-mono">(#PH-1120)</span></h4>
                      <p className="text-xs text-[#57423A]">Beat 6C • Metro Gate 2</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 text-xs rounded-full font-bold bg-[#006B5E]/15 text-[#006B5E]">
                    Working
                  </span>
                </div>
                <div className="mt-2.5 pt-2 border-t border-[rgba(139,114,103,0.1)] flex items-center justify-between text-xs text-[#8B7268]">
                  <span>Last sync: 8 min ago</span>
                  <motion.button 
                    onClick={() => setSelectedWorkerId('PH-1120')}
                    whileHover={{ y: -2, scale: 1.02 }} 
                    whileTap={{ scale: 0.97 }} 
                    className="tactile-btn text-[#006B5E] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Track Beat →
                  </motion.button>
                </div>
              </motion.div>
              <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card p-4 rounded-xl hover:border-[#006B5E] transition-all cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#006B5E]/10 text-[#006B5E] flex items-center justify-center font-bold text-sm">
                      PM
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#212429]">Priya Murugan <span className="text-xs text-[#8B7268] font-mono">(#PH-0744)</span></h4>
                      <p className="text-xs text-[#57423A]">Beat 1D • Flower Market Point</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 text-xs rounded-full font-bold bg-[#805200]/15 text-[#805200]">
                    Full Cart
                  </span>
                </div>
                <div className="mt-2.5 pt-2 border-t border-[rgba(139,114,103,0.1)] flex items-center justify-between text-xs text-[#8B7268]">
                  <span>Last sync: 12 min ago</span>
                  <motion.button 
                    onClick={() => setSelectedWorkerId('PH-0744')}
                    whileHover={{ y: -2, scale: 1.02 }} 
                    whileTap={{ scale: 0.97 }} 
                    className="tactile-btn text-[#006B5E] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Track Beat →
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </motion.div>
          {/* Right 60vw: Live Worker Location & Beat GPS Tracking Radar */}
          <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="w-[60vw] h-full civic-card rounded-2xl overflow-hidden flex flex-col relative shadow-md min-h-[560px]">
            <div className="bg-white border-b border-[rgba(139,114,103,0.2)] px-6 py-3.5 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-[#006B5E] animate-pulse"></span>
                <h3 className="font-serif font-bold text-xl text-[#212429]">PH Field Beat Mapping Radar</h3>
              </div>
              <div className="text-xs font-mono text-[#8B7268] font-semibold">Live Telemetry Stream • GPS 5s Refresh</div>
            </div>
            <div className="relative flex-1 bg-[#EBE9E1] overflow-hidden min-h-[500px]">
              <FieldBeatMap 
                selectedWorkerId={selectedWorkerId}
                onSelectWorker={setSelectedWorker}
              />
            </div>
          </motion.div>
        </div>
      </motion.section>
      {/* END: Section4PHWorkersActivity */}

      {/* BEGIN: Section5Efficiency */}
      {/* Section 5: Centre's Efficiency, Garbage Capacity Chart & Animated Counter Block */}
      {/* Directive 4: Dynamic Counter Animation triggered when section enters view with 2000ms cubic ease-out pacing */}
      <motion.section 
        className="w-full min-h-screen bg-[#F1F0EA] px-8 lg:px-12 py-10 lg:py-12 flex flex-col justify-start gap-5 relative" 
        data-purpose="efficiency-section" 
        id="section-efficiency"
      >
        <div className="flex items-center justify-between border-b border-[rgba(139,114,103,0.2)] pb-3 shrink-0">
          <div>
            <h2 className="font-serif text-2xl lg:text-3xl font-bold text-[#212429]">Garbage Capacity vs Daily Processing</h2>
            <p className="text-xs text-[#8B7268] font-medium">Material Recovery Facility (MRF) Performance Metrics</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Analytics Action Button with tactile spring + halo glow */}
            <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="tactile-btn pulsating-halo flex items-center gap-3 bg-gradient-to-r from-[#805200] to-[#A03C00] text-white px-8 py-3.5 text-lg font-bold rounded-2xl shadow-xl border-2 border-amber-300/40 cursor-pointer transition-all hover:scale-105 active:scale-95 group">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-200"></span>
              </span>
              <svg className="w-6 h-6 transition-transform group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2"></path></svg>
              <span className="tracking-wide">Live Analytics Hub →</span>
            </motion.button>
          </div>
        </div>

        {/* Graph Block: Large dual-line chart plotting capacity vs processing with generous proportions */}
        <motion.div whileHover={{ boxShadow: "0 10px 28px rgba(33, 36, 41, 0.09)" }} transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }} className="civic-card rounded-2xl p-6 w-full flex flex-col justify-between shadow-md min-h-[480px] lg:min-h-[520px] my-1">
          <div className="flex items-center justify-between shrink-0 mb-2">
            <div className="flex items-center gap-6 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-6 h-0.5 border-t-2 border-dashed border-[#805200]"></span>
                <span className="font-bold text-[#57423A]">Processing Capacity (Rated: 350 MT)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-1 bg-[#D86126] rounded"></span>
                <span className="font-bold text-[#D86126]">Daily Processed Garbage (MT)</span>
              </div>
            </div>
            <div className="text-xs bg-[#006B5E]/10 text-[#006B5E] font-bold px-3 py-1 rounded-full">
              Mean Processing Ratio: 92.4%
            </div>
          </div>
          <div className="w-full h-[380px] lg:h-[420px] relative flex items-center justify-center my-2">
            <EfficiencyChart isInView={efficiencyInView} />
          </div>
        </motion.div>

        {/* Counter Block: 4 animated metric cards with smooth count-up rollers & tactile spring hover */}
        {/* Directive 4: Dynamic count-up triggered on view entry with exact Stitch parameters */}
        <div className="grid grid-cols-4 gap-6 shrink-0" data-purpose="animated-counters">
          {/* Counter 1: Households Covered */}
          <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="civic-card tactile-btn rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-lg cursor-default">
            <div className="w-14 h-14 rounded-2xl bg-[#006B5E]/10 text-[#006B5E] flex items-center justify-center shrink-0">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold font-serif text-[#212429] flex items-center">
                <AnimatedCounter target={12967} duration={2000} suffix="+" trigger={efficiencyInView} />
              </div>
              <p className="text-xs font-bold text-[#57423A]">Households Covered</p>
              <span className="text-[10px] text-[#8B7268] font-medium">Direct Segregated Pickup</span>
            </div>
          </motion.div>
          {/* Counter 2: Km Less Travelled */}
          <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="civic-card tactile-btn rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-lg cursor-default">
            <div className="w-14 h-14 rounded-2xl bg-[#A03C00]/10 text-[#A03C00] flex items-center justify-center shrink-0">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold font-serif text-[#212429] flex items-center">
                <AnimatedCounter target={129} duration={2000} suffix=" Km" trigger={efficiencyInView} />
              </div>
              <p className="text-xs font-bold text-[#57423A]">Less Travelled</p>
              <span className="text-[10px] text-[#8B7268] font-medium">Optimized GIS Auto-Routing</span>
            </div>
          </motion.div>
          {/* Counter 3: Visitors Today */}
          <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="civic-card tactile-btn rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-lg cursor-default">
            <div className="w-14 h-14 rounded-2xl bg-[#805200]/10 text-[#805200] flex items-center justify-center shrink-0">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold font-serif text-[#212429]">
                <AnimatedCounter target={124} duration={2000} trigger={efficiencyInView} />
              </div>
              <p className="text-xs font-bold text-[#57423A]">Visitors Today</p>
              <span className="text-[10px] text-[#8B7268] font-medium">Citizen Center Check-ins</span>
            </div>
          </motion.div>
          {/* Counter 4: Centre's Efficiency Benchmark */}
          <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="civic-card tactile-btn rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-lg cursor-default">
            <div className="w-14 h-14 rounded-2xl bg-[#006B5E]/10 text-[#006B5E] flex items-center justify-center shrink-0">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold font-serif text-[#006B5E] flex items-center">
                <AnimatedCounter target={98.4} decimals={1} duration={2000} suffix="%" trigger={efficiencyInView} />
              </div>
              <p className="text-xs font-bold text-[#57423A]">Centre's Efficiency</p>
              <span className="text-[10px] text-[#8B7268] font-medium">ULB Grade A+ Benchmark</span>
            </div>
          </motion.div>
        </div>
      </motion.section>
      {/* END: Section5Efficiency */}

      {/* Reactive QR Modal */}
      {isQRModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          id="qr-modal" role="dialog"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl relative bg-white"
          >
            <motion.button
              aria-label="Close Modal"
              className="absolute top-4 right-4 p-1.5 rounded-full text-[#8B7268] hover:bg-gray-100 hover:text-black transition-colors cursor-pointer"
              onClick={() => setIsQRModalOpen(false)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg>
            </motion.button>
            <span className="text-xs font-bold text-[#A03C00] uppercase tracking-wider">Sanitary Worker Digital Check-In</span>
            <h3 className="font-serif text-xl font-bold text-[#212429] mt-1 mb-4">Official Beat Login Terminal</h3>
            <div className="bg-white p-4 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-inner inline-block my-2">
              <svg className="w-48 h-48 text-[#212429]" fill="currentColor" viewBox="0 0 100 100">
                <rect fill="#212429" height="25" width="25" x="10" y="10"></rect>
                <rect fill="#FFFFFF" height="15" width="15" x="15" y="15"></rect>
                <rect fill="#212429" height="9" width="9" x="18" y="18"></rect>
                <rect fill="#212429" height="25" width="25" x="65" y="10"></rect>
                <rect fill="#FFFFFF" height="15" width="15" x="70" y="15"></rect>
                <rect fill="#212429" height="9" width="9" x="73" y="18"></rect>
                <rect fill="#212429" height="25" width="25" x="10" y="65"></rect>
                <rect fill="#FFFFFF" height="15" width="15" x="15" y="70"></rect>
                <rect fill="#212429" height="9" width="9" x="18" y="73"></rect>
                <rect height="6" width="6" x="42" y="12"></rect>
                <rect height="6" width="6" x="52" y="12"></rect>
                <rect height="10" width="6" x="42" y="24"></rect>
                <rect height="6" width="6" x="52" y="28"></rect>
                <rect height="6" width="10" x="12" y="42"></rect>
                <rect height="6" width="8" x="28" y="42"></rect>
                <rect height="16" width="16" x="42" y="42"></rect>
                <rect height="8" width="10" x="64" y="42"></rect>
                <rect height="8" width="8" x="80" y="42"></rect>
                <rect height="12" width="8" x="42" y="64"></rect>
                <rect height="6" width="12" x="56" y="64"></rect>
                <rect height="8" width="16" x="72" y="64"></rect>
                <rect height="8" width="14" x="48" y="80"></rect>
                <rect height="10" width="10" x="68" y="78"></rect>
              </svg>
            </div>
            <p className="text-xs text-[#57423A] mt-2">
              Scan via the <span className="font-bold text-[#A03C00]">T.A.R.G.E.T Safai Mitra App</span> to mark geo-tagged field presence for Shift 1.
            </p>
            <div className="mt-5">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="tactile-btn w-full py-2.5 bg-[#A03C00] text-white font-bold text-xs rounded-xl shadow cursor-pointer"
                onClick={() => setIsQRModalOpen(false)}
              >
                Close Scanner
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}

    </div>
  );
};

export default Landing;
