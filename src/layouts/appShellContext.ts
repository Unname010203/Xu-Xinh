import { createContext, useContext } from "react";
import type { Profile } from "../utils/db.ts";

export interface AppShellContextValue {
  profile: Profile;
  completedLessonIds: string[] | undefined;
}

export const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useOptionalAppShellContext(): AppShellContextValue | null {
  return useContext(AppShellContext);
}

export function useAppShellContext(): AppShellContextValue {
  const value = useContext(AppShellContext);
  if (value === null) {
    throw new Error("useAppShellContext must be used inside AppShell");
  }
  return value;
}
