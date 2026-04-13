<script setup>
import AppButton from "@src/components/ui/AppButton.vue";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  canTranscribe: {
    type: Boolean,
    default: false,
  },
  isTranscribing: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["transcribe", "reset"]);
</script>

<template>
  <div class="toolbar">
    <AppButton :disabled="!canTranscribe || isTranscribing" block @click="$emit('transcribe')">
      {{ isTranscribing ? t("transcription.transcribing") : t("transcription.run") }}
    </AppButton>
    <AppButton variant="ghost" block @click="$emit('reset')">
      {{ t("transcription.reset") }}
    </AppButton>
  </div>
</template>
