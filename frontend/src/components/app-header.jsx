"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Bell, Menu, Search, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import LecturesDialog from "./lectures-dialog";
import Logo from "./logo";

const NAV_ITEM =
  "flex w-full items-center py-3 text-left text-base font-medium underline-offset-[6px] hover:underline lg:w-auto lg:py-2 lg:text-[14.5px]";

function SearchField({ value, onChange, onEnter, className }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input
        type="search"
        placeholder="Search..."
        aria-label="Search transcript"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
        className="pl-9"
      />
    </div>
  );
}

// The bar at the top of the app. Below 1024 pixels the navigation folds into a menu.
export default function AppHeader({
  user, onAccount, darkMode, onDarkModeChange, searchText, onSearch,
  library, onOpenLecture, onDiscover, onShowPanel, onNotAvailable,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const openLecture = (videoId) => {
    setMenuOpen(false);
    onOpenLecture(videoId);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b bg-background"
      onKeyDown={(e) => {
        // Key presses in the lecture windows bubble here too, and those close themselves
        if (e.key === "Escape" && e.currentTarget.contains(e.target)) setMenuOpen(false);
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1680px] items-center gap-3 px-4 sm:gap-5 sm:px-6 xl:px-10">
        <button
          type="button"
          className="-ml-2 grid size-10 shrink-0 place-items-center lg:hidden"
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="app-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <Logo />

        <nav
          id="app-menu"
          aria-label="Main"
          className={cn(
            "absolute inset-x-0 top-full border-b border-input bg-background px-4 pt-3 pb-4 shadow-[0_12px_24px_rgb(27_21_29/0.1)] sm:px-6",
            "lg:static lg:ml-3 lg:flex lg:items-center lg:gap-4 lg:border-0 lg:p-0 lg:shadow-none xl:ml-5 xl:gap-7",
            !menuOpen && "hidden"
          )}
        >
          <SearchField
            value={searchText}
            onChange={onSearch}
            onEnter={() => {
              setMenuOpen(false);
              onShowPanel();
            }}
            className="mb-2 lg:hidden"
          />
          <button
            type="button"
            className={NAV_ITEM}
            onClick={() => {
              setMenuOpen(false);
              onDiscover();
              onShowPanel();
            }}
          >
            Discover
          </button>
          <LecturesDialog
            title="Library"
            emptyText="Lectures you save appear here."
            lectures={library.saved}
            onOpen={openLecture}
            triggerClassName={cn(NAV_ITEM, "max-lg:border-t")}
          />
          <LecturesDialog
            title="My Courses"
            emptyText="Lectures you have opened appear here."
            lectures={library.opened}
            onOpen={openLecture}
            triggerClassName={cn(NAV_ITEM, "max-lg:border-t")}
          />
          <button
            type="button"
            className={cn(NAV_ITEM, "max-lg:border-t")}
            onClick={() => onNotAvailable("Community")}
          >
            Community
          </button>
          <NextLink href="/settings" className={cn(NAV_ITEM, "max-lg:border-t")}>
            Settings
          </NextLink>
        </nav>

        <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-5">
          <SearchField value={searchText} onChange={onSearch} className="hidden w-[150px] lg:block xl:w-[200px]" />

          <button
            type="button"
            className="relative grid size-9 shrink-0 place-items-center"
            aria-label="Notifications"
            onClick={() => onNotAvailable("Notifications")}
          >
            <Bell className="size-[19px]" />
            <span className="absolute top-0 right-0 h-4 min-w-4 rounded-full bg-primary px-1 text-center text-[10.5px] leading-4 font-semibold text-primary-foreground">
              3
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <Switch id="dark-mode" checked={darkMode} onCheckedChange={onDarkModeChange} />
            <Label htmlFor="dark-mode" className="text-sm font-normal max-sm:sr-only">
              {darkMode ? "Dark" : "Light"}
            </Label>
          </div>

          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="size-[34px] border border-input max-sm:hidden">
              <AvatarFallback className="bg-transparent text-sm font-semibold">
                {(user?.name || "Guest").slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <button
              type="button"
              className="min-w-0 max-w-[72px] py-1 text-left text-[13px] leading-snug sm:max-w-[130px]"
              onClick={onAccount}
            >
              <span className="block truncate font-semibold">{user?.name || "Guest"}</span>
              <span className="block text-muted-foreground">{user ? "LogOut" : "Login"}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
