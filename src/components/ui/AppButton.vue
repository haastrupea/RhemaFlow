<script setup>
defineProps({
  variant: {
    type: String,
    default: "primary",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  block: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: "button",
  },
});
</script>

<template>
  <button class="app-button" :class="{ 'app-button--block': block }" :data-variant="variant" :disabled="disabled" :type="type">
    <slot />
  </button>
</template>
