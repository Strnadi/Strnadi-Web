<route lang="yaml">
meta:
  layout: desktop/side
</route>

<script setup vapor lang="ts">
import { computed, ref } from 'vue';
import { useQueries, useQuery } from '@tanstack/vue-query';
import { useRouteParams } from '@vueuse/router';
import { divIcon } from 'leaflet';
import { isAxiosError } from 'axios';
import {
  getRecording,
  getFilteredRecordings,
  getRecordingPartAnalysis
} from '@/api/recordings';
import type { FilteredPartModel } from '@/api/recordings';
import { getRecordingPhotos, recordingPhotoDataUrl } from '@/api/photos';
import { Permissions } from '@/api/permissions';
import type { Numeric } from '@/types/basic';
import { accountStore } from '@/state/AccountStore';
import { useRecordingPartAudioUrls } from '@/composables/useRecordingAudio';
import Spectrogram from '@/views/Spectrogram.vue';
import { DialectColors } from '@/views/map/RecordingsMap.vue';
import Map from '@/views/map/Map.vue';
import TextualCoords from '@/components/map/TextualCoords.vue';
import ProfilePhoto from '@/components/ProfilePhoto.vue';
import ExpandableImage from '@/components/ExpandableImage.vue';
import TranslatedText, { t } from '@/components/TranslatedText.vue';
import { getDialectStrings } from '@/utils/dialects';
import { songElementAnnotations } from '@/utils/song-elements';

const recordingId = useRouteParams<Numeric>('id');

const dontShowUnknownDialects = ref(true);
const showOnlyRepresentants = ref(true);
const showAllDialects = ref(false);
const showSongElements = ref(true);

const {
  data: recording,
  isError,
  isLoading
} = useQuery({
  queryKey: ['recording', recordingId],
  queryFn: () => getRecording(recordingId.value)
});

const { data: filteredRec, isLoading: isFilteredRecLoading } = useQuery({
  queryKey: ['filtered-recordings', recordingId],
  queryFn: () => getFilteredRecordings({ recordingId: recordingId.value })
});

const { data: photos } = useQuery({
  queryKey: ['recording-photos', recordingId],
  queryFn: () => getRecordingPhotos(recordingId.value)
});

const uploaderId = computed(() => recording.value?.userId);
const uploader = computed(() =>
  uploaderId.value === accountStore.user?.id ? accountStore.user : null
);

const hasAudio = computed(() => Boolean(recording.value?.parts?.length));

// The audio endpoint is bearer-authorized, so the bytes have to be fetched
// rather than handed to the player as a plain URL.
const { urls: audioUrls } = useRecordingPartAudioUrls(
  () => recording.value?.parts ?? []
);

const canModerate = computed(() =>
  accountStore.hasPermission(Permissions.ModerateRecordings)
);

const canManage = computed(
  () => canModerate.value || accountStore.user?.id === recording.value?.userId
);

const recordingCoordinates = computed(() => {
  const part = recording.value?.parts?.[0];
  if (part?.gpsLatitudeStart == null || part.gpsLongitudeStart == null)
    return null;
  const lat = part.gpsLatitudeStart;
  const lng = part.gpsLongitudeStart;
  return Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
    ? { lat, lng }
    : null;
});

const firstPartStart = computed(() => {
  const start = recording.value?.parts?.[0]?.startDate;
  return start ? new Date(start).getTime() : null;
});

const formatRelTime = (dateStr: string) => {
  if (!firstPartStart.value) return '0:00';
  const diffSec = Math.max(
    0,
    (new Date(dateStr).getTime() - firstPartStart.value) / 1000
  );
  return `${Math.floor(diffSec / 60)}:${Math.floor(diffSec % 60)
    .toString()
    .padStart(2, '0')}`;
};

const segments = computed(() => {
  const firstPart = recording.value?.parts?.[0];
  if (!filteredRec.value || !DialectColors.value || !firstPart?.startDate)
    return [];
  let index = 0;
  return filteredRec.value
    .filter((part) => {
      if (showOnlyRepresentants.value && !part.representantFlag) return false;
      if (!dontShowUnknownDialects.value) return true;
      return getDialectStrings(part).some(
        (dialect) => dialect && dialect !== 'Unfinished'
      );
    })
    .map((part) => ({
      id: part.id * 1000 + index++,
      start:
        (new Date(part.startDate).getTime() -
          new Date(firstPart.startDate).getTime()) /
        1000,
      end:
        (new Date(part.endDate).getTime() -
          new Date(firstPart.startDate).getTime()) /
        1000,
      colors: getDialectStrings(part)
        .map(
          (code) =>
            DialectColors.value?.[code as keyof typeof DialectColors.value]
        )
        .filter(Boolean) as string[],
      payload: part
    }));
});

