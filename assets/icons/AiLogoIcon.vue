<template>
  <g>
    <g v-if="name === 'gemini'">
      <path d="M12 2C12 7.52 7.52 12 2 12c5.48 0 10 4.48 10 10 0-5.52 4.48-10 10-10-5.52 0-10-4.48-10-10Z" stroke-linejoin="round" />
      <path v-if="duotone" d="M12 2C12 7.52 7.52 12 2 12c5.48 0 10 4.48 10 10 0-5.52 4.48-10 10-10-5.52 0-10-4.48-10-10Z" fill="currentColor" fill-opacity="0.22" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </g>

    <!-- OpenAI: Geometric rosette whorl -->
    <g v-else-if="name === 'openai' || name === 'chatgpt'">
      <path d="M19.2 9.3a4.5 4.5 0 0 0-3.6-3.8 4.6 4.6 0 0 0-4.6 1.4L9.4 8.6a.7.7 0 0 1-.7 0L6 7A4.6 4.6 0 0 0 1.2 9.6a4.5 4.5 0 0 0 .9 5.2 4.6 4.6 0 0 0 4.6 1.5l2.7-.8a.7.7 0 0 1 .7 0l2.7 1.6a4.6 4.6 0 0 0 4.8-.4 4.5 4.5 0 0 0 1.3-4.7 4.6 4.6 0 0 0-2-3.8l-2.7-1.6" stroke-linejoin="round" />
      <circle v-if="duotone" cx="12" cy="12" r="2.5" fill="currentColor" fill-opacity="0.25" stroke="none" />
    </g>

    <!-- Groq: Ultra-fast LPU lightning glyph -->
    <g v-else-if="name === 'groq'">
      <path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12L13 2Z" stroke-linejoin="round" />
      <path v-if="duotone" d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12L13 2Z" fill="currentColor" fill-opacity="0.22" stroke="none" />
    </g>

    <!-- OpenRouter: Neural nexus mesh with orbiting router nodes -->
    <g v-else-if="name === 'openrouter'">
      <circle cx="12" cy="12" r="3" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.25' : '0'" />
      <circle cx="4" cy="7" r="2" />
      <circle cx="20" cy="7" r="2" />
      <circle cx="4" cy="17" r="2" />
      <circle cx="20" cy="17" r="2" />
      <path d="m6 8 4 3M18 8l-4 3M6 16l4-3M18 16l-4-3M12 4v5M12 15v5" />
    </g>

    <!-- DeepSeek: Aquatic dorsal fin leaping across neural wave -->
    <g v-else-if="name === 'deepseek'">
      <path d="M3 16c3-1.5 6-1.5 9 0s6 1.5 9 0" />
      <path d="M5 14c2-5 6.5-9 12-10-1.5 4-.5 8.5 2 11" stroke-linejoin="round" />
      <path v-if="duotone" d="M5 14c2-5 6.5-9 12-10-1.5 4-.5 8.5 2 11-4.5 1-9.5 0-14-1Z" fill="currentColor" fill-opacity="0.2" stroke="none" />
      <circle cx="13" cy="8.5" r="1" fill="currentColor" stroke="none" />
    </g>

    <!-- Mistral AI: Stepped wind chevrons -->
    <g v-else-if="name === 'mistral'">
      <rect x="3" y="4" width="5" height="4" rx="1" fill="currentColor" />
      <rect x="16" y="4" width="5" height="4" rx="1" fill="currentColor" />
      <rect x="3" y="10" width="18" height="4" rx="1" fill="currentColor" fill-opacity="0.8" />
      <rect x="6" y="16" width="12" height="4" rx="1" fill="currentColor" fill-opacity="0.6" />
    </g>

    <!-- Anthropic Claude: Symmetric 8-ray geometric radiance mark -->
    <g v-else-if="name === 'anthropic' || name === 'claude'">
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07 19.07 4.93" stroke-width="2.2" />
      <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
    </g>

    <!-- Palette / Art / Creative -->
    <g v-else-if="name === 'palette' || name === 'art' || name === 'design'">
      <circle cx="13.5" cy="6.5" r=".7" fill="currentColor" stroke="none" />
      <circle cx="17.5" cy="10.5" r=".7" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="7.5" r=".7" fill="currentColor" stroke="none" />
      <circle cx="6.5" cy="12.5" r=".7" fill="currentColor" stroke="none" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2Z" />
    </g>

    <!-- Music / Audio -->
    <g v-else-if="name === 'music' || name === 'audio'">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </g>

    <!-- Code / Terminal / Developer -->
    <g v-else-if="name === 'code' || name === 'terminal' || name === 'dev'">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </g>

    <!-- Heart / Wellness / Health -->
    <g v-else-if="name === 'heart' || name === 'health' || name === 'wellness'">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </g>

    <!-- Utensils / Culinary / Food -->
    <g v-else-if="name === 'utensils' || name === 'culinary' || name === 'food'">
      <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
      <path d="M15 2v18" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Z" />
    </g>

    <!-- Ollama: Stylized llama silhouette head -->
    <g v-else-if="name === 'ollama'">
      <path d="M8 3v4M12 3v4" />
      <path d="M6 7h8a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-2v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a5 5 0 0 1 5-5Z" stroke-linejoin="round" />
      <circle cx="14" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
      <path v-if="duotone" d="M6 7h8a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-2v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a5 5 0 0 1 5-5Z" fill="currentColor" fill-opacity="0.18" stroke="none" />
    </g>

    <!-- Bot / Robot / Custom AI Endpoint -->
    <g v-else-if="name === 'bot' || name === 'robot' || name === 'custom-ai'">
      <rect x="4" y="8" width="16" height="12" rx="3" />
      <path d="M12 2v6M9 2h6M2 14h2M20 14h2" />
      <circle cx="9" cy="13" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="15" cy="13" r="1.5" fill="currentColor" stroke="none" />
      <path d="M9 17h6" />
      <path v-if="duotone" d="M4 11h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6Z" fill="currentColor" fill-opacity="0.18" stroke="none" />
    </g>
  </g>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    name: string
    duotone?: boolean
    strokeWidth?: number | string
  }>(),
  {
    duotone: true,
    strokeWidth: 1.75
  }
)
</script>
