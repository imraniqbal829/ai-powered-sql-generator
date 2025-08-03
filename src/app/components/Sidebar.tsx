"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, ArrowUpTrayIcon } from "@heroicons/react/24/outline";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Upload Schema", href: "/upload", icon: ArrowUpTrayIcon },
    { name: "Prompts", href: "/prompts", icon: HomeIcon },
  ];

  return (
    <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen p-4">
      <div className="flex items-center gap-2 mb-8">
        <span className="text-xl font-bold text-gray-900 dark:text-white">
          SQL Generator
        </span>
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-2 p-2 rounded-lg text-sm font-medium transition-colors
                ${
                  isActive
                    ? "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
