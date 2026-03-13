import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface AboutContent {
  headline: string;
  intro: string;
  what_i_build: string;
  why_i_build: string;
  whats_next: string;
}

const defaultContent: AboutContent = {
  headline: "Builder. Thinker. Student.",
  intro: "I'm Prince — a Class 11 commerce student who builds products instead of just studying about them. I work mostly with no-code and AI tools to turn ideas into usable products, even when the goal is just to test or learn. This site is a living portfolio. Everything here is experimental, and I improve it as I learn.",
  what_i_build: "Study tools, utility apps, and systems that solve real problems. No fluff.",
  why_i_build: "I just like to do stuffs.",
  whats_next: "Currently exploring product design, no-code tools, and how businesses actually work."
};

const gridItems = (about: AboutContent) => [
  { title: "What I Build", text: about.what_i_build },
  { title: "Why I Build", text: about.why_i_build },
  { title: "What's Next", text: about.whats_next },
];

export function AboutSection() {
  const { data: content } = useQuery({
    queryKey: ['about-content'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('admin_settings')
        .select('value')
        .eq('key', 'about_content')
        .single();
      
      if (error || !data) return defaultContent;
      return data.value as unknown as AboutContent;
    },
    staleTime: 1000 * 60 * 5,
  });

  const about = content || defaultContent;

  return (
    <section id="about" className="relative py-20 md:py-32 px-4 md:px-8 bg-background">
      <div className="max-w-4xl mx-auto">
        <div className="space-y-8">
          {/* Label */}
          <motion.p
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-sm uppercase tracking-widest text-muted-foreground"
          >
            About Me
          </motion.p>

          {/* Headline */}
          <motion.h2
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground"
          >
            {about.headline}
          </motion.h2>

          {/* Intro */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl md:text-2xl text-muted-foreground leading-relaxed"
          >
            {about.intro}
          </motion.p>

          {/* Grid of points - staggered */}
          <div className="grid md:grid-cols-3 gap-8 pt-8">
            {gridItems(about).map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + i * 0.15 }}
                viewport={{ once: true }}
                className="space-y-3 group"
              >
                <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
