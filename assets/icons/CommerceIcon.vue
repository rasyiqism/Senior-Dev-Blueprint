<template>
  <g>
    <g v-if="name === 'receipt' || name === 'invoice'">
      <path d="M4 2v20l2.5-1.5L9 22l2.5-1.5L14 22l2.5-1.5 3.5 1.5V2H4Z" />
      <line x1="8" y1="7" x2="16" y2="7" opacity="0.6" />
      <line x1="8" y1="11" x2="16" y2="11" opacity="0.6" />
      <line x1="8" y1="15" x2="12" y2="15" opacity="0.6" />
    </g>

    <!-- Credit Card / Card (replacing 💳) -->
    <g v-else-if="name === 'card' || name === 'credit-card'">
      <rect x="2" y="5" width="20" height="14" rx="2.5" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <rect v-if="duotone" x="5" y="14" width="3.5" height="2.5" rx=".5" fill="currentColor" fill-opacity="0.25" stroke="none" />
      <line x1="12" y1="15" x2="16" y2="15" opacity="0.6" />
    </g>

    <!-- Alert / Warning (replacing ⚠️) -->
    <g v-else-if="name === 'alert' || name === 'warning' || name === 'alert-circle' || name === 'alert-triangle'">
      <path d="m10.29 3.86-8.6 15A2 2 0 0 0 3.43 22h17.14a2 2 0 0 0 1.74-3.14l-8.6-15a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" stroke-width="2.5" />
    </g>

    <!-- Trash / Delete (replacing 🗑️) -->
    <g v-else-if="name === 'trash' || name === 'delete' || name === 'trash-2' || name === 'trash2'">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </g>

    <!-- Download (replacing 📥) -->
    <g v-else-if="name === 'download'">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
    </g>

    <!-- Check / Success (replacing ✓ / ✅) -->
    <g v-else-if="name === 'check' || name === 'success'">
      <path d="m5 12 5 5L20 7" />
    </g>

    <!-- X / Close (replacing ✕ / ❌) -->
    <g v-else-if="name === 'x' || name === 'close'">
      <path d="M18 6 6 18M6 6l12 12" />
    </g>

    <!-- Trophy / Top Performer (replacing 🏆) -->
    <g v-else-if="name === 'trophy'">
      <path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" />
      <path d="M6 3h12v7a6 6 0 0 1-12 0V3ZM12 16v3M8 21h8" />
      <path v-if="duotone" d="M12 6v4" opacity="0.4" />
    </g>

    <!-- Lightbulb / Insight / Tip -->
    <g v-else-if="name === 'lightbulb' || name === 'tip'">
      <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4.5 12.3c.9.8 1.5 2 1.5 3.2h6c0-1.2.6-2.4 1.5-3.2A7 7 0 0 0 12 2Z" />
    </g>

    <!-- Calendar (replacing 📅 / 🗓️) -->
    <g v-else-if="name === 'calendar'">
      <rect x="3" y="4" width="18" height="18" rx="2.5" />
      <path d="M16 2v4M8 2v4M3 10h18" />
      <circle v-if="duotone" cx="12" cy="15" r="1.5" fill="currentColor" />
    </g>

    <!-- Clipboard / Document (replacing 📋) -->
    <g v-else-if="name === 'clipboard'">
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 2h6a1 1 0 0 1 1 1v2H8V3a1 1 0 0 1 1-1Z" />
      <path v-if="duotone" d="M9 11h6M9 15h4" opacity="0.45" stroke-width="1.5" />
    </g>

    <!-- Edit / Pencil (replacing ✏️) -->
    <g v-else-if="name === 'edit' || name === 'pencil' || name === 'ubah'">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3Z" />
      <path v-if="duotone" d="m15 5 4 4" opacity="0.4" />
    </g>

    <!-- Sparkles / Magic / AI (replacing ✨) -->
    <g v-else-if="name === 'sparkles' || name === 'spark' || name === 'magic' || name === 'ai'">
      <path d="m12 3 1.9 4.7L18.5 9.5l-4.6 1.8L12 16l-1.9-4.7L5.5 9.5l4.6-1.8L12 3Z" />
      <path v-if="duotone" d="m12 3 1.9 4.7L18.5 9.5l-4.6 1.8L12 16l-1.9-4.7L5.5 9.5l4.6-1.8L12 3Z" fill="currentColor" fill-opacity="0.22" stroke="none" />
      <path d="m19 15 .8 1.8 1.7.7-1.7.7-.8 1.8-.8-1.8-1.7-.7 1.7-.7.8-1.8Z" />
    </g>

    <!-- Star / Favorite / Populer (replacing ⭐) -->
    <g v-else-if="name === 'star' || name === 'populer'">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      <polygon v-if="duotone" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 12 2" fill="currentColor" fill-opacity="0.3" stroke="none" />
    </g>

    <!-- Lock / Security (replacing 🔒) -->
    <g v-else-if="name === 'lock' || name === 'security'">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      <circle v-if="duotone" cx="12" cy="16" r="1.5" fill="currentColor" />
    </g>

    <!-- Key / Credential (replacing 🔑) -->
    <g v-else-if="name === 'key'">
      <circle cx="7.5" cy="15.5" r="4.5" />
      <path d="m11 12 9.5-9.5M16 7l2.5 2.5M18.5 4.5l2.5 2.5" />
      <circle v-if="duotone" cx="7.5" cy="15.5" r="1.5" fill="currentColor" />
    </g>

    <!-- Shield / Protection / MFA (replacing 🛡️) -->
    <g v-else-if="name === 'shield' || name === 'protect'">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path v-if="duotone" d="M12 3.2 5 6v6c0 5 5.5 8.5 7 9.5V3.2z" fill="currentColor" fill-opacity="0.2" stroke="none" />
    </g>

    <!-- Smartphone / Mobile / OTP (replacing 📲) -->
    <g v-else-if="name === 'smartphone' || name === 'mobile' || name === 'otp'">
      <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
      <path d="M12 18h.01" stroke-width="2.5" stroke-linecap="round" />
    </g>

    <!-- Mail / Email (replacing ✉️ / 📧) -->
    <g v-else-if="name === 'mail' || name === 'email'">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
      <path v-if="duotone" d="M3 5l9 6 9-6v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Z" fill="currentColor" fill-opacity="0.12" stroke="none" />
    </g>

    <!-- Phone / WhatsApp (replacing 📱 / 📞 / 💬) -->
    <g v-else-if="name === 'phone' || name === 'whatsapp'">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
    </g>

    <!-- Chat / Message / Support (replacing 💬) -->
    <g v-else-if="name === 'chat' || name === 'message' || name === 'support' || name === 'message-square'">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      <path v-if="duotone" d="M8 12h8M8 9h5" stroke-width="1.5" opacity="0.4" />
    </g>

    <!-- Bank / Financial Institution (replacing 🏛️) -->
    <g v-else-if="name === 'bank' || name === 'building' || name === 'landmark'">
      <path d="m3 9 9-5 9 5v2H3V9zM4 11v8M8 11v8M12 11v8M16 11v8M20 11v8M2 19h20v3H2v-3z" />
      <polygon v-if="duotone" points="12 4 3 9 21 9 12 4" fill="currentColor" fill-opacity="0.2" stroke="none" />
    </g>

    <!-- Clock / Time (replacing ⏰ / ⏳) -->
    <g v-else-if="name === 'clock' || name === 'time'">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 15" />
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
