import { Bot, BriefcaseBusiness, Home, Mail, Moon, NotebookText, Search, Sun, Volume2, VolumeX } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useModKey, useOpenCommandMenu } from "@/hooks/use-command-menu";
import { useSound } from "@/hooks/use-sound";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

const dockButtonClass =
  "dock-button relative grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-all duration-300 sm:size-9";

export const FloatingDock = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const location = useLocation();
  const openCommandMenu = useOpenCommandMenu();
  const modKey = useModKey();
  const { enabled: soundOn, toggleSound } = useSound();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const onHome = location.pathname === "/";
  const navItems = [
    { name: "Home", icon: Home, href: "/", active: onHome && !location.hash },
    { name: "Work", icon: BriefcaseBusiness, href: "/#experience", active: onHome && location.hash === "#experience" },
    {
      name: "Writing",
      icon: NotebookText,
      href: "/blogs",
      active: location.pathname === "/blogs" || location.pathname.startsWith("/blog/"),
    },
    { name: "Contact", icon: Mail, href: "/#contact", active: onHome && location.hash === "#contact" },
  ];

  return (
    <nav
      aria-label="Main"
      className="fixed left-1/2 z-50 max-w-[calc(100vw-1rem)] -translate-x-1/2 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6"
    >
      <div className="dock-glass flex items-center gap-0.5 rounded-full border p-1.5 transition-all duration-300 sm:gap-1.5">
        <TooltipProvider delayDuration={0}>
          {navItems.map((item) => (
            <Tooltip key={item.name}>
              <TooltipTrigger asChild>
                <Link
                  to={item.href}
                  aria-label={item.name}
                  aria-current={item.active ? "page" : undefined}
                  className={cn(dockButtonClass, item.active ? "dock-button-active" : "active:scale-95")}
                >
                  <item.icon className="relative z-10 h-4 w-4" />
                  {item.active && (
                    <span className="absolute -bottom-0.5 left-1/2 z-10 h-1 w-1 -translate-x-1/2 rounded-full bg-primary-foreground shadow-sm" />
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={10} className="dock-tooltip text-xs font-medium">
                {item.name}
              </TooltipContent>
            </Tooltip>
          ))}

          <div className="dock-divider mx-1 h-6 w-px shrink-0" />

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={openCommandMenu}
                aria-label="Search the site"
                className={cn(dockButtonClass, "active:scale-95")}
              >
                <Search className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={10} className="dock-tooltip text-xs font-medium">
              Search <kbd className="ml-1 font-body text-[10px] text-muted-foreground">{modKey} K</kbd>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <a
                data-cuelume-tap
                href="/llms.txt"
                target="_blank"
                rel="noopener"
                aria-label="For agents (llms.txt)"
                className={cn(dockButtonClass, "active:scale-95")}
              >
                <Bot className="h-4 w-4" />
              </a>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={10} className="dock-tooltip text-xs font-medium">
              For agents
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                className={cn(dockButtonClass, "active:scale-95")}
              >
                <div className="relative h-4 w-4">
                  <Sun className="absolute h-full w-full rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-full w-full rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={10} className="dock-tooltip text-xs font-medium">
              {resolvedTheme === "dark" ? "Light theme" : "Dark theme"}{" "}
              <kbd className="ml-1 font-body text-[10px] text-muted-foreground">D</kbd>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleSound}
                aria-label="Interface sounds"
                aria-pressed={soundOn}
                className={cn(dockButtonClass, "active:scale-95")}
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={10} className="dock-tooltip text-xs font-medium">
              {soundOn ? "Mute sounds" : "Turn on sounds"}{" "}
              <kbd className="ml-1 font-body text-[10px] text-muted-foreground">M</kbd>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </nav>
  );
};
