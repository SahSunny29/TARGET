import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { motion } from 'framer-motion';
import webLoginVid from '../assets/web_login.mp4';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAppStore();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login({ name: userId || 'Manager', role: 'supervisor' });
    navigate('/dashboard');
  };

  return (
    <motion.main
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
      className="fixed inset-0 w-screen h-screen max-h-screen overflow-hidden flex flex-col lg:flex-row selection:bg-[#DEC0B5] selection:text-[#792C00] select-none"
    >

      {/* LEFT SECTION (Branding & Civic Context, 62% width on desktop) */}
      <motion.section
        variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0, transition: { ease: [0.34, 1.56, 0.64, 1], duration: 0.6 } } }}
        className="relative w-full lg:w-[62%] h-full flex flex-col justify-between overflow-hidden bg-[#212429] text-white shrink-0"
      >

        {/* Ambient Looping Video Layer */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <video
            className="w-full h-full object-cover opacity-55 scale-105 filter saturate-85 brightness-95"
            src={webLoginVid}
            autoPlay
            muted
            loop
            playsInline
          />
          {/* Civic Editorial Warm Overlay Gradient */}
          <div className="absolute inset-0 video-overlay-gradient"></div>
          <div className="absolute inset-0 bg-radial from-transparent via-[#212429]/40 to-[#212429]/80"></div>
        </div>

        {/* Left Header / Institutional Watermark Bar */}
        <header className="relative z-10 p-5 sm:p-6 lg:p-8 py-4 flex items-center justify-between shrink-0">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15">
            <span className="w-2 h-2 rounded-full bg-[#9CEFDE] animate-pulse"></span>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-white/90">Institutional Waste Recovery Initiative</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-white/70 tracking-wide">
            <span>National Cleanliness Framework</span>
            <span className="opacity-40">•</span>
            <span>Circular Economy</span>
          </div>
        </header>

        {/* Center Branding & Mission Statement */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-12 py-2 my-auto max-w-2xl">
          {/* Badge */}
          <div className="inline-block mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFC9B4] bg-[#792C00]/60 px-2.5 py-0.5 rounded-[4px] border border-[#DEC0B5]/30">
              Govt. Certified Environmental Operations
            </span>
          </div>

          {/* Main Acronym Title */}
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white drop-shadow-sm leading-none">
            T.A.R.G.E.T
          </h1>

          {/* Full Expansion & Civic Tagline */}
          <p className="mt-2.5 text-base sm:text-lg font-medium text-white/95 leading-snug font-sans max-w-xl">
            Tag Automated Routing & Garbage Efficiency &amp; Technology.
          </p>

          <p className="mt-2 text-xs sm:text-sm text-white/75 font-normal leading-relaxed max-w-lg border-l-2 border-[#D86126] pl-3">
            Empowering standardized circular recycling, transparent chain-of-custody audits, and verified municipal waste valorization across India's recovery ecosystems.
          </p>

          {/* Civic Impact Pillars */}
          <div className="mt-4 grid grid-cols-3 gap-3 max-w-md pt-3 border-t border-white/15">
            <div>
              <div className="font-serif text-lg sm:text-xl font-bold text-[#FFC9B4]">100%</div>
              <div className="text-[11px] text-white/70 mt-0.5">Garbage Collection Traceability</div>
            </div>
            <div>
              <div className="font-serif text-lg sm:text-xl font-bold text-[#9CEFDE]">Zero</div>
              <div className="text-[11px] text-white/70 mt-0.5">Untracked Landfill</div>
            </div>
            <div>
              <div className="font-serif text-lg sm:text-xl font-bold text-[#FFDDB5]">Civic</div>
              <div className="text-[11px] text-white/70 mt-0.5">National Compliance</div>
            </div>
          </div>
        </div>

        {/* Left Section Footer: Uniformly Scaled Official Partner Logos */}
        <footer className="relative z-10 p-5 sm:p-6 lg:p-8 py-3 bg-gradient-to-t from-[#191C21]/95 via-[#191C21]/60 to-transparent shrink-0">
          <div className="text-[10px] uppercase tracking-widest font-semibold text-white/60 mb-2">
            Institutional &amp; Mission Partners
          </div>

          {/* Logo Row with Uniform Scale */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="logo-badge rounded-[6px] h-10 sm:h-11 px-2.5 py-1 flex items-center justify-center min-w-[90px] sm:min-w-[110px]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMw7xZuSJtFLyRDNyzcVR3NKTGWjTNF4W-XvH56QOG8ZToKqJ0zG_M2ZBJ91ARLYwo5xOmoZRngF3hy1XEK0WgzFC_akYqRJYRF0Wxc2hzimHIKR0suqFQWD4-L_ZXeWU4xKppIHFrx13Kf18avVeQLYdvdNdvbRF8-wL1auvMkoam05l7q6313VCHC16m_-J1zMm4o0RHLMjv0QWUvZm3IHOvL0ZM2In8GCW91oEyhrGLoRPB-8I_rA"
                alt="T.A.R.G.E.T Brand Logo"
                className="max-h-full max-w-[100px] sm:max-w-[120px] w-auto object-contain"
              />
            </div>
            <div className="logo-badge rounded-[6px] h-10 sm:h-11 px-2.5 py-1 flex items-center justify-center min-w-[90px] sm:min-w-[100px]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxRe5ujYH5n2HUrEpyj4vHvezdyxBT5USEyav9jgzKiskn_g6rn2G1mfAsgcNEByDZlPvAdEH64sWZFJ_PLX5l86Tp_ZhXbXYkFvVWgkchfqW2DDAqf6aIihW3MS7cCqV6zeqesogunreIFY5DPqSpePujYPsyJsZOZpmyA59r_rJqlGAR_Cw7EKgNlpM_Fjelqps1Tmx2hk_j8m9gfe5UvGCsADuWGwlT8oTKnlsYyNBw-8GnrJfEvA"
                alt="Swachh Bharat Mission Logo"
                className="max-h-full max-w-[90px] sm:max-w-[100px] w-auto object-contain"
              />
            </div>
            <div className="logo-badge rounded-[6px] h-10 sm:h-11 px-2.5 py-1 flex items-center justify-center min-w-[80px] sm:min-w-[90px]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDLIJ5vutXBLaIN2U5l-7tQezZ-I_tvAK1cj6HzSWVuZJAfJ5IhrK4n1vTkvewm_EWV6p6xfbc3VbN98lyecBPKLiQaru7XmTZYA80-tOtpBcjupKe63Z2cWr1GpGQ_g-6Uqd4idIqMVfd1WYSIviHwI8gVbiudr-Qd3fjTxyjA1YnPz7GK32_2PPP9ou2BPaeXi6AcZKQDwU6Q3TAaF4YPCEPbOJ_ncQMBpS87JjRcn-Qo-vUYckeINA"
                alt="Azadi Ka Amrit Mahotsav Logo"
                className="max-h-full max-w-[80px] sm:max-w-[90px] w-auto object-contain"
              />
            </div>
            <div className="logo-badge rounded-[6px] h-10 sm:h-11 px-2.5 py-1 flex items-center justify-center min-w-[40px] sm:min-w-[50px]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDygKhgA7udA03kNVyDc2nDcKdPIkhR66scWjlWd7BszzygrBJNfl2jTfloeXQco4OQXI4KgVnEowSJsyYBTomNqrIAA-xvxqGB_nGhCjKC0apDnWGBbMgeCUtRVGOAapK6HeFYnnU6Spba4K5rKWGBKGDaMAA6effG7XEZPVF-T65MBkJfMzDoBukaXXjq2nbhPZcxZO2qSBuaFvc4uSFuOnJ9xqgX-yV_vDLaRj-XzrW6s_eR4umdtg"
                alt="State Emblem of India"
                className="max-h-full max-w-[34px] sm:max-w-[40px] w-auto object-contain"
              />
            </div>
          </div>
        </footer>

      </motion.section>

      {/* RIGHT SECTION (Authentication & Administrative Access, 38% width on desktop) */}
      <motion.section
        variants={{ hidden: { opacity: 0, x: 20 }, visible: { opacity: 1, x: 0, transition: { ease: [0.34, 1.56, 0.64, 1], duration: 0.6 } } }}
        className="w-full lg:w-[38%] h-full bg-[#F1F0EA] flex flex-col justify-between p-4 sm:p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-[#8B7267]/20 relative overflow-hidden shrink-0"
      >

        {/* Top Section: Institutional Banner & System Time indicator */}
        <div className="w-full max-w-sm mx-auto my-auto flex flex-col justify-center">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#8B7267]/15 mb-3 text-xs text-[#57423A]">
            <span className="font-medium tracking-wide">Portal Node: <span className="font-semibold text-[#212429]">MRF-IND-DL01</span></span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#006B5E]"></span>
              <span className="font-semibold text-[#006B5E]">Secure Session (256-Bit)</span>
            </span>
          </div>

          {/* Main Heading: Material Recovery Facility (MRF) */}
          <div className="text-center mb-3">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-[#A03C00] bg-[#FFDBCD]/50 px-2.5 py-0.5 rounded-[4px] inline-block mb-1">
              Resource Governance Portal
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#191C21] tracking-tight leading-snug">
              Material Recovery Facility (MRF)
            </h2>
            <p className="text-[11px] sm:text-xs text-[#57423A] mt-0.5">
              Municipal &amp; Industrial Waste Stream Management System
            </p>
          </div>

          {/* Distinct Login Card: Manager's Login */}
          <motion.div
            whileHover={{ boxShadow: "0 6px 14px rgba(33, 36, 41, 0.08), 0 2px 4px rgba(33, 36, 41, 0.04)" }}
            transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.25 }}
            className="bg-[#FFFFFF] rounded-[8px] border border-[#DFC0B4] p-4 sm:p-5 shadow-sm"
          >

            {/* Card Header */}
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#DEC0B5]/40">
              <div>
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#212429]">
                  Manager's Login
                </h3>
                <p className="text-[11px] text-[#57423A]">
                  Authorized facility supervisors &amp; site officers
                </p>
              </div>
              {/* Security Icon Shield */}
              <div className="w-8 h-8 rounded-[4px] bg-[#F2F3FA] text-[#006B5E] flex items-center justify-center border border-[#8B7267]/20">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>

            {/* Login Form */}
            <form className="space-y-3" onSubmit={handleLogin} autoComplete="off">

              {/* User Id Field */}
              <div>
                <label htmlFor="userId" className="block text-[11px] font-semibold text-[#212429] uppercase tracking-wider mb-1">
                  User Id / Officer ID <span className="text-[#BA1A1A]">*</span>
                </label>
                <div className="relative rounded-[4px] bg-[#FFFFFF] border border-[#DFC0B4] focus-within:border-[#792C00] focus-within:ring-1 focus-within:ring-[#792C00] shadow-sm transition-all">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-[#8B7267]">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="userId"
                    name="userId"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="e.g. MRF-SUP-4821"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    className="w-full pl-8 pr-3 py-2 text-xs text-[#212429] placeholder-[#8B7267]/60 bg-transparent rounded-[4px] focus:outline-none"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-[11px] font-semibold text-[#212429] uppercase tracking-wider mb-1">
                  Password <span className="text-[#BA1A1A]">*</span>
                </label>
                <div className="relative rounded-[4px] bg-[#FFFFFF] border border-[#DFC0B4] focus-within:border-[#792C00] focus-within:ring-1 focus-within:ring-[#792C00] shadow-sm transition-all">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-[#8B7267]">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="new-password"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    className="w-full pl-8 pr-9 py-2 text-xs text-[#212429] placeholder-[#8B7267]/60 bg-transparent rounded-[4px] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#8B7267] hover:text-[#212429] focus:outline-none cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Controls: Remember Me & Forgot Password */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    name="rememberMe"
                    defaultChecked
                    className="custom-checkbox w-3.5 h-3.5 rounded-[2px] border border-[#8B7267]/50 text-[#A03C00] focus:ring-0 focus:outline-none transition"
                  />
                  <span className="text-[11px] font-medium text-[#212429]">Remember me</span>
                </label>

                <a href="#forgot" className="text-[11px] font-semibold text-[#A03C00] hover:text-[#D86126] transition-colors underline-offset-2 hover:underline">
                  Forgot Password?
                </a>
              </div>

              {/* Primary Action Button (Login) strictly styled from DESIGN.md */}
              <div className="pt-1">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02, backgroundColor: "#D86126" }}
                  whileTap={{ scale: 0.98, backgroundColor: "#792C00" }}
                  transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.15 }}
                  className="w-full bg-[#A03C00] text-[#FFFFFF] font-sans font-semibold text-xs py-2.5 px-4 rounded-[4px] shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#FFFFFF] focus:ring-offset-2 focus:ring-offset-[#A03C00] cursor-pointer"
                >
                  <span>Login to Facility Console</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </motion.button>
              </div>

            </form>

            {/* Security notice in card */}
            <div className="mt-3 pt-2.5 border-t border-[#DEC0B5]/30 flex items-center gap-1.5 text-[10px] text-[#57423A]">
              <svg className="w-3 h-3 text-[#006B5E] shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Certified Facility Access: IP log &amp; biometric multi-factor enabled.</span>
            </div>

          </motion.div>

          {/* Secondary Action Button (Admin Login) Outside the card as specified */}
          <div className="mt-3.5 text-center">
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#8B7267]/20"></div>
              <span className="flex-shrink mx-2 text-[10px] uppercase tracking-wider text-[#57423A] font-semibold">Elevated Credentials</span>
              <div className="flex-grow border-t border-[#8B7267]/20"></div>
            </div>

            {/* Secondary Button strictly adhering to DESIGN.md */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, backgroundColor: "#F8F9FF", borderColor: "#212429" }}
              whileTap={{ scale: 0.98 }}
              transition={{ ease: [0.34, 1.56, 0.64, 1], duration: 0.15 }}
              className="mt-1 w-full bg-[#FFFFFF] text-[#212429] font-sans font-semibold text-xs py-2 px-3 rounded-[4px] border border-[#8B7267]/40 shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#8B7267]/50 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 text-[#805200]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              <span>Admin Login</span>
            </motion.button>

            <p className="text-[10px] text-[#57423A] mt-1">
              For Regional Commissioners, SBM Auditors &amp; Municipal Administrators
            </p>
          </div>

        </div>

        {/* Right Footer: Institutional Support & Compliance */}
        <footer className="w-full max-w-sm mx-auto pt-3 border-t border-[#8B7267]/15 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#57423A] gap-1 shrink-0">
          <div>
            <span>Helpdesk: <a href="tel:1800110033" className="font-semibold text-[#792C00] hover:underline">1800-11-0033</a></span>
          </div>
          <div className="flex items-center gap-2">
            <a href="#help" className="hover:text-[#212429] underline-offset-2 hover:underline">MRF Guidelines</a>
            <span>•</span>
            <a href="#privacy" className="hover:text-[#212429] underline-offset-2 hover:underline">Data Protection</a>
          </div>
        </footer>

      </motion.section>

    </motion.main>
  );
};

export default Login;
