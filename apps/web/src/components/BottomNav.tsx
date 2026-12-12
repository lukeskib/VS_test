import React from "react";

export type AppRoute = "/today" | "/coach" | "/ritual" | "/sanctuary" | "/privacy-memory";

interface BottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: { route: AppRoute; label: string; icon: string }[] = [
  { route: "/today", label: "Today", icon: "wb_twilight" },
  { route: "/coach", label: "Coach", icon: "forum" },
  { route: "/ritual", label: "Ritual", icon: "motion_photos_on" },
  { route: "/sanctuary", label: "Sanctuary", icon: "workspaces" },
  { route: "/privacy-memory", label: "Vault", icon: "shield_lock" },
];

export const BottomNav: React.FC<BottomNavProps> = ({ currentRoute, onNavigate }) => {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-deep-obsidian border-t border-brushed-gold/25 px-2 py-2 grid grid-cols-5 items-center"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = currentRoute === item.route;
        return (
          <button
            key={item.route}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onNavigate(item.route)}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors duration-state-change ${
              isActive ? "text-brushed-gold" : "text-muted-warm-gray hover:text-warm-cream"
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-label text-label-sm">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
