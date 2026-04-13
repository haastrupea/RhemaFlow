<script setup>
import { watchEffect } from "vue";
import Sidebar from "@src/components/layout/Sidebar.vue";
import Topbar from "@src/components/layout/Topbar.vue";
import MainEditorLayout from "@src/features/workspace/components/MainEditorLayout.vue";
import useTranscription from "@src/features/transcription/composables/useTranscription.js";
import { useI18n } from "@src/i18n/index.js";

const {
  transcript,
  filteredTranscript,
  audioFile,
  isTranscribing,
  errorMsg,
  audioUrl,
  audioRef,
  currentTime,
  playbackDuration,
  searchQuery,
  selectedSegmentIndex,
  selectedSegment,
  segmentDraftText,
  selectedSegmentDraftDirty,
  transcriptStats,
  canExport,
  waveformBars,
  copiedState,
  statusLabel,
  handleAudioUpload,
  transcribe,
  seekAudioTo,
  setSearchQuery,
  selectSegment,
  updateSegmentDraftText,
  saveSelectedSegmentDraft,
  resetSelectedSegmentDraft,
  copySelectedSegment,
  copyTranscript,
  downloadTranscriptTxt,
  downloadTranscriptJson,
  handleAudioTimeUpdate,
  handleAudioLoadedMetadata,
  resetSession,
} = useTranscription();
const { t } = useI18n();

watchEffect(() => {
  document.title = t("app.title");
});
</script>

<template>
  <div class="app-shell">
    <div class="app-shell__backdrop"></div>
    <Topbar
      :audio-file="audioFile"
      :transcript-count="transcript.length"
      :is-transcribing="isTranscribing"
      :current-time="currentTime"
      :duration="playbackDuration"
      :can-export="canExport"
      :copied-state="copiedState"
      @copy="copyTranscript"
      @download-txt="downloadTranscriptTxt"
    />

    <div class="app-shell__body">
      <Sidebar
        :audio-file="audioFile"
        :is-transcribing="isTranscribing"
        :status-label="statusLabel"
        :error-msg="errorMsg"
        :has-transcript="transcript.length > 0"
        @audio-selected="handleAudioUpload"
        @transcribe="transcribe"
        @reset="resetSession"
      />

      <MainEditorLayout
        :audio-file="audioFile"
        :audio-url="audioUrl"
        :audio-ref="audioRef"
        :transcript="transcript"
        :filtered-transcript="filteredTranscript"
        :is-transcribing="isTranscribing"
        :error-msg="errorMsg"
        :status-label="statusLabel"
        :current-time="currentTime"
        :search-query="searchQuery"
        :selected-segment-index="selectedSegmentIndex"
        :selected-segment="selectedSegment"
        :segment-draft-text="segmentDraftText"
        :selected-segment-draft-dirty="selectedSegmentDraftDirty"
        :transcript-stats="transcriptStats"
        :can-export="canExport"
        :waveform-bars="waveformBars"
        :copied-state="copiedState"
        @seek="seekAudioTo"
        @audio-timeupdate="handleAudioTimeUpdate"
        @audio-loadedmetadata="handleAudioLoadedMetadata"
        @update:search-query="setSearchQuery"
        @select-segment="selectSegment"
        @update:segment-draft-text="updateSegmentDraftText"
        @save-segment="saveSelectedSegmentDraft"
        @reset-segment="resetSelectedSegmentDraft"
        @copy-segment="copySelectedSegment"
        @copy-transcript="copyTranscript"
        @download-txt="downloadTranscriptTxt"
        @download-json="downloadTranscriptJson"
      />
    </div>
  </div>
</template>
