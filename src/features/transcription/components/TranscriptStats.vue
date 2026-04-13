<script setup>
import AppCard from "@src/components/ui/AppCard.vue";
import { formatTimestamp } from "@src/lib/formatters.js";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  stats: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <AppCard :title="t('transcript.metricsTitle')" :subtitle="t('transcript.metricsSubtitle')">
    <div class="stats-grid">
      <div class="stats-grid__item">
        <span class="stats-grid__label">{{ t("transcript.segments") }}</span>
        <strong>{{ stats.segmentCount }}</strong>
      </div>
      <div class="stats-grid__item">
        <span class="stats-grid__label">{{ t("transcript.words") }}</span>
        <strong>{{ stats.wordCount }}</strong>
      </div>
      <div class="stats-grid__item">
        <span class="stats-grid__label">{{ t("transcript.readTime") }}</span>
        <strong>{{ stats.estimatedMinutes }} {{ t("common.minutesShort") }}</strong>
      </div>
      <div class="stats-grid__item">
        <span class="stats-grid__label">{{ t("transcript.audioSpan") }}</span>
        <strong>{{ formatTimestamp(stats.durationSeconds) }}</strong>
      </div>
    </div>
  </AppCard>
</template>
