import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  ChevronDown, Menu, X, ArrowRight, Building2, BrainCircuit, Workflow, ShieldCheck,
  Building, Landmark, Home, Coins, Activity, Zap, Code2, Bot, Layers, Cloud, Shield, Compass, Search, Scale, BookOpen,
  Linkedin, Facebook, Instagram, Youtube, Globe, LogOut, Fuel, UserCheck, CalendarDays, Briefcase, GraduationCap,
  Boxes
} from "lucide-react";
import { MAIN_NAVIGATION } from "@/data/navigation";
import { SOCIAL_LINKS } from "@/data/social";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { openGlobalSearch } from "@/lib/searchEvents";
import { 
  TOGGLE_MOBILE_MENU_EVENT, 
  OPEN_MOBILE_MENU_EVENT, 
  CLOSE_MOBILE_MENU_EVENT, 
  notifyMobileMenuState 
} from "@/lib/navEvents";
import { useTheme } from "@/context/ThemeContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { usePWA } from "@/context/PWAContext";

const XIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={cn("fill-current", className)} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={cn("fill-current", className)} aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.33a6.33 6.33 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.71a8.18 8.18 0 0 0 4.78 1.52v-3.4a4.85 4.85 0 0 1-1-.14z" />
  </svg>
);

const renderSocialIcon = (iconName: string) => {
  const props = { className: "w-3.5 h-3.5 text-slate-300 group-hover:text-[#e57804] transition-colors" };
  switch (iconName) {
    case "Linkedin": return <Linkedin {...props} />;
    case "X": return <XIcon {...props} />;
    case "Instagram": return <Instagram {...props} />;
    case "Facebook": return <Facebook {...props} />;
    case "TikTok": return <TikTokIcon {...props} />;
    case "YouTube": return <Youtube {...props} />;
    case "Youtube": return <Youtube {...props} />;
    default: return <Globe {...props} />;
  }
};

