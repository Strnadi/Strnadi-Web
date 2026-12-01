<script setup vapor lang="ts">
import { computed, ref } from 'vue';
import { isAxiosError } from 'axios';
import { useMutation } from '@tanstack/vue-query';
import {
  deleteArticleCategoryTranslation,
  getArticleCategoryTranslation,
  patchArticleCategoryTranslation,
  type ArticleCategoryTranslation
} from '@/api/articles';
import { translations } from '@/constants/Translations';
import { accountStore } from '@/state/AccountStore';
import TranslatedText, { t } from '@/components/TranslatedText.vue';

// The v2 API only exposes category translations by their own id: it can
// neither list a category's translations nor create one. Editing therefore
// starts from a translation id the admin already knows.

const props = defineProps<{
  /** Id of the category being edited; guards against editing a foreign translation. */
  categoryId?: number;
}>();

const translationIdInput = ref('');
const loaded = ref<ArticleCategoryTranslation | null>(null);
const languageCode = ref('');
const nameValue = ref('');
const descriptionValue = ref('');
const message = ref<{ kind: 'error' | 'success'; text: string } | null>(null);

const belongsElsewhere = computed(
  () =>
    loaded.value !== null &&
    typeof props.categoryId === 'number' &&
    loaded.value.articleCategoryId !== props.categoryId
);

/** Supported web languages, plus the loaded code if the API holds another one. */
const languageOptions = computed(() => {
  const codes = Object.keys(translations);
  const current = loaded.value?.languageCode;
  return current && !codes.includes(current) ? [...codes, current] : codes;
});

const languageName = (code: string) =>
  translations[code as keyof typeof translations]?.lang_name ?? code;

const isDirty = computed(
  () =>
    loaded.value !== null &&
    (languageCode.value !== loaded.value.languageCode ||
      nameValue.value !== loaded.value.nameValue ||
      descriptionValue.value !== loaded.value.descriptionValue)
);

const describeError = (error: unknown) => {
  if (isAxiosError(error)) {
    if (error.response?.status === 404)
      return t('admin.articles.category_translations.not_found');
    if (error.response?.status === 401 || error.response?.status === 403)
      return t('admin.articles.category_translations.forbidden');
  }
  return error instanceof Error ? error.message : String(error);
};

const fill = (translation: ArticleCategoryTranslation | null) => {
  loaded.value = translation;
  languageCode.value = translation?.languageCode ?? '';
  nameValue.value = translation?.nameValue ?? '';
  descriptionValue.value = translation?.descriptionValue ?? '';
};

const { mutate: load, isPending: isLoading } = useMutation({
  mutationFn: (id: number) => getArticleCategoryTranslation(id),
  onMutate() {
    message.value = null;
    fill(null);
  },
  onSuccess: fill,
  onError(error) {
    message.value = { kind: 'error', text: describeError(error) };
  }
});

const submitLoad = () => {
  const id = Number(translationIdInput.value);
  if (!Number.isInteger(id) || id <= 0) {
    message.value = {
      kind: 'error',
      text: t('admin.articles.category_translations.invalid_id')
    };
    return;
  }
  load(id);
};

const { mutate: save, isPending: isSaving } = useMutation({
  mutationFn: async () => {
    const original = loaded.value!;
    await patchArticleCategoryTranslation(accountStore.token!, original.id, {
      languageCode: languageCode.value.trim(),
      nameValue: nameValue.value.trim(),
      descriptionValue: descriptionValue.value.trim()
    });
    return original.id;
  },
  onMutate() {
    message.value = null;
  },
  async onSuccess(id) {
    // Re-read so the form shows exactly what the API stored.
    fill(await getArticleCategoryTranslation(id));
    message.value = {
      kind: 'success',
      text: t('admin.articles.category_translations.saved')
    };
  },
  onError(error) {
    message.value = { kind: 'error', text: describeError(error) };
  }
});