const matchingFilteredParts = computed(() =>
  (filteredRec.value ?? [])
    .filter((part) => {
      const known = getDialectStrings(part).some(
        (dialect) => dialect && dialect !== 'Unfinished'
      );
      if (dontShowUnknownDialects.value && !known) return false;
      if (showOnlyRepresentants.value && !part.representantFlag) return false;
      return true;
    })
    .toSorted(
      (a, b) =>
        Number(Boolean(b.representantFlag)) -
        Number(Boolean(a.representantFlag))
    )
);

const displayedFilteredParts = computed(() =>
  showAllDialects.value
    ? matchingFilteredParts.value
    : matchingFilteredParts.value.slice(0, 3)
);

const fallbackDialectColor = '#ded5bd';
const getDialectColor = (part: FilteredPartModel) => {
  const code = getDialectStrings(part)[0];
  return code && DialectColors.value
    ? (DialectColors.value[code as keyof typeof DialectColors.value] ??
        fallbackDialectColor)
    : fallbackDialectColor;
};

// Model analysis is bearer-authorized and per part. A 204 resolves to null
// ("no detail available"), which the template keeps apart from an analysed
// part whose segments came back empty ("analysed, nothing found").
const isForbidden = (error: unknown) =>
  isAxiosError(error) &&
  (error.response?.status === 401 || error.response?.status === 403);

const analysisQueries = useQueries({
  queries: computed(() =>
    (recording.value?.parts ?? []).map((part) => ({
      queryKey: ['recording-part-analysis', part.id, accountStore.token],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        getRecordingPartAnalysis(accountStore.token!, part.id, signal),
      enabled: Boolean(accountStore.token),
      retry: (failureCount: number, error: Error) =>
        !isForbidden(error) && failureCount < 2
    }))
  )
});

const partAnalyses = computed(() => {
  const parts = recording.value?.parts ?? [];
  const firstStart = firstPartStart.value;
  return parts
    .map((part, index) => {
      const query = analysisQueries.value[index];
      const start = part.startDate ? new Date(part.startDate).getTime() : null;
      return {
        part,
        index,
        // Segment intervals are relative to the part; shift them so the times
        // line up with the spectrogram, which starts at the first part.
        offset:
          start !== null && firstStart !== null
            ? Math.max(0, (start - firstStart) / 1000)
            : 0,
        isLoading: query?.isPending ?? true,
        isError: query?.isError ?? false,
        isForbidden: isForbidden(query?.error),
        result: query?.data
      };
    })
    .filter((entry) => !entry.isForbidden);
});

const elementAnnotations = computed(() =>
  showSongElements.value
    ? partAnalyses.value.flatMap((entry) =>
        entry.result
          ? songElementAnnotations(entry.result, entry.part.id, entry.offset)
          : []
      )
    : []
);

const hasSongElements = computed(() =>
  partAnalyses.value.some(
    (entry) =>
      entry.result &&
      (entry.result.elements?.length ||
        entry.result.segments.some((segment) => segment.elements?.length))
  )
);

const formatSeconds = (seconds: number) => {
  const total = Math.max(0, seconds);
  return `${Math.floor(total / 60)}:${Math.floor(total % 60)
    .toString()
    .padStart(2, '0')}`;
};

const formatConfidence = (confidence: number | null) =>
  confidence == null ? null : `${Math.round(confidence * 100)} %`;

const getLabelColor = (label: string | null) =>
  (label && DialectColors.value?.[label as keyof typeof DialectColors.value]) ||
  fallbackDialectColor;

const uploaderName = computed(() => {
  if (!uploader.value) return t('labels.user');
  return uploader.value.userName
    ? `@${uploader.value.userName}`
    : [uploader.value.firstName, uploader.value.lastName]
        .filter(Boolean)
        .join(' ') || `${t('labels.user')} #${uploader.value.id}`;
});

const uploaderInitials = computed(() => {
  if (!uploader.value) return '?';
  const source =
    uploader.value.userName ||
    `${uploader.value.firstName} ${uploader.value.lastName}`;
  return (
    source
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  );
});