export const Navbar: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { isAuthenticated, isAdmin, signOut } = useAuth();
  const { isOnline, reconnectedRecently } = usePWA();
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownCloseTimerRef = useRef<number | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const clearDropdownCloseTimer = () => {
    if (dropdownCloseTimerRef.current !== null) {
      window.clearTimeout(dropdownCloseTimerRef.current);
      dropdownCloseTimerRef.current = null;
    }
  };

  const openDropdown = (label: string) => {
    clearDropdownCloseTimer();
    setActiveDropdown(label);
  };

  const scheduleCloseDropdown = () => {
    clearDropdownCloseTimer();
    dropdownCloseTimerRef.current = window.setTimeout(() => {
      setActiveDropdown(null);
      dropdownCloseTimerRef.current = null;
    }, 140);
  };

  useEffect(() => {
    return () => clearDropdownCloseTimer();
  }, []);

  // Expandable search state on desktop navbar
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close menus and search on route change
  useEffect(() => {
    wasOpenRef.current = false;
    setIsOpen(false);
    setActiveDropdown(null);
    setIsSearchExpanded(false);
    setSearchQuery("");
  }, [location.pathname]);

  // Sync mobile bottom tab bar and external nav events
  useEffect(() => {
    const handleToggle = () => setIsOpen((prev) => !prev);
    const handleOpen = () => setIsOpen(true);
    const handleClose = () => setIsOpen(false);

    window.addEventListener(TOGGLE_MOBILE_MENU_EVENT, handleToggle);
    window.addEventListener(OPEN_MOBILE_MENU_EVENT, handleOpen);
    window.addEventListener(CLOSE_MOBILE_MENU_EVENT, handleClose);

    return () => {
      window.removeEventListener(TOGGLE_MOBILE_MENU_EVENT, handleToggle);
      window.removeEventListener(OPEN_MOBILE_MENU_EVENT, handleOpen);
      window.removeEventListener(CLOSE_MOBILE_MENU_EVENT, handleClose);
    };
  }, []);

  useEffect(() => {
    notifyMobileMenuState(isOpen);
  }, [isOpen]);

  // Handle scroll styling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle outside click to close dropdown or collapsed search
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-focus search input when expanded
  useEffect(() => {
    if (isSearchExpanded) {
      searchInputRef.current?.focus();
    }
  }, [isSearchExpanded]);

  // Handle body scroll lock, Escape key, focus trapping & restoration when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      document.body.style.overflow = "hidden";

      // Focus first focusable element inside the drawer after opening
      const focusTimer = setTimeout(() => {
        if (mobileMenuRef.current) {
          const focusables = Array.from(
            mobileMenuRef.current.querySelectorAll<HTMLElement>(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
          focusables[0]?.focus();
        }
      }, 50);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setIsOpen(false);
          menuTriggerRef.current?.focus();
        } else if (e.key === "Tab" && mobileMenuRef.current) {
          const focusables = Array.from(
            mobileMenuRef.current.querySelectorAll<HTMLElement>(
              'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            )
          ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);

          if (focusables.length === 0) {
            e.preventDefault();
            return;
          }

          const firstEl = focusables[0];
          const lastEl = focusables[focusables.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === firstEl || !mobileMenuRef.current.contains(document.activeElement)) {
              e.preventDefault();
              lastEl.focus();
            }
          } else {
            if (document.activeElement === lastEl || !mobileMenuRef.current.contains(document.activeElement)) {
              e.preventDefault();
              firstEl.focus();
            }
          }
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        clearTimeout(focusTimer);
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "";
      if (wasOpenRef.current) {
        menuTriggerRef.current?.focus();
      }
    }
  }, [isOpen]);

  const renderIcon = (name?: string) => {
    const iconClass = "w-4 h-4 text-[#e57804] group-hover:text-white transition-colors shrink-0";
    switch (name) {
      case "Building2": return <Building2 className={iconClass} />;
      case "BrainCircuit": return <BrainCircuit className={iconClass} />;
      case "Workflow": return <Workflow className={iconClass} />;
      case "ShieldCheck": return <ShieldCheck className={iconClass} />;
      case "Building": return <Building className={iconClass} />;
      case "Landmark": return <Landmark className={iconClass} />;
      case "Home": return <Home className={iconClass} />;
      case "Coins": return <Coins className={iconClass} />;
      case "Activity": return <Activity className={iconClass} />;
      case "Zap": return <Zap className={iconClass} />;
      case "Code2": return <Code2 className={iconClass} />;
      case "Bot": return <Bot className={iconClass} />;
      case "Layers": return <Layers className={iconClass} />;
      case "Cloud": return <Cloud className={iconClass} />;
      case "Shield": return <Shield className={iconClass} />;
      case "Compass": return <Compass className={iconClass} />;
      case "Scale": return <Scale className={iconClass} />;
      case "BookOpen": return <BookOpen className={iconClass} />;
      case "Fuel": return <Fuel className={iconClass} />;
      case "UserCheck": return <UserCheck className={iconClass} />;
      case "CalendarDays": return <CalendarDays className={iconClass} />;
      case "Briefcase": return <Briefcase className={iconClass} />;
      case "GraduationCap": return <GraduationCap className={iconClass} />;
      case "Boxes": return <Boxes className={iconClass} />;
      default: return <Layers className={iconClass} />;
    }
  };

  const showOfflineBanner = !isOnline || reconnectedRecently;

  return (
    <header
      className={cn(
        "fixed left-0 right-0 z-50 px-3 sm:px-4 md:px-6 pointer-events-none transition-all duration-300",
        showOfflineBanner ? "top-11 pt-1 md:pt-2" : "top-0 pt-3 md:pt-4"
      )}
    >
      <div className="container mx-auto max-w-7xl">
        <div
          className={cn(
            "pointer-events-auto rounded-2xl border transition-all duration-300 px-4 md:px-6",
            "backdrop-blur-2xl backdrop-saturate-150",
            isDark
              ? cn(
                  "shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]",
                  scrolled
                    ? "bg-[#06152b]/40 border-white/20 shadow-2xl shadow-black/50 py-2.5"
                    : "bg-[#06152b]/40 border-white/15 shadow-xl shadow-black/30 py-3 hover:bg-[#06152b]/30 hover:border-white/25"
                )
              : cn(
                  "shadow-[0_8px_24px_0_rgba(15,23,42,0.08)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]",
                  scrolled
                    ? "bg-white/40 border-slate-200/90 shadow-lg shadow-slate-200/50 py-2.5"
                    : "bg-white/40 border-slate-200/70 shadow-md shadow-slate-200/30 py-3 hover:bg-white/30 hover:border-slate-300"
                )
          )}
        >
          <div className="flex items-center justify-between">
          {/* Brand Identity / Logo */}
          <Link to="/" className="flex items-center group py-0.5">
            <div className="relative h-8 md:h-9 w-auto flex items-center">
              <img
                src={isDark ? "/assets/logos/logo-white.png?v=3" : "/assets/logos/logo-color.png?v=3"}
                alt="Zakeem Solutions"
                width={180}
                height={36}
                decoding="async"
                className="h-8 md:h-9 w-auto object-contain transition-all duration-300 group-hover:scale-[1.02]"
              />
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav ref={dropdownRef} className="hidden lg:flex items-center gap-1 xl:gap-2">
            {MAIN_NAVIGATION.map((item) => {
              const hasDropdown = Boolean(item.children && item.children.length > 0);
              const isActive = activeDropdown === item.label;

              if (!hasDropdown) {
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    onMouseEnter={() => {
                      clearDropdownCloseTimer();
                      setActiveDropdown(null);
                    }}
                    className={cn(
                      "px-3.5 py-2 text-sm font-medium rounded-lg transition-colors",
                      isDark
                        ? "text-slate-200 hover:text-white hover:bg-white/5"
                        : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => openDropdown(item.label)}
                  onMouseLeave={scheduleCloseDropdown}
                  onFocus={() => openDropdown(item.label)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      clearDropdownCloseTimer();
                      setActiveDropdown(null);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      clearDropdownCloseTimer();
                      setActiveDropdown(null);
                    }
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      clearDropdownCloseTimer();
                      setActiveDropdown(isActive ? null : item.label);
                    }}
                    className={cn(
                      "flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer",
                      isActive
                        ? isDark
                          ? "text-white bg-white/10"
                          : "text-slate-950 bg-slate-100 font-semibold"
                        : isDark
                        ? "text-slate-200 hover:text-white hover:bg-white/5"
                        : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
                    )}
                    aria-expanded={isActive}
                    aria-haspopup="true"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 transition-transform duration-200 opacity-70",
                        isActive ? "rotate-180 text-[#e57804]" : ""
                      )}
                    />
                  </button>

                  {/* Desktop Dropdown Mega-Menu */}
                  {isActive && (
                    <div
                      className={cn(
                        "absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[560px] p-4 rounded-2xl backdrop-blur-2xl backdrop-saturate-150 border animate-in fade-in slide-in-from-top-2 duration-200 z-50 before:content-[''] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3",
                        isDark
                          ? "bg-[#081b37]/90 border-white/20 shadow-2xl shadow-black/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]"
                          : "bg-white/95 border-slate-200 shadow-2xl shadow-slate-300/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] text-slate-900"
                      )}
                    >
                      <div className={cn("px-3 py-2 border-b mb-3 flex items-center justify-between", isDark ? "border-white/10" : "border-slate-200")}>
                        <div>
                          <div className="text-xs font-mono uppercase tracking-wider text-[#e57804]">
                            {item.label} Overview
                          </div>
                          <div className={cn("text-xs", isDark ? "text-slate-300" : "text-slate-600")}>{item.description}</div>
                        </div>
                        <Link
                          to={item.href}
                          className="text-xs font-semibold text-[#e57804] hover:text-[#cf6a02] flex items-center gap-1 transition-colors"
                          onClick={() => setActiveDropdown(null)}
                        >
                          <span>View all</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {item.children?.map((sub) => (
                          <Link
                            key={sub.label}
                            to={sub.href}
                            className={cn(
                              "group flex items-start gap-3 p-2.5 rounded-xl transition-colors",
                              isDark ? "hover:bg-white/5" : "hover:bg-slate-100"
                            )}
                            onClick={() => setActiveDropdown(null)}
                          >
                            <div
                              className={cn(
                                "mt-0.5 p-2 rounded-lg border transition-all shrink-0",
                                isDark
                                  ? "bg-white/5 border-white/10 group-hover:bg-[#e57804]/15 group-hover:border-[#e57804]/40"
                                  : "bg-slate-100 border-slate-200 group-hover:bg-[#e57804]/10 group-hover:border-[#e57804]/30"
                              )}
                            >
                              {renderIcon(sub.icon)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    "text-sm font-semibold group-hover:text-[#e57804] transition-colors truncate",
                                    isDark ? "text-white" : "text-slate-900"
                                  )}
                                >
                                  {sub.label}
                                </span>
                                {sub.badge && (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#e57804]/10 text-[#e57804] border border-[#e57804]/20">
                                    {sub.badge}
                                  </span>
                                )}
                              </div>
                              <p className={cn("text-xs line-clamp-2 mt-0.5", isDark ? "text-slate-300" : "text-slate-600")}>
                                {sub.description}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* CTA Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            {/* Desktop Search Toggle / Expandable Input */}
            <div ref={searchContainerRef} className="relative flex items-center">
              {!isSearchExpanded ? (
                <button
                  type="button"
                  onClick={() => setIsSearchExpanded(true)}
                  className={cn(
                    "relative min-w-[44px] min-h-[44px] p-2.5 flex items-center justify-center rounded-lg border transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-[#e57804]",
                    isDark
                      ? "text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border-white/10"
                      : "text-slate-600 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border-slate-200 shadow-sm"
                  )}
                  aria-label="Search site"
                  title="Search site (⌘K)"
                >
                  <Search className="w-4 h-4" />
                </button>
              ) : (
                <div
                  className={cn(
                    "relative min-h-[44px] flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200 w-52 xl:w-64 animate-in fade-in zoom-in-95",
                    isDark
                      ? "bg-[#06152b]/95 border-white/20 text-white shadow-xl shadow-black/50"
                      : "bg-white border-slate-300 text-slate-900 shadow-md"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (searchQuery.trim()) {
                        openGlobalSearch(searchQuery.trim());
                        setIsSearchExpanded(false);
                      } else {
                        searchInputRef.current?.focus();
                      }
                    }}
                    className="text-slate-400 hover:text-[#e57804] transition-colors shrink-0"
                    aria-label="Search"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (searchQuery.trim()) {
                          openGlobalSearch(searchQuery.trim());
                        } else {
                          openGlobalSearch();
                        }
                        setIsSearchExpanded(false);
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        setIsSearchExpanded(false);
                      }
                    }}
                    placeholder="Search site..."
                    className={cn(
                      "w-full bg-transparent text-xs focus:outline-none placeholder:text-slate-400",
                      isDark ? "text-white placeholder:text-slate-500" : "text-slate-900 placeholder:text-slate-400"
                    )}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className={cn(
                        "p-0.5 rounded text-slate-400 hover:text-white shrink-0",
                        !isDark && "hover:text-slate-900"
                      )}
                      aria-label="Clear search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchExpanded(false);
                      setSearchQuery("");
                    }}
                    className={cn(
                      "p-0.5 rounded text-slate-400 hover:text-white shrink-0",
                      !isDark && "hover:text-slate-900"
                    )}
                    aria-label="Close search"
                    title="Close search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to={isAdmin ? "/admin/scheduling" : "/portal"}
                  rel="nofollow"
                  className={cn(
                    "text-xs font-mono font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 border",
                    isDark
                      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20"
                      : "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
                  )}
                  title={isAdmin ? "Open Admin Desk" : "Open Client Portal"}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{isAdmin ? "Admin Desk" : "Client Portal"}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className={cn(
                    "p-1.5 rounded-lg transition-colors border",
                    isDark
                      ? "text-slate-400 hover:text-rose-400 bg-white/5 border-white/10 hover:bg-white/10"
                      : "text-slate-600 hover:text-rose-600 bg-slate-100 border-slate-200 hover:bg-slate-200"
                  )}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                rel="nofollow"
                className={cn(
                  "text-xs font-mono font-medium px-3 py-2 rounded-lg transition-colors",
                  isDark
                    ? "text-slate-200 hover:text-white hover:bg-white/5"
                    : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
                )}
              >
                Login
              </Link>
            )}
            <Button variant="primary" size="sm" href="/request-demo">
              Request a Demo
            </Button>
          </div>

          {/* Mobile Navigation Toggle */}
          <div className="flex lg:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => openGlobalSearch()}
              className={cn(
                "min-w-[44px] min-h-[44px] p-2.5 flex items-center justify-center rounded-lg transition-colors",
                isDark
                  ? "text-slate-300 hover:text-white hover:bg-white/10"
                  : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
              )}
              aria-label="Search site"
            >
              <Search className="w-5 h-5" />
            </button>
            <ThemeToggle />
            <Button
              ref={menuTriggerRef}
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              className={cn(
                "hidden md:flex min-w-[44px] min-h-[44px] p-2.5 items-center justify-center",
                isDark ? "text-white hover:bg-white/10" : "text-slate-900 hover:bg-slate-100"
              )}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isOpen && (
          <div
            ref={mobileMenuRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className={cn(
              "lg:hidden mt-3 p-4 sm:p-5 rounded-3xl backdrop-blur-2xl backdrop-saturate-150 border space-y-4 max-h-[calc(100vh-6.5rem)] pb-6 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200 shadow-2xl",
              isDark
                ? "bg-[#081b37]/95 border-white/20 shadow-black/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)] text-white"
                : "bg-[#06152b]/98 border-white/15 shadow-navy-950/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] text-white"
            )}
          >
            {/* Native Mobile Sheet Header with Close Button */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e57804] animate-pulse" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                  Navigation & Services
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation menu"
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Search in Mobile Menu */}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openGlobalSearch();
              }}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 text-xs font-medium transition-colors cursor-pointer min-h-[44px]"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#e57804]" />
                <span>Search products, solutions, careers...</span>
              </div>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border bg-black/40 border-white/10 text-slate-400">
                ⌘K
              </kbd>
            </button>

            <div className="space-y-4">
              {MAIN_NAVIGATION.map((item) => (
                <div key={item.label} className="border-b border-white/10 pb-3">
                  <Link
                    to={item.href}
                    onClick={() => setIsOpen(false)}
                    className="text-base font-bold flex items-center justify-between py-1 text-white hover:text-[#e57804] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                  {item.children && (
                    <div className="pl-2 space-y-1 mt-1">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.label}
                          to={sub.href}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center justify-between text-xs py-2 px-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 min-h-[44px] transition-colors"
                        >
                          <span>{sub.label}</span>
                          {sub.badge && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#e57804]/10 text-[#e57804]">
                              {sub.badge}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 space-y-3 pb-2">
              <Button
                variant="primary"
                size="md"
                href="/request-demo"
                className="w-full"
                onClick={() => setIsOpen(false)}
              >
                Request a Demo
              </Button>
              <Button
                variant="outline"
                size="md"
                href="/contact"
                className="w-full border-white/20 text-white hover:bg-white/10"
                onClick={() => setIsOpen(false)}
              >
                Contact Sales
              </Button>
              {isAuthenticated ? (
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="md"
                    href={isAdmin ? "/admin/scheduling" : "/portal"}
                    rel="nofollow"
                    onClick={() => setIsOpen(false)}
                    className="w-full border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
                  >
                    {isAdmin ? "Admin Scheduling Desk" : "Client Portal"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsOpen(false);
                      signOut();
                    }}
                    className="w-full text-slate-400 hover:text-rose-400 hover:bg-white/5"
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  href="/login"
                  rel="nofollow"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-slate-300 hover:text-white hover:bg-white/5"
                >
                  Login
                </Button>
              )}
            </div>

            {/* Official Social Channels */}
            <div className="pt-3 border-t border-white/10">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                Official Channels
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow Zakeem Solutions on ${s.platform} (@${s.handle})`}
                    title={`${s.platform}: @${s.handle}`}
                    className="w-11 h-11 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-[#e57804] hover:bg-[#e57804]/20 hover:border-[#e57804]/40 transition-all focus:outline-none focus:ring-2 focus:ring-[#e57804]"
                  >
                    {renderSocialIcon(s.icon)}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </header>
  );
};