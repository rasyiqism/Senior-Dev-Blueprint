<template>
  <g>
    <g v-if="name === 'revenue' || name === 'kpi-revenue'">
      <rect x="2" y="5.5" width="20" height="13" rx="2.5" />
      <circle cx="12" cy="12" r="3.2" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.22' : '0'" />
      <path d="M6 12h.01M18 12h.01" stroke-width="2.5" />
    </g>

    <!-- Orders KPI (replacing 📦) -->
    <g v-else-if="name === 'orders-kpi' || name === 'kpi-orders'">
      <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.2' : '0'" />
      <path d="m3 7.5 9 4.5v9L3 16.5v-9Z" />
      <path d="m21 7.5-9 4.5v9l9-4.5v-9Z" />
      <path d="M12 12v9" opacity="0.35" />
      <path d="m7.5 5.25 9 4.5" opacity="0.6" stroke-width="1.3" />
    </g>

    <!-- Conversion KPI (replacing 📈) -->
    <g v-else-if="name === 'conversion' || name === 'kpi-conversion'">
      <polygon points="2,4 22,4 14,14 14,20 10,20 10,14" />
      <polygon v-if="duotone" points="4,5 20,5 13,13.5 13,19 11,19 11,13.5" fill="currentColor" fill-opacity="0.22" stroke="none" />
      <path d="M12 8v3M10.5 9.5h3" stroke-width="1.6" />
    </g>

    <!-- Vault KPI (replacing 🏦) -->
    <g v-else-if="name === 'vault' || name === 'kpi-vault'">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="2" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.25' : '0'" />
      <path d="M12 7.5V6M12 18v-1.5M7.5 12H6M18 12h-1.5" />
      <circle cx="18" cy="5.5" r=".75" fill="currentColor" />
    </g>

    <!-- Payout / Flying Cash / Withdraw (replacing 💸) -->
    <g v-else-if="name === 'payout' || name === 'cash' || name === 'flying-cash' || name === 'withdraw' || name === 'banknote'">
      <rect x="2" y="6" width="15" height="11" rx="2" />
      <circle cx="9.5" cy="11.5" r="2.2" />
      <circle v-if="duotone" cx="9.5" cy="11.5" r="1.2" fill="currentColor" />
      <path d="M5.5 11.5h.01M13.5 11.5h.01" stroke-width="2" />
      <path d="M17 7.5c2-1 4-1 5 0M17 11.5c2 0 4 0 5 0M17 15.5c2 1 4 1 5 0" opacity="0.6" />
    </g>

    <!-- ================= 4. SAAS PLAN EMBLEMS ================= -->

    <!-- Crown (Pro Creator: Royal Prestige Coronet with Gemstone Band & Radiant Velvet Diamond) -->
    <g v-else-if="name === 'crown' || name === 'mahkota' || name === 'pro' || name === 'plan-pro' || name === 'pro-creator' || name === 'pro_creator'">
      <!-- Coronet Body with 5 tiered peaks -->
      <path d="M3.5 17 4.5 7.5 8.5 12 12 4.5 15.5 12 19.5 7.5 20.5 17H3.5Z" stroke-linejoin="round" />
      <path v-if="duotone" d="M3.5 17 4.5 7.5 8.5 12 12 4.5 15.5 12 19.5 7.5 20.5 17H3.5Z" fill="currentColor" fill-opacity="0.18" stroke="none" />
      <!-- Center Velvet Diamond Inset -->
      <polygon v-if="duotone" points="12,4.5 14,12 12,17 10,12" fill="currentColor" fill-opacity="0.32" stroke="none" />
      <!-- Peak Orbs -->
      <circle cx="12" cy="4.5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="19.5" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
      <!-- Imperial Base Band with Inset Jewels -->
      <rect x="3" y="17" width="18" height="3" rx="1" />
      <circle cx="7" cy="18.5" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="17" cy="18.5" r="0.75" fill="currentColor" stroke="none" />
    </g>

    <!-- Medal (Medali: Prestigious Creator Award with V-Ribbon & Radiant Star Medallion) -->
    <g v-else-if="name === 'medal' || name === 'medali'">
      <!-- Ribbon Left Strip -->
      <path d="M7 2.5h4l1.5 6-2 1.5-4-6.5a1 1 0 0 1 .5-1Z" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.22' : '0'" />
      <!-- Ribbon Right Strip -->
      <path d="M17 2.5h-4l-1.5 6 2 1.5 4-6.5a1 1 0 0 0-.5-1Z" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.14' : '0'" />
      <!-- Ribbon Contour Lines -->
      <path d="m6.5 2.5 5.5 9 5.5-9" />
      <!-- Medallion Coin Outer Ring -->
      <circle cx="12" cy="15" r="6.5" />
      <circle v-if="duotone" cx="12" cy="15" r="5" fill="currentColor" fill-opacity="0.25" stroke="none" />
      <!-- Center Star Core -->
      <polygon points="12,11.8 13.1,14.2 15.6,14.5 13.8,16.2 14.3,18.6 12,17.4 9.7,18.6 10.2,16.2 8.4,14.5 10.9,14.2" fill="currentColor" stroke="none" />
    </g>

    <!-- Rocket / Scale (Business Scale: Supersonic Scaling Rocket with Stabilizer Fins & Cockpit Core) -->
    <g v-else-if="name === 'rocket' || name === 'scale' || name === 'business' || name === 'enterprise' || name === 'plan-business' || name === 'plan-enterprise' || name === 'launch'">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" opacity="0.5" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" opacity="0.5" />
      <circle v-if="duotone" cx="15" cy="9" r="1.5" fill="currentColor" />
    </g>

    <!-- Bolt (Kinetic Energy Bolt with Dual-Facet Depth & Power Core) -->
    <g v-else-if="name === 'bolt' || name === 'zap' || name === 'lightning' || name === 'flash'">
      <!-- Outer Contour -->
      <polygon points="13,2 4.5,12.5 11,12.5 8.5,22 19.5,10.5 13,10.5" stroke-linejoin="round" />
      <!-- Left Shaded Facet -->
      <polygon v-if="duotone" points="13,2 4.5,12.5 11,12.5 11.5,11.5" fill="currentColor" fill-opacity="0.22" stroke="none" />
      <!-- Right Vibrant Energy Facet -->
      <polygon v-if="duotone" points="13,2 11.5,11.5 8.5,22 19.5,10.5 13,10.5" fill="currentColor" fill-opacity="0.45" stroke="none" />
      <!-- Central Chiseled Spine -->
      <path d="M13 2 11.5 11.5 8.5 22" opacity="0.45" stroke-linecap="round" />
    </g>

    <!-- Diamond (Basic: Brilliant-Cut Gem with Geometric Facets and Radiant Refraction) -->
    <g v-else-if="name === 'diamond' || name === 'basic' || name === 'plan-basic' || name === 'gem'">
      <!-- Outer Contour -->
      <polygon points="6,3.5 18,3.5 22,9.5 12,21 2,9.5" stroke-linejoin="round" />
      <!-- Girdle Line -->
      <line x1="2" y1="9.5" x2="22" y2="9.5" />
      <!-- Crown & Pavilion Facet Ribs -->
      <polyline points="7.5,3.5 10,9.5 12,21" />
      <polyline points="16.5,3.5 14,9.5 12,21" />
      <!-- Table Facet Tint -->
      <polygon v-if="duotone" points="7.5,3.5 16.5,3.5 14,9.5 10,9.5" fill="currentColor" fill-opacity="0.2" stroke="none" />
      <!-- Pavilion Center Refraction -->
      <polygon v-if="duotone" points="10,9.5 14,9.5 12,21" fill="currentColor" fill-opacity="0.32" stroke="none" />
    </g>

    <!-- Sprout (Starter / Free: Organic Growth Seedling with Vascular Leaf Facets & Fertile Seed Base) -->
    <g v-else-if="name === 'sprout' || name === 'free' || name === 'starter' || name === 'plan-free' || name === 'seed'">
      <!-- Central Stem -->
      <path d="M12 21V10" />
      <!-- Primary Cotyledon Leaf -->
      <path d="M12 10C12 5.5 7.5 3 3 3v3c0 4.5 4.5 6 9 6" stroke-linejoin="round" />
      <!-- Secondary Budding Leaf -->
      <path d="M12 13c3.5-3.5 8-3.5 9-1 0 4-4.5 6-9 4" stroke-linejoin="round" />
      <!-- Duotone Leaf Fills -->
      <path v-if="duotone" d="M12 10C12 5.5 7.5 3 3 3v3c0 4.5 4.5 6 9 6Z" fill="currentColor" fill-opacity="0.22" stroke="none" />
      <path v-if="duotone" d="M12 13c3.5-3.5 8-3.5 9-1 0 4-4.5 6-9 4Z" fill="currentColor" fill-opacity="0.16" stroke="none" />
      <!-- Grounding Seed Base -->
      <ellipse cx="12" cy="21" rx="2.5" ry="1" fill="currentColor" fill-opacity="0.3" stroke="none" />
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
