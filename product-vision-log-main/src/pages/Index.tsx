import { useEffect, useRef, lazy, Suspense, useState } from "react";
import { TubelightNavbar } from "@/components/TubelightNavbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ResumeSection } from "@/components/ResumeSection";
import { Footer } from "@/components/Footer";
import { ChatBotRef } from "@/components/ChatBot";
import { SocialStrip } from "@/components/SocialStrip";
import { ScrollProgress } from "@/components/ScrollProgress";
import { TechMarquee } from "@/components/TechMarquee";
import { ConnectCTA } from "@/components/ConnectCTA";
import { SectionDivider } from "@/components/SectionDivider";
import { SplashScreen } from "@/components/SplashScreen";
import { ScrollGradient } from "@/components/ScrollGradient";

import { Link } from "react-router-dom";
import { Settings } from "lucide-react";

const ChatBot = lazy(() => import("@/components/ChatBot").then(m => ({ default: m.ChatBot })));

const Index = () => {
  const chatRef = useRef<ChatBotRef>(null);
  const [showChat, setShowChat] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const handleOpenChat = () => {
    setShowChat(true);
    setTimeout(() => {
      chatRef.current?.open();
    }, 50);
  };

  return (
    <>
      {!splashDone && <SplashScreen onComplete={() => setSplashDone(true)} />}

      <div className={`min-h-screen bg-background ${splashDone ? '' : 'invisible'}`}>
        <ScrollGradient />
        <ScrollProgress />
        <TubelightNavbar />
        <SocialStrip onOpenChat={handleOpenChat} />
        
        <main>
          <section id="home">
            <HeroSection />
          </section>
          <SectionDivider />
          <AboutSection />
          <SectionDivider />
          <section id="projects">
            <ProjectsSection />
          </section>
          <TechMarquee />
          <SectionDivider />
          <ResumeSection />
          <ConnectCTA />
        </main>
        
        <Footer />
        
        {showChat && (
          <Suspense fallback={null}>
            <ChatBot ref={chatRef} defaultOpen />
          </Suspense>
        )}
        
        {!showChat && (
          <button
            onClick={handleOpenChat}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center transition-transform hover:scale-110"
            aria-label="Open chat"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>
            </svg>
          </button>
        )}
        
        <Link
          to="/admin"
          className="fixed bottom-6 left-6 z-40 w-10 h-10 rounded-full bg-card/50 border border-border/50 flex items-center justify-center text-muted-foreground/50 hover:text-muted-foreground hover:bg-card transition-all"
          aria-label="Admin"
        >
          <Settings className="w-4 h-4" />
        </Link>
      </div>
    </>
  );
};

export default Index;
