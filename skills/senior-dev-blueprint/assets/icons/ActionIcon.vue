<template>
  <g>
    <g v-if="name === 'settings' || name === 'gear'">
      <circle cx="12" cy="12" r="3" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.2' : '0'" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </g>

    <!-- Copy: Dual layered sheets -->
    <g v-else-if="name === 'copy'">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </g>

    <!-- External Link / Arrow up-right -->
    <g v-else-if="name === 'external' || name === 'external-link'">
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </g>

    <!-- Arrow Right -->
    <g v-else-if="name === 'arrow-right'">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </g>

    <!-- Arrow Left / Back -->
    <g v-else-if="name === 'arrow-left' || name === 'back'">
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </g>

    <!-- Globe / Web / Domain -->
    <g v-else-if="name === 'globe' || name === 'web' || name === 'domain'">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a15 15 0 0 0 0 20M12 2a15 15 0 0 1 0 20M2 12h20" />
    </g>

    <!-- Save: Diskette checkmark -->
    <g v-else-if="name === 'save'">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
      <path v-if="duotone" d="m9 17 2 2 4-4" stroke-width="1.8" />
    </g>

    <!-- Plus / Tambah -->
    <g v-else-if="name === 'plus' || name === 'add'">
      <path d="M12 5v14M5 12h14" />
      <circle v-if="duotone" cx="12" cy="12" r="1.5" fill="currentColor" />
    </g>

    <!-- Help / Bantuan / FAQ -->
    <g v-else-if="name === 'help' || name === 'bantuan' || name === 'faq' || name === 'support'">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" stroke-width="2.5" />
      <circle v-if="duotone" cx="12" cy="12" r="5" stroke-dasharray="2 3" opacity="0.3" />
    </g>

    <!-- Info / Information (replacing ℹ️) -->
    <g v-else-if="name === 'info'">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" stroke-width="2.5" />
      <circle v-if="duotone" cx="12" cy="12" r="5" stroke-dasharray="2 3" opacity="0.3" />
    </g>

    <!-- Gallery / Photo / Media Image -->
    <g v-else-if="name === 'gallery' || name === 'image' || name === 'photo'">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
      <path d="m21 15-5-5L5 21" />
      <path v-if="duotone" d="m14 14 2.5-2.5 4.5 4.5" opacity="0.4" />
    </g>

    <!-- Upload / Folder -->
    <g v-else-if="name === 'upload'">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </g>

    <!-- Camera -->
    <g v-else-if="name === 'camera'">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
      <circle v-if="duotone" cx="12" cy="13" r="1.5" fill="currentColor" />
    </g>

    <!-- User / Profile Avatar -->
    <g v-else-if="name === 'user' || name === 'avatar'">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <circle v-if="duotone" cx="12" cy="7" r="1.5" fill="currentColor" opacity="0.4" />
    </g>

    <!-- Link / Tautan -->
    <g v-else-if="name === 'link' || name === 'tautan'">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </g>

    <!-- Share / Bagikan -->
    <g v-else-if="name === 'share' || name === 'bagikan'">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </g>

    <!-- Warning / Alert -->
    <g v-else-if="name === 'warning' || name === 'alert'">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" stroke-width="2.5" />
    </g>

    <!-- Filter -->
    <g v-else-if="name === 'filter'">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </g>

    <!-- Chevrons -->
    <g v-else-if="name === 'chevron-down'">
      <polyline points="6 9 12 15 18 9" />
    </g>
    <g v-else-if="name === 'chevron-up'">
      <polyline points="18 15 12 9 6 15" />
    </g>
    <g v-else-if="name === 'chevron-left'">
      <polyline points="15 18 9 12 15 6" />
    </g>
    <g v-else-if="name === 'chevron-right'">
      <polyline points="9 18 15 12 9 6" />
    </g>

    <!-- Eye / Eye-Off -->
    <g v-else-if="name === 'eye'">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </g>
    <g v-else-if="name === 'eye-off'">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </g>

    <!-- Bell / Announcement Notification -->
    <g v-else-if="name === 'bell'">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      <circle v-if="duotone" cx="12" cy="8" r="1.5" fill="currentColor" />
    </g>

    <!-- Logout / Keluar -->
    <g v-else-if="name === 'logout' || name === 'exit'">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </g>

    <!-- Spinner: Crisp circular loading indicator -->
    <g v-else-if="name === 'spinner' || name === 'loading' || name === 'loader' || name === 'loader-2' || name === 'loader2'">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </g>

    <!-- Search / Cari: Precision optic lens with subtle interior aperture -->
    <g v-else-if="name === 'search' || name === 'cari'">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.35-4.35" />
      <path v-if="duotone" d="M8.5 8.5a3.5 3.5 0 0 1 4.5 0" stroke-width="1.2" opacity="0.45" />
    </g>

    <!-- Spacer / Divider / Separator -->
    <g v-else-if="name === 'spacer' || name === 'divider' || name === 'separator'">
      <line x1="3" y1="12" x2="21" y2="12" />
      <polyline points="8 8 12 4 16 8" />
      <polyline points="16 16 12 20 8 16" />
    </g>

    <!-- Carousel / 3-Card Horizontal Scroll / Gallery -->
    <g v-else-if="name === 'carousel' || name === 'scroll' || name === 'gallery-horizontal' || name === 'cards-scroll'">
      <path d="M2 3v18" />
      <rect width="12" height="18" x="6" y="3" rx="2" />
      <path d="M22 3v18" />
    </g>

    <!-- Refresh / Sync (replacing 🔄) -->
    <g v-else-if="name === 'refresh' || name === 'sync' || name === 'refresh-cw' || name === 'rotate-ccw'">
      <path d="M3 12a9 9 0 0 1 15.5-6.36L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.36L3 16M3 21v-5h5" />
    </g>

    <!-- Reschedule / Jadwal Ulang: Dynamic clock within cyclic synchronization loop (custom icon replacing 🔄) -->
    <g v-else-if="name === 'reschedule' || name === 'jadwal-ulang' || name === 'rescheduled'">
      <path d="M3 12a9 9 0 0 1 15.5-6.36L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.36L3 16M3 21v-5h5" />
      <path d="M12 7.5v4.5l3 2" :stroke-width="Number(strokeWidth) - 0.25" />
      <circle v-if="duotone" cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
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
