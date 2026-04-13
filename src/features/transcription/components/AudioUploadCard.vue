<script setup>
import AppCard from "@src/components/ui/AppCard.vue";
import AppButton from "@src/components/ui/AppButton.vue";
import AppBadge from "@src/components/ui/AppBadge.vue";
import { useI18n } from "@src/i18n/index.js";

const { t } = useI18n();

defineProps({
  audioFile: {
    type: Object,
    default: null,
  },
});

defineEmits(["audio-selected"]);
</script>

<template>
  <AppCard :title="t('upload.title')" :subtitle="t('upload.subtitle')">
    <div class="upload-card">
      <div class="upload-card__dropzone">
        <div>
          <p class="upload-card__headline">{{ t("upload.headline") }}</p>
          <p class="upload-card__copy">{{ t("upload.copy") }}</p>
        </div>
        <AppButton variant="secondary">
          <label class="upload-card__label">
            <input type="file" accept="audio/wav,.wav" class="upload-card__input" @change="$emit('audio-selected', $event)" />
            {{ t("upload.chooseFile") }}
          </label>
        </AppButton>
      </div>

      <div class="upload-card__meta">
        <span>{{ audioFile ? audioFile.name : t("upload.noFileSelected") }}</span>
        <AppBadge :tone="audioFile ? 'success' : 'neutral'">
          {{ audioFile ? t("common.loaded") : t("common.waiting") }}
        </AppBadge>
      </div>
    </div>
  </AppCard>
</template>
