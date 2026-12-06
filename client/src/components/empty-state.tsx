import { Search, MapPin, Frown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  type: "no-results" | "no-location" | "error";
  onAction?: () => void;
}

export function EmptyState({ type, onAction }: EmptyStateProps) {
  const content = {
    "no-results": {
      icon: Search,
      title: "No scooters found",
      description: "Try adjusting your filters or expanding your search area",
      action: "Reset Filters",
    },
    "no-location": {
      icon: MapPin,
      title: "Location needed",
      description: "Enable location access to find scooter deals near you",
      action: "Enable Location",
    },
    error: {
      icon: Frown,
      title: "Something went wrong",
      description: "We couldn't load scooter deals. Please try again.",
      action: "Try Again",
    },
  };

  const { icon: Icon, title, description, action } = content[type];

  return (
    <div
      className="flex flex-col items-center justify-center text-center p-8 h-full min-h-[300px]"
      role={type === "error" ? "alert" : "status"}
      data-testid={`empty-state-${type}`}
    >
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 max-w-xs">{description}</p>
      {onAction && (
        <Button onClick={onAction} data-testid={`button-${type}-action`}>
          {action}
        </Button>
      )}
    </div>
  );
}
