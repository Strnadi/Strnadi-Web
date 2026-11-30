<script setup vapor lang="ts">
import MobileDefault from '@/layouts/mobile/default.vue';
import DesktopDefault from '@/layouts/desktop/default.vue';
import { useMediaQuery } from '@vueuse/core';
import { DESKTOP_MEDIA_QUERY } from '@/constants/Breakpoints';

const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
</script>

<template>
  <template v-if="!isDesktop">
    <MobileDefault />
  </template>
  <template v-else>
    <DesktopDefault />
  </template>
</template>
