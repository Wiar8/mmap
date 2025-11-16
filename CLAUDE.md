# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MMAP is an AI-powered mind map generator that creates diagrams from text descriptions using Google Gemini and Mermaid.js. It's a Next.js 15 application with React 19, TypeScript, and shadcn/ui.

## Development Commands

- `pnpm dev` - Start development server (http://localhost:3000)
- `pnpm build` - Build for production
- `pnpm start` - Run production server
- `pnpm lint` - Run ESLint

## Environment Setup

Required environment variable in `.env.local`:
```bash
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here
```
Get API key from: https://aistudio.google.com/app/apikey

## Architecture

### Request Flow
1. User inputs topic/description in `MapInputForm` → uploads optional images with topic tags
2. Images are compressed to 80x80px PNG/JPEG via `lib/image-utils.ts` (preserves transparency)
3. Form data sent to `/api/generate-map` (Edge runtime)
4. API calls `lib/ai-client.ts` which uses Vercel AI SDK + Google Gemini (`gemini-flash-lite-latest`)
5. AI generates Mermaid syntax with `[IMAGE]` markers for mind maps
6. `lib/diagram-converter.ts` validates syntax
7. For mind maps: `injectImagesIntoMindmap()` replaces `[IMAGE]` markers with base64 img tags
8. `MapDisplay` renders using Mermaid.js with theme configuration
9. `ExportButton` uses html2canvas to export as PNG

### Key Architectural Patterns

**Image Processing for Mind Maps:**
- Images are tagged with topics/keywords (e.g., "DNA", "Neural Network")
- AI adds `[IMAGE]` markers after matching topics in generated Mermaid code
- Post-processing injects actual `<img>` tags at 80x80px into the diagram
- Compression prevents "Maximum text size exceeded" errors from large base64 strings

**Mermaid Integration:**
- `MapDisplay` calls `mermaid.initialize()` before each render to apply theme changes
- Uses unique IDs (`mermaid-diagram-${Date.now()}-${random}`) to prevent caching issues
- Resets Mermaid's internal state via `mermaidAPI.reset()` for consistent color application
- React key based on `styleKey` forces remount when theme/typography changes

**AI Prompt Structure:**
- Separate instructions per diagram type (mindmap, concept, flowchart, sequence)
- For mind maps with images: includes list of topics that have images
- AI instructed to return ONLY Mermaid code, no markdown wrappers
- Response cleaned via regex to remove accidental ` ```mermaid ` blocks

### Component Relationships

```
app/page.tsx (main state management)
├── MapInputForm (user input)
│   └── ImageUploader (drag-drop, topic tagging)
├── DiagramStyleControls (theme/typography)
└── MapDisplay (Mermaid rendering)
    └── ExportButton (PNG download)
```

**State Flow:**
- `page.tsx` manages: `mermaidCode`, `diagramStyle`, `isLoading`, `error`
- Form submission → API call → update `mermaidCode` → triggers MapDisplay re-render
- Style changes → update `diagramStyle` → Mermaid re-initializes → diagram re-renders

### Important Implementation Details

**Diagram Types:**
- `mindmap` - Hierarchical with indentation, supports embedded images
- `concept` - Graph TD with labeled relationships
- `flowchart` - Process flows with decision nodes
- `sequence` - Participant interactions over time

**Image Compression (`lib/image-utils.ts`):**
- Detects transparency via pixel analysis
- PNG for transparent images, JPEG for opaque (better compression)
- Resizes to 80x80px while maintaining aspect ratio
- Uses canvas with `{ alpha: true }` to preserve transparency

**Mermaid Theme System:**
- 5 built-in themes: default, dark, forest, neutral, base
- Themes handle all colors automatically (no custom color pickers)
- `themeVariables` only override fontSize and fontFamily
- Background is always white (`bg-white` class)

**React Performance:**
- Avoid `setState` in `useEffect` bodies (causes cascading renders)
- Use refs for initialization tracking instead of state
- Cleanup functions prevent race conditions during rapid style changes
- Type assertions (`as const`) for Mermaid's strict literal types

## Common Patterns

**Adding shadcn/ui components:**
```bash
npx shadcn@latest add component-name -y
```

**Modifying AI prompts:**
Edit `lib/ai-client.ts` → `mapTypeInstructions` object

**Adding new diagram types:**
1. Update `MapType` in `types/index.ts`
2. Add instructions in `lib/ai-client.ts`
3. Add validation in `lib/diagram-converter.ts`
4. Update form select in `components/map-input-form.tsx`

**Debugging Mermaid rendering:**
- Check browser console for syntax errors
- Mermaid errors show in `MapDisplay` Alert component
- Use `logLevel: 'error'` in config (already set)
- Test syntax at https://mermaid.live

## Type Definitions

Core types in `types/index.ts`:
- `MapType` - Diagram type union
- `ImageWithTopic` - Image + keyword for AI
- `ImageUpload` - Client-side image with File object
- `MapGenerationRequest/Response` - API contract
- `DiagramStyle` - Theme + typography settings
