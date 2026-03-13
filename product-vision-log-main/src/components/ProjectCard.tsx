import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Project } from "@/data/projects";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { useRef } from "react";

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 300, damping: 30 });

  const handleMouse = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        ref={ref}
        onMouseMove={handleMouse}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      >
        <Card className="group relative overflow-hidden border-border bg-card p-6 md:p-8 transition-all duration-300 hover:border-muted-foreground/30 hover:shadow-2xl card-shimmer">
          {/* Large numbered watermark */}
          <span className="absolute -top-4 -left-2 text-[8rem] md:text-[10rem] font-black text-foreground/[0.03] leading-none select-none pointer-events-none">
            {num}
          </span>

          {/* Left accent line */}
          <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-muted-foreground/0 via-muted-foreground/20 to-muted-foreground/0 group-hover:via-foreground/50 transition-all duration-700" />

          {/* Hover glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-baseline gap-4">
                <span className="text-sm font-mono text-muted-foreground/50">{num}</span>
                <h3 className="text-2xl md:text-3xl font-bold text-foreground">
                  {project.name}
                </h3>
              </div>
              {project.featured && (
                <Badge variant="secondary" className="text-xs">
                  Featured
                </Badge>
              )}
            </div>

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed mb-6">
              {project.description}
            </p>

            {/* Purpose Points */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
                Purpose
              </h4>
              <ul className="space-y-2">
                {project.purpose.map((point, i) => (
                  <li key={i} className="flex items-center text-sm text-muted-foreground">
                    <span className="w-1.5 h-1.5 bg-foreground rounded-full mr-3" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {/* Tech Stack */}
            <div className="flex flex-wrap gap-2 mb-6">
              {project.techStack.map((tech) => (
                <Badge key={tech} variant="outline" className="text-xs">
                  {tech}
                </Badge>
              ))}
            </div>

            {/* CTA */}
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <InteractiveHoverButton text="Live Demo" className="w-36" />
            </a>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
