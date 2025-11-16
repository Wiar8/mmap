import type { MapType } from "@/types";

/**
 * Validates and cleans Mermaid diagram code
 * Now supports %%init%% directive for theme configuration
 * See: https://mermaid.js.org/config/theming.html#theme-variables
 */
export function validateMermaidCode(code: string, mapType: MapType): string {
  let cleanedCode = code.trim();

  // Remove any markdown code block wrappers
  cleanedCode = cleanedCode.replace(/```mermaid\n?/g, "");
  cleanedCode = cleanedCode.replace(/```\n?/g, "");
  cleanedCode = cleanedCode.trim();

  // Extract the actual diagram code (skip %%init%% directive if present)
  let diagramCode = cleanedCode;

  // Check if code starts with %%init%% directive
  if (cleanedCode.startsWith("%%{init:") || cleanedCode.startsWith("%%init:")) {
    // Find the end of the init directive
    const initEndIndex = cleanedCode.indexOf("}%%");
    if (initEndIndex !== -1) {
      // Extract diagram code after the %%init%% directive
      diagramCode = cleanedCode.substring(initEndIndex + 3).trim();
    }
  }

  // Validate that the diagram code contains the expected diagram type
  const expectedStarts: Record<MapType, string[]> = {
    mindmap: ["mindmap"],
    concept: ["graph TD", "graph LR", "graph"],
    flowchart: ["flowchart TD", "flowchart LR", "flowchart"],
    sequence: ["sequenceDiagram"],
  };

  const validStart = expectedStarts[mapType].some((start) =>
    diagramCode.toLowerCase().startsWith(start.toLowerCase())
  );

  if (!validStart) {
    throw new Error(
      `Invalid ${mapType} diagram syntax. Expected diagram code to start with ${expectedStarts[
        mapType
      ].join(" or ")} (after %%init%% directive if present)`
    );
  }

  return cleanedCode;
}

/**
 * Adds helpful defaults or fixes common issues in Mermaid code
 */
export function enhanceMermaidCode(code: string): string {
  // Remove any extra blank lines
  let enhanced = code.replace(/\n\s*\n\s*\n/g, "\n\n");

  // Ensure proper spacing
  enhanced = enhanced.trim();

  return enhanced;
}

/**
 * Converts Mermaid code to a format optimized for rendering
 */
export function prepareMermaidForRender(
  code: string,
  mapType: MapType
): string {
  console.log(code);
  let prepared = validateMermaidCode(code, mapType);
  prepared = enhanceMermaidCode(prepared);
  return prepared;
}
