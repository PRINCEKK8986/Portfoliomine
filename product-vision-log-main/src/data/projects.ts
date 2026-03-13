export interface Project {
  id: string;
  name: string;
  description: string;
  purpose: string[];
  techStack: string[];
  liveUrl: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: "focus-muse",
    name: "Focus Muse",
    description: "A study-tracking web app focused on discipline and focus. Built using Lovable vibe-coding. Product structure and idea designed by me.",
    purpose: [
      "Track study sessions",
      "Improve focus consistency",
      "Simple, distraction-free UI"
    ],
    techStack: ["React", "TypeScript", "Lovable"],
    liveUrl: "https://focus-muse-27422.lovable.app/",
    featured: true
  },
  {
    id: "temp-talk",
    name: "TempTalk",
    description: "A temporary group chat app for quick conversations without permanence. Focused on simplicity and short-term interaction.",
    purpose: [
      "Create instant groups",
      "Talk temporarily",
      "No long-term data storage"
    ],
    techStack: ["React", "Real-time", "Lovable"],
    liveUrl: "https://temp-talk-spark.lovable.app/",
    featured: true
  }
];
