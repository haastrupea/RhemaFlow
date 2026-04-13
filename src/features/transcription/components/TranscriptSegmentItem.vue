<script setup>
import { formatTimestampRange } from "@src/lib/formatters.js";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  segment: {
    type: Object,
    required: true,
  },
  index: {
    type: Number,
    required: true,
  },
  active: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["seek", "select"]);
</script>

<template>
  <button class="segment-item" :data-active="active" type="button" @click="$emit('select', index)">
    <span class="segment-item__time">
      {{ formatTimestampRange(segment.start, segment.end) }}
    </span>
    <span class="segment-item__text">{{ segment.text }}</span>
    <span class="segment-item__action" @click.stop="$emit('seek', segment.start)">{{ t("transcript.jumpToTime") }}</span>
  </button>
</template>
