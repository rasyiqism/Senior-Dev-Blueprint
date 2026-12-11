import type { Component } from 'vue'
import NavIcon from './NavIcon.vue'
import MetricIcon from './MetricIcon.vue'
import ActionIcon from './ActionIcon.vue'
import CommerceIcon from './CommerceIcon.vue'
import DomainIcon from './DomainIcon.vue'
import AiLogoIcon from './AiLogoIcon.vue'
import SystemIcon from './SystemIcon.vue'

/**
 * Icon name -> category component map. The first name wins, so historical
 * aliases (e.g. 'home' vs 'beranda') still point to the same icon.
 */
const ICONS: Record<string, Component> = {
  home: NavIcon, beranda: NavIcon, explore: NavIcon, jelajah: NavIcon, sibio: NavIcon, bio: NavIcon,
  hub: NavIcon, 'portal-pembeli': NavIcon, blog: NavIcon, dashboard: NavIcon, overview: NavIcon, ringkasan: NavIcon,
  'layout-dashboard': NavIcon, orders: NavIcon, pesanan: NavIcon, package: NavIcon, box: NavIcon, products: NavIcon,
  katalog: NavIcon, lp_builder: NavIcon, 'lp-builder': NavIcon, coupons: NavIcon, kupon: NavIcon, tag: NavIcon,
  ticket: NavIcon, team: NavIcon, tim: NavIcon, finance: NavIcon, dompet: NavIcon, wallet: NavIcon,
  analytics: NavIcon, analitik: NavIcon, trend: NavIcon, 'trending-up': NavIcon, chart: NavIcon, 'bar-chart': NavIcon,
  stats: NavIcon, target: NavIcon, tracking: NavIcon, goal: NavIcon, funnel: NavIcon, inbox: NavIcon,
  'inbox-empty': NavIcon, empty: NavIcon, mailbox: NavIcon, domain: NavIcon, logistics: NavIcon, ekspedisi: NavIcon,
  marketing: NavIcon, megaphone: NavIcon, affiliate: NavIcon, afiliasi: NavIcon, workspace: NavIcon, 'ruang-kerja': NavIcon,
  store: NavIcon, toko: NavIcon, revenue: MetricIcon, 'kpi-revenue': MetricIcon, 'orders-kpi': MetricIcon, 'kpi-orders': MetricIcon,
  conversion: MetricIcon, 'kpi-conversion': MetricIcon, vault: MetricIcon, 'kpi-vault': MetricIcon, payout: MetricIcon, cash: MetricIcon,
  'flying-cash': MetricIcon, withdraw: MetricIcon, banknote: MetricIcon, crown: MetricIcon, mahkota: MetricIcon, pro: MetricIcon,
  'plan-pro': MetricIcon, 'pro-creator': MetricIcon, pro_creator: MetricIcon, medal: MetricIcon, medali: MetricIcon, rocket: MetricIcon,
  scale: MetricIcon, business: MetricIcon, enterprise: MetricIcon, 'plan-business': MetricIcon, 'plan-enterprise': MetricIcon, launch: MetricIcon,
  bolt: MetricIcon, zap: MetricIcon, lightning: MetricIcon, flash: MetricIcon, diamond: MetricIcon, basic: MetricIcon,
  'plan-basic': MetricIcon, gem: MetricIcon, sprout: MetricIcon, free: MetricIcon, starter: MetricIcon, 'plan-free': MetricIcon,
  seed: MetricIcon, settings: ActionIcon, gear: ActionIcon, copy: ActionIcon, external: ActionIcon, 'external-link': ActionIcon,
  'arrow-right': ActionIcon, 'arrow-left': ActionIcon, back: ActionIcon, globe: ActionIcon, web: ActionIcon, save: ActionIcon,
  plus: ActionIcon, add: ActionIcon, help: ActionIcon, bantuan: ActionIcon, faq: ActionIcon, support: ActionIcon,
  info: ActionIcon, gallery: ActionIcon, image: ActionIcon, photo: ActionIcon, upload: ActionIcon, camera: ActionIcon,
  user: ActionIcon, avatar: ActionIcon, link: ActionIcon, tautan: ActionIcon, share: ActionIcon, bagikan: ActionIcon,
  warning: ActionIcon, alert: ActionIcon, filter: ActionIcon, 'chevron-down': ActionIcon, 'chevron-up': ActionIcon, 'chevron-left': ActionIcon,
  'chevron-right': ActionIcon, eye: ActionIcon, 'eye-off': ActionIcon, bell: ActionIcon, logout: ActionIcon, exit: ActionIcon,
  spinner: ActionIcon, loading: ActionIcon, loader: ActionIcon, 'loader-2': ActionIcon, loader2: ActionIcon, search: ActionIcon,
  cari: ActionIcon, spacer: ActionIcon, divider: ActionIcon, separator: ActionIcon, carousel: ActionIcon, scroll: ActionIcon,
  'gallery-horizontal': ActionIcon, 'cards-scroll': ActionIcon, refresh: ActionIcon, sync: ActionIcon, 'refresh-cw': ActionIcon, 'rotate-ccw': ActionIcon,
  reschedule: ActionIcon, 'jadwal-ulang': ActionIcon, rescheduled: ActionIcon, receipt: CommerceIcon, invoice: CommerceIcon, card: CommerceIcon,
  'credit-card': CommerceIcon, 'alert-circle': CommerceIcon, 'alert-triangle': CommerceIcon, trash: CommerceIcon, delete: CommerceIcon, 'trash-2': CommerceIcon,
  trash2: CommerceIcon, download: CommerceIcon, check: CommerceIcon, success: CommerceIcon, x: CommerceIcon, close: CommerceIcon,
  trophy: CommerceIcon, lightbulb: CommerceIcon, tip: CommerceIcon, calendar: CommerceIcon, clipboard: CommerceIcon, edit: CommerceIcon,
  pencil: CommerceIcon, ubah: CommerceIcon, sparkles: CommerceIcon, spark: CommerceIcon, magic: CommerceIcon, ai: CommerceIcon,
  star: CommerceIcon, populer: CommerceIcon, lock: CommerceIcon, security: CommerceIcon, key: CommerceIcon, shield: CommerceIcon,
  protect: CommerceIcon, smartphone: CommerceIcon, mobile: CommerceIcon, otp: CommerceIcon, mail: CommerceIcon, email: CommerceIcon,
  phone: CommerceIcon, whatsapp: CommerceIcon, chat: CommerceIcon, message: CommerceIcon, 'message-square': CommerceIcon, bank: CommerceIcon,
  building: CommerceIcon, landmark: CommerceIcon, clock: CommerceIcon, time: CommerceIcon, infinity: DomainIcon, unlimited: DomainIcon,
  laptop: DomainIcon, digital: DomainIcon, briefcase: DomainIcon, service: DomainIcon, graduation: DomainIcon, course: DomainIcon,
  mentoring: DomainIcon, 'sort-asc': DomainIcon, 'sort-desc': DomainIcon, percent: DomainIcon, discount: DomainIcon, meta: DomainIcon,
  facebook: DomainIcon, video: DomainIcon, play: DomainIcon, tiktok: DomainIcon, pause: DomainIcon, server: DomainIcon,
  gateway: DomainIcon, plug: DomainIcon, 'eye-slash': DomainIcon, hide: DomainIcon, gift: DomainIcon, bundle: DomainIcon,
  kado: DomainIcon, truck: DomainIcon, shipping: DomainIcon, delivery: DomainIcon, kurir: DomainIcon, heart: DomainIcon,
  cinta: DomainIcon, cart: DomainIcon, bag: DomainIcon, 'shopping-bag': DomainIcon, keranjang: DomainIcon, gemini: AiLogoIcon,
  openai: AiLogoIcon, chatgpt: AiLogoIcon, groq: AiLogoIcon, openrouter: AiLogoIcon, deepseek: AiLogoIcon, mistral: AiLogoIcon,
  anthropic: AiLogoIcon, claude: AiLogoIcon, palette: AiLogoIcon, art: AiLogoIcon, design: AiLogoIcon, music: AiLogoIcon,
  audio: AiLogoIcon, code: AiLogoIcon, terminal: AiLogoIcon, dev: AiLogoIcon, health: AiLogoIcon, wellness: AiLogoIcon,
  utensils: AiLogoIcon, culinary: AiLogoIcon, food: AiLogoIcon, ollama: AiLogoIcon, bot: AiLogoIcon, robot: AiLogoIcon,
  'custom-ai': AiLogoIcon, menu: SystemIcon, hamburger: SystemIcon, grid: SystemIcon, 'layout-grid': SystemIcon, matrix: SystemIcon,
  list: SystemIcon, table: SystemIcon, unlock: SystemIcon, book: SystemIcon, 'book-open': SystemIcon, qrcode: SystemIcon,
  qr: SystemIcon, sliders: SystemIcon, 'sliders-horizontal': SystemIcon, cpu: SystemIcon, chip: SystemIcon, ban: SystemIcon,
  block: SystemIcon, 'badge-check': SystemIcon, verified: SystemIcon, layers: SystemIcon, 'hard-drive': SystemIcon, storage: SystemIcon,
  radio: SystemIcon, broadcast: SystemIcon, send: SystemIcon, 'align-left': SystemIcon, 'align-center': SystemIcon, 'align-right': SystemIcon,
  'check-circle': SystemIcon, 'check-circle-2': SystemIcon, 'shield-alert': SystemIcon, 'shield-check': SystemIcon, 'user-check': SystemIcon, 'scroll-text': SystemIcon,
  'badge-dollar-sign': SystemIcon, 'badge-dollar': SystemIcon, 'shopping-cart': SystemIcon,
}

export const resolveIcon = (name: string): Component | undefined => ICONS[name]

/** All supported icon names, sorted alphabetically. */
export const ICON_NAMES: string[] = Object.keys(ICONS).sort()
