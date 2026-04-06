import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Send } from "lucide-react";

const ContactCTA = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success("Signal received! We'll surface soon.");
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <section id="contact" className="py-28 md:py-40 relative overflow-hidden">
      {/* Subtle abyss tint — keep transparent so octopus shows through */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 100%, hsl(265 80% 8% / 0.25) 0%, transparent 70%)" }}
      />
      {/* Coral pillar decorations */}
      <div className="absolute left-0 bottom-0 w-40 h-80 pointer-events-none opacity-20"
        style={{ background: "linear-gradient(to top, hsl(15 100% 65% / 0.4) 0%, transparent 100%)" }}
      />
      <div className="absolute right-0 bottom-0 w-40 h-80 pointer-events-none opacity-20"
        style={{ background: "linear-gradient(to top, hsl(265 100% 65% / 0.3) 0%, transparent 100%)" }}
      />

      <div className="container mx-auto px-6 lg:px-12 relative z-10">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, margin: "-80px" }}
          >
            <span className="text-xs font-medium text-biolum-teal uppercase tracking-[0.25em]"
              style={{ textShadow: "0 0 12px hsl(189 100% 50% / 0.4)" }}
            >
              Start Your Project
            </span>
            <h2 className="text-4xl md:text-5xl lg:text-7xl font-heading font-semibold mt-6 mb-6 tracking-tight text-foreground">
              Send a{" "}
              <span className="text-biolum-teal" style={{ textShadow: "0 0 25px hsl(189 100% 50% / 0.3)" }}>
                Signal
              </span>
            </h2>
            <p className="text-lg text-foreground/45 font-light max-w-xl mx-auto">
              Tell us about your idea — we'll help you shape it into something that surfaces above the rest.
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            onSubmit={handleSubmit}
            className="space-y-5"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, margin: "-60px" }}
          >
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="name" className="text-xs font-medium uppercase tracking-widest text-foreground/40">
                  Your Name
                </label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Captain Nemo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="glass-ocean border-white/8 focus:border-biolum-teal/50 bg-transparent text-foreground/80 placeholder:text-foreground/20 rounded-xl h-12"
                  style={{ "--tw-ring-color": "hsl(189 100% 50% / 0.2)" } as React.CSSProperties}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-xs font-medium uppercase tracking-widest text-foreground/40">
                  Your Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="hello@deep.sea"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="glass-ocean border-white/8 focus:border-biolum-teal/50 bg-transparent text-foreground/80 placeholder:text-foreground/20 rounded-xl h-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="message" className="text-xs font-medium uppercase tracking-widest text-foreground/40">
                Your Message
              </label>
              <Textarea
                id="message"
                placeholder="Tell us about your project..."
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="glass-ocean border-white/8 focus:border-biolum-teal/50 bg-transparent text-foreground/80 placeholder:text-foreground/20 rounded-xl resize-none"
              />
            </div>

            <div className="flex flex-col items-center gap-4 pt-2">
              {/* Deep-sea lure submit button */}
              <button
                type="submit"
                className="relative group px-10 py-3.5 rounded-full font-medium text-sm tracking-wide text-background overflow-hidden transition-all duration-300"
                style={{
                  background: "hsl(189 100% 50%)",
                  boxShadow: "0 0 20px hsl(189 100% 50% / 0.35), 0 0 60px hsl(189 100% 50% / 0.1)",
                }}
              >
                {/* pulse ring */}
                <span
                  className="absolute inset-0 rounded-full animate-sonar opacity-0 group-hover:opacity-100"
                  style={{ border: "1px solid hsl(189 100% 50% / 0.5)" }}
                />
                <span className="relative flex items-center gap-2">
                  Send Signal
                  <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
              <p className="text-xs text-foreground/30 font-light">
                No pressure. No templates. Just honest conversations.
              </p>
            </div>
          </motion.form>

          {/* Contact info pills */}
          <motion.div
            className="grid md:grid-cols-3 gap-4 mt-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true, margin: "-40px" }}
          >
            {[
              { label: "Email",    value: "hello@octopusmedia.in",  color: "hsl(189 100% 50%)" },
              { label: "Phone",    value: "+91 98765 43210",         color: "hsl(265 100% 65%)" },
              { label: "Location", value: "Kochi, Kerala",           color: "hsl(152 100% 50%)" },
            ].map(({ label, value, color }) => (
              <div key={label} className="glass-ocean rounded-2xl p-5 text-center border border-white/5">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] mb-2" style={{ color }}>
                  {label}
                </p>
                <p className="text-sm text-foreground/55 font-light">{value}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactCTA;
