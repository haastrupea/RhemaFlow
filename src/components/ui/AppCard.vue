<script setup>
defineProps({
  title: {
    type: String,
    default: "",
  },
  subtitle: {
    type: String,
    default: "",
  },
  padded: {
    type: Boolean,
    default: true,
  },
});
</script>

<template>
  <section class="app-card" :class="{ 'app-card--unpadded': !padded }">
    <header v-if="title || subtitle" class="app-card__header">
      <div>
        <h2 v-if="title" class="app-card__title">{{ title }}</h2>
        <p v-if="subtitle" class="app-card__subtitle">{{ subtitle }}</p>
      </div>
      <slot name="header-extra" />
    </header>
    <div class="app-card__body">
      <slot />
    </div>
  </section>
</template>
