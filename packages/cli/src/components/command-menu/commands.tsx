import { ThemeDialogContent } from "../dialogs";
import type { Command } from "./type";

export const COMMANDS: Command[] = [
  {
    name: "new",
    description: "Start a new conversation",
    value: "/new",
    action(ctx) {
      ctx.toast.show({ message: "Starting new conversation...", variant: "error" })
    },
  },
  {
    name: "agents",
    description: "Switch agents",
    value: "/agents",
    action(ctx) {
      ctx.dialog.open({
        title: "Select Mode",
        children: <text>Agent selection coming soon...</text>
      })
    },
  },
  {
    name: "models",
    description: "Select AI model for generation",
    value: "/models",
  },
  {
    name: "sessions",
    description: "Browse past sessions",
    value: "/sessions",
  },
  {
    name: "theme",
    description: "Change color theme",
    value: "/theme",
    action(ctx) {
      ctx.dialog.open({
        title: "Select Theme",
        children: <ThemeDialogContent />
       })
    },
  },
  {
    name: "login",
    description: "Sign in with your browser",
    value: "/login",
  },
  {
    name: "logout",
    description: "Sign out of your account",
    value: "/logout",
  },
  {
    name: "upgrade",
    description: "Buy more credits",
    value: "/upgrade",
  },
  {
    name: "usage",
    description: "Open billing portal in your browser",
    value: "/usage",
  },
  {
    name: "exit",
    description: "Quit the application",
    value: "/exit",
    action: (ctx) => {
      ctx.exit();
    },
  },
];