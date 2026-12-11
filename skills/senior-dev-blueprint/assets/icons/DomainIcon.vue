<template>
  <g>
    <g v-if="name === 'infinity' || name === 'unlimited'">
      <path d="M12 12c-2-2.67-4-4-6.5-4a4.5 4.5 0 1 0 0 9c2.5 0 4.5-1.33 6.5-4 2 2.67 4 4 6.5 4a4.5 4.5 0 1 0 0-9c-2.5 0-4.5 1.33-6.5 4Z" />
      <path v-if="duotone" d="M5.5 10a2 2 0 0 0 0 4c1.2 0 2.2-.7 3.5-2-1.3-1.3-2.3-2-3.5-2Z" fill="currentColor" fill-opacity="0.25" stroke="none" />
      <path v-if="duotone" d="M18.5 10c-1.2 0-2.2.7-3.5 2 1.3 1.3 2.3 2 3.5 2a2 2 0 0 0 0-4Z" fill="currentColor" fill-opacity="0.25" stroke="none" />
    </g>

    <!-- Laptop / Digital (replacing 💻) -->
    <g v-else-if="name === 'laptop' || name === 'digital'">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M2 18h20a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z" />
      <path v-if="duotone" d="M6 7h12v6H6z" fill="currentColor" fill-opacity="0.18" stroke="none" />
    </g>

    <!-- Briefcase / Service & Project (replacing 💼) -->
    <g v-else-if="name === 'briefcase' || name === 'service'">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      <path d="M2 12h20" />
      <path v-if="duotone" d="M10 11h4v2h-4z" fill="currentColor" fill-opacity="0.3" stroke="none" />
    </g>

    <!-- Graduation Cap / Course (replacing 🎓) -->
    <g v-else-if="name === 'graduation' || name === 'course'">
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12.5V17c0 2.5 3 4 6 4s6-1.5 6-4v-4.5" />
      <line x1="22" y1="10" x2="22" y2="16" />
      <circle v-if="duotone" cx="12" cy="10" r="1.5" fill="currentColor" />
    </g>

    <!-- Mentoring / Coaching (replacing 📅 / 👥) -->
    <g v-else-if="name === 'mentoring'">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </g>

    <!-- Sort Ascending / Descending (replacing 🔤 / 💰 / 🏷️) -->
    <g v-else-if="name === 'sort-asc'">
      <path d="m3 8 4-4 4 4" />
      <path d="M7 4v16" />
      <path d="M15 4h5M15 8h3M15 12h1" />
    </g>
    <g v-else-if="name === 'sort-desc'">
      <path d="m3 16 4 4 4-4" />
      <path d="M7 20V4" />
      <path d="M15 4h5M15 8h3M15 12h1" />
    </g>

    <!-- Percent / Discount (replacing 📊 / %) -->
    <g v-else-if="name === 'percent' || name === 'discount'">
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
      <circle v-if="duotone" cx="6.5" cy="6.5" r="1" fill="currentColor" />
      <circle v-if="duotone" cx="17.5" cy="17.5" r="1" fill="currentColor" />
    </g>

    <!-- Meta / Facebook (replacing 📘) -->
    <g v-else-if="name === 'meta' || name === 'facebook'">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </g>

    <!-- Video / Play / Media (replacing 🎵 / ▶️) -->
    <g v-else-if="name === 'video' || name === 'play' || name === 'tiktok'">
      <polygon points="5 3 19 12 5 21 5 3" />
      <polygon v-if="duotone" points="5 3 19 12 5 21 5 3" fill="currentColor" fill-opacity="0.15" stroke="none" />
    </g>
    <g v-else-if="name === 'pause'">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </g>

    <!-- Server / Gateway / Plug (replacing 🔌 / ⚙️) -->
    <g v-else-if="name === 'server' || name === 'gateway' || name === 'plug'">
      <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
      <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
      <line x1="6" y1="6" x2="6.01" y2="6" stroke-width="2.5" />
      <line x1="6" y1="18" x2="6.01" y2="18" stroke-width="2.5" />
    </g>

    <!-- Eye Slash / Hide Password (replacing 🙈) -->
    <g v-else-if="name === 'eye-slash' || name === 'hide'">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </g>

    <!-- Invoice / Receipt / Bill (replacing 🧾 / 📑) -->
    <g v-else-if="name === 'invoice' || name === 'receipt'">
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="16" y2="11" />
      <line x1="8" y1="15" x2="12" y2="15" />
    </g>

    <!-- Gift / Bundle (replacing 🎁) -->
    <g v-else-if="name === 'gift' || name === 'bundle' || name === 'kado'">
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </g>

    <!-- Truck / Shipping / Delivery (replacing 🚚) -->
    <g v-else-if="name === 'truck' || name === 'shipping' || name === 'delivery' || name === 'kurir'">
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </g>

    <!-- Heart (replacing 💝 / ❤️) -->
    <g v-else-if="name === 'heart' || name === 'cinta'">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </g>

    <!-- Shopping Bag / Cart / Pembeli (replacing 🛍️ / 🛒) -->
    <g v-else-if="name === 'cart' || name === 'bag' || name === 'shopping-bag' || name === 'keranjang'">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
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
