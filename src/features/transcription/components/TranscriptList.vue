<script setup>
import AppCard from "@src/components/ui/AppCard.vue";
import AppInput from "@src/components/ui/AppInput.vue";
import AppBadge from "@src/components/ui/AppBadge.vue";
import EmptyState from "@src/components/ui/EmptyState.vue";
import TranscriptSegmentItem from "./TranscriptSegmentItem.vue";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  transcript: {
    type: Array,
    default: () => [],
  },
  isTranscribing: {
    type: Boolean,
    default: false,
  },
  searchQuery: {
    type: String,
    default: "",
  },
  selectedSegmentIndex: {
    type: Number,
    default: -1,
  },
});

defineEmits(["seek", "select", "update:search-query"]);
</script>

<template>
  <AppCard :title="t('transcript.title')" :subtitle="t('transcript.subtitle')">
    <div v-if="transcript.length" class="transcript-panel">
      <div class="transcript-toolbar">
        <AppInput
          :model-value="searchQuery"
          :placeholder="t('transcript.searchPlaceholder')"
          @update:model-value="$emit('update:search-query', $event)"
        />
        <AppBadge tone="neutral">{{ t("transcript.matches", { count: transcript.length }) }}</AppBadge>
      </div>

      <div class="transcript-list">
        <TranscriptSegmentItem
          v-for="(segment, index) in transcript"
          :key="`${segment.start}-${index}`"
          :segment="segment"
          :index="index"
          :active="selectedSegmentIndex === index"
          @seek="$emit('seek', $event)"
          @select="$emit('select', $event)"
        />
      </div>
    </div>

    <EmptyState
      v-else
      :title="isTranscribing ? t('transcript.inProgressTitle') : t('transcript.emptyTitle')"
      :body="isTranscribing
        ? t('transcript.inProgressBody')
        : t('transcript.emptyBody')"
    />
  </AppCard>
</template>
