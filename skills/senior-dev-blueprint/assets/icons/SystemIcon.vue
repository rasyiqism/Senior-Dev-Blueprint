<template>
  <g>
    <g v-if="name === 'menu' || name === 'hamburger'">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </g>

    <!-- Grid / Matrix / Layout Grid -->
    <g v-else-if="name === 'grid' || name === 'layout-grid' || name === 'matrix'">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect v-if="duotone" x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.15" stroke="none" />
      <rect v-if="duotone" x="14" y="14" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.15" stroke="none" />
    </g>

    <!-- List / Table -->
    <g v-else-if="name === 'list' || name === 'table'">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" stroke-width="2.5" />
      <line x1="3" y1="12" x2="3.01" y2="12" stroke-width="2.5" />
      <line x1="3" y1="18" x2="3.01" y2="18" stroke-width="2.5" />
    </g>

    <!-- Unlock / Open Lock -->
    <g v-else-if="name === 'unlock'">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V6a4 4 0 0 1 8 0" />
      <circle v-if="duotone" cx="12" cy="16" r="1.5" fill="currentColor" />
    </g>

    <!-- Book / Book Open -->
    <g v-else-if="name === 'book' || name === 'book-open'">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      <path v-if="duotone" d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" fill="currentColor" fill-opacity="0.15" stroke="none" />
    </g>

    <!-- QR Code -->
    <g v-else-if="name === 'qrcode' || name === 'qr'">
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="15" y="3" width="6" height="6" rx="1" />
      <rect x="3" y="15" width="6" height="6" rx="1" />
      <path d="M15 15h2v2h-2zM19 15h2v2h-2zM15 19h2v2h-2zM19 19h2v2h-2zM6 6h.01M18 6h.01M6 18h.01" stroke-width="2.5" />
    </g>

    <!-- Sliders / Settings Adjust -->
    <g v-else-if="name === 'sliders' || name === 'sliders-horizontal'">
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </g>

    <!-- CPU / AI Chip -->
    <g v-else-if="name === 'cpu' || name === 'chip'">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" rx="1" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.2' : '0'" />
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
    </g>

    <!-- Ban / Block -->
    <g v-else-if="name === 'ban' || name === 'block'">
      <circle cx="12" cy="12" r="9" />
      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
    </g>

    <!-- Badge Check / Verified -->
    <g v-else-if="name === 'badge-check' || name === 'verified'">
      <path d="M12 2l2.4 2.2 3.2-.4 1.2 3 2.8 1.6-1 3.1 1.6 2.8-2.6 1.9-.2 3.2-3.2.8L15 22.5 12 21.2 9 22.5l-1.2-2.3-3.2-.8-.2-3.2L1.8 14.3l1.6-2.8-1-3.1 2.8-1.6 1.2-3 3.2.4L12 2z" />
      <path d="m9 12 2 2 4-4" stroke-width="2" />
    </g>

    <!-- Layers -->
    <g v-else-if="name === 'layers'">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
      <polygon v-if="duotone" points="12 2 2 7 12 12 22 7 12 2" fill="currentColor" fill-opacity="0.18" stroke="none" />
    </g>

    <!-- Hard Drive / Storage -->
    <g v-else-if="name === 'hard-drive' || name === 'storage'">
      <line x1="22" y1="12" x2="2" y2="12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      <line x1="6" y1="16" x2="6.01" y2="16" stroke-width="2.5" />
      <line x1="10" y1="16" x2="10.01" y2="16" stroke-width="2.5" />
    </g>

    <!-- Radio / Broadcast -->
    <g v-else-if="name === 'radio' || name === 'broadcast'">
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14" />
    </g>

    <!-- Send / Plane -->
    <g v-else-if="name === 'send'">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
      <polygon v-if="duotone" points="22 2 15 22 11 13 2 9 22 2" fill="currentColor" fill-opacity="0.15" stroke="none" />
    </g>

    <!-- Alignments -->
    <g v-else-if="name === 'align-left'">
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="15" y1="12" x2="3" y2="12" />
      <line x1="17" y1="18" x2="3" y2="18" />
    </g>
    <g v-else-if="name === 'align-center'">
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="17" y1="12" x2="7" y2="12" />
      <line x1="19" y1="18" x2="5" y2="18" />
    </g>
    <g v-else-if="name === 'align-right'">
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="21" y1="12" x2="9" y2="12" />
      <line x1="21" y1="18" x2="7" y2="18" />
    </g>
    <g v-else-if="name === 'check-circle' || name === 'check-circle-2'">
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 5-5" />
      <circle v-if="duotone" cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.1" stroke="none" />
    </g>
    <g v-else-if="name === 'shield-alert'">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" stroke-width="2.5" />
    </g>
    <g v-else-if="name === 'shield-check'">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
      <path v-if="duotone" d="M12 3.2 5 6v6c0 5 5.5 8.5 7 9.5V3.2z" fill="currentColor" fill-opacity="0.15" stroke="none" />
    </g>
    <g v-else-if="name === 'user-check'">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <polyline points="16 11 18 13 22 9" />
    </g>
    <g v-else-if="name === 'scroll-text' || name === 'scroll'">
      <path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4" />
      <path d="M19 17V5a2 2 0 0 0-2-2H4" />
      <path d="M15 8h-5M15 12h-5" opacity="0.6" />
    </g>
    <g v-else-if="name === 'badge-dollar-sign' || name === 'badge-dollar'">
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
      <path d="M12 7v10" />
      <path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 1.5 5 4a2.5 2.5 0 0 1-5 0" />
    </g>
    <g v-else-if="name === 'shopping-cart'">
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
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
