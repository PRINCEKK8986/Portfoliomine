import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";

interface ResumeContent {
  summary: string;
  skills: Record<string, string[]>;
  focus: string;
}

const defaultContent: ResumeContent = {
  summary: "Class 11 commerce student with a builder mindset. I learn by doing — creating products, breaking things, and figuring out how systems work.",
  skills: {
    "Building": ["Product Design", "No-Code Tools", "Web Development", "Lovable"],
    "Thinking": ["Systems Design", "Problem Solving", "Business Strategy"],
    "Learning": ["Commerce", "Economics", "Digital Marketing"]
  },
  focus: "Currently focused on building useful products while studying commerce. Learning how business, design, and tech intersect."
};

export function ResumeSection() {
  const { data: content } = useQuery({
    queryKey: ['resume-content'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('admin_settings')
        .select('value')
        .eq('key', 'resume_content')
        .single();
      
      if (error || !data) return defaultContent;
      return data.value as unknown as ResumeContent;
    },
    staleTime: 1000 * 60 * 5,
  });

  const resume = content || defaultContent;

  return (
    <section id="resume" className="relative py-20 md:py-32 px-4 md:px-8 bg-secondary/30">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="space-y-12"
        >
          {/* Header */}
          <div className="space-y-4">
            <motion.p 
              className="text-sm uppercase tracking-widest text-muted-foreground"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
            >
              Resume
            </motion.p>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">
              Quick Overview
            </h2>
          </div>

          {/* Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            viewport={{ once: true }}
            className="space-y-3"
          >
            <h3 className="text-lg font-semibold text-foreground uppercase tracking-wider">
              Profile
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {resume.summary}
            </p>
          </motion.div>

          {/* Skills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-foreground uppercase tracking-wider">
              Skills
            </h3>
            <div className="space-y-6">
              {Object.entries(resume.skills).map(([category, skills], index) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  viewport={{ once: true }}
                  className="space-y-3"
                >
                  <h4 className="text-sm font-medium text-muted-foreground">
                    {category}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge 
                        key={skill} 
                        variant="secondary"
                        className="px-3 py-1 text-sm"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Current Focus */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            viewport={{ once: true }}
            className="space-y-3"
          >
            <h3 className="text-lg font-semibold text-foreground uppercase tracking-wider">
              Current Focus
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {resume.focus}
            </p>
          </motion.div>

          {/* Projects Reference */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            viewport={{ once: true }}
            className="pt-4"
          >
            <p className="text-sm text-muted-foreground">
              See my work in the <button 
                onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
              >
                Projects section
              </button> above.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}