import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { SplineScene } from "@/components/ui/splite";
import { Spotlight } from "@/components/ui/spotlight";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ChevronDown } from "lucide-react";

interface HeroContent {
  greeting: string;
  name: string;
  tagline: string;
  subtitle_line1: string;
  subtitle_line2: string;
}

const defaults: HeroContent = {
  greeting: "Hi,",
  name: "I'm Prince",
  tagline: "I build products",
  subtitle_line1: "Class 11 commerce student. Builder, not just a student.",
  subtitle_line2: "Shipping ideas, not just studying them.",
};

const letterVariants = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  visible: (i: number) => ({
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { delay: 0.15 + i * 0.04, duration: 0.45, ease: "easeOut" as const },
  }),
};

function AnimatedLetters({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          custom={i}
          variants={letterVariants}
          initial="hidden"
          animate="visible"
          className="inline-block"
          style={{ marginRight: char === " " ? "0.25em" : "0.01em" }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

const wordVariants = {
  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
  visible: (i: number) => ({
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { delay: 0.6 + i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

function AnimatedWords({ text, className, baseDelay = 0.6 }: { text: string; className?: string; baseDelay?: number }) {
  return (
    <span className={className}>
      {text.split(" ").map((word, i) => (
        <motion.span
          key={i}
          custom={i}
          variants={{
            hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
            visible: (j: number) => ({
              opacity: 1, y: 0, filter: "blur(0px)",
              transition: { delay: baseDelay + j * 0.08, duration: 0.5, ease: "easeOut" as const },
            }),
          }}
          initial="hidden"
          animate="visible"
          className="inline-block mr-[0.3em]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

export function HeroSection() {
  const { data: hero } = useQuery({
    queryKey: ["hero-content"],
    queryFn: async () => {
      const { data } = await supabase
        .from("admin_settings")
        .select("value")
        .eq("key", "hero_content")
        .maybeSingle();
      if (data?.value) return { ...defaults, ...(data.value as unknown as HeroContent) };
      return defaults;
    },
    staleTime: 1000 * 60 * 5,
  });

  const h = hero || defaults;

  return (
    <div className="relative w-full overflow-hidden bg-background">
      <ContainerScroll
        titleComponent={
          <div className="flex flex-col items-center text-center">
            {/* Greeting — smaller, muted */}
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="text-lg md:text-2xl text-muted-foreground tracking-wide mb-2"
            >
              {h.greeting}
            </motion.span>

            {/* Name — big, bold, letter-by-letter */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-foreground leading-[1.1] tracking-tight">
              <AnimatedLetters text={h.name} />
            </h1>

            {/* Tagline — gradient */}
            <p className="text-3xl md:text-5xl lg:text-6xl font-bold mt-3 leading-[1.2]">
              <span className="bg-gradient-to-r from-foreground via-muted-foreground to-foreground bg-clip-text text-transparent">
                <AnimatedWords text={h.tagline} baseDelay={0.8} />
              </span>
            </p>

            {/* Subtitle lines */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.6 }}
              className="text-base md:text-lg text-muted-foreground max-w-xl mt-6 leading-relaxed"
            >
              {h.subtitle_line1}
              <br className="hidden md:block" />
              {h.subtitle_line2 && <span className="md:block">{h.subtitle_line2}</span>}
            </motion.p>

            {/* Scroll indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4, y: [0, 8, 0] }}
              transition={{ delay: 2, duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="mt-8"
            >
              <ChevronDown className="w-6 h-6 text-muted-foreground" />
            </motion.div>
          </div>
        }
      >
        <Card className="w-full h-full bg-card relative overflow-hidden border-0">
          <Spotlight
            className="-top-40 left-0 md:left-60 md:-top-20"
            fill="white"
          />
          <div className="flex h-full flex-col md:flex-row">
            <div className="flex-1 p-6 md:p-8 relative z-10 flex flex-col justify-center">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Building with intention
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Every project starts with a problem worth solving. 
                I focus on creating simple, effective solutions that 
                work—not just visuals that look pretty.
              </p>
            </div>
            <div className="flex-1 relative min-h-[250px]">
              <SplineScene 
                scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                className="w-full h-full"
              />
            </div>
          </div>
        </Card>
      </ContainerScroll>
    </div>
  );
}
