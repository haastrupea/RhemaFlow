<script setup>
defineProps({
  label: {
    type: String,
    required: true,
  },
  hint: {
    type: String,
    default: "",
  },
});
</script>

<template>
  <label class="app-field">
    <span class="app-field__label">{{ label }}</span>
    <span v-if="hint" class="app-field__hint">{{ hint }}</span>
    <slot />
  </label>
</template>
