"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import type { DiagramStyle } from "@/types";

interface MapDisplayProps {
  mermaidCode: string;
  title?: string;
  style?: DiagramStyle;
}

export function MapDisplay({
  mermaidCode,
  title = "Generated Diagram",
  style = { theme: "sky" },
}: MapDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  // Create a unique key based on style to force re-render when theme/settings change
  const styleKey = `${style.theme}-${style.fontSize}-${style.fontFamily}`;

  // Build Mermaid configuration - theme colors are now embedded in the code via %%init%%
  const getMermaidConfig = () => {
    return {
      startOnLoad: false,
      theme: "base" as const,
      themeVariables: {
        fontSize: `${style.fontSize || 14}px`,
        fontFamily: style.fontFamily || "inherit",
      },
      securityLevel: "loose" as const,
      logLevel: "error" as const,
    };
  };

  // Render diagram when code or style changes
  useEffect(() => {
    if (!mermaidCode || !containerRef.current) return;

    const renderDiagram = async () => {
      try {
        setError(null);

        // Clear previous content first
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }

        // Force Mermaid to reinitialize with new config
        // Using dynamic method access to avoid deprecation warnings
        const mermaidInstance = mermaid as typeof mermaid & {
          mermaidAPI?: { reset?: () => void };
        };
        if (mermaidInstance.mermaidAPI?.reset) {
          mermaidInstance.mermaidAPI.reset();
        }

        // Initialize Mermaid with current style
        const config = getMermaidConfig();
        mermaid.initialize(config);

        // Small delay to ensure initialization completes
        await new Promise((resolve) => setTimeout(resolve, 10));

        // Generate unique ID for this diagram
        const id = `mermaid-diagram-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 11)}`;

        // Render the diagram with the initialized config
        const { svg } = await mermaid.render(id, mermaidCode);

        // Insert the SVG
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (err) {
        console.error("Mermaid rendering error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to render diagram. Please try generating again."
        );
      }
    };

    // Cleanup function
    let cancelled = false;

    renderDiagram().catch((err) => {
      if (!cancelled) {
        console.error("Render error:", err);
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mermaidCode, style.theme, style.fontSize, style.fontFamily]);

  if (!mermaidCode) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Your Diagram</CardTitle>
          <CardDescription>
            Fill out the form and click &quot;Generate Diagram&quot; to see your
            map
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-gray-400">
            <p>No diagram generated yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>Your AI-generated diagram is ready</CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : (
          <div
            key={styleKey}
            ref={containerRef}
            className="mermaid-container overflow-auto p-4 rounded-lg border"
            style={{
              minHeight: "400px",
              backgroundColor: "#FFFFFF",
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}
