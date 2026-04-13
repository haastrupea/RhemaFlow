<script setup>
import AppButton from "@src/components/ui/AppButton.vue";
import AppCard from "@src/components/ui/AppCard.vue";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  canExport: {
    type: Boolean,
    default: false,
  },
  copiedState: {
    type: String,
    default: "",
  },
});

defineEmits(["copy", "download-txt", "download-json"]);
</script>

<template>
  <AppCard :title="t('transcript.exportTitle')" :subtitle="t('transcript.exportSubtitle')">
    <div class="export-panel">
      <AppButton :disabled="!canExport" block @click="$emit('copy')">
        {{ copiedState === "copied" ? t("transcript.copiedToClipboard") : t("transcript.copyTranscript") }}
      </AppButton>
      <AppButton variant="secondary" :disabled="!canExport" block @click="$emit('download-txt')">
        {{ t("common.downloadTxt") }}
      </AppButton>
      <AppButton variant="ghost" :disabled="!canExport" block @click="$emit('download-json')">
        {{ t("transcript.downloadJson") }}
      </AppButton>
    </div>
  </AppCard>
</template>
