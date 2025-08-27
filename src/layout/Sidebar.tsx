import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Upload,
  FileText,
  BarChart3,
  Settings,
  Archive,
  Tag,
  Users,
} from "lucide-react";
import { useAppSelector } from "@/store";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Interviews", href: "/interviews", icon: FileText },
  { name: "Upload", href: "/upload", icon: Upload },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Tags", href: "/tags", icon: Tag },
  { name: "Team", href: "/team", icon: Users },
  { name: "Archive", href: "/archive", icon: Archive },
  { name: "Settings", href: "/settings", icon: Settings },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);

  return (
    <aside
      className={cn(
        "fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] bg-card border-r transition-all duration-300",
        sidebarOpen ? "w-64" : "w-16"
      )}
    >
      <nav className="p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <li key={item.name}>
                <Link
                  to={item.href}
                  className={cn(
                    "flex items-center px-3 py-2 rounded-lg text-sm transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    isActive && "bg-primary text-primary-foreground"
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <span className="ml-3 truncate">{item.name}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {sidebarOpen && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-accent/50 p-4 rounded-lg">
            <h3 className="text-sm font-medium">Storage Used</h3>
            <div className="mt-2 bg-background rounded-full h-2">
              <div className="bg-primary h-2 rounded-full w-3/4" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              7.2 GB of 10 GB used
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
