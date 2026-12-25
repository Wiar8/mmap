# mmap

Describe a process, choose a diagram type and export the result as a PNG. The app asks Gemini for a Mermaid diagram and renders it in the browser.

## Try a small example

Choose **Flowchart** and enter this topic:

> A reader requests a book. If it’s on the shelf, check it out. Otherwise, put the reader on the waiting list.

Check that both outcomes appear and that the arrows point the right way. The model can leave out a step or add one you didn’t ask for.

Use **Sequence Diagram** to show messages between people or services, **Mind Map** to explore branches of a topic, or **Concept Map** to connect related ideas. You can add context, an image and a style preference.

## Local development

Use a supported Node.js release that meets the [Next.js 16 minimum of 20.9](https://nextjs.org/docs/app/guides/upgrading/version-16), pnpm and a Google Gemini account. The generation step sends input to an external model and may incur charges. Use sample data.

1. From the repository root, install dependencies with `pnpm install --frozen-lockfile`.

2. Set up environment variables:
   - Copy `.env.local.example` to `.env.local` or edit the existing `.env.local`
   - Add your Google Gemini API key:
```bash
GOOGLE_GENERATIVE_AI_API_KEY=your_actual_api_key_here
```

3. Run `pnpm dev` and open the local URL it prints. `pnpm lint` checks the source and `pnpm build` creates a production build.

## Follow a diagram through the code

1. The [form](components/map-input-form.tsx) collects the topic and diagram type.
2. The [page](app/page.tsx) sends the request to the [generation route](app/api/generate-map/route.ts).
3. The [converter](lib/diagram-converter.ts) prepares the Mermaid source. The [display component](components/map-display.tsx) renders it as SVG.
4. The [export button](components/export-button.tsx) uses html2canvas to create the PNG.
