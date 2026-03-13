import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Mail, Youtube, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 1500;
    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const linear = Math.min((timestamp - start) / duration, 1);
      // Ease-out cubic for satisfying deceleration
      const progress = 1 - Math.pow(1 - linear, 3);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  );
}

interface CTAContent {
  heading: string;
  description: string;
  stats: { target: number; suffix: string; label: string }[];
  youtube_url: string;
  email: string;
}

const defaultContent: CTAContent = {
  heading: "Let's Connect",
  description: "Got an idea, feedback, or just want to say hi? I'm always open to conversations.",
  stats: [
    { target: 7, suffix: "+", label: "Projects Shipped" },
    { target: 2, suffix: "+", label: "Tools Built" },
    { target: 1000, suffix: "+", label: "Lines of Code" },
  ],
  youtube_url: "https://www.youtube.com/@ShipAIStuffs",
  email: "princekk21157drg@gmail.com",
};

export function ConnectCTA() {
  const [content, setContent] = useState<CTAContent>(defaultContent);

  useEffect(() => {
    supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "connect_cta")
      .maybeSingle()
      .then(({ data }) => {
        if (data?.value) {
          setContent({ ...defaultContent, ...(data.value as unknown as CTAContent) });
        }
      });
  }, []);

  const handleEmailClick = async () => {
    try {
      await navigator.clipboard.writeText(content.email);
      toast.success("Email copied!");
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <section className="relative py-24 md:py-40 px-4 md:px-8 bg-background overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/20 to-transparent" />

      <div className="relative max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-center gap-12 md:gap-20 mb-16"
        >
          {content.stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl md:text-5xl font-bold text-foreground">
                <AnimatedCounter target={stat.target} suffix={stat.suffix} />
              </p>
              <p className="text-xs md:text-sm text-muted-foreground mt-2 uppercase tracking-wider">
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          viewport={{ once: true }}
          className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6"
        >
          {content.heading}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          viewport={{ once: true }}
          className="text-lg md:text-xl text-muted-foreground mb-10 max-w-lg mx-auto"
        >
          {content.description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={handleEmailClick}
            className="group flex items-center gap-3 px-8 py-4 bg-foreground text-background rounded-full font-medium text-lg hover:scale-105 transition-transform"
          >
            <Mail className="w-5 h-5" />
            Copy Email
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <a
            href={content.youtube_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 px-8 py-4 border border-border rounded-full font-medium text-lg text-foreground hover:bg-secondary transition-colors"
          >
            <Youtube className="w-5 h-5" />
            YouTube
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
