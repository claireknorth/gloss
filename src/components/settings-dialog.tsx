"use client";

import { useState } from "react";
import type { Depth } from "../../shared/types";
import type { WebSettings } from "@/lib/settings";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type SettingsDialogProps = {
  open: boolean;
  settings: WebSettings;
  onOpenChange: (open: boolean) => void;
  onSave: (settings: WebSettings) => void;
};

export function SettingsDialog({ open, settings, onOpenChange, onSave }: SettingsDialogProps) {
  const [draft, setDraft] = useState("");
  const [depth, setDepth] = useState<Depth>(settings.depth);
  const [live, setLive] = useState(settings.live);
  const [cleared, setCleared] = useState(false);

  const hasKey = !cleared && settings.apiKey.trim().length > 0;

  function save() {
    const typed = draft.trim();
    onSave({
      apiKey: cleared ? "" : typed || settings.apiKey,
      depth,
      live,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-gloss-ui>
        <DialogHeader>
          <DialogTitle>Explain with Grok</DialogTitle>
          <DialogDescription>
            Without a key, Gloss uses prepared notes for the three pieces on this page. With a
            key, the highlight and a little surrounding text are sent to Grok at xAI, along with
            the title and the site. The key stays in this browser.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="gloss-key">xAI API key</Label>
            <Input
              id="gloss-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder={hasKey ? "Key saved — paste a new one to replace it" : "Paste a key"}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <p className="text-muted-foreground text-xs leading-5">
              Create one at{" "}
              <a href="https://console.x.ai/" target="_blank" rel="noreferrer">
                console.x.ai
              </a>
              . Gloss calls grok-4.7 and asks for a short note, with reasoning kept low.
            </p>
          </div>
          <div className="grid gap-2">
            <Label>Length</Label>
            <div className="flex gap-2">
              {(["brief", "standard"] as const).map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={depth === option ? "secondary" : "outline"}
                  onClick={() => setDepth(option)}
                >
                  {option === "brief" ? "Brief" : "Standard"}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="grid gap-1">
              <Label htmlFor="gloss-live">Use Grok for new highlights</Label>
              <p className="text-muted-foreground text-xs leading-5">
                Off, and these pieces stay on the prepared notes even if a key is saved.
              </p>
            </div>
            <Switch id="gloss-live" checked={live} onCheckedChange={setLive} />
          </div>
        </div>
        <DialogFooter>
          {hasKey ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCleared(true);
                setDraft("");
              }}
            >
              Remove key
            </Button>
          ) : null}
          <Button type="button" onClick={save}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
