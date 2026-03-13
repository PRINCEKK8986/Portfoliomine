import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProjectCard } from "./ProjectCard";
import { projects as staticProjects } from "@/data/projects";

interface DBProject {
  id: string;
  name: string;
  description: string;
  purpose: string[];
  tech_stack: string[];
  live_url: string;
  featured: boolean;
  sort_order: number;
}

export function ProjectsSection() {
  const { data: dbProjects } = useQuery({
    queryKey: ['portfolio-projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .order('sort_order');
      
      if (error || !data || data.length === 0) {
        // Fallback to static projects
        return staticProjects.map((p, i) => ({
          ...p,
          tech_stack: p.techStack,
          live_url: p.liveUrl,
          sort_order: i,
        }));
      }
      
      return data as DBProject[];
    },
    staleTime: 1000 * 60 * 5,
  });

  const projects = dbProjects || staticProjects.map((p, i) => ({
    ...p,
    tech_stack: p.techStack,
    live_url: p.liveUrl,
    sort_order: i,
  }));

  return (
    <section className="relative py-20 md:py-32 px-4 md:px-8 bg-background">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-4">
            Featured Work
          </p>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            Projects
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Products I've designed and built. Each reflects my focus on utility and simplicity.
          </p>
        </motion.div>

        {/* Projects Grid */}
        <div className="grid gap-8 md:gap-10">
          {projects.map((project, index) => (
            <ProjectCard 
              key={project.id} 
              project={{
                id: project.id,
                name: project.name,
                description: project.description,
                purpose: project.purpose,
                techStack: 'techStack' in project ? project.techStack : project.tech_stack,
                liveUrl: 'liveUrl' in project ? project.liveUrl : project.live_url,
                featured: project.featured,
              }} 
              index={index} 
            />
          ))}
        </div>
      </div>
    </section>
  );
}