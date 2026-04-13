<script setup>
import AudioUploadCard from "@src/features/transcription/components/AudioUploadCard.vue";
import TranscriptionToolbar from "@src/features/transcription/components/TranscriptionToolbar.vue";
import TranscriptionStatus from "@src/features/transcription/components/TranscriptionStatus.vue";
import AppCard from "@src/components/ui/AppCard.vue";
import AppBadge from "@src/components/ui/AppBadge.vue";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  audioFile: {
    type: Object,
    default: null,
  },
  isTranscribing: {
    type: Boolean,
    default: false,
  },
  statusLabel: {
    type: String,
    default: "",
  },
  errorMsg: {
    type: String,
    default: "",
  },
  hasTranscript: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["audio-selected", "transcribe", "reset"]);
</script>

<template>
  <aside class="sidebar">
    <AudioUploadCard :audio-file="audioFile" @audio-selected="$emit('audio-selected', $event)" />

    <TranscriptionToolbar
      :can-transcribe="Boolean(audioFile)"
      :is-transcribing="isTranscribing"
      @transcribe="$emit('transcribe')"
      @reset="$emit('reset')"
    />

    <TranscriptionStatus :status-label="statusLabel" :error-msg="errorMsg" />

    <AppCard :title="t('sidebar.sessionNotesTitle')" :subtitle="t('sidebar.sessionNotesSubtitle')">
      <div class="sidebar__notes">
        <div class="sidebar__note-row">
          <span>{{ t("sidebar.decoder") }}</span>
          <AppBadge tone="neutral">{{ t("sidebar.wavOnly") }}</AppBadge>
        </div>
        <div class="sidebar__note-row">
          <span>{{ t("sidebar.model") }}</span>
          <AppBadge tone="success">{{ t("common.bundled") }}</AppBadge>
        </div>
        <div class="sidebar__note-row">
          <span>{{ t("sidebar.transcript") }}</span>
          <AppBadge :tone="hasTranscript ? 'success' : 'neutral'">
            {{ hasTranscript ? t("common.available") : t("common.empty") }}
          </AppBadge>
        </div>
      </div>
    </AppCard>
  </aside>
</template>
