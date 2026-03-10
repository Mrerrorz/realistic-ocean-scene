import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";

// Animated octopus SVG logo icon
const OctopusIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className="flex-shrink-0" aria-hidden>
    <ellipse cx="13" cy="9.5" rx="6.5" ry="8.5" fill="#1a0530" stroke="#00d4ff" strokeWidth="0.9" />
    <circle cx="10.3" cy="8" r="1.7" fill="#00d4ff" opacity="0.9" />
    <circle cx="15.7" cy="8" r="1.7" fill="#00d4ff" opacity="0.9" />
    <circle cx="10.6" cy="8.3" r="0.65" fill="#00060f" />
    <circle cx="16.0" cy="8.3" r="0.65" fill="#00060f" />
    {[0,1,2,3,4,5,6,7].map((i) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const x1 = 13 + Math.cos(a) * 6;
      const y1 = 17 + Math.sin(a) * 1;
      const x2 = 13 + Math.cos(a) * 11;
      const y2 = 21 + Math.sin(a) * 2.5 + (i % 2 ? 1 : -1);
      return (
        <path
          key={i}
          d={`M ${x1} ${y1} Q ${(x1+x2)/2 + Math.sin(i)*1.8} ${(y1+y2)/2+2} ${x2} ${y2}`}
          stroke="#00d4ff"
          strokeWidth="1.1"
          strokeLinecap="round"
          fill="none"
          opacity="0.65"
        />
      );
    })}
  </svg>
);

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home",     href: "/" },
    { label: "Services", href: "/services" },
    { label: "Work",     href: "/work" },
    { label: "Team",     href: "/#team" },
    { label: "Contact",  href: "/#contact" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? "glass-ocean-strong border-b border-biolum-teal/10 shadow-[0_4px_30px_hsl(213_85%_2%/0.6)]"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <OctopusIcon />
            <span className="text-xl font-heading font-bold">
              <span className="text-foreground">Octopus</span>
              <span className="text-biolum-teal" style={{ textShadow: "0 0 18px hsl(189 100% 50% / 0.55)" }}>
                Media
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`relative text-sm font-medium tracking-wide transition-all duration-300 group ${
                  location.pathname === link.href
                    ? "text-biolum-teal"
                    : "text-foreground/60 hover:text-biolum-teal"
                }`}
                style={
                  location.pathname === link.href
                    ? { textShadow: "0 0 14px hsl(189 100% 50% / 0.5)" }
                    : undefined
                }
              >
                {link.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px bg-biolum-teal transition-all duration-300 ${
                    location.pathname === link.href ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                  style={{ boxShadow: "0 0 6px hsl(189 100% 50% / 0.8)" }}
                />
              </Link>
            ))}
            <Button
              asChild
              size="sm"
              className="relative overflow-hidden bg-transparent border border-biolum-teal/55 text-biolum-teal hover:text-background rounded-full px-5 transition-all duration-300 group"
            >
              <Link to="/start-project">
                <span className="relative z-10">Start a Project</span>
                <span className="absolute inset-0 bg-biolum-teal scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-full" />
              </Link>
            </Button>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-biolum-teal"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden py-6 border-t border-biolum-teal/10 animate-depth-fall glass-ocean-strong absolute left-0 right-0 px-6 shadow-xl">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-foreground/70 hover:text-biolum-teal transition-colors font-medium py-2"
                >
                  {link.label}
                </Link>
              ))}
              <Button
                asChild
                size="sm"
                className="border border-biolum-teal/50 text-biolum-teal bg-transparent hover:bg-biolum-teal/10 w-full mt-2 rounded-full"
              >
                <Link to="/start-project" onClick={() => setIsOpen(false)}>
                  Start a Project
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
