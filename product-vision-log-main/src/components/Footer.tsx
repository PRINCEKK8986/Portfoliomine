import { ArrowUp, Mail, Youtube } from "lucide-react";
import { toast } from "sonner";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEmailClick = async () => {
    try {
      await navigator.clipboard.writeText("princekk21157drg@gmail.com");
      toast.success("Email copied!");
    } catch {
      toast.error("Copy failed — please copy manually: princekk21157drg@gmail.com");
    }
  };

  const year = new Date().getFullYear();

  return (
    <footer className="py-16 md:py-24 px-4 md:px-8 border-t border-border bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 md:gap-8 mb-16">
          {/* Left — branding */}
          <div>
            <h2 className="text-4xl md:text-6xl font-bold text-foreground mb-3">Prince</h2>
            <p className="text-muted-foreground text-lg">
              Building products that matter.
            </p>
          </div>

          {/* Right — nav + socials */}
          <div className="flex flex-col md:items-end gap-6">
            <nav className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              {["home", "about", "projects", "resume"].map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="hover:text-foreground transition-colors capitalize"
                >
                  {id}
                </a>
              ))}
            </nav>
            <div className="flex gap-3">
              <button
                onClick={handleEmailClick}
                className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all"
                aria-label="Copy email"
              >
                <Mail className="w-4 h-4" />
              </button>
              <a
                href="https://www.youtube.com/@ShipAIStuffs"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-border/50">
          <p className="text-sm text-muted-foreground">
            © {year} Prince. Built with intention.
          </p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
          >
            Back to top
            <ArrowUp className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>
    </footer>
  );
}
