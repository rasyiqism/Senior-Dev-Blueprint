<template>
  <svg
    :class="computedClasses"
    :viewBox="viewBox"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <component
      :is="iconComponent"
      v-if="iconComponent"
      :name="name"
      :duotone="duotone"
      :stroke-width="strokeWidth"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { resolveIcon } from './icons/registry'

const props = withDefaults(defineProps<{
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | string
  strokeWidth?: number | string
  duotone?: boolean
  viewBox?: string
}>(), {
  size: '',
  strokeWidth: 1.75,
  duotone: true,
  viewBox: '0 0 24 24'
})

const sizeClasses: Record<string, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-4.5 h-4.5',
  lg: 'w-5 h-5',
  xl: 'w-6 h-6'
}

const iconComponent = computed(() => resolveIcon(props.name))

const computedClasses = computed(() => {
  const base = ['inline-block shrink-0 transition-colors']
  if (props.size && sizeClasses[props.size]) {
    base.push(sizeClasses[props.size])
  }
  return base.join(' ')
})
</script>
