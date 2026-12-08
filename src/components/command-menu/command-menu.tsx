"use client";

import {
  type Command,
  type CommandGroup,
  SECRET_COMMAND_PREFIX,
  useCommands,
} from "@/components/command-menu/use-commands";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { CornerDownLeftIcon, SearchIcon } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

interface CommandMenuProps {
  onClose: () => void;
  notify: (message: string) => void;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Every word of the query must appear in the command's label, keywords or group. */
function filterCommands(commands: readonly Command[], query: string): Command[] {
  const normalizedQuery = normalize(query);
  const isAskingForSecret = normalizedQuery.startsWith(SECRET_COMMAND_PREFIX);

  if (isAskingForSecret) return commands.filter((command) => command.isSecret);
  if (!normalizedQuery) return commands.filter((command) => !command.isSecret);

  const queryWords = normalizedQuery.split(" ");
  return commands.filter((command) => {
    if (command.isSecret) return false;
    const searchable = normalize(`${command.label} ${command.keywords ?? ""} ${command.group}`);
    return queryWords.every((word) => searchable.includes(word));
  });
}

export function CommandMenu({ onClose, notify }: CommandMenuProps) {
  const commands = useCommands(notify);
  const { play } = useSoundEffects();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const results = useMemo(() => filterCommands(commands, query), [commands, query]);
  const activeCommand = results[activeIndex];
  const optionId = (command: Command) => `${listboxId}-${command.id}`;

  useEffect(() => setActiveIndex(0), [query]);

  useEffect(() => {
    if (activeCommand) document.getElementById(optionId(activeCommand))?.scrollIntoView({ block: "nearest" });
    // optionId only depends on listboxId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCommand]);

  const runCommand = (command: Command) => {
    play("click");
    trackEvent(ANALYTICS_EVENTS.COMMAND_RUN, { command_id: command.id });
    onClose();
    command.perform();
  };

  const moveActive = (step: number) => {
    if (results.length === 0) return;
    setActiveIndex((index) => (index + step + results.length) % results.length);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(Math.max(0, results.length - 1));
        break;
      case "Enter":
        event.preventDefault();
        if (activeCommand) runCommand(activeCommand);
        break;
      case "Escape":
        event.preventDefault();
        onClose();
        break;
      case "Tab":
        // The input is the only focus stop; arrows move through the list.
        event.preventDefault();
        break;
    }
  };

  let previousGroup: CommandGroup | null = null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-background/50 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -8 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl shadow-black/20"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search…"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-activedescendant={activeCommand ? optionId(activeCommand) : undefined}
            aria-autocomplete="list"
            spellCheck={false}
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 font-mono-label text-[10px] text-muted-foreground">
            esc
          </kbd>
        </div>

        <ul id={listboxId} role="listbox" aria-label="Commands" className="max-h-[min(60vh,380px)] overflow-y-auto p-2">
          {results.length === 0 && (
            <li role="presentation" className="px-3 py-8 text-center text-sm text-muted-foreground">
              No commands match &ldquo;{query}&rdquo;.
            </li>
          )}
          {results.map((command, index) => {
            const isGroupStart = command.group !== previousGroup;
            previousGroup = command.group;
            const isActive = index === activeIndex;
            const Icon = command.icon;

            return (
              <li key={command.id} role="presentation">
                {isGroupStart && (
                  <div role="presentation" className="px-2 pb-1 pt-2.5 font-mono-label text-[10px] uppercase tracking-wider text-muted-foreground first:pt-1">
                    {command.group}
                  </div>
                )}
                <div
                  id={optionId(command)}
                  role="option"
                  aria-selected={isActive}
                  onMouseMove={() => !isActive && setActiveIndex(index)}
                  onClick={() => runCommand(command)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive ? "bg-secondary text-foreground" : "text-muted-foreground",
                    command.isSecret && "font-mono-label text-accent-text"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1 truncate">{command.label}</span>
                  {isActive && <CornerDownLeftIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2 font-mono-label text-[10px] text-muted-foreground">
          <span>↑↓ navigate · ↵ select</span>
          <span className="hidden sm:inline">psst, there&rsquo;s a secret command</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
