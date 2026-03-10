import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        heading: ["Plus Jakarta Sans", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        /* Ocean depth zones */
        ocean: {
          surface: "hsl(var(--ocean-surface))",
          shallow: "hsl(var(--ocean-shallow))",
          mid: "hsl(var(--ocean-mid))",
          deep: "hsl(var(--ocean-deep))",
          abyss: "hsl(var(--ocean-abyss))",
        },
        /* Bioluminescent colors */
        biolum: {
          teal: "hsl(var(--biolum-teal))",
          cyan: "hsl(var(--biolum-cyan))",
          purple: "hsl(var(--biolum-purple))",
          green: "hsl(var(--biolum-green))",
          blue: "hsl(var(--biolum-blue))",
          coral: "hsl(var(--biolum-coral))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0", opacity: "0" },
          to: { height: "var(--radix-accordion-content-height)", opacity: "1" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)", opacity: "1" },
          to: { height: "0", opacity: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 20px hsl(189 100% 50% / 0.3)" },
          "50%": { boxShadow: "0 0 40px hsl(189 100% 50% / 0.6), 0 0 80px hsl(189 100% 50% / 0.3)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "marquee": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "bubble-rise": {
          "0%":   { transform: "translateY(0) scale(1)",    opacity: "0.55" },
          "100%": { transform: "translateY(-70px) scale(0.8)", opacity: "0" },
        },
        "bio-pulse": {
          "0%, 100%": { opacity: "0.15", filter: "blur(3px)" },
          "50%": { opacity: "1", filter: "blur(0)" },
        },
        "ink-bloom": {
          "0%":   { clipPath: "circle(0% at 50% 50%)",   opacity: "0" },
          "100%": { clipPath: "circle(150% at 50% 50%)", opacity: "1" },
        },
        "water-ripple": {
          "0%":   { transform: "scale(1)",   opacity: "0.8" },
          "100%": { transform: "scale(3)",   opacity: "0" },
        },
        "biolum-glow": {
          "0%, 100%": { boxShadow: "0 0 15px hsl(189 100% 50% / 0.15)" },
          "50%":      { boxShadow: "0 0 40px hsl(189 100% 50% / 0.5), 0 0 80px hsl(189 100% 50% / 0.2)" },
        },
        "sonar-ping": {
          "0%":   { transform: "scale(0.7)", opacity: "1" },
          "100%": { transform: "scale(2)",   opacity: "0" },
        },
        "depth-fall": {
          "0%":   { opacity: "0", transform: "translateY(-25px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shimmer": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%":      { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.3s ease-out",
        "accordion-up": "accordion-up 0.3s ease-out",
        "fade-in": "fade-in 0.6s ease-out",
        "fade-up": "fade-up 0.8s ease-out",
        "scale-in": "scale-in 0.5s ease-out",
        "slide-in-right": "slide-in-right 0.6s ease-out",
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "marquee": "marquee 40s linear infinite",
        "bubble-rise": "bubble-rise 4s ease-in-out infinite",
        "bio-pulse": "bio-pulse 3s ease-in-out infinite",
        "ink-bloom": "ink-bloom 0.9s cubic-bezier(0.4,0,0.2,1) forwards",
        "water-ripple": "water-ripple 0.7s ease-out forwards",
        "biolum-glow": "biolum-glow 3s ease-in-out infinite",
        "sonar-ping": "sonar-ping 2s ease-out infinite",
        "depth-fall": "depth-fall 0.7s ease-out forwards",
        "shimmer": "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
