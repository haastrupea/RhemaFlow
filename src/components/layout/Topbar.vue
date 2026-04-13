<script setup>
import AppBadge from "@src/components/ui/AppBadge.vue";
import AppButton from "@src/components/ui/AppButton.vue";
import { formatTimestamp } from "@src/lib/formatters.js";
import { useI18n } from "@src/i18n/index.js";

const { t, locale, localeOptions, setLocale } = useI18n();

defineProps({
  audioFile: {
    type: Object,
    default: null,
  },
  transcriptCount: {
    type: Number,
    default: 0,
  },
  isTranscribing: {
    type: Boolean,
    default: false,
  },
  currentTime: {
    type: Number,
    default: 0,
  },
  duration: {
    type: Number,
    default: 0,
  },
  canExport: {
    type: Boolean,
    default: false,
  },
  copiedState: {
    type: String,
    default: "",
  },
});

defineEmits(["copy", "download-txt"]);
</script>

<template>
  <header class="topbar">
    <div>
      <p class="topbar__eyebrow">{{ t("app.title") }}</p>
      <h1 class="topbar__title">{{ t("app.shellTitle") }}</h1>
    </div>

    <div class="topbar__meta">
      <AppBadge :tone="isTranscribing ? 'accent' : audioFile ? 'success' : 'neutral'">
        {{ isTranscribing ? t("common.processing") : audioFile ? t("topbar.sessionLoaded") : t("common.ready") }}
      </AppBadge>
      <span class="topbar__detail">
        {{ formatTimestamp(currentTime) }}
        /
        {{ formatTimestamp(duration) }}
      </span>
      <span class="topbar__detail">
        {{ audioFile ? audioFile.name : t("topbar.noAudioSelected") }}
      </span>
      <span class="topbar__detail">
        {{ t("topbar.segments", { count: transcriptCount }) }}
      </span>
      <AppButton variant="secondary" :disabled="!canExport" @click="$emit('copy')">
        {{ copiedState === "copied" ? t("topbar.copied") : t("topbar.copyTranscript") }}
      </AppButton>
      <AppButton variant="ghost" :disabled="!canExport" @click="$emit('download-txt')">
        {{ t("common.downloadTxt") }}
      </AppButton>
      <label class="topbar__locale">
        <span class="topbar__locale-label">{{ t("common.locale") }}</span>
        <select class="topbar__select" :value="locale" @change="setLocale($event.target.value)">
          <option v-for="option in localeOptions" :key="option.code" :value="option.code">
            {{ option.label }}
          </option>
        </select>
      </label>
    </div>
  </header>
</template>
