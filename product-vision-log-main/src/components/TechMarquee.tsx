import { motion } from "framer-motion";
import { useState, useRef, useEffect } from "react";

const techs = [
  "React", "TypeScript", "Lovable", "Tailwind CSS", "Supabase", "Framer Motion",
  "Product Design", "No-Code", "AI Tools", "Web Dev", "Vite", "Node.js",
];

export function TechMarquee() {
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const animRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const speed = 60; // px per second

  useEffect(() => {
    const animate = (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;

      if (!isPaused) {
        setOffset((prev) => {
          const itemWidth = containerRef.current
            ? containerRef.current.scrollWidth / 2
            : 1000;
          const next = prev - (delta / 1000) * speed;
          return next <= -itemWidth ? 0 : next;
        });
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [isPaused]);

  return (
    <div
      className="py-12 overflow-hidden border-y border-border bg-secondary/20"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setHoveredIndex(null);
      }}
    >
      <div
        ref={containerRef}
        className="flex"
        style={{ transform: `translateX(${offset}px)`, willChange: "transform" }}
      >
        {[0, 1].map((i) => (
          <div key={i} className="flex shrink-0 gap-8 items-center">
            {techs.map((tech, j) => {
              const key = `${i}-${j}`;
              const isHovered = hoveredIndex === key;
              return (
                <motion.span
                  key={key}
                  className="text-lg md:text-xl font-semibold whitespace-nowrap px-4 uppercase tracking-widest select-none cursor-default"
                  animate={{
                    color: isHovered
                      ? "hsl(0, 0%, 98%)"
                      : isPaused
                        ? "hsl(0, 0%, 40%)"
                        : "hsl(0, 0%, 50%)",
                    scale: isHovered ? 1.2 : 1,
                    rotateZ: isHovered ? -3 : 0,
                    textShadow: isHovered
                      ? "0 0 20px hsl(0 0% 98% / 0.5), 0 0 40px hsl(0 0% 98% / 0.2)"
                      : "0 0 0px transparent",
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  onMouseEnter={() => setHoveredIndex(key)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {tech}
                </motion.span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
