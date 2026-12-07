import { Moon, PanelLeft, Sun, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { useThemeStore } from "../../store/theme";
import { Button } from "../ui/Button";

interface NavbarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Navbar({ sidebarOpen, onToggleSidebar }: NavbarProps) {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={sidebarOpen}
        >
          <PanelLeft className="h-4 w-4" />
        </Button>
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight text-fg">
          <Terminal className="h-4 w-4 text-accent-blue" />
          <span>Learn01 Studio</span>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden text-xs text-muted sm:inline">
          Space: Play · ←/→: Step · [/]: Speed · T: Theme
        </span>
        <Button
          variant="default"
          size="sm"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
        </Button>
      </div>
    </header>
  );
}
