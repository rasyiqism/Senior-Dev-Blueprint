<template>
  <g>
    <g v-if="name === 'home' || name === 'beranda'">
      <path d="M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-9Z" />
      <path v-if="duotone" d="M9 21V12.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5V21" fill="currentColor" fill-opacity="0.18" />
      <path d="M9 21V12.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5V21" />
      <path d="M12 3v3" opacity="0.35" />
    </g>

    <!-- Explore / Jelajah: Stellar discovery compass rose with duotone facet -->
    <g v-else-if="name === 'explore' || name === 'jelajah'">
      <circle cx="12" cy="12" r="9" />
      <polygon points="12,6.5 14.5,12 12,17.5 9.5,12" stroke-linejoin="round" />
      <polygon v-if="duotone" points="12,6.5 14.5,12 12,17.5" fill="currentColor" fill-opacity="0.22" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </g>

    <!-- SiBio: Digital link-in-bio mobile card with profile & link capsules -->
    <g v-else-if="name === 'sibio' || name === 'bio'">
      <rect x="5" y="2.5" width="14" height="19" rx="3" />
      <circle cx="12" cy="7.5" r="2" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.2' : '0'" />
      <rect x="8" y="12" width="8" height="2" rx="1" fill="currentColor" fill-opacity="0.25" stroke="none" />
      <rect x="8" y="15.5" width="8" height="2" rx="1" fill="currentColor" fill-opacity="0.25" stroke="none" />
      <path d="m19 2.5 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" fill="currentColor" stroke="none" />
    </g>

    <!-- Portal Pembeli / Buyer Hub: Verified order tote with check badge -->
    <g v-else-if="name === 'hub' || name === 'portal-pembeli'">
      <path d="M5.5 8h13l1 12a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2L5.5 8Z" />
      <path d="M9 10V5.5a3 3 0 0 1 6 0V10" />
      <path v-if="duotone" d="m9.5 14.5 1.8 1.8 3.5-3.5" :stroke-width="Number(strokeWidth) + 0.2" />
    </g>

    <!-- Blog / Articles -->
    <g v-else-if="name === 'blog'">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path d="M4 6h16" opacity="0.4" />
      <path d="M8 10h8M8 14h5" opacity="0.75" />
    </g>

    <!-- Dashboard: Multi-gauge command center -->
    <g v-else-if="name === 'dashboard' || name === 'overview' || name === 'ringkasan' || name === 'layout-dashboard'">
      <rect x="3" y="3" width="7.5" height="9" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="5" rx="2" />
      <rect x="13.5" y="11" width="7.5" height="10" rx="2" />
      <rect x="3" y="15" width="7.5" height="6" rx="2" />
      <circle v-if="duotone" cx="6.75" cy="7.5" r="1.2" fill="currentColor" />
    </g>

    <!-- ================= 2. DASHBOARD SIDEBAR TABS ================= -->

    <!-- Orders / Pesanan Masuk: Isometric parcel box with tape seal -->
    <g v-else-if="name === 'orders' || name === 'pesanan' || name === 'package' || name === 'box'">
      <path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.15' : '0'" />
      <path d="m3.5 7.5 8.5 4.5v9l-8.5-4.5v-9Z" />
      <path d="m20.5 7.5-8.5 4.5v9l8.5-4.5v-9Z" />
      <path d="M12 12v9" opacity="0.35" />
    </g>

    <!-- Products / Katalog Produk: Layered cards with showcase jewel -->
    <g v-else-if="name === 'products' || name === 'katalog'">
      <rect x="3" y="7" width="14" height="14" rx="2.5" />
      <path d="M7 3h12a2 2 0 0 1 2 2v12" />
      <circle cx="8" cy="12" r="1.5" fill="currentColor" />
      <path v-if="duotone" d="m3 17 4-4 3 3 4-4 3 3" opacity="0.4" />
    </g>

    <!-- LP Builder: Studio wireframe canvas with magic spark -->
    <g v-else-if="name === 'lp_builder' || name === 'lp-builder'">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M3 9h18" />
      <path d="M8 9v11" />
      <path v-if="duotone" d="M5.5 6.5h.01M7.5 6.5h.01" stroke-width="2.5" />
      <path d="m14 13 4 4M17 12l.5 1.5L19 14l-1.5.5L17 16l-.5-1.5L15 14l1.5-.5L17 12Z" fill="currentColor" stroke="none" />
    </g>

    <!-- Coupons / Kupon Promo: Perforated ticket with dashed split -->
    <g v-else-if="name === 'coupons' || name === 'kupon' || name === 'tag' || name === 'ticket'">
      <path d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2a2 2 0 0 0 0 4v2a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2a2 2 0 0 0 0-4V8Z" />
      <path d="M12 6v12" stroke-dasharray="2 2" opacity="0.5" />
      <circle cx="8" cy="12" r="1" fill="currentColor" />
      <circle cx="16" cy="12" r="1" fill="currentColor" />
    </g>

    <!-- Team / Tim & Akses Staf: Dual workspace members -->
    <g v-else-if="name === 'team' || name === 'tim'">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 19a6 6 0 0 1 12 0" />
      <path d="M16 5.5a3 3 0 0 1 0 5" />
      <path d="M19 19a5 5 0 0 0-5-4" />
      <path v-if="duotone" d="M9 8a1.5 1.5 0 0 0 0-3" fill="currentColor" fill-opacity="0.2" />
    </g>

    <!-- Finance / Dompet & Payout: Digital wallet with chip card -->
    <g v-else-if="name === 'finance' || name === 'dompet' || name === 'wallet'">
      <rect x="2" y="6" width="20" height="14" rx="3" />
      <path d="M2 10.5h20" />
      <rect x="15" y="13.5" width="4" height="3" rx="1" :fill="duotone ? 'currentColor' : 'none'" :fill-opacity="duotone ? '0.25' : '0'" />
      <path v-if="duotone" d="M6 3.5h12a2 2 0 0 1 2 2v.5" opacity="0.45" />
    </g>

    <!-- Analytics / Analitik & Funnel: Precision trend curve with area tint -->
    <g v-else-if="name === 'analytics' || name === 'analitik' || name === 'trend' || name === 'trending-up'">
      <path d="M3 20h18" />
      <path d="M3 15 8.5 9.5l4 4 6.5-7.5" :stroke-width="Number(strokeWidth) + 0.15" />
      <circle cx="19" cy="6" r="2" fill="currentColor" />
      <path v-if="duotone" d="M3 15 8.5 9.5l4 4 6.5-7.5V20H3Z" fill="currentColor" fill-opacity="0.1" stroke="none" />
    </g>

    <!-- Chart / Bar Chart / Stats (replacing 📊) -->
    <g v-else-if="name === 'chart' || name === 'bar-chart' || name === 'stats'">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" opacity="0.4" />
      <rect v-if="duotone" x="10.5" y="4" width="3" height="16" rx="1.5" fill="currentColor" fill-opacity="0.2" stroke="none" />
    </g>

    <!-- Target / Tracking / Goal (replacing 🎯): Telemetry radar crosshair target -->
    <g v-else-if="name === 'target' || name === 'tracking' || name === 'goal' || name === 'funnel'">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </g>

    <!-- Inbox Empty / Mailbox / No Data (replacing 📭) -->
    <g v-else-if="name === 'inbox' || name === 'inbox-empty' || name === 'empty' || name === 'mailbox'">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      <path v-if="duotone" d="M22 12h-6l-2 3h-4l-2-3H2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6z" fill="currentColor" fill-opacity="0.15" stroke="none" />
    </g>

    <!-- Domain: Internet network orb with orbital meridian -->
    <g v-else-if="name === 'domain'">
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3.5 9h17M3.5 15h17" />
      <circle v-if="duotone" cx="12" cy="12" r="1.5" fill="currentColor" />
    </g>

    <!-- Logistics / Ekspedisi: Swift cargo transit carrier -->
    <g v-else-if="name === 'logistics' || name === 'ekspedisi'">
      <path d="M2 5h11v10H2z" />
      <path d="M13 8.5h4.5l3.5 3.5v3H13z" />
      <circle cx="6" cy="17.5" r="2.5" />
      <circle cx="17" cy="17.5" r="2.5" />
      <path v-if="duotone" d="M5 8.5h5M5 11.5h3" opacity="0.4" stroke-width="1.5" />
    </g>

    <!-- Marketing: Dynamic loudspeaker / broadcast megaphone -->
    <g v-else-if="name === 'marketing' || name === 'megaphone'">
      <path d="m3 11 12-4v10L3 13H1v-2h2Z" />
      <path d="M15 9.5c1.8.5 3 1.5 3 2.5s-1.2 2-3 2.5" />
      <path d="M17 6.5c3.2 1 5 3 5 5.5s-1.8 4.5-5 5.5" />
      <path d="M6 13v4a2 2 0 0 0 2 2h1v-6" />
    </g>

    <!-- Affiliate / Program Afiliasi: Partner network node branch -->
    <g v-else-if="name === 'affiliate' || name === 'afiliasi'">
      <circle cx="12" cy="5" r="3" />
      <circle cx="5" cy="19" r="3" />
      <circle cx="19" cy="19" r="3" />
      <path d="m7.5 17 3-9M16.5 17l-3-9" />
      <path v-if="duotone" d="M8 19h8" stroke-dasharray="2 2" opacity="0.5" />
    </g>

    <!-- Workspace / Ruang Kerja & Klien: Professional client dossier -->
    <g v-else-if="name === 'workspace' || name === 'ruang-kerja'">
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 12h18" />
      <rect x="10.5" y="11" width="3" height="2" rx=".5" fill="currentColor" fill-opacity="0.3" />
    </g>

    <!-- Store: Boutique canopy storefront (replacing 🏪) -->
    <g v-else-if="name === 'store' || name === 'toko'">
      <path d="M3 9 4.5 4h15L21 9M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M3 9v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9" />
      <path v-if="duotone" d="M9 21v-7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7" fill="currentColor" fill-opacity="0.18" />
      <path d="M9 21v-7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7" />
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
