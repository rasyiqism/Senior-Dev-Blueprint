<template>
  <div class="min-h-dvh bg-canvas text-primary">
    <header class="sticky top-0 z-40 border-b border-subtle bg-surface/90 backdrop-blur">
      <div
        class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:border-x md:border-subtle md:px-6"
      >
        <span class="text-sm font-extrabold tracking-tight">{{ appName }}</span>
        <a
          href="#start"
          class="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-brand transition hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          Start
        </a>
      </div>
    </header>

    <main id="start" class="mx-auto max-w-6xl px-4 py-16 md:border-x md:border-subtle md:px-6 md:py-24">
      <p class="font-mono text-xs font-bold uppercase tracking-widest text-secondary">
        senior-dev-blueprint starter
      </p>
      <h1 class="mt-4 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
        Start with the right structure, not a noisy template.
      </h1>
      <p class="mt-5 max-w-xl text-sm leading-relaxed text-secondary md:text-base">
        This shell is intentionally minimal: one header, one message, one action. Replace the
        content with your domain, then register new components in
        <code class="font-mono text-primary">docs/ui-manifest.json</code>.
      </p>
      <div class="mt-8 flex flex-wrap items-center gap-3">
        <a
          href="https://agentskills.io"
          class="inline-flex min-h-11 items-center rounded-lg bg-brand px-5 text-sm font-bold text-brand-contrast transition hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          Read the standard
        </a>
        <span class="font-mono text-xs text-muted">bun run dev</span>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const appName = import.meta.env.VITE_APP_NAME || 'My App'
</script>
