import { ref, computed, watch } from "vue";
import { transcribeAudioFile } from "@src/features/transcription/services/transcriptionApi.js";
import { buildTranscriptStats, transcriptToJson, transcriptToPlainText, triggerDownload } from "@src/lib/transcript.js";
import { useI18n } from "@src/i18n/index.js";

export default function useTranscription() {
  const { t } = useI18n();
  const transcript = ref([]);
  const audioFile = ref(null);
  const isTranscribing = ref(false);
  const errorMsg = ref("");
  const audioUrl = ref("");
  const audioRef = ref(null);
  const currentTime = ref(0);
  const playbackDuration = ref(0);
  const searchQuery = ref("");
  const selectedSegmentIndex = ref(-1);
  const segmentDraftText = ref("");
  const copiedState = ref("");

  const statusLabel = computed(() => {
    if (errorMsg.value) return errorMsg.value;
    if (isTranscribing.value) return t("transcription.transcribingLocally");
    if (transcript.value.length) return t("transcription.transcriptReady");
    if (audioFile.value) return t("transcription.readyToTranscribe");
    return t("transcription.waitingForAudio");
  });

  const filteredTranscript = computed(() => {
    if (!searchQuery.value.trim()) return transcript.value;
    const query = searchQuery.value.toLowerCase();
    return transcript.value.filter((segment) => (segment.text || "").toLowerCase().includes(query));
  });

  const selectedSegment = computed(() => transcript.value[selectedSegmentIndex.value] ?? null);
  const selectedSegmentDraftDirty = computed(() => {
    if (!selectedSegment.value) return false;
    return segmentDraftText.value !== selectedSegment.value.text;
  });
  const transcriptStats = computed(() => buildTranscriptStats(transcript.value));
  const canExport = computed(() => transcript.value.length > 0);
  const waveformBars = computed(() => {
    if (!transcript.value.length) {
      return Array.from({ length: 40 }, (_, index) => ({ id: index, height: 28 + (index % 6) * 10 }));
    }

    return transcript.value.slice(0, 40).map((segment, index) => {
      const words = (segment.text || "").trim().split(/\s+/).filter(Boolean).length;
      return {
        id: `${segment.start}-${index}`,
        height: Math.min(120, 22 + words * 3),
      };
    });
  });

  function handleAudioUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value);
    }

    audioFile.value = file;
    audioUrl.value = URL.createObjectURL(file);
    transcript.value = [];
    errorMsg.value = "";
    searchQuery.value = "";
    selectedSegmentIndex.value = -1;
    segmentDraftText.value = "";
    currentTime.value = 0;
    playbackDuration.value = 0;
  }

  async function transcribe() {
    if (!audioFile.value) {
      errorMsg.value = t("transcription.selectWavFile");
      return;
    }

    isTranscribing.value = true;
    errorMsg.value = "";
    transcript.value = [];

    try {
      transcript.value = await transcribeAudioFile({
        file: audioFile.value,
      });
      if (transcript.value.length) {
        selectedSegmentIndex.value = 0;
      }
    } catch (error) {
      errorMsg.value = error.message || String(error);
    } finally {
      isTranscribing.value = false;
    }
  }

  function seekAudioTo(time) {
    if (!audioRef.value) return;
    audioRef.value.currentTime = time;
    audioRef.value.play();
    currentTime.value = time;
  }

  function setSearchQuery(value) {
    searchQuery.value = value;
  }

  function selectSegment(index) {
    const target = filteredTranscript.value[index];
    if (!target) return;
    const originalIndex = transcript.value.findIndex(
      (segment) => segment.start === target.start && segment.end === target.end && segment.text === target.text,
    );
    if (originalIndex >= 0) {
      selectedSegmentIndex.value = originalIndex;
    }
  }

  function updateSegmentDraftText(value) {
    segmentDraftText.value = value;
  }

  function saveSelectedSegmentDraft() {
    if (!selectedSegment.value) return;
    transcript.value[selectedSegmentIndex.value] = {
      ...selectedSegment.value,
      text: segmentDraftText.value.trim() || selectedSegment.value.text,
    };
  }

  function resetSelectedSegmentDraft() {
    segmentDraftText.value = selectedSegment.value?.text || "";
  }

  async function copySelectedSegment() {
    if (!selectedSegment.value) return;
    await navigator.clipboard.writeText(selectedSegment.value.text);
    copiedState.value = "segment";
  }

  async function copyTranscript() {
    if (!canExport.value) return;
    await navigator.clipboard.writeText(transcriptToPlainText(transcript.value));
    copiedState.value = "copied";
  }

  function downloadTranscriptTxt() {
    if (!audioFile.value) return;
    triggerDownload(
      `${audioFile.value.name.replace(/\.[^.]+$/, "")}-transcript.txt`,
      transcriptToPlainText(transcript.value),
    );
  }

  function downloadTranscriptJson() {
    if (!audioFile.value) return;
    triggerDownload(
      `${audioFile.value.name.replace(/\.[^.]+$/, "")}-transcript.json`,
      transcriptToJson(transcript.value),
      "application/json;charset=utf-8",
    );
  }

  function handleAudioTimeUpdate(event) {
    currentTime.value = event.target.currentTime;
  }

  function handleAudioLoadedMetadata(event) {
    playbackDuration.value = event.target.duration || 0;
  }

  function resetSession() {
    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value);
    }

    transcript.value = [];
    audioFile.value = null;
    audioUrl.value = "";
    errorMsg.value = "";
    isTranscribing.value = false;
    currentTime.value = 0;
    playbackDuration.value = 0;
    searchQuery.value = "";
    selectedSegmentIndex.value = -1;
    segmentDraftText.value = "";
    copiedState.value = "";
  }

  watch(selectedSegment, (segment) => {
    segmentDraftText.value = segment?.text || "";
  }, { immediate: true });

  watch(searchQuery, () => {
    if (!filteredTranscript.value.length) {
      selectedSegmentIndex.value = -1;
    }
  });

  watch(copiedState, (state) => {
    if (!state) return;
    const timeout = window.setTimeout(() => {
      copiedState.value = "";
      window.clearTimeout(timeout);
    }, 1800);
  });

  return {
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
  };
}
