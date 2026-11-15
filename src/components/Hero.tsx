import React, { useState } from 'react';
import {
  ArrowRight,
  Download,
  Sliders,
  Sun,
  ShieldCheck,
  Maximize2,
  Thermometer,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { BRAND_INFO, CORE_POSSIBILITIES } from '../data/catalogData';
import virtualLivingSuiteImg from '../assets/images/virtual_living_suite_1794703159243.jpg';
import virtualVillaFacadeImg from '../assets/images/virtual_villa_facade_1794704263445.jpg';
import virtualWallTouchImg from '../assets/images/virtual_wall_touch_1794704262472.jpg';

interface HeroProps {
  onExploreAutomation: () => void;
  onExploreConnectivity: () => void;
  onSelectPossibility: (id: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onExploreAutomation,
  onExploreConnectivity,
  onSelectPossibility,
}) => {
  // Interactive Room Mini-Sim in the Hero Carrier
  const [heroView, setHeroView] = useState<'interior' | 'villa' | 'touchpanel'>('interior');
  const [lightsOn, setLightsOn] = useState(true);
  const [lightLevel, setLightLevel] = useState(75);
  const [curtainOpen, setCurtainOpen] = useState(true);
  const [climateTemp, setClimateTemp] = useState(22.5);
  const [securityArmed, setSecurityArmed] = useState(false);

  const heroImages = {
    interior: {
      src: virtualLivingSuiteImg,
      label: 'Architectural Living Suite',
      badge: 'Cove, Chandelier & Dual Curtains',
    },
    villa: {
      src: virtualVillaFacadeImg,
      label: 'Smart Villa Exterior',
      badge: 'Façade Lighting & Dual-Floor Drapes',
    },
    touchpanel: {
      src: virtualWallTouchImg,
      label: 'Wall Touch Suite',
      badge: 'Glass Touch Panel · Cove & Curtains',
    },
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-20 border-b border-[#E8DFD3] dark:border-[#202833]">
      {/* Subtle luxury ambient background glows */}
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-[#E2BE58]/10 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-0 -ml-40 w-80 h-80 rounded-full bg-[#0F4C81]/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Column 1: Editorial Headline & Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            {/* Top Brand Kicker */}
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.25em] uppercase text-[#9E7A17] dark:text-[#E2BE58]">
              <span className="w-8 h-[1px] bg-[#C59B27]" />
              <span>Complete Home Automation</span>
            </div>

            {/* Display Headline */}
            <h1 className="font-['Cinzel'] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#161B22] dark:text-[#F3F4F6] leading-[1.08] text-balance">
              The Intelligent <br />
              <span className="font-['Cormorant_Garamond'] italic font-normal text-[#C59B27] dark:text-[#E2BE58]">
                Home.
              </span>
            </h1>

            {/* Catalog Subheading */}
            <p className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl italic text-[#4A4033] dark:text-[#D1D5DB] font-normal">
              "{BRAND_INFO.subheadline}"
            </p>

            <p className="text-base text-[#574D3F] dark:text-[#9BA3AF] max-w-xl leading-relaxed">
              Bring everyday systems together through one connected, thoughtfully designed ecosystem. 
              From architectural wired KNX backbones to seamless wireless smart relays, experience effortless living engineered without compromise.
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onExploreAutomation}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-bold tracking-wider uppercase text-white bg-gradient-to-r from-[#182330] via-[#0F4C81] to-[#1C3B5E] hover:from-[#C59B27] hover:to-[#9E7A17] rounded-lg shadow-md transition-all duration-300 cursor-pointer"
              >
                <span>Interactive Automation Flow</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreConnectivity}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#1E2229] dark:text-white bg-white/80 dark:bg-[#1B232D] hover:bg-[#F2ECE1] dark:hover:bg-[#25303D] border border-[#DDD3C4] dark:border-[#2D3847] rounded-lg transition-colors cursor-pointer"
              >
                <span>Device Connectivity Map</span>
                <Sliders className="w-4 h-4 text-[#C59B27]" />
              </button>

              <a
                href={BRAND_INFO.catalogPdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3.5 text-xs font-medium tracking-wide text-[#7C6C57] dark:text-[#9BA3AF] hover:text-[#C59B27] transition-colors"
                title="View original 17-page product brochure"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF Catalog</span>
              </a>
            </div>

            {/* Adjacency Trust Markers (§1.H) */}
            <div className="pt-4 border-t border-[#E8DFD3] dark:border-[#222B35] grid grid-cols-3 gap-4">
              <div>
                <span className="font-['JetBrains_Mono'] block text-2xl font-bold text-[#1E2229] dark:text-white tabular-nums">
                  12+
                </span>
                <span className="text-xs text-[#7C6C57] dark:text-[#9BA3AF] font-medium">
                  Integrated Domains
                </span>
              </div>
              <div>
                <span className="font-['JetBrains_Mono'] block text-2xl font-bold text-[#C59B27] tabular-nums">
                  100%
                </span>
                <span className="text-xs text-[#7C6C57] dark:text-[#9BA3AF] font-medium">
                  In-Wall Retrofit Ready
                </span>
              </div>
              <div>
                <span className="font-['JetBrains_Mono'] block text-2xl font-bold text-[#0F4C81] dark:text-[#38BDF8] tabular-nums">
                  KNX · Zigbee
                </span>
                <span className="text-xs text-[#7C6C57] dark:text-[#9BA3AF] font-medium">
                  Open Certified Bus
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Interactive Smart Living Room Preview Carrier with Real Web Images */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl bg-gradient-to-b from-[#F5EFEB] to-[#EBE2D5] dark:from-[#182029] dark:to-[#12161B] p-6 sm:p-7 border border-[#DDD3C4] dark:border-[#2B3542] shadow-xl">
              {/* Header inside carrier */}
              <div className="flex items-center justify-between pb-3 border-b border-[#DDD3C4] dark:border-[#26313E]">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#C59B27]" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[#1E2229] dark:text-white font-['Cinzel']">
                    Living Suite · Live Room State
                  </span>
                </div>
                <span className="text-[11px] font-['JetBrains_Mono'] text-[#7C6C57] dark:text-[#9BA3AF]">
                  Connected: KNX Bus
                </span>
              </div>

              {/* View Switcher Controls (Interior / Villa / Touchpanel) */}
              <div className="pt-3 flex items-center justify-between text-xs">
                <span className="text-[10px] uppercase font-['JetBrains_Mono'] text-[#7C6C57] dark:text-[#9BA3AF]">
                  Perspective:
                </span>
                <div className="flex items-center gap-1.5">
                  {(['interior', 'villa', 'touchpanel'] as const).map((viewKey) => (
                    <button
                      key={viewKey}
                      onClick={() => setHeroView(viewKey)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer capitalize ${
                        heroView === viewKey
                          ? 'bg-[#1E2530] text-white ring-1 ring-[#C59B27] shadow-sm'
                          : 'bg-white/70 dark:bg-[#1E2631] text-[#635747] dark:text-[#CBD5E1] hover:text-[#1E2229]'
                      }`}
                    >
                      {viewKey === 'interior' ? 'Living Room' : viewKey === 'villa' ? 'Villa Facade' : 'Wall Touch'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Real Architectural Photography with Live Lighting Dimming & Motorized Curtains across all 3 Tabs */}
              <div className="relative my-4 rounded-xl aspect-[4/3] w-full overflow-hidden border border-[#DDD3C4] dark:border-[#2E3948] shadow-inner bg-[#12161B] group">
                <img
                  src={heroImages[heroView].src}
                  alt={heroImages[heroView].label}
                  referrerPolicy="no-referrer"
                  style={{
                    filter: `brightness(${(
                      (lightsOn ? 0.56 + (lightLevel / 100) * 0.48 : 0.4) +
                      (curtainOpen ? 0.12 : -0.08)
                    ).toFixed(2)})`,
                  }}
                  className="w-full h-full object-cover transition-[filter,transform] duration-500 group-hover:scale-[1.02]"
                />

                {/* TAB 1: LIVING ROOM PERSPECTIVE */}
                {heroView === 'interior' && (
                  <>
                    {/* Panoramic Window Sheer Curtain & Blackout Drapes */}
                    <div className="absolute left-[19.8%] top-[28.8%] w-[60.4%] h-[43.4%] overflow-hidden pointer-events-none">
                      <div
                        style={{
                          height: curtainOpen ? '18%' : '100%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, rgba(250,245,235,0.68) 0px, rgba(226,216,198,0.48) 7px, rgba(255,252,245,0.72) 14px)',
                        }}
                        className="absolute top-0 left-0 right-0 backdrop-blur-[1px] border-b border-[#C59B27]/80 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div
                        style={{
                          width: curtainOpen ? '7.5%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 9px, #12171E 18px)',
                        }}
                        className="absolute top-0 bottom-0 left-0 border-r border-[#C59B27]/40 shadow-[6px_0_16px_rgba(0,0,0,0.45)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div
                        style={{
                          width: curtainOpen ? '7.5%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 9px, #12171E 18px)',
                        }}
                        className="absolute top-0 bottom-0 right-0 border-l border-[#C59B27]/40 shadow-[-6px_0_16px_rgba(0,0,0,0.45)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                    </div>

                    {/* Ambient Room Darkness Layer */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#070A0F] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn
                          ? Math.max(0, (1 - lightLevel / 100) * (curtainOpen ? 0.36 : 0.62))
                          : curtainOpen
                          ? 0.45
                          : 0.78,
                      }}
                    />

                    {/* Multi-Zone Lighting Washes (Cove + Chandelier + Art Washers) */}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 left-[10%] right-[10%] h-[28%] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn ? (lightLevel / 100) * 0.85 : 0,
                        background:
                          'radial-gradient(ellipse 85% 95% at 50% 40%, rgba(245,184,65,0.9) 0%, rgba(245,184,65,0.22) 55%, transparent 100%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-[34%] top-[18%] w-[32%] h-[36%] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn ? (lightLevel / 100) * 0.92 : 0,
                        background:
                          'radial-gradient(circle at 50% 45%, rgba(255,235,175,0.92) 0%, rgba(245,184,65,0.4) 40%, transparent 72%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-0 top-[24%] w-[16%] h-[52%] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn ? (lightLevel / 100) * 0.78 : 0,
                        background:
                          'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(252,211,77,0.75) 0%, transparent 78%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute right-0 top-[24%] w-[16%] h-[52%] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn ? (lightLevel / 100) * 0.78 : 0,
                        background:
                          'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(252,211,77,0.75) 0%, transparent 78%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                  </>
                )}

                {/* TAB 2: VILLA FACADE PERSPECTIVE */}
                {heroView === 'villa' && (
                  <>
                    {/* Upper Floor Glass Gallery Windows: Dimming + Sheer & Blackout Drapes */}
                    <div className="absolute left-[29.6%] top-[23.2%] w-[40.8%] h-[13.8%] overflow-hidden pointer-events-none">
                      {/* Interior darkness behind glass when Villa lights dim or turn OFF */}
                      <div
                        className="absolute inset-0 bg-[#090E17] transition-opacity duration-500"
                        style={{ opacity: lightsOn ? (1 - lightLevel / 100) * 0.72 : 0.88 }}
                      />
                      {/* Warm interior radiance boost when bright */}
                      <div
                        className="absolute inset-0 transition-opacity duration-500"
                        style={{
                          opacity: lightsOn ? (lightLevel / 100) * 0.55 : 0,
                          background: 'linear-gradient(180deg, rgba(251,191,36,0.65) 0%, rgba(245,158,11,0.2) 100%)',
                          mixBlendMode: 'screen',
                        }}
                      />
                      {/* Upper Sheer Curtain */}
                      <div
                        style={{
                          height: curtainOpen ? '18%' : '100%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, rgba(250,245,235,0.65) 0px, rgba(226,216,198,0.45) 6px, rgba(255,252,245,0.7) 12px)',
                        }}
                        className="absolute top-0 left-0 right-0 backdrop-blur-[1px] border-b border-[#C59B27]/80 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      {/* Upper Left & Right Blackout Drapes */}
                      <div
                        style={{
                          width: curtainOpen ? '7%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 7px, #12171E 14px)',
                        }}
                        className="absolute top-0 bottom-0 left-0 border-r border-[#C59B27]/40 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div
                        style={{
                          width: curtainOpen ? '7%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 7px, #12171E 14px)',
                        }}
                        className="absolute top-0 bottom-0 right-0 border-l border-[#C59B27]/40 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                    </div>

                    {/* Ground Floor Living Pavilion Glass Windows: Dimming + Sheer & Blackout Drapes */}
                    <div className="absolute left-[29.6%] top-[44.3%] w-[40.8%] h-[17.5%] overflow-hidden pointer-events-none">
                      {/* Interior darkness behind glass when Villa lights dim or turn OFF */}
                      <div
                        className="absolute inset-0 bg-[#090E17] transition-opacity duration-500"
                        style={{ opacity: lightsOn ? (1 - lightLevel / 100) * 0.72 : 0.88 }}
                      />
                      {/* Warm interior radiance boost when bright */}
                      <div
                        className="absolute inset-0 transition-opacity duration-500"
                        style={{
                          opacity: lightsOn ? (lightLevel / 100) * 0.55 : 0,
                          background: 'linear-gradient(180deg, rgba(251,191,36,0.65) 0%, rgba(245,158,11,0.2) 100%)',
                          mixBlendMode: 'screen',
                        }}
                      />
                      {/* Ground Sheer Curtain */}
                      <div
                        style={{
                          height: curtainOpen ? '18%' : '100%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, rgba(250,245,235,0.65) 0px, rgba(226,216,198,0.45) 6px, rgba(255,252,245,0.7) 12px)',
                        }}
                        className="absolute top-0 left-0 right-0 backdrop-blur-[1px] border-b border-[#C59B27]/80 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      {/* Ground Left & Right Blackout Drapes */}
                      <div
                        style={{
                          width: curtainOpen ? '7%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 7px, #12171E 14px)',
                        }}
                        className="absolute top-0 bottom-0 left-0 border-r border-[#C59B27]/40 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div
                        style={{
                          width: curtainOpen ? '7%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 7px, #12171E 14px)',
                        }}
                        className="absolute top-0 bottom-0 right-0 border-l border-[#C59B27]/40 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                    </div>

                    {/* Evening Ambient Soffit & Pool Reflection Dimming Layer */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#060911] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn ? (1 - lightLevel / 100) * 0.42 : 0.62,
                      }}
                    />

                    {/* Roof Soffit Strip & Patio Glow Boost when Lights ON */}
                    <div
                      aria-hidden="true"
                      className="absolute left-[14%] right-[14%] top-[14%] h-[14%] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn ? (lightLevel / 100) * 0.68 : 0,
                        background:
                          'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(251,191,36,0.75) 0%, transparent 75%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                  </>
                )}

                {/* TAB 3: WALL TOUCH PERSPECTIVE */}
                {heroView === 'touchpanel' && (
                  <>
                    {/* Background Living Room Panoramic Window: Sheer Curtain + Blackout Drapes */}
                    <div className="absolute left-[21.0%] top-[28.0%] w-[42.1%] h-[48.0%] overflow-hidden pointer-events-none">
                      <div
                        style={{
                          height: curtainOpen ? '18%' : '100%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, rgba(250,245,235,0.68) 0px, rgba(226,216,198,0.48) 7px, rgba(255,252,245,0.72) 14px)',
                        }}
                        className="absolute top-0 left-0 right-0 backdrop-blur-[1px] border-b border-[#C59B27]/80 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div
                        style={{
                          width: curtainOpen ? '7.5%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 9px, #12171E 18px)',
                        }}
                        className="absolute top-0 bottom-0 left-0 border-r border-[#C59B27]/40 shadow-[6px_0_16px_rgba(0,0,0,0.45)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div
                        style={{
                          width: curtainOpen ? '7.5%' : '50.5%',
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #1A2029 0px, #252D38 9px, #12171E 18px)',
                        }}
                        className="absolute top-0 bottom-0 right-0 border-l border-[#C59B27]/40 shadow-[-6px_0_16px_rgba(0,0,0,0.45)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                    </div>

                    {/* Ambient Darkness Layer across the Left Room Opening (keeps foreground wall panel crisp) */}
                    <div
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-[64.5%] bg-[#070A0F] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn
                          ? Math.max(0, (1 - lightLevel / 100) * (curtainOpen ? 0.36 : 0.62))
                          : curtainOpen
                          ? 0.48
                          : 0.8,
                      }}
                    />

                    {/* Ceiling Cove & Living Glow on Left Two-Thirds */}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 left-[2%] w-[58%] h-[32%] transition-opacity duration-500 pointer-events-none"
                      style={{
                        opacity: lightsOn ? (lightLevel / 100) * 0.85 : 0,
                        background:
                          'radial-gradient(ellipse 85% 90% at 50% 42%, rgba(245,184,65,0.9) 0%, rgba(245,184,65,0.22) 55%, transparent 100%)',
                        mixBlendMode: 'screen',
                      }}
                    />

                    {/* Live Wall Touch Display Sync Strip */}
                    <div className="absolute left-[79.6%] top-[56.2%] w-[8.4%] px-1 py-0.5 rounded bg-black/80 border border-[#C59B27]/60 text-center pointer-events-none">
                      <span className="block text-[7px] sm:text-[8px] font-['JetBrains_Mono'] leading-tight text-[#E2BE58] tabular-nums">
                        {lightsOn ? `${lightLevel}%` : 'OFF'} · {curtainOpen ? 'OPN' : 'CLS'}
                      </span>
                    </div>
                  </>
                )}

                {/* Status Badges Overlay */}
                <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md px-3 py-1 rounded text-[11px] font-['JetBrains_Mono'] text-white shadow">
                  Lighting: {lightsOn ? `${lightLevel}% Tunable` : 'Off'}
                </div>
                <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-md px-3 py-1 rounded text-[11px] font-['JetBrains_Mono'] text-[#E2BE58] shadow">
                  Curtains: {curtainOpen ? 'Open (85%)' : 'Blackout Closed'}
                </div>
                <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md px-2.5 py-0.5 rounded text-[10px] font-['JetBrains_Mono'] text-slate-300">
                  {heroImages[heroView].badge}
                </div>
              </div>

              {/* Interactive Direct Controls */}
              <div className="space-y-4 pt-1">
                {/* 1. Lighting Control */}
                <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-white/70 dark:bg-[#1E2631] border border-[#DDD3C4] dark:border-[#2E3947]">
                  <div className="flex items-center gap-3">
                    <Sun className={`w-4 h-4 ${lightsOn ? 'text-[#C59B27]' : 'text-slate-400'}`} />
                    <span className="text-xs font-semibold text-[#1E2229] dark:text-white">
                      Architectural Lighting
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={lightLevel}
                      disabled={!lightsOn}
                      onChange={(e) => setLightLevel(Number(e.target.value))}
                      className="w-20 sm:w-24 accent-[#C59B27] cursor-pointer"
                    />
                    <button
                      onClick={() => setLightsOn(!lightsOn)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded cursor-pointer transition-colors ${
                        lightsOn
                          ? 'bg-[#C59B27] text-white'
                          : 'bg-[#DDD3C4] dark:bg-[#2F3A48] text-[#554A3B] dark:text-[#9BA3AF]'
                      }`}
                    >
                      {lightsOn ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>

                {/* 2. Motorized Curtains & Climate */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setCurtainOpen(!curtainOpen)}
                    className="p-3 rounded-lg bg-white/70 dark:bg-[#1E2631] border border-[#DDD3C4] dark:border-[#2E3947] flex items-center justify-between text-left hover:border-[#C59B27] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Maximize2 className="w-4 h-4 text-[#C59B27]" />
                      <div>
                        <span className="block text-xs font-semibold text-[#1E2229] dark:text-white">
                          Curtains
                        </span>
                        <span className="text-[10px] text-[#7C6C57] dark:text-[#9BA3AF]">
                          {curtainOpen ? 'Open (Daylight)' : 'Blackout Closed'}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="p-3 rounded-lg bg-white/70 dark:bg-[#1E2631] border border-[#DDD3C4] dark:border-[#2E3947] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-[#0F4C81] dark:text-[#38BDF8]" />
                      <div>
                        <span className="block text-xs font-semibold text-[#1E2229] dark:text-white">
                          Climate VRV
                        </span>
                        <span className="text-[10px] text-[#7C6C57] dark:text-[#9BA3AF]">
                          {climateTemp.toFixed(1)}°C
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setClimateTemp(Math.max(18, climateTemp - 0.5))}
                        className="w-6 h-6 rounded bg-[#EAE2D5] dark:bg-[#2B3542] text-xs font-bold text-[#1E2229] dark:text-white hover:bg-[#C59B27] hover:text-white cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        onClick={() => setClimateTemp(Math.min(28, climateTemp + 0.5))}
                        className="w-6 h-6 rounded bg-[#EAE2D5] dark:bg-[#2B3542] text-xs font-bold text-[#1E2229] dark:text-white hover:bg-[#C59B27] hover:text-white cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3. Perimeter Security Arming */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-white/70 dark:bg-[#1E2631] border border-[#DDD3C4] dark:border-[#2E3947]">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck
                      className={`w-4 h-4 ${
                        securityArmed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-xs font-semibold text-[#1E2229] dark:text-white">
                      Perimeter Intrusion System
                    </span>
                  </div>
                  <button
                    onClick={() => setSecurityArmed(!securityArmed)}
                    className={`px-3 py-1 text-[11px] font-bold rounded transition-colors cursor-pointer ${
                      securityArmed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#DDD3C4] dark:bg-[#2E3947] text-[#554A3B] dark:text-[#9BA3AF]'
                    }`}
                  >
                    {securityArmed ? 'ARMED' : 'DISARMED'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 12 Core Possibilities Ribbon (From Page 2 of Catalog) */}
        <div className="mt-16 pt-8 border-t border-[#E8DFD3] dark:border-[#202833]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#9E7A17] dark:text-[#E2BE58]">
                The Possibilities
              </span>
              <h2 className="font-['Cinzel'] text-2xl sm:text-3xl font-bold text-[#1E2229] dark:text-white mt-1">
                Every Element. One Intelligent Home.
              </h2>
            </div>
            <p className="text-xs text-[#7C6C57] dark:text-[#9BA3AF] max-w-md">
              Bring everyday systems together through one connected, thoughtfully designed home.
            </p>
          </div>

          {/* Grid of the 12 catalog categories */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {CORE_POSSIBILITIES.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectPossibility(item.id)}
                className="group p-4 rounded-xl text-left bg-white/70 dark:bg-[#182029] hover:bg-[#FAF5EC] dark:hover:bg-[#202B37] border border-[#E4DACD] dark:border-[#26313E] hover:border-[#C59B27] transition-all duration-200 cursor-pointer shadow-sm hover:shadow"
              >
                <div className="w-8 h-8 rounded-lg mb-3 flex items-center justify-center bg-[#F3EBDD] dark:bg-[#222C38] text-[#9E7A17] dark:text-[#E2BE58] group-hover:bg-[#C59B27] group-hover:text-white transition-colors">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold text-[#1E2229] dark:text-white group-hover:text-[#C59B27] transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] text-[#7C6C57] dark:text-[#9BA3AF] mt-1 leading-snug">
                  {item.desc}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
