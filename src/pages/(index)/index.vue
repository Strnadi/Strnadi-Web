<script setup vapor lang="ts">
import { MapEvents } from '@/views/map/RecordingsMap.vue';
import MapControls from '@/views/map/controls/Mobile.vue';
import { useEventLast } from '@/utils/events';
import { useMediaQuery } from '@vueuse/core';
import { DESKTOP_MEDIA_QUERY } from '@/constants/Breakpoints';
import { useRouter } from 'vue-router';

const router = useRouter();
const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);

useEventLast(MapEvents, 'click', ({ recording, recordingId }) => {
  const id = recordingId ?? recording?.id;
  if (id !== undefined) {
    router.push(`/mapa/nahravka/${id}`);
  } else {
    router.push('/');
  }
});
</script>

<template>
  <div
    v-if="!isDesktop"
    class="relative flex flex-1 pointer-events-none"
  >
    <MapControls class="pointer-events-auto" />
  </div>
</template>
