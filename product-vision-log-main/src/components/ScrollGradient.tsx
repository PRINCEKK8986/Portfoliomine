import { motion, useScroll, useTransform } from "framer-motion";

export function ScrollGradient() {
  const { scrollYProgress } = useScroll();
  
  // Peak at 50% scroll, fade at edges
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.3, 0.5, 0.7, 1],
    [0, 0.6, 0.8, 0.6, 0]
  );

  return (
    <motion.div
      style={{ opacity }}
      className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-transparent via-[hsl(220,40%,6%)] to-transparent"
    />
  );
}
