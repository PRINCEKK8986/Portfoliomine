import { Mail, MessageCircle, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SocialStripProps {
  onOpenChat: () => void;
  className?: string;
}

export function SocialStrip({ onOpenChat, className }: SocialStripProps) {
  const handleEmailClick = async () => {
    try {
      await navigator.clipboard.writeText("princekk21157drg@gmail.com");
      toast.success("Email copied!");
    } catch {
      toast.error("Copy failed — please copy manually: princekk21157drg@gmail.com");
    }
  };

  return (
    <div
      className={cn(
        "fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-4",
        className
      )}
    >
      <a
        href="https://www.youtube.com/@ShipAIStuffs"
        target="_blank"
        rel="noopener noreferrer"
        className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-card/80 transition-all shadow-lg"
        aria-label="Visit Prince's YouTube channel"
        title="YouTube"
      >
        <Youtube className="w-5 h-5" />
      </a>
      <button
        onClick={handleEmailClick}
        className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-card/80 transition-all shadow-lg"
        aria-label="Copy Prince's email"
        title="Copy Email"
      >
        <Mail className="w-5 h-5" />
      </button>
      <button
        onClick={onOpenChat}
        className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-card/80 transition-all shadow-lg"
        aria-label="Open chat with Prince's assistant"
        title="Chat with AI"
      >
        <MessageCircle className="w-5 h-5" />
      </button>
    </div>
  );
}
