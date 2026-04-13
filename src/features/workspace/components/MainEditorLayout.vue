<script setup>
import AppBadge from "@src/components/ui/AppBadge.vue";
import AppCard from "@src/components/ui/AppCard.vue";
import EmptyState from "@src/components/ui/EmptyState.vue";
import AudioPlayer from "@src/features/transcription/components/AudioPlayer.vue";
import ExportPanel from "@src/features/transcription/components/ExportPanel.vue";
import TranscriptInspector from "@src/features/transcription/components/TranscriptInspector.vue";
import TranscriptList from "@src/features/transcription/components/TranscriptList.vue";
import TranscriptStats from "@src/features/transcription/components/TranscriptStats.vue";
import { formatTimestamp } from "@src/lib/formatters.js";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  audioFile: {
    type: Object,
    default: null,
  },
  audioUrl: {
    type: String,
    default: "",
  },
  audioRef: {
    type: Object,
    default: null,
  },
  transcript: {
    type: Array,
    default: () => [],
  },
  filteredTranscript: {
    type: Array,
    default: () => [],
  },
  isTranscribing: {
    type: Boolean,
    default: false,
  },
  errorMsg: {
    type: String,
    default: "",
  },
  statusLabel: {
    type: String,
    default: "",
  },
  currentTime: {
    type: Number,
    default: 0,
  },
  searchQuery: {
    type: String,
    default: "",
  },
  selectedSegmentIndex: {
    type: Number,
    default: -1,
  },
  selectedSegment: {
    type: Object,
    default: null,
  },
  segmentDraftText: {
    type: String,
    default: "",
  },
  selectedSegmentDraftDirty: {
    type: Boolean,
    default: false,
  },
  transcriptStats: {
    type: Object,
    required: true,
  },
  canExport: {
    type: Boolean,
    default: false,
  },
  waveformBars: {
    type: Array,
    default: () => [],
  },
  copiedState: {
    type: String,
    default: "",
  },
});

defineEmits([
  "seek",
  "audio-timeupdate",
  "audio-loadedmetadata",
  "update:search-query",
  "select-segment",
  "update:segment-draft-text",
  "save-segment",
  "reset-segment",
  "copy-segment",
  "copy-transcript",
  "download-txt",
  "download-json",
]);
</script>

<template>
  <main class="workspace">
    <section class="workspace__center">
      <AudioPlayer
        :audio-file="audioFile"
        :audio-url="audioUrl"
        :audio-ref="audioRef"
        @timeupdate="$emit('audio-timeupdate', $event)"
        @loadedmetadata="$emit('audio-loadedmetadata', $event)"
      />

      <AppCard :title="t('workspace.waveformTitle')" :subtitle="t('workspace.waveformSubtitle')">
        <div class="waveform-placeholder">
          <div class="waveform-placeholder__bars">
            <span
              v-for="bar in waveformBars"
              :key="bar.id"
              :style="{ height: `${bar.height}px` }"
            ></span>
          </div>
          <div class="waveform-placeholder__footer">
            <p class="waveform-placeholder__copy">
              {{ t("workspace.playbackPosition", { time: formatTimestamp(currentTime) }) }}
            </p>
            <p class="waveform-placeholder__copy">
              {{ t("workspace.waveformCopy") }}
            </p>
          </div>
        </div>
      </AppCard>

      <TranscriptList
        :transcript="filteredTranscript"
        :is-transcribing="isTranscribing"
        :search-query="searchQuery"
        :selected-segment-index="selectedSegmentIndex"
        @seek="$emit('seek', $event)"
        @select="$emit('select-segment', $event)"
        @update:search-query="$emit('update:search-query', $event)"
      />
    </section>

    <aside class="workspace__right">
      <TranscriptStats :stats="transcriptStats" />

      <AppCard :title="t('workspace.insightsTitle')" :subtitle="t('workspace.insightsSubtitle')">
        <div class="insights-rail">
          <div class="insights-rail__row">
            <span>{{ t("workspace.workspaceState") }}</span>
            <AppBadge :tone="errorMsg ? 'danger' : transcript.length ? 'success' : 'neutral'">
              {{ errorMsg ? t("common.blocked") : transcript.length ? t("common.active") : t("common.idle") }}
            </AppBadge>
          </div>
          <div class="insights-rail__row">
            <span>{{ t("workspace.currentFile") }}</span>
            <span>{{ audioFile?.name || t("common.none") }}</span>
          </div>
          <div class="insights-rail__row">
            <span>{{ t("workspace.transcriptSegments") }}</span>
            <span>{{ transcript.length }}</span>
          </div>
          <div class="insights-rail__row">
            <span>{{ t("workspace.selectedSegment") }}</span>
            <span>{{ selectedSegment ? selectedSegmentIndex + 1 : t("common.none") }}</span>
          </div>
          <p class="insights-rail__status">{{ statusLabel }}</p>
        </div>
      </AppCard>

      <TranscriptInspector
        :segment="selectedSegment"
        :draft-text="segmentDraftText"
        :is-dirty="selectedSegmentDraftDirty"
        @update:draft-text="$emit('update:segment-draft-text', $event)"
        @save="$emit('save-segment')"
        @reset="$emit('reset-segment')"
        @copy="$emit('copy-segment')"
      />

      <AppCard :title="t('workspace.qualityTitle')" :subtitle="t('workspace.qualitySubtitle')">
        <EmptyState
          :title="t('workspace.qualityEmptyTitle')"
          :body="t('workspace.qualityEmptyBody')"
        />
      </AppCard>

      <ExportPanel
        :can-export="canExport"
        :copied-state="copiedState"
        @copy="$emit('copy-transcript')"
        @download-txt="$emit('download-txt')"
        @download-json="$emit('download-json')"
      />
    </aside>
  </main>
</template>
