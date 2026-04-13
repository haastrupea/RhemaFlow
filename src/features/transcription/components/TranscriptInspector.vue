<script setup>
import AppBadge from "@src/components/ui/AppBadge.vue";
import AppButton from "@src/components/ui/AppButton.vue";
import AppCard from "@src/components/ui/AppCard.vue";
import AppTextarea from "@src/components/ui/AppTextarea.vue";
import EmptyState from "@src/components/ui/EmptyState.vue";
import { formatTimestampRange } from "@src/lib/formatters.js";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  segment: {
    type: Object,
    default: null,
  },
  draftText: {
    type: String,
    default: "",
  },
  isDirty: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["update:draft-text", "save", "reset", "copy"]);
</script>

<template>
  <AppCard :title="t('transcript.inspectorTitle')" :subtitle="t('transcript.inspectorSubtitle')">
    <template v-if="segment">
      <div class="inspector">
        <div class="inspector__meta">
          <AppBadge tone="accent">{{ formatTimestampRange(segment.start, segment.end) }}</AppBadge>
          <AppBadge :tone="isDirty ? 'danger' : 'success'">
            {{ isDirty ? t("transcript.unsaved") : t("transcript.saved") }}
          </AppBadge>
        </div>

        <AppTextarea
          :model-value="draftText"
          :placeholder="t('transcript.inspectorPlaceholder')"
          :rows="8"
          @update:model-value="$emit('update:draft-text', $event)"
        />

        <div class="inspector__actions">
          <AppButton :disabled="!isDirty" @click="$emit('save')">{{ t("transcript.saveSegment") }}</AppButton>
          <AppButton variant="ghost" :disabled="!isDirty" @click="$emit('reset')">{{ t("transcript.discardEdits") }}</AppButton>
          <AppButton variant="secondary" @click="$emit('copy')">{{ t("transcript.copySegment") }}</AppButton>
        </div>
      </div>
    </template>
    <EmptyState
      v-else
      :title="t('transcript.selectSegmentTitle')"
      :body="t('transcript.selectSegmentBody')"
    />
  </AppCard>
</template>
