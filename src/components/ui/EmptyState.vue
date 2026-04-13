<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  body: {
    type: String,
    required: true,
  },
});
</script>

<template>
  <div class="empty-state">
    <div class="empty-state__glyph"></div>
    <h3 class="empty-state__title">{{ title }}</h3>
    <p class="empty-state__body">{{ body }}</p>
    <slot />
  </div>
</template>
