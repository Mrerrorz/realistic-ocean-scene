import { Facebook, Twitter, Instagram, Linkedin, Mail } from "lucide-react";

const OctopusLogo = () => (
  <svg viewBox="0 0 48 48" fill="none" className="w-8 h-8" aria-hidden>
    <ellipse cx="24" cy="22" rx="10" ry="11" fill="hsl(189 100% 50% / 0.15)" stroke="hsl(189 100% 50%)" strokeWidth="1.2" />
    <circle cx="20" cy="20" r="2" fill="hsl(189 100% 50%)" />
    <circle cx="28" cy="20" r="2" fill="hsl(189 100% 50%)" />
    {[0,1,2,3,4,5,6,7].map(i => {
      const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const sx = 24 + Math.cos(angle) * 9;
      const sy = 22 + Math.sin(angle) * 9;
      const ex = 24 + Math.cos(angle) * 20;
      const ey = 32 + Math.sin(angle) * 8;
      return <path key={i} d={`M${sx},${sy} Q${(sx+ex)/2+Math.cos(angle+1)*3},${(sy+ey)/2} ${ex},${ey}`}
        stroke="hsl(189 100% 50% / 0.7)" strokeWidth="1.2" strokeLinecap="round" fill="none" />;
    })}
  </svg>
);

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company:  [
      { label: "About Us",  href: "#about" },
      { label: "Services",  href: "#services" },
      { label: "Work",      href: "#work" },
      { label: "Team",      href: "#team" },
    ],
    services: [
      { label: "Branding",        href: "#services" },
      { label: "Web Development", href: "#services" },
      { label: "Advertising",     href: "#services" },
      { label: "Social Media",    href: "#services" },
    ],
    contact:  [
      { label: "Contact Us", href: "#contact" },
      { label: "Careers",    href: "#careers" },
      { label: "Support",    href: "#support" },
    ],
  };

  const socialLinks = [
    { icon: Facebook,  href: "#", label: "Facebook" },
    { icon: Twitter,   href: "#", label: "Twitter" },
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Linkedin,  href: "#", label: "LinkedIn" },
    { icon: Mail,      href: "#", label: "Email" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/5">
      {/* Fully transparent — the 3D octopus tentacles show through from below.
          Only a very subtle bottom fade so text stays legible. */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: "linear-gradient(to bottom, transparent 0%, hsl(213 88% 3% / 0.55) 40%, hsl(213 85% 4% / 0.85) 100%)" }}
      />
      {/* Biolum glow at very bottom */}
      <div className="absolute bottom-0 inset-x-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, hsl(189 100% 50% / 0.15), transparent)" }}
      />

      <div className="container mx-auto px-6 lg:px-12 py-16 relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <OctopusLogo />
              <span className="text-xl font-heading font-semibold text-foreground/90">
                Octopus
                <span className="text-biolum-teal" style={{ textShadow: "0 0 12px hsl(189 100% 50% / 0.4)" }}> Media</span>
              </span>
            </div>
            <p className="text-sm text-foreground/35 font-light leading-relaxed mb-7">
              A creative studio inspired by depth, adaptability, and imagination.
            </p>
            <div className="flex gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-9 h-9 rounded-full glass-ocean border border-white/8 flex items-center justify-center transition-all duration-300 hover:border-biolum-teal/40 group"
                >
                  <social.icon className="w-4 h-4 text-foreground/35 group-hover:text-biolum-teal transition-colors duration-300" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {(
            [["Company", footerLinks.company], ["Services", footerLinks.services], ["Contact", footerLinks.contact]] as const
          ).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground/30 mb-5">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-foreground/40 hover:text-biolum-teal transition-colors duration-300 font-light"
                      style={{ "--biolum-hover": "hsl(189 100% 50%)" } as React.CSSProperties}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-foreground/25 font-light">
              © {currentYear} Octopus Media. All rights reserved.
            </p>
            <div className="flex gap-6">
              {["Privacy Policy", "Terms", "Cookies"].map((label) => (
                <a key={label} href="#" className="text-xs text-foreground/25 hover:text-biolum-teal/70 transition-colors font-light">
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