const uploaderLocation = computed(() =>
  uploader.value
    ? [uploader.value.postCode, uploader.value.city].filter(Boolean).join(' ')
    : ''
);
</script>

<template>
  <main class="recording-detail">
    <div
      v-if="isError"
      class="recording-state recording-state--error"
      role="alert"
    >
      <TranslatedText identifier="errors.recordings.loading_single" />
    </div>
    <div
      v-else-if="isLoading"
      class="recording-state"
      role="status"
    >
      <TranslatedText identifier="states.loading" />
    </div>

    <template v-else-if="recording">
      <header class="recording-hero">
        <p class="recording-hero__eyebrow">
          <TranslatedText identifier="recordings.detail.recording_label" /> ·
          #{{ recording.id }}
        </p>
        <h1>
          {{
            recording.name ||
            `${t('recordings.detail.fallback_prefix')}${recordingId}`
          }}
        </h1>
        <div class="recording-hero__meta">
          <span>{{
            new Date(
              recording.parts?.[0]?.startDate ?? recording.createdAt
            ).toLocaleString()
          }}</span>
          <span v-if="recording.estimatedBirdsCount">
            {{ recording.estimatedBirdsCount }}
            <TranslatedText identifier="recordings.detail.birds_short" />
          </span>
        </div>
      </header>

      <section
        v-if="hasAudio"
        class="recording-player"
        aria-labelledby="recording-audio-title"
      >
        <h2
          id="recording-audio-title"
          class="sr-only"
        >
          <TranslatedText identifier="recordings.detail.audio_heading" />
        </h2>
        <Spectrogram
          :audio-urls="audioUrls"
          :height="200"
          :readonly="true"
          :download-only-selections="true"
          initial-viewport="fit-selection"
          :simple-controls="true"
          :selected="segments"
          :annotations="elementAnnotations"
        >
          <template #range-tooltip="{ range }">
            <div class="recording-tooltip">
              <strong>{{
                getDialectStrings(range.payload as FilteredPartModel).join(', ')
              }}</strong>
              <span
                >{{
                  formatRelTime((range.payload as FilteredPartModel).startDate)
                }}–{{
                  formatRelTime((range.payload as FilteredPartModel).endDate)
                }}</span
              >
            </div>
          </template>
        </Spectrogram>
      </section>

      <div class="recording-layout">
        <div class="recording-layout__main">
          <section class="recording-section recording-dialects">
            <div class="recording-section__heading">
              <div>
                <p class="recording-section__kicker">
                  <TranslatedText
                    identifier="recordings.detail.analysis_label"
                  />
                </p>
                <h2>
                  <TranslatedText
                    identifier="recordings.detail.detected_dialects_heading"
                  />
                </h2>
              </div>
              <span class="recording-count">{{
                matchingFilteredParts.length
              }}</span>
            </div>

            <div
              v-if="isFilteredRecLoading"
              class="recording-empty"
            >
              <TranslatedText identifier="states.loading" />
            </div>
            <ul
              v-else-if="displayedFilteredParts.length"
              class="dialect-list"
            >
              <li
                v-for="part in displayedFilteredParts"
                :key="part.id"
                class="dialect-row"
              >
                <span
                  class="dialect-row__swatch"
                  :style="{ backgroundColor: getDialectColor(part) }"
                />
                <div class="dialect-row__content">
                  <strong>{{
                    getDialectStrings(part).join(', ') ||
                    t('recordings.detail.unknown_dialect')
                  }}</strong>
                  <span
                    >{{ formatRelTime(part.startDate) }}–{{
                      formatRelTime(part.endDate)
                    }}</span
                  >
                </div>
                <span
                  v-if="part.representantFlag"
                  class="dialect-row__featured"
                  :title="t('recordings.detail.representative')"
                  >★</span
                >
              </li>
            </ul>
            <p
              v-else
              class="recording-empty"
            >
              <TranslatedText identifier="recordings.detail.no_dialects" />
            </p>

            <button
              v-if="matchingFilteredParts.length > 3"
              type="button"
              class="recording-text-button"
              @click="showAllDialects = !showAllDialects"
            >
              <TranslatedText
                :identifier="
                  showAllDialects ? 'buttons.show_less' : 'buttons.show_more'
                "
              />
            </button>

            <details class="recording-disclosure">
              <summary>
                <span
                  ><TranslatedText
                    identifier="recordings.detail.display_options"
                /></span>
                <span
                  class="recording-disclosure__chevron"
                  aria-hidden="true"
                  >⌄</span
                >
              </summary>
              <div class="recording-disclosure__body">
                <label class="recording-toggle">
                  <span
                    ><TranslatedText
                      identifier="recordings.detail.hide_unknown"
                  /></span>
                  <input
                    v-model="dontShowUnknownDialects"
                    type="checkbox"
                  />
                </label>
                <label class="recording-toggle">
                  <span
                    ><TranslatedText
                      identifier="recordings.detail.only_representatives"
                  /></span>
                  <input
                    v-model="showOnlyRepresentants"
                    type="checkbox"
                  />
                </label>
                <label
                  v-if="hasSongElements"
                  class="recording-toggle"
                >
                  <span
                    ><TranslatedText
                      identifier="recordings.detail.show_song_elements"
                  /></span>
                  <input
                    v-model="showSongElements"
                    type="checkbox"
                  />
                </label>
              </div>
            </details>
          </section>

          <section
            v-if="accountStore.token && partAnalyses.length"
            class="recording-section recording-model"
          >
            <div class="recording-section__heading">
              <div>
                <p class="recording-section__kicker">
                  <TranslatedText
                    identifier="recordings.detail.analysis_label"
                  />
                </p>
                <h2>
                  <TranslatedText
                    identifier="recordings.detail.model_analysis_heading"
                  />
                </h2>
              </div>
            </div>

            <div
              v-for="entry in partAnalyses"
              :key="entry.part.id"
              class="model-part"
            >
              <h3
                v-if="partAnalyses.length > 1"
                class="model-part__title"
              >
                <TranslatedText
                  identifier="recordings.detail.model_analysis_part"
                />
                {{ entry.index + 1 }}
              </h3>

              <p
                v-if="entry.isLoading"
                class="recording-empty"
              >
                <TranslatedText identifier="states.loading" />
              </p>
              <p
                v-else-if="entry.isError"
                class="recording-empty"
              >
                <TranslatedText
                  identifier="recordings.detail.model_analysis_error"
                />
              </p>
              <p
                v-else-if="entry.result === null"
                class="recording-empty"
              >
                <TranslatedText
                  identifier="recordings.detail.model_analysis_unavailable"
                />
              </p>
              <p
                v-else-if="!entry.result?.segments.length"
                class="recording-empty"
              >
                <TranslatedText
                  identifier="recordings.detail.model_analysis_empty"
                />
              </p>
              <ul
                v-else
                class="dialect-list"
              >
                <li
                  v-for="(segment, segmentIndex) in entry.result.segments"
                  :key="segmentIndex"
                  class="dialect-row"
                >
                  <span
                    class="dialect-row__swatch"
                    :style="{ backgroundColor: getLabelColor(segment.label) }"
                  />
                  <div class="dialect-row__content">
                    <strong
                      >{{
                        segment.label ||
                        t('recordings.detail.model_analysis_unknown_label')
                      }}<template v-if="formatConfidence(segment.confidence)">
                        · {{ formatConfidence(segment.confidence) }}</template
                      ></strong
                    >
                    <span
                      >{{
                        formatSeconds(entry.offset + segment.interval[0])
                      }}–{{
                        formatSeconds(entry.offset + segment.interval[1])
                      }}</span
                    >
                    <span v-if="segment.elementSequence">
                      <TranslatedText
                        identifier="recordings.detail.model_analysis_elements"
                      />: {{ segment.elementSequence }}
                    </span>
                    <span
                      v-if="
                        segment.elementsAgree === false &&
                        segment.labelFromElements
                      "
                      class="model-part__warning"
                    >
                      <TranslatedText
                        identifier="recordings.detail.model_analysis_elements_disagree"
                      />: {{ segment.labelFromElements }}
                    </span>
                  </div>
                  <span
                    v-if="segment.isRepresentant"
                    class="dialect-row__featured"
                    :title="t('recordings.detail.representative')"
                    >★</span
                  >
                </li>
              </ul>
            </div>
          </section>

          <section
            v-if="recording.note || uploaderId"
            class="recording-section recording-about"
          >
            <h2>
              <TranslatedText identifier="recordings.detail.about_heading" />
            </h2>
            <p
              v-if="recording.note"
              class="recording-note"
            >
              {{ recording.note }}
            </p>
            <p
              v-else
              class="recording-note recording-note--empty"
            >
              <TranslatedText identifier="recordings.detail.no_note" />
            </p>

            <RouterLink
              v-if="uploaderId"
              :to="`/uzivatel/${uploaderId}`"
              class="recording-uploader"
            >
              <ProfilePhoto
                :user-id="uploaderId"
                :fallback-text="uploaderInitials"
              />
              <span class="recording-uploader__text">
                <small
                  ><TranslatedText identifier="recordings.detail.uploaded_by"
                /></small>
                <strong>{{ uploaderName }}</strong>
                <span v-if="uploaderLocation">{{ uploaderLocation }}</span>
              </span>
              <span
                class="recording-uploader__arrow"
                aria-hidden="true"
                >›</span
              >
            </RouterLink>
          </section>

          <section
            v-if="recordingCoordinates"
            class="recording-section recording-map"
          >
            <div class="recording-section__heading">
              <div>
                <p class="recording-section__kicker">
                  <TranslatedText
                    identifier="recordings.detail.location_label"
                  />
                </p>
                <h2>
                  <TextualCoords
                    :lat="recordingCoordinates.lat"
                    :lng="recordingCoordinates.lng"
                    type="municipality_part"
                  />
                </h2>
              </div>
            </div>
            <Map
              class="recording-map__canvas"
              :position="[
                recordingCoordinates.lat,
                recordingCoordinates.lng,
                15
              ]"
              :markers="[
                {
                  id: 'recording-location',
                  icon: divIcon({
                    className: 'recording-location-marker',
                    iconSize: [20, 20],
                    iconAnchor: [10, 10],
                    html: '<span></span>'
                  }),
                  position: [recordingCoordinates.lat, recordingCoordinates.lng]
                }
              ]"
            />
            <p class="recording-coordinates">
              {{ recordingCoordinates.lat.toFixed(5) }},
              {{ recordingCoordinates.lng.toFixed(5) }}
            </p>
          </section>
          <p
            v-else
            class="recording-state"
          >
            <TranslatedText
              identifier="recordings.detail.location_unavailable"
            />
          </p>

          <section
            v-if="photos?.length"
            class="recording-section recording-photos"
          >
            <div class="recording-section__heading">
              <h2>
                <TranslatedText identifier="recordings.detail.photos_heading" />
              </h2>
              <span class="recording-count">{{ photos.length }}</span>
            </div>
            <ul>
              <li
                v-for="photo in photos"
                :key="photo.id"
              >
                <ExpandableImage
                  :src="recordingPhotoDataUrl(photo)"
                  :alt="t('recordings.detail.photo_alt')"
                />
              </li>
            </ul>
          </section>
        </div>

        <aside class="recording-layout__aside">
          <details
            class="recording-section recording-disclosure recording-technical"
          >
            <summary>
              <span
                ><TranslatedText
                  identifier="recordings.detail.technical_details"
              /></span>
              <span
                class="recording-disclosure__chevron"
                aria-hidden="true"
                >⌄</span
              >
            </summary>
            <dl>
              <div>
                <dt>ID</dt>
                <dd>{{ recording.id }}</dd>
              </div>
              <div v-if="recording.device">
                <dt>
                  <TranslatedText identifier="recordings.detail.device_label" />
                </dt>
                <dd>{{ recording.device }}</dd>
              </div>
              <div>
                <dt>
                  <TranslatedText identifier="recordings.detail.source_label" />
                </dt>
                <dd>
                  <TranslatedText
                    :identifier="
                      recording.byApp
                        ? 'recordings.detail.source_app'
                        : 'recordings.detail.source_web'
                    "
                  />
                </dd>
              </div>
              <div>
                <dt>
                  <TranslatedText
                    identifier="recordings.detail.parts_heading"
                  />
                </dt>
                <dd>
                  {{ recording.parts?.length ?? 0
                  }}<template v-if="recording.expectedPartsCount"
                    >&nbsp;/&nbsp;{{ recording.expectedPartsCount }}</template
                  >
                </dd>
              </div>
              <div>
                <dt>
                  <TranslatedText
                    identifier="recordings.detail.upload_confirmed_label"
                  />
                </dt>
                <dd>
                  <TranslatedText
                    :identifier="
                      recording.uploadConfirmed
                        ? 'recordings.detail.upload_confirmed_yes'
                        : 'recordings.detail.upload_confirmed_no'
                    "
                  />
                </dd>
              </div>
            </dl>
          </details>

          <section
            v-if="canManage"
            class="recording-section recording-actions"
          >
            <h2>
              <TranslatedText identifier="recordings.detail.manage_heading" />
            </h2>
            <RouterLink
              :to="`/mapa/nahravka/${recordingId}/upravit-dialekt`"
              class="button-secondary"
            >
              <TranslatedText identifier="admin.recordings.edit_dialects" />
            </RouterLink>
            <RouterLink
              :to="`/mapa/nahravka/${recordingId}/upravit`"
              class="button-secondary"
            >
              <TranslatedText identifier="buttons.edit" />
            </RouterLink>
            <div class="recording-actions__danger">
              <RouterLink
                :to="`/mapa/nahravka/${recordingId}/smazat`"
                class="button-danger"
              >
                <TranslatedText
                  :identifier="
                    canModerate
                      ? 'recordings.detail.delete_recording'
                      : 'recordings.detail.request_delete'
                  "
                />
              </RouterLink>
            </div>
          </section>
        </aside>
      </div>
    </template>

    <div
      v-else
      class="recording-state"
    >
      <TranslatedText identifier="recordings.detail.not_found" />
    </div>
  </main>
