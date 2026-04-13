<script setup>
import AppBadge from "@src/components/ui/AppBadge.vue";
import AppCard from "@src/components/ui/AppCard.vue";
import AppSpinner from "@src/components/ui/AppSpinner.vue";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  statusLabel: {
    type: String,
    default: "",
  },
  errorMsg: {
    type: String,
    default: "",
  },
});
</script>

<template>
  <AppCard :title="t('transcription.runStatusTitle')" :subtitle="t('transcription.runStatusSubtitle')">
    <div class="status-panel">
      <div class="status-panel__row">
        <AppSpinner v-if="statusLabel === t('transcription.transcribingLocally')" />
        <AppBadge :tone="errorMsg ? 'danger' : statusLabel === t('transcription.transcribingLocally') ? 'accent' : 'neutral'">
          {{ errorMsg ? t("common.actionNeeded") : t("common.status") }}
        </AppBadge>
      </div>
      <p class="status-panel__text">
        {{ errorMsg || statusLabel }}
      </p>
    </div>
  </AppCard>
</template>
