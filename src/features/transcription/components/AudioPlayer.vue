<script setup>
import AppCard from "@src/components/ui/AppCard.vue";
import EmptyState from "@src/components/ui/EmptyState.vue";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  audioUrl: {
    type: String,
    default: "",
  },
  audioFile: {
    type: Object,
    default: null,
  },
  audioRef: {
    type: Object,
    default: null,
  },
});

defineEmits(["timeupdate", "loadedmetadata"]);
</script>

<template>
  <AppCard :title="t('player.title')" :subtitle="t('player.subtitle')">
    <template v-if="audioUrl">
      <audio
        class="audio-player"
        :src="audioUrl"
        controls
        :ref="audioRef"
        @timeupdate="$emit('timeupdate', $event)"
        @loadedmetadata="$emit('loadedmetadata', $event)"
      ></audio>
      <p class="audio-player__caption">
        {{ t("player.loadedSource", { name: audioFile?.name || "" }) }}
      </p>
    </template>
    <EmptyState
      v-else
      :title="t('player.emptyTitle')"
      :body="t('player.emptyBody')"
    />
  </AppCard>
</template>
