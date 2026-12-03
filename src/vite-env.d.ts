/// <reference types="vite/client" />

interface Window {
  turnstile?: {
    render: (container: string, options: Record<string, unknown>) => string;
    execute: (widgetId: string) => void;
  };
}
