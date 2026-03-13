import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 md:px-8 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="text-lg font-semibold text-foreground">
          Portfolio
        </div>
        <ThemeToggle />
      </div>
    </nav>
  );
}