</template>

<style scoped>
.recording-detail {
  width: 100%;
  color: var(--mobile-ink);
}
.recording-hero {
  margin-bottom: 1.25rem;
}
.recording-hero__eyebrow,
.recording-section__kicker {
  margin: 0 0 0.3rem;
  color: #886a00;
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}
.recording-hero h1 {
  margin: 0;
  font-size: clamp(2rem, 6vw, 3.5rem);
  font-weight: 820;
  letter-spacing: -0.045em;
  line-height: 1.04;
}
.recording-hero__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  margin-top: 0.65rem;
  color: var(--mobile-muted);
  font-size: 0.88rem;
}
.recording-player {
  overflow: hidden;
  margin-bottom: 1rem;
  border: 1px solid var(--mobile-border);
  border-radius: var(--mobile-radius);
  background: #fff;
  box-shadow: var(--mobile-shadow);
}
.recording-tooltip {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.recording-layout {
  display: grid;
  gap: 1rem;
}
.recording-layout__main,
.recording-layout__aside {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1rem;
}
.recording-section {
  padding: 1rem;
  border: 1px solid var(--mobile-border);
  border-radius: var(--mobile-radius);
  background: var(--mobile-surface);
}
.recording-section h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 780;
}
.recording-section__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.9rem;
}
.recording-count {
  display: grid;
  min-width: 2rem;
  height: 2rem;
  padding: 0 0.5rem;
  place-items: center;
  border-radius: 999px;
  background: var(--mobile-yellow);
  font-size: 0.8rem;
  font-weight: 800;
}
.dialect-list {
  display: flex;
  margin: 0;
  padding: 0;
  flex-direction: column;
  list-style: none;
}
.dialect-row {
  display: flex;
  min-height: 3.6rem;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0;
}
.dialect-row + .dialect-row {
  border-top: 1px solid var(--mobile-border);
}
.dialect-row__swatch {
  width: 1rem;
  height: 2rem;
  flex: 0 0 auto;
  border: 1px solid var(--mobile-ink);
  border-radius: 0.35rem;
}
.dialect-row__content {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}
.dialect-row__content strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dialect-row__content span {
  color: var(--mobile-muted);
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}
.dialect-row__featured {
  color: #b48900;
  font-size: 1.2rem;
}
.model-part + .model-part {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--mobile-border);
}
.model-part__title {
  margin: 0;
  color: var(--mobile-muted);
  font-size: 0.8rem;
  font-weight: 750;
}
.dialect-row__content .model-part__warning {
  color: var(--mobile-danger);
}
.recording-empty {
  margin: 0;
  padding: 0.75rem 0;
  color: var(--mobile-muted);
  font-size: 0.9rem;
}
.recording-text-button {
  width: 100%;
  min-height: 2.75rem;
  margin-top: 0.35rem;
  border: 0;
  border-radius: 0.75rem;
  background: var(--mobile-cream);
  color: var(--mobile-ink);
  font-weight: 750;
}
.recording-disclosure {
  padding: 0;
  overflow: clip;
}
.recording-dialects .recording-disclosure {
  margin-top: 0.75rem;
  border: 1px solid var(--mobile-border);
  border-radius: 0.85rem;
}
.recording-disclosure summary {
  display: flex;
  min-height: 3.25rem;
  cursor: pointer;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1rem;
  font-weight: 750;
  list-style: none;
}
.recording-disclosure summary::-webkit-details-marker {
  display: none;
}
.recording-disclosure__chevron {
  font-size: 1.25rem;
  transition: transform 160ms ease;
}
.recording-disclosure[open] .recording-disclosure__chevron {
  transform: rotate(180deg);
}
.recording-disclosure__body {
  padding: 0 0.8rem 0.8rem;
}
.recording-toggle {
  display: flex;
  min-height: 3.25rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.88rem;
}
.recording-toggle + .recording-toggle {
  border-top: 1px solid var(--mobile-border);
}
.recording-toggle input {
  width: 2.75rem;
  min-height: 1.6rem;
  accent-color: var(--mobile-yellow-strong);
}
.recording-note {
  margin: 0.8rem 0 1rem;
  line-height: 1.55;
}
.recording-note--empty {
  color: var(--mobile-muted);
}
.recording-uploader {
  display: flex;
  min-height: 4rem;
  align-items: center;
  gap: 0.75rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--mobile-border);
  color: inherit;
  text-decoration: none;
}
.recording-uploader :deep(img),
.recording-uploader :deep(.profile-photo-fallback) {
  width: 3rem;
  height: 3rem;
  flex: 0 0 auto;
  object-fit: cover;
  border-radius: 999px;
}
.recording-uploader__text {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}
.recording-uploader__text small,
.recording-uploader__text > span {
  color: var(--mobile-muted);
  font-size: 0.76rem;
}
.recording-uploader__text strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.recording-uploader__arrow {
  font-size: 1.8rem;
}
.recording-map__canvas {
  width: 100%;
  height: clamp(14rem, 52vw, 25rem);
  overflow: hidden;
  border-radius: 1rem;
}
.recording-coordinates {
  margin: 0.5rem 0 0;
  color: var(--mobile-muted);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
.recording-photos ul {
  display: grid;
  margin: 0;
  padding: 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
  list-style: none;
}
.recording-photos img {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 1rem;
  object-fit: cover;
}
.recording-technical dl {
  margin: 0;
  padding: 0 1rem 1rem;
}
.recording-technical dl > div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 1rem;
  padding: 0.6rem 0;
  border-top: 1px solid var(--mobile-border);
}
.recording-technical dt {
  color: var(--mobile-muted);
}
.recording-technical dd {
  margin: 0;
  font-weight: 700;
  text-align: right;
}
.recording-actions {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.recording-actions h2 {
  margin-bottom: 0.25rem;
}
.recording-actions a {
  display: grid;
  min-height: 2.75rem;
  place-items: center;
  padding: 0.65rem 1rem;
  text-align: center;
}
.recording-actions__danger {
  margin-top: 0.35rem;
  padding-top: 0.9rem;
  border-top: 1px solid #e8b5aa;
}
.recording-actions__danger a {
  width: 100%;
}
.recording-state {
  padding: 1rem;
  border: 1px solid var(--mobile-border);
  border-radius: var(--mobile-radius);
  background: var(--mobile-surface);
  color: var(--mobile-muted);
}
.recording-state--error {
  border-color: #e8b5aa;
  background: #fff6f1;
  color: var(--mobile-danger);
}
:deep(.recording-location-marker) {
  border: 2px solid #fff;
  border-radius: 999px;
  background: #e9483f;
  box-shadow: 0 2px 9px rgba(0, 0, 0, 0.28);
}
:deep(.recording-location-marker span) {
  display: block;
  width: 100%;
  height: 100%;
}

@media (max-width: 59.999rem) {
  .recording-hero {
    margin-bottom: 1rem;
  }
  .recording-hero h1 {
    font-size: 2rem;
  }
  .recording-player {
    margin-inline: -1rem;
    border-right: 0;
    border-left: 0;
    border-radius: 0;
    box-shadow: none;
  }
  .recording-section {
    padding: 0.9rem;
    border-radius: 1rem;
    box-shadow: none;
  }
  .recording-map {
    padding: 0;
    overflow: hidden;
  }
  .recording-map .recording-section__heading {
    padding: 0.9rem 0.9rem 0;
  }
  .recording-map__canvas {
    height: clamp(14rem, 62vw, 20rem);
    border-radius: 0;
  }
  .recording-coordinates {
    padding: 0 0.9rem 0.7rem;
  }
}
</style>
