export type Port = {
  name: string;
  postMessage: (message: unknown) => void;
  onMessage: { addListener: (callback: (message: unknown) => void) => void };
  onDisconnect: { addListener: (callback: () => void) => void };
  disconnect: () => void;
};

type StorageItems = {
  apiKey?: unknown;
  auto?: unknown;
  depth?: unknown;
  model?: unknown;
  reasoning?: unknown;
};

export type BrowserApi = {
  storage: {
    local: {
      get: (keys: string[]) => Promise<StorageItems>;
      set: (items: Record<string, unknown>) => Promise<void>;
      remove: (keys: string[]) => Promise<void>;
    };
    onChanged: {
      addListener: (
        callback: (changes: Record<string, { newValue?: unknown }>, area: string) => void,
      ) => void;
    };
  };
  runtime: {
    connect: (info: { name: string }) => Port;
    sendMessage: (message: unknown) => Promise<unknown>;
    onMessage: {
      addListener: (
        callback: (
          message: unknown,
          sender: unknown,
          sendResponse: (response: unknown) => void,
        ) => boolean | void,
      ) => void;
    };
    onConnect: { addListener: (callback: (port: Port) => void) => void };
  };
};

export function browser(): BrowserApi {
  return (globalThis as unknown as { chrome: BrowserApi }).chrome;
}