const { mutate: remove, isPending: isDeleting } = useMutation({
  mutationFn: (id: number) =>
    deleteArticleCategoryTranslation(accountStore.token!, id),
  onMutate() {
    message.value = null;
  },
  onSuccess() {
    fill(null);
    translationIdInput.value = '';
    message.value = {
      kind: 'success',
      text: t('admin.articles.category_translations.deleted')
    };
  },
  onError(error) {
    message.value = { kind: 'error', text: describeError(error) };
  }
});

const confirmDelete = () => {
  if (!loaded.value) return;
  if (window.confirm(t('admin.articles.category_translations.delete_prompt')))
    remove(loaded.value.id);
};

const busy = computed(
  () => isLoading.value || isSaving.value || isDeleting.value
);
const canSave = computed(
  () =>
    isDirty.value &&
    !belongsElsewhere.value &&
    languageCode.value.trim() !== '' &&
    nameValue.value.trim() !== ''
);
</script>

<template>
  <section class="flex flex-col w-full gap-y-3 mt-6 pt-4 border-t">
    <h2 class="text-xl font-semibold text-slate-900">
      <TranslatedText identifier="admin.articles.category_translations.title" />
    </h2>
    <p class="text-sm text-gray-500">
      <TranslatedText identifier="admin.articles.category_translations.hint" />
    </p>

    <form
      class="flex flex-row gap-x-2 items-end"
      @submit.prevent="submitLoad"
    >
      <div class="flex-1">
        <label
          for="category-translation-id"
          class="block text-sm font-medium mb-1"
        >
          <TranslatedText
            identifier="admin.articles.category_translations.id_label"
          />
        </label>
        <input
          id="category-translation-id"
          v-model="translationIdInput"
          type="number"
          min="1"
          step="1"
          inputmode="numeric"
          class="w-full p-2 border rounded"
        />
      </div>
      <button
        type="submit"
        class="button-secondary p-2"
        :disabled="busy || translationIdInput === ''"
      >
        <TranslatedText
          identifier="admin.articles.category_translations.load"
        />
      </button>
    </form>

    <p
      v-if="message"
      :role="message.kind === 'error' ? 'alert' : 'status'"
      :class="message.kind === 'error' ? 'text-red-700' : 'text-green-700'"
    >
      {{ message.text }}
    </p>

    <p
      v-if="belongsElsewhere"
      role="alert"
      class="text-red-700"
    >
      <TranslatedText
        identifier="admin.articles.category_translations.other_category"
      />
    </p>

    <template v-if="loaded && !belongsElsewhere">
      <div class="w-full">
        <label
          for="category-translation-language"
          class="block text-sm font-medium mb-1"
        >
          <TranslatedText identifier="labels.language" />
        </label>
        <select
          id="category-translation-language"
          v-model="languageCode"
          class="w-full p-2 border rounded"
        >
          <option
            v-for="code in languageOptions"
            :key="code"
            :value="code"
          >
            {{ languageName(code) }}
          </option>
        </select>
      </div>

      <div class="w-full">
        <label
          for="category-translation-name"
          class="block text-sm font-medium mb-1"
        >
          <TranslatedText identifier="admin.articles.category_name_label" />
        </label>
        <input
          id="category-translation-name"
          v-model="nameValue"
          type="text"
          :placeholder="t('placeholders.title')"
          class="w-full p-2 border rounded"
        />
      </div>

      <div class="w-full">
        <label
          for="category-translation-description"
          class="block text-sm font-medium mb-1"
        >
          <TranslatedText
            identifier="admin.articles.category_description_label"
          />
        </label>
        <input
          id="category-translation-description"
          v-model="descriptionValue"
          type="text"
          :placeholder="t('placeholders.description')"
          class="w-full p-2 border rounded"
        />
      </div>

      <div class="flex flex-row gap-x-2">
        <button
          type="button"
          class="primary flex-1 p-2"
          :disabled="busy || !canSave"
          @click="save()"
        >
          <TranslatedText identifier="buttons.save" />
        </button>
        <button
          type="button"
          class="button-danger p-2"
          :disabled="busy"
          @click="confirmDelete"
        >
          <TranslatedText identifier="buttons.delete" />
        </button>
      </div>
    </template>
  </section>
</template>
