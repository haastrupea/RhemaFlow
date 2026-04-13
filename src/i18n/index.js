import { computed, inject, ref } from "vue";
import { messages } from "./messages.js";

const I18N_SYMBOL = Symbol("rhemaflow-i18n");

function resolveKey(localeMessages, key) {
  return key.split(".").reduce((value, segment) => value?.[segment], localeMessages);
}

function interpolate(template, params = {}) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? ""));
}

export function createI18n() {
  const locale = ref("en");
  const availableLocales = Object.keys(messages);

  const t = (key, params) => {
    const value = resolveKey(messages[locale.value], key) ?? resolveKey(messages.en, key) ?? key;
    return typeof value === "string" ? interpolate(value, params) : value;
  };

  return {
    locale,
    availableLocales,
    localeOptions: computed(() =>
      availableLocales.map((code) => ({
        code,
        label: code.toUpperCase(),
      })),
    ),
    setLocale(code) {
      if (messages[code]) {
        locale.value = code;
      }
    },
    t,
  };
}

export function provideI18n(app, i18n) {
  app.provide(I18N_SYMBOL, i18n);
}

export function useI18n() {
  const i18n = inject(I18N_SYMBOL);
  if (!i18n) {
    throw new Error("i18n provider is missing");
  }
  return i18n;
}
