import { Map, List } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ViewToggleProps {
  view: "map" | "list";
  onViewChange: (view: "map" | "list") => void;
}

export function ViewToggle({ view, onViewChange }: ViewToggleProps) {
  return (
    <div className="inline-flex items-center rounded-lg bg-muted p-1" data-testid="view-toggle">
      <Button
        variant={view === "map" ? "default" : "ghost"}
        size="sm"
        className="px-3"
        onClick={() => onViewChange("map")}
        aria-pressed={view === "map"}
        data-testid="button-view-map"
      >
        <Map className="w-4 h-4 mr-1.5" />
        Map
      </Button>
      <Button
        variant={view === "list" ? "default" : "ghost"}
        size="sm"
        className="px-3"
        onClick={() => onViewChange("list")}
        aria-pressed={view === "list"}
        data-testid="button-view-list"
      >
        <List className="w-4 h-4 mr-1.5" />
        List
      </Button>
    </div>
  );
}
