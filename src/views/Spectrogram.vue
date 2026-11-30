<template>
  <div
    class="flex flex-col items-center gap-2 w-full"
    tabindex="0"
    @keydown.space.prevent="onSpacebarDown"
    @keyup.space.prevent="onSpacebarUp"
  >
    <div class="w-full">
    <div
      v-if="visibleAnnotations.lanes > 0"
      class="spectrogram-annotations relative w-full overflow-hidden"
      :style="{ height: `${visibleAnnotations.lanes * ANNOTATION_LANE_HEIGHT}px` }"
    >
      <div
        v-for="a in visibleAnnotations.items"
        :key="a.key"
        class="spectrogram-annotation absolute flex items-center justify-center overflow-hidden border-x border-white px-0.5 text-xs font-semibold text-gray-900 select-none"
        :style="{
          left: `${a.left}px`,
          width: `${a.width}px`,
          top: `${a.lane * ANNOTATION_LANE_HEIGHT}px`,
          height: `${ANNOTATION_LANE_HEIGHT}px`,
          backgroundColor: a.color
        }"
        :title="a.title"
      >
        <span
          v-if="a.width >= 14"
          class="min-w-0 truncate"
        >{{ a.label }}</span>
      </div>
    </div>
    <div
      ref="spectrogramContainerRef"
      class="relative w-full overflow-hidden"
      :style="{ height: `${containerHeight}px` }"
      @mousemove="onSpectrogramMouseMove"
      @mouseenter="onSpectrogramMouseEnter"
      @mouseleave="onSpectrogramMouseLeave"
    >
      <canvas
        ref="canvasRef"
        class="absolute top-0 left-0 block -scale-y-100"
        :width="containerWidth"
        :height="containerHeight"
        :class="canvasCursorClass"
        @mousedown="onCanvasMouseDown"
        @click="onCanvasClick"
      />

      <div
        class="absolute top-0 left-0 w-full h-full touch-none"
        :class="overlayCursorClass"
        @mousedown="onRangeSelectStart"
        @touchstart="onRangeSelectTouchStart"
        @contextmenu.self="onEmptySpectrogramContextMenu"
      >
        <!-- Hover line shows the nextRangeColor -->
        <div
          v-if="
            showHoverLine &&
            isLoaded &&
            !isPanning &&
            !isDraggingProgress &&
            draggingRangeId === null &&
            !isSelecting &&
            !isSpacePanningActive &&
            !isSpacebarPressed
          "
          class="hover-line absolute top-0 h-full w-0.5 pointer-events-none"
          :style="{
            left: `${hoverLineX}px`,
            backgroundColor: hoverLineColor,
            top: `${margin.top}px`,
            height: `${containerHeight - margin.top - margin.bottom}px`
          }"
        />

        <!-- Already‐committed ranges -->
        <template
          v-for="r in visibleRanges"
          :key="r.id"
        >
          <div
            class="range-fill absolute opacity-50 rounded"
            :style="{
              left: `${r.left}px`,
              width: `${r.width}px`,
              background: r.background,
              top: `${margin.top}px`,
              height: `${containerHeight - margin.top - margin.bottom}px`
            }"
            @mousedown.stop
            @contextmenu.prevent="onRangeContextMenu($event, r.id)"
            @click.stop="handleRangeFillClick(r.id, $event)"
            @mouseenter="handleRangeFillHover(r.id, $event)"
            @mouseleave="handleRangeFillHoverLeave(r.id)"
            @mousemove="handleRangeFillMouseMove(r.id, $event)"
          />
          <div
            class="range-handle start absolute opacity-50 hover:opacity-70 transition-opacity touch-manipulation"
            :class="{
              'scale-x-150':
                draggingRangeId === r.id && draggingHandle === 'start',
              'cursor-col-resize': !props.readonly,
              'cursor-default': props.readonly
            }"
            :style="{
              left: `${r.left}px`,
              top: `${margin.top}px`,
              height: `${containerHeight - margin.top - margin.bottom}px`,
              transform: 'translateX(-50%)',
              width: props.readonly ? '2px' : '32px',
              background: props.readonly ? r.primaryColor : 'transparent'
            }"
            @mousedown.stop.prevent="onHandleMouseDown(r.id, 'start')"
            @touchstart.stop.prevent="onHandleTouchStart(r.id, 'start', $event)"
          >
            <template v-if="!props.readonly">
              <div class="relative w-full h-full">
                <!-- Vertical connecting line -->
                <div
                  class="absolute top-0 left-1/2 -translate-x-1/2 h-full"
                  :style="{
                    width: '2px',
                    backgroundColor: r.primaryColor
                  }"
                />
                <!-- Capsule -->
                <div
                  class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  :style="{
                    width: '16px', // Content width, total 20px with borders
                    height: `${(containerHeight - margin.top - margin.bottom) * (2 / 3)}px`,
                    backgroundColor: 'white',
                    border: `2px solid ${r.primaryColor}`,
                    borderRadius: '10px', // Adjusted for new width
                    boxSizing: 'content-box',
                    zIndex: 1
                  }"
                />
              </div>
            </template>
          </div>
          <div
            class="range-handle end absolute opacity-50 hover:opacity-70 transition-opacity touch-manipulation"
            :class="{
              'scale-x-150':
                draggingRangeId === r.id && draggingHandle === 'end',
              'cursor-col-resize': !props.readonly,
              'cursor-default': props.readonly
            }"
            :style="{
              left: `${r.left + r.width}px`,
              top: `${margin.top}px`,
              height: `${containerHeight - margin.top - margin.bottom}px`,
              transform: 'translateX(-50%)',
              width: props.readonly ? '2px' : '32px',
              background: props.readonly ? r.primaryColor : 'transparent'
            }"
            @mousedown.stop.prevent="onHandleMouseDown(r.id, 'end')"
            @touchstart.stop.prevent="onHandleTouchStart(r.id, 'end', $event)"
          >
            <template v-if="!props.readonly">
              <div class="relative w-full h-full">
                <!-- Vertical connecting line -->
                <div
                  class="absolute top-0 left-1/2 -translate-x-1/2 h-full"
                  :style="{
                    width: '2px',
                    backgroundColor: r.primaryColor
                  }"
                />
                <!-- Capsule -->
                <div
                  class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  :style="{
                    width: '24px', // Larger for mobile touch
                    height: `${(containerHeight - margin.top - margin.bottom) * (2 / 3)}px`,
                    backgroundColor: 'white',
                    border: `2px solid ${r.primaryColor}`,
                    borderRadius: '14px', // Adjusted for new width
                    boxSizing: 'content-box',
                    zIndex: 1
                  }"
                />
              </div>
            </template>
          </div>
        </template>

        <!-- Live‐drag selection box -->
        <template v-if="isSelecting">
          <div
            class="range-fill temp absolute pointer-events-none rounded"
            :style="{
              left: `${Math.min(selectStartXPx, selectCurrentXPx)}px`,
              width: `${Math.abs(selectCurrentXPx - selectStartXPx)}px`,
              backgroundColor: nextRangeColor,
              top: `${margin.top}px`,
              height: `${containerHeight - margin.top - margin.bottom}px`,
              zIndex: 40
            }"
          />
          <!-- Start handle for temporary selection -->
          <div
            class="range-handle start absolute opacity-50 transition-opacity pointer-events-none"
            :style="{
              left: `${Math.min(selectStartXPx, selectCurrentXPx)}px`,
              top: `${margin.top}px`,
              height: `${containerHeight - margin.top - margin.bottom}px`,
              transform: 'translateX(-50%)',
              width: props.readonly ? '2px' : '20px',
              background: props.readonly ? nextRangeColor : 'transparent',
              zIndex: 41
            }"
          >
            <template v-if="!props.readonly">
              <div class="relative w-full h-full">
                <!-- Vertical connecting line -->
                <div
                  class="absolute top-0 left-1/2 -translate-x-1/2 h-full"
                  :style="{
                    width: '2px',
                    backgroundColor: nextRangeColor
                  }"
                />
                <!-- Capsule -->
                <div
                  class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  :style="{
                    width: '16px',
                    height: `${(containerHeight - margin.top - margin.bottom) * (2 / 3)}px`,
                    backgroundColor: 'white',
                    border: `2px solid ${nextRangeColor}`,
                    borderRadius: '10px',
                    boxSizing: 'content-box',
                    zIndex: 1
                  }"
                />
              </div>
            </template>
          </div>
          <!-- End handle for temporary selection -->
          <div
            class="range-handle end absolute opacity-50 transition-opacity pointer-events-none"
            :style="{
              left: `${Math.min(selectStartXPx, selectCurrentXPx) + Math.abs(selectCurrentXPx - selectStartXPx)}px`,
              top: `${margin.top}px`,
              height: `${containerHeight - margin.top - margin.bottom}px`,
              transform: 'translateX(-50%)',
              width: props.readonly ? '2px' : '20px',
              background: props.readonly ? nextRangeColor : 'transparent',
              zIndex: 41
            }"
          >
            <template v-if="!props.readonly">
              <div class="relative w-full h-full">
                <!-- Vertical connecting line -->
                <div
                  class="absolute top-0 left-1/2 -translate-x-1/2 h-full"
                  :style="{
                    width: '2px',
                    backgroundColor: nextRangeColor
                  }"
                />
                <!-- Capsule -->
                <div
                  class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  :style="{
                    width: '16px',
                    height: `${(containerHeight - margin.top - margin.bottom) * (2 / 3)}px`,
                    backgroundColor: 'white',
                    border: `2px solid ${nextRangeColor}`,
                    borderRadius: '10px',
                    boxSizing: 'content-box',
                    zIndex: 1
                  }"
                />
              </div>
            </template>
          </div>
        </template>
      </div>

      <!-- Progress line -->
      <div
        v-if="!props.noControls"
        v-show="isLoaded"
        ref="progressLineRef"
        class="progress-line absolute top-0 w-0.5 h-full bg-red-600 cursor-col-resize"
        :style="{ left: '0px' }"
        @mousedown.stop.prevent="onProgressDragStart"
      />

      <!-- Pan Control Overlay (Bottom) -->
      <div
        v-if="isLoaded"
        class="pan-control-overlay absolute bottom-0 left-0 right-0 transition-opacity duration-200 pointer-events-none"
        :class="{ 'opacity-0': !showControls, 'opacity-100': showControls }"
        @mouseenter="showControls = true"
        @mouseleave="showControls = false"
      >
        <div
          v-if="spectrogramData.length > 0 && maxOffsetIndex > 0"
          class="pan-scrollbar flex items-center rounded-t pointer-events-auto"
        >
          <!-- <span
            class="text-[10px] sm:text-xs w-8 sm:w-10 text-right shrink-0 px-2"
          >
            <TranslatedText
              identifier="common.playback_options.pan_scrollbar_label"
            />:
          </span> -->
          <div
            ref="panTrackRef"
            class="pan-track flex-1 h-5 sm:h-4 bg-gray-300 rounded relative cursor-pointer touch-manipulation mx-2"
            @mousedown.prevent="onPanTrackMouseDown"
            @touchstart.prevent="onPanTrackTouchStart"
          >
            <div
              v-for="region in panBarRegions"
              :key="`panregion-${region.id}`"
              class="absolute h-full rounded"
              :style="{
                left: `${region.leftPx}px`,
                width: `${region.widthPx}px`,
                background: region.background,
                zIndex: 1
              }"
            />
            <div
              v-for="spliceMarker in panBarSpliceMarkers"
              :key="spliceMarker.id"
              class="absolute h-full"
              :style="{
                left: `${spliceMarker.leftPx}px`,
                width: '2px',
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                zIndex: 1
              }"
            />
            <div
              class="pan-thumb h-full bg-blue-500 rounded absolute touch-manipulation"
              :style="panThumbStyle"
              style="z-index: 2"
              @mousedown.stop.prevent="onPanThumbMouseDown"
              @touchstart.stop.prevent="onPanThumbTouchStart"
            />
          </div>
        </div>
        <div
          v-else-if="spectrogramData.length > 0"
          class="pan-scrollbar flex items-center backdrop-blur-sm rounded-t pointer-events-auto"
        >
          <!-- <span
            class="text-[10px] sm:text-xs w-8 sm:w-10 text-right shrink-0 px-2"
          >
            <TranslatedText
              identifier="common.playback_options.pan_scrollbar_label"
            />:
          </span> -->
          <div
            ref="panTrackRef"
            class="pan-track flex-1 h-5 sm:h-4 bg-gray-300 rounded relative mx-2"
          >
            <div
              v-for="region in panBarRegions"
              :key="`panregion-static-${region.id}`"
              class="absolute h-full rounded"
              :style="{
                left: `${region.leftPx}px`,
                width: `${region.widthPx}px`,
                background: region.background,
                zIndex: 1
              }"
            />
            <div
              v-for="spliceMarker in panBarSpliceMarkers"
              :key="`splice-static-${spliceMarker.id}`"
              class="absolute h-full"
              :style="{
                left: `${spliceMarker.leftPx}px`,
                width: '1px',
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                zIndex: 1
              }"
            />
            <div
              class="h-full bg-blue-400 rounded"
              style="z-index: 2"
            />
          </div>
        </div>
      </div>

      <!-- Zoom Control Overlay (Left, Vertical) -->
      <div
        v-if="isLoaded && zoomRange > 0"
        class="zoom-control-overlay absolute left-0 top-0 bottom-0 transition-opacity duration-200 pointer-events-none"
        :class="{ 'opacity-0': !showControls, 'opacity-100': showControls }"
        @mouseenter="showControls = true"
        @mouseleave="showControls = false"
      >
        <div
          class="zoom-scrollbar-vertical h-full flex flex-col rounded-r pointer-events-auto"
        >
          <!-- <span
            class="text-[10px] sm:text-xs h-8 sm:h-10 text-center writing-vertical-rl transform rotate-180 shrink-0 py-2"
          >
            <TranslatedText
              identifier="common.playback_options.zoom_scrollbar_label"
            />:
          </span> -->
          <div
            ref="zoomTrackRef"
            class="zoom-track-vertical flex-1 w-5 sm:w-4 bg-gray-300 rounded relative cursor-pointer touch-manipulation mx-2"
            @mousedown.prevent="onZoomTrackMouseDown"
            @touchstart.prevent="onZoomTrackTouchStart"
          >
            <div
              class="zoom-thumb-vertical w-full bg-green-500 rounded absolute touch-manipulation"
              :style="zoomThumbStyleVertical"
              @mousedown.stop.prevent="onZoomThumbMouseDown"
              @touchstart.stop.prevent="onZoomThumbTouchStart"
            />
          </div>
        </div>
      </div>
      <div
        v-else-if="isLoaded"
        class="zoom-control-overlay absolute left-0 top-0 bottom-0 transition-opacity duration-200 pointer-events-none"
        :class="{ 'opacity-0': !showControls, 'opacity-100': showControls }"
        @mouseenter="showControls = true"
        @mouseleave="showControls = false"
      >
        <div
          class="zoom-scrollbar-vertical h-full flex flex-col rounded-r pointer-events-auto"
        >
          <!-- <span
            class="text-[10px] sm:text-xs h-8 sm:h-10 text-center writing-vertical-rl transform rotate-180 shrink-0 py-2"
          >
            <TranslatedText
              identifier="common.playback_options.zoom_scrollbar_label"
            />:
          </span> -->
          <div
            ref="zoomTrackRef"
            class="zoom-track-vertical flex-1 w-5 sm:w-4 bg-gray-300 rounded relative mx-2"
          >
            <div
              class="w-full bg-green-400 rounded absolute"
              :style="{ height: `${Z_THUMB_W}px`, top: '0px' }"
            />
          </div>
        </div>
      </div>

      <!-- Loading spinner -->
      <div
        v-if="isLoading && !isLoaded"
        class="loading-spinner absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2.5"
      >
        <div
          class="spinner w-10 h-10 border-4 border-gray-200 border-l-black rounded-full animate-spin"
        />
        <div class="w-40 h-2 bg-gray-200 rounded overflow-hidden">
          <div
            class="h-full bg-blue-500 transition-all"
            :style="{ width: `${Math.round(loadingProgress * 100)}%` }"
          />
        </div>
        <span>{{ Math.round(loadingProgress * 100) }}%</span>
      </div>
      <div
        v-else-if="loadError && !isLoaded"
        class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/90 p-4 text-center"
        role="alert"
      >
        <p>{{ loadError }}</p>
        <button type="button" class="button-secondary p-2" @click="loadAndProcessAudio">
          Zkusit znovu
        </button>
      </div>
    </div>
    </div>

    <!-- Context Menu for Ranges -->
    <Teleport
      v-if="isContextMenuVisible"
      to="body"
    >
      <div
        ref="contextMenuRef"
        class="fixed bg-white border border-gray-300 rounded shadow-lg py-1 z-50"
        :style="{
          top: `${contextMenuPosition.y}px`,
          left: `${contextMenuPosition.x}px`
        }"
        @click.stop
      >
        <slot
          name="context-menu"
          :range="contextMenuRangeId"
          :close="closeContextMenu"
        />
      </div>
    </Teleport>

    <!-- Range Tooltip -->
    <Teleport
      v-if="isRangeTooltipVisible && selectedRangeForTooltip"
      to="body"
    >
      <div
        ref="rangeTooltipRef"
        class="fixed bg-white border border-gray-300 rounded shadow-lg p-2 z-51"
        :style="{
          top: `${rangeTooltipPosition.y}px`,
          left: `${rangeTooltipPosition.x}px`
        }"
        @click.stop
      >
        <slot
          name="range-tooltip"
          :range="selectedRangeForTooltip"
          :close="closeRangeTooltip"
        />
      </div>
    </Teleport>

    <!-- Playback controls if no external audio element -->
    <div
      v-if="!props.audioElementProp && !props.noControls"
      class="controls-container flex flex-wrap justify-center gap-2 sm:gap-2.5 w-full mt-2 sm:mt-2.5"
    >
      <button
        class="px-3 sm:px-4 py-2.5 sm:py-2 bg-gray-200 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-gray-300 active:enabled:bg-gray-400 transition-colors text-xs sm:text-sm min-h-[44px] touch-manipulation"
        :disabled="isPlaying || !isLoaded"
        @click="playAudio"
      >
        <TranslatedText
          v-if="isPaused || currentTime > 0"
          identifier="common.buttons.play"
        />
        <TranslatedText
          v-else
          identifier="common.buttons.resume"
        />
      </button>
      <button
        class="px-3 sm:px-4 py-2.5 sm:py-2 bg-gray-200 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-gray-300 active:enabled:bg-gray-400 transition-colors text-xs sm:text-sm min-h-[44px] touch-manipulation"
        :disabled="!isPlaying || !isLoaded"
        @click="pauseAudio"
      >
        <TranslatedText identifier="common.buttons.pause" />
      </button>
      <button
        v-if="!simpleControls"
        class="px-3 sm:px-4 py-2.5 sm:py-2 bg-gray-200 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-gray-300 active:enabled:bg-gray-400 transition-colors text-xs sm:text-sm min-h-[44px] touch-manipulation"
        :disabled="!isLoaded || (!isPlaying && !isPaused)"
        @click="stopAudio"
      >
        <TranslatedText identifier="common.buttons.stop" />
      </button>
      <button
        v-if="!simpleControls"
        class="px-3 sm:px-4 py-2.5 sm:py-2 bg-gray-200 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-gray-300 active:enabled:bg-gray-400 transition-colors text-xs sm:text-sm min-h-[44px] touch-manipulation"
        :disabled="!isLoaded"
        @click="rewindToAbsoluteStart"
      >
        <TranslatedText identifier="common.buttons.rewind" />
      </button>
    </div>

    <!-- Playback options -->
    <div
      v-if="isLoaded && !(props.noControls || props.simpleControls)"
      class="playback-options-container w-full flex items-center justify-center gap-x-3 sm:gap-x-4 gap-y-2 mt-1 px-2 sm:px-2.5 flex-wrap"
    >
      <label
        class="whitespace-nowrap text-xs sm:text-sm flex items-center touch-manipulation"
      >
        <input
          v-model="playInViewportOnly"
          type="checkbox"
          :disabled="autoScroll"
          class="mr-1.5 align-middle w-4 h-4"
        />
        <TranslatedText
          identifier="common.playback_options.play_in_viewport_only"
        />
      </label>
      <label
        class="whitespace-nowrap text-xs sm:text-sm flex items-center touch-manipulation"
      >
        <input
          v-model="playInSelectionOnly"
          type="checkbox"
          :disabled="autoScroll || !isProgressInSelection"
          class="mr-1.5 align-middle w-4 h-4"
        />
        <TranslatedText
          identifier="common.playback_options.play_in_selection_only"
        />
      </label>
      <label
        class="whitespace-nowrap text-xs sm:text-sm flex items-center touch-manipulation"
      >
        <input
          v-model="loopPlayback"
          type="checkbox"
          class="mr-1.5 align-middle w-4 h-4"
        />
        <TranslatedText identifier="common.playback_options.loop_playback" />
      </label>
      <label
        class="whitespace-nowrap text-xs sm:text-sm flex items-center touch-manipulation"
      >
        <input
          v-model="autoScroll"
          type="checkbox"
          class="mr-1.5 align-middle w-4 h-4"
        />
        <TranslatedText identifier="common.playback_options.auto_scroll" />
      </label>
    </div>
  </div>
</template>

<script setup vapor lang="ts">
import {
  ref,
  computed,
  watch,
  onMounted,
  onUnmounted,
  nextTick,
  Teleport,
  onBeforeUnmount
} from 'vue';
import { useDebounceFn } from '@vueuse/core';
import type { Numeric } from '@/types/basic';
import type {
  SpectrogramAnnotation,
  SpectrogramRange,
  SpectrogramRangeCreated,
  SpectrogramRangeInputSource
} from '@/types/spectrogram';
import TranslatedText from '@/components/TranslatedText.vue';
import {
  parseWavHeader,
  bytesPerSecond,
  buildWavHeader,
  type WavHeaderInfo
} from '@/utils/audio';
import {
  getSpectrogramCache,
  setSpectrogramCache
} from '@/utils/spectrogram-cache';

type Range = SpectrogramRange;

const DEFAULT_RANGE_COLOR = '#111827';

const getRangeColors = (range: Range): string[] => {
  if (Array.isArray(range.colors) && range.colors.length) {
    return range.colors;
  }
  if (range.color) {
    return [range.color];
  }
  return [DEFAULT_RANGE_COLOR];
};

const getPrimaryRangeColor = (range: Range): string =>
  getRangeColors(range)[0] ?? DEFAULT_RANGE_COLOR;

const getRangeFillBackground = (range: Range): string => {
  const colors = getRangeColors(range);
  if (colors.length <= 1) {
    return colors[0] ?? DEFAULT_RANGE_COLOR;
  }
  const sliceSize = 100 / colors.length;
  const segments = colors.map((color, index) => {
    const start = (index * sliceSize).toFixed(4);
    const end = ((index + 1) * sliceSize).toFixed(4);
    return `${color} ${start}% ${end}%`;
  });
  return `linear-gradient(90deg, ${segments.join(', ')})`;
};

const DEFAULT_BASE_ZOOM = 1;
const DEFAULT_GAIN = 4;
const MIN_ZOOM_LEVEL = 1; // New constant for minimum zoom out
// Maximum safe canvas width before browsers start throwing errors (varies by engine)
const CANVAS_COL_LIMIT = 8192;
// Width (in spectrogram columns) of each off-screen tile when the spectrogram is too wide
const TILE_COLS = CANVAS_COL_LIMIT / 4;
const ANALYSER_FFT_SIZE = 1024;
const PROGRESSIVE_FRAME_BATCH = 512;
const IDLE_TASK_TIMEOUT_MS = 50;
let activeSpectrogramJobId = 0;
const activeIdleCallbacks = new Set<number>();
const cacheTileContexts: CanvasRenderingContext2D[] = [];
const tileColumnOffsets: number[] = [];
let cancelSpectrogramGeneration: (() => void) | null = null;

function scheduleIdleTask(fn: () => void) {
  if (typeof window === 'undefined') {
    fn();
    return;
  }
  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(
      (_deadline) => {
        activeIdleCallbacks.delete(handle);
        fn();
      },
      { timeout: IDLE_TASK_TIMEOUT_MS }
    );
    activeIdleCallbacks.add(handle);
    return;
  }
  const fallbackHandle = window.setTimeout(() => {
    activeIdleCallbacks.delete(fallbackHandle);
    fn();
  }, 16);
  activeIdleCallbacks.add(fallbackHandle);
}

function cancelIdleTasks() {
  if (typeof window === 'undefined') return;
  for (const handle of activeIdleCallbacks) {
    if (typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(handle);
    } else {
      window.clearTimeout(handle);
    }
    activeIdleCallbacks.delete(handle);
  }
}

interface Props {
  audioUrls: string | string[];
  audioElementProp?: HTMLAudioElement | null;
  selected?: Range[];
  /** Labelled stretches drawn in a band above the spectrogram. */
  annotations?: SpectrogramAnnotation[];
  width?: number;
  height?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  maxFrequency?: number;
  minFrequency?: number;
  colorScheme?: string[];
  sampleSize?: number;
  gain?: number;
  selectionColorResolver?: (ranges: Range[]) => string;
  readonly?: boolean; // Add readonly prop
  currentTime?: number;
  noControls?: boolean;
  simpleControls?: boolean;
  downloadOnlySelections?: boolean; // NEW
  joinSelectionSegments?: boolean; // Whether to concatenate selected regions without gaps
  initialViewport?: 'default' | 'fit-audio' | 'fit-selection';
  showTooltipOnHover?: boolean; // Whether to show tooltip on hover (readonly mode only)
  secondaryButtonSelection?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  audioElementProp: undefined,
  selected: () => [],
  annotations: () => [],
  width: 0,
  height: 0,
  margin: () => {
    // Responsive margins for mobile
    const isMobile = window.innerWidth < 640; // 640px = sm breakpoint
    return isMobile
      ? { top: 15, right: 10, bottom: 25, left: 35 }
      : { top: 0, right: 0, bottom: 0, left: 0 };
  },
  maxFrequency: 12000,
  minFrequency: 3000,
  colorScheme: () => {
    const grayColors: string[] = [];
    for (let i = 15; i >= 0; i--) {
      const byte = `${i.toString(16)}${i.toString(16)}`;
      grayColors.push(`#${byte}${byte}${byte}`);
    }

    return grayColors;
  },
  sampleSize: 256,
  gain: DEFAULT_GAIN,
  readonly: false, // Default readonly to false
  currentTime: 0,
  noControls: false,
  downloadOnlySelections: false,
  initialViewport: 'default',
  showTooltipOnHover: true // Default to true
  ,secondaryButtonSelection: false
});

const joinSelectionSegments = computed(() => {
  return props.downloadOnlySelections; // Boolean(props.joinSelectionSegments);
});

// Use the faster code path when downloading selections and joining them
const useFastSelectionDownloadPath = computed(() => {
  const hasSelections = props.selected && props.selected.length > 0;
  return Boolean(
    props.downloadOnlySelections && hasSelections && joinSelectionSegments.value
  );
});

const emit = defineEmits<{
  'update:selected': [range: Range[]];
  'update:currentTime': [currentTime: number];
  'range-created': [event: SpectrogramRangeCreated];
}>();

// Helper function to set alpha on any color format
function setColorAlpha(color: string, alpha: number): string {
  // Create a temporary canvas element to parse the color
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return color;

  ctx.fillStyle = color;
  const parsedColor = ctx.fillStyle;

  // Try to extract RGB values from various formats
  const rgbMatch = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(parsedColor);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
  }

  // Try HSL format
  const hslMatch = /hsla?\((\d+),\s*(\d+)%,\s*(\d+)%/.exec(parsedColor);
  if (hslMatch) {
    return `hsla(${hslMatch[1]}, ${hslMatch[2]}%, ${hslMatch[3]}%, ${alpha})`;
  }

  // Fallback: try to convert using canvas and get computed style
  const tempDiv = document.createElement('div');
  tempDiv.style.color = color;
  document.body.appendChild(tempDiv);
  const computed = window.getComputedStyle(tempDiv).color;
  document.body.removeChild(tempDiv);

  const computedRgb = computed.match(/\d+/g);
  if (computedRgb && computedRgb.length >= 3) {
    return `rgba(${computedRgb[0]}, ${computedRgb[1]}, ${computedRgb[2]}, ${alpha})`;
  }

  return color; // Fallback to original if parsing fails
}

// Refs and state
const canvasRef = ref<HTMLCanvasElement | null>(null);
const spectrogramContainerRef = ref<HTMLElement | null>(null);
const progressLineRef = ref<HTMLElement | null>(null);
const contextMenuRef = ref<HTMLElement | null>(null); // Ref for context menu
const rangeTooltipRef = ref<HTMLElement | null>(null); // Ref for range tooltip

const isLoaded = ref(false);
const isLoading = ref(false);
const loadError = ref<string | null>(null);
let loadRequestId = 0;
const activeAudioRequests = new Set<XMLHttpRequest>();
const isPlaying = ref(false);
const isPaused = ref(false);
const totalAudioBytes = ref(0);
const receivedAudioBytes = ref(0);
// Loading progress
const audioProgress = ref(0); // 0–1 for audio download/decoding
const spectroProgress = ref(0); // 0–1 for spectrogram generation
const loadingProgress = computed(() => {
  const audioFrac = totalAudioBytes.value
    ? clamp(receivedAudioBytes.value / totalAudioBytes.value, 0, 1)
    : audioProgress.value; // fallback
  // Use a weighted average where audio download/decode takes up most of the bar,
  // since isLoaded is set to true (hiding the spinner) as soon as decoding is done.
  return clamp(audioFrac * 0.9 + spectroProgress.value * 0.1, 0, 1);
});
const startTime = ref(0);
const currentTime = ref(props.currentTime);

watch(
  currentTime,
  (newCurrentTime?: number) => {
    if (newCurrentTime !== undefined) {
      emit('update:currentTime', newCurrentTime ?? 0);
    }
  },
  { immediate: true }
);

const normalizedGain = computed(() => sanitizeGain(props.gain));

const audioDuration = ref(0);
const spectrogramData = ref<{ time: number }[]>([]);
// Duration (in seconds) represented by a single spectrogram column (FFT hop).
const columnDuration = ref(0);
const cacheCanvas = ref<HTMLCanvasElement | null>(null);
// Split spectrogram into multiple off-screen tile canvases to avoid hitting the
// browser maximum canvas size limit. Each tile has width ≤ TILE_COLS.
const cacheCanvases = ref<HTMLCanvasElement[]>([]);
const cacheHeightBins = ref(0);
const totalBins = ref(0);

const isContextMenuVisible = ref(false);
const contextMenuPosition = ref({ x: 0, y: 0 });
const contextMenuRangeId = ref<Numeric | null>(null);
const isRangeTooltipVisible = ref(false);
const selectedRangeForTooltip = ref<Range | null>(null);
const rangeTooltipPosition = ref({ x: 0, y: 0 });
const isTooltipOpenedByHover = ref(false); // Track if tooltip was opened by hover

// AudioContext + nodes
const internalAudioContext = ref<AudioContext | null>(null);
const liveAnalyser = ref<AnalyserNode | null>(null);
const gainNode = ref<GainNode | null>(null);
const audioSourceNode = ref<AudioBufferSourceNode | null>(null);
const audioBuffer = ref<AudioBuffer | null>(null);
const spliceTimes = ref<number[]>([]); // Stores the times where audio files are joined

// Dimensions
const containerWidth = ref(props.width);
const containerHeight = ref(props.height);
let resizeObserver: ResizeObserver | null = null;

// Zoom/pan
const VIEW_MIN_SHOWN_SECONDS = 4;
// Derive the minimum number of columns required at max zoom based on the actual
// hop duration (sampleSize / sampleRate) so the viewport always spans the target seconds.
const MIN_COLS_AT_MAX_ZOOM_DISPLAY = computed(() => {
  const totalColumns = spectrogramData.value.length;
  const hopSeconds =
    columnDuration.value ||
    (audioDuration.value > 0 && totalColumns > 0
      ? audioDuration.value / totalColumns
      : 0);

  if (hopSeconds > 0) {
    const minCols = Math.max(1, Math.ceil(VIEW_MIN_SHOWN_SECONDS / hopSeconds));
    return totalColumns > 0 ? Math.min(minCols, totalColumns) : minCols;
  }

  return totalColumns > 0 ? totalColumns : 1;
});
const zoomLevel = ref(DEFAULT_BASE_ZOOM);
const offsetIndex = ref(0);
const windowSize = ref(0);
const maxZoomLevel = computed(() => {
  const total = spectrogramData.value.length;
  if (!isLoaded.value || total === 0) {
    // If not loaded or no data, max zoom should allow the current zoomLevel (DEFAULT_BASE_ZOOM)
    // to be valid and ensure maxZoomLevel is at least MIN_ZOOM_LEVEL.
    // This ensures zoomRange (maxZoomLevel - MIN_ZOOM_LEVEL) is non-negative.
    return Math.max(MIN_ZOOM_LEVEL, DEFAULT_BASE_ZOOM);
  }
  // Calculate the zoom factor required to show MIN_COLS_AT_MAX_ZOOM_DISPLAY columns.
  const minCols = Math.max(1, MIN_COLS_AT_MAX_ZOOM_DISPLAY.value);
  const zoomFactorForMinDisplay = total / minCols;

  // maxZoomLevel must be at least MIN_ZOOM_LEVEL.
  // If zoomFactorForMinDisplay is less than MIN_ZOOM_LEVEL (e.g., for very short audio),
  // it means that even at MIN_ZOOM_LEVEL, you see all relevant detail or all the data.
  // In such cases, the effective maximum zoom is MIN_ZOOM_LEVEL (i.e., no further zoom-in beyond MIN_ZOOM_LEVEL is meaningful).
  return Math.max(MIN_ZOOM_LEVEL, zoomFactorForMinDisplay);
});

// Auto-scroll
const autoScroll = ref(false);

// Panning
const isPanning = ref(false); // Left-click drag pan when zoomed
const isSpacePanningActive = ref(false); // Spacebar + mouse drag pan
const isMiddleClickPanning = ref(false); // Middle-click drag pan
let panStartX = 0;
let panStartOffset = 0;

// Progress drag
const isDraggingProgress = ref(false);

// Ranges
const ranges = ref<Range[]>(cloneRanges(props.selected ?? []));
const isSyncingSelectedFromParent = ref(false);
const lastPropsSelectedSnapshot = ref<string | null>(
  JSON.stringify(props.selected ?? [])
);
const lastEmittedSelectedSnapshot = ref<string | null>(null);

function cloneRanges(source: Range[] | undefined | null): Range[] {
  return JSON.parse(JSON.stringify(source ?? []));
}

watch(
  () => props.selected,
  async (newSelectedRanges) => {
    const snapshot = JSON.stringify(newSelectedRanges ?? []);
    if (snapshot === lastPropsSelectedSnapshot.value) {
      return;
    }
    lastPropsSelectedSnapshot.value = snapshot;
    isSyncingSelectedFromParent.value = true;
    ranges.value = cloneRanges(newSelectedRanges ?? []);
    isSyncingSelectedFromParent.value = false;
    if (isLoaded.value) {
      await nextTick();
      renderSpectrogram();
    }
  },
  { deep: true, immediate: true }
);

watch(
  ranges,
  (newRanges) => {
    if (isSyncingSelectedFromParent.value) return;
    const snapshot = JSON.stringify(newRanges ?? []);
    // Skip if nothing actually changed compared to the last values we received
    if (
      snapshot === lastEmittedSelectedSnapshot.value ||
      snapshot === lastPropsSelectedSnapshot.value
    )
      return;

    lastEmittedSelectedSnapshot.value = snapshot;
    lastPropsSelectedSnapshot.value = snapshot;
    emit('update:selected', cloneRanges(newRanges ?? []));
  },
  { deep: true }
);

const joinedRangeTimelineMap = computed(() => {
  if (!joinSelectionSegments.value || !ranges.value.length) {
    return null;
  }
  // Same order and clamping as the selection download, which lays the cut
  // audio out back to back in exactly this way.
  const sortedRanges = [...ranges.value].sort((a, b) =>
    a.start === b.start ? a.end - b.end : a.start - b.start
  );
  let cursor = 0;
  const mapped = new Map<Numeric, { start: number; end: number }>();
  for (const range of sortedRanges) {
    const duration = Math.max(0, range.end - Math.max(0, range.start));
    const normalizedStart = cursor;
    const normalizedEnd = normalizedStart + duration;
    mapped.set(range.id, { start: normalizedStart, end: normalizedEnd });
    cursor = normalizedEnd;
  }
  return mapped;
});

function getRangeEffectiveBounds(range: Range | null | undefined) {
  if (!range) {
    return { start: 0, end: 0 };
  }
  if (!joinSelectionSegments.value) {
    return { start: range.start, end: range.end };
  }
  const normalized = joinedRangeTimelineMap.value?.get(range.id);
  if (normalized) {
    return normalized;
  }
  return { start: range.start, end: range.end };
}

function initializeViewport() {
  const totalColumns = spectrogramData.value.length;
  if (!totalColumns) {
    zoomLevel.value = MIN_ZOOM_LEVEL;
    offsetIndex.value = 0;
    windowSize.value = 0;
    return;
  }

  const fitEntireAudio =
    props.initialViewport === 'fit-audio' ||
    (props.initialViewport === 'fit-selection' && joinSelectionSegments.value);

  if (fitEntireAudio) {
    zoomLevel.value = MIN_ZOOM_LEVEL;
    offsetIndex.value = 0;
    windowSize.value = totalColumns;
    return;
  }

  if (props.initialViewport === 'fit-selection' && ranges.value.length) {
    const bounds = ranges.value
      .map(getRangeEffectiveBounds)
      .filter(
        ({ start, end }) =>
          Number.isFinite(start) && Number.isFinite(end) && end > start
      );

    if (bounds.length) {
      const firstSecond = Math.min(...bounds.map(({ start }) => start));
      const lastSecond = Math.max(...bounds.map(({ end }) => end));
      const selectionDuration = lastSecond - firstSecond;
      const paddingSeconds = Math.max(0.25, selectionDuration * 0.08);
      const secondsPerColumn =
        columnDuration.value || audioDuration.value / totalColumns;
      const firstColumn = clamp(
        Math.floor((firstSecond - paddingSeconds) / secondsPerColumn),
        0,
        totalColumns - 1
      );
      const lastColumn = clamp(
        Math.ceil((lastSecond + paddingSeconds) / secondsPerColumn),
        firstColumn + 1,
        totalColumns
      );
      const minColumns = Math.max(1, MIN_COLS_AT_MAX_ZOOM_DISPLAY.value);
      windowSize.value = Math.min(
        totalColumns,
        Math.max(minColumns, lastColumn - firstColumn)
      );
      zoomLevel.value = Math.max(
        MIN_ZOOM_LEVEL,
        totalColumns / windowSize.value
      );
      offsetIndex.value = clamp(
        Math.floor((firstColumn + lastColumn - windowSize.value) / 2),
        0,
        Math.max(0, totalColumns - windowSize.value)
      );
      return;
    }
  }

  offsetIndex.value = 0;
  const minColumns = Math.max(1, MIN_COLS_AT_MAX_ZOOM_DISPLAY.value);
  zoomLevel.value = Math.max(MIN_ZOOM_LEVEL, totalColumns / minColumns);
  windowSize.value = Math.min(
    totalColumns,
    Math.max(minColumns, Math.floor(totalColumns / zoomLevel.value))
  );
}

watch(
  normalizedGain,
  (gain) => {
    applyGain(gain);
  },
  { immediate: true }
);

// Selection
const isSelecting = ref(false);
const selectionInputSource = ref<SpectrogramRangeInputSource>('primary');
const selectStartXPx = ref(0);
const selectCurrentXPx = ref(0);
let mousedownX = 0;
let mousedownTime = 0;
const CLICK_THRESHOLD_MS = 250;
const CLICK_THRESHOLD_PX = 5;

function createRangeFromCurrentSelection(
  inputSource: SpectrogramRangeInputSource,
  anchor: { x: number; y: number }
) {
  const x0 = Math.min(selectStartXPx.value, selectCurrentXPx.value);
  const x1 = Math.max(selectStartXPx.value, selectCurrentXPx.value);
  if (x1 - x0 < CLICK_THRESHOLD_PX) return false;

  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0 || !canvasRef.value || !spectrogramData.value.length)
    return false;

  const f0 = clamp((x0 - margin.value.left) / dispW, 0, 1);
  const f1 = clamp((x1 - margin.value.left) / dispW, 0, 1);
  const sIdx = Math.floor(offsetIndex.value);
  const win = Math.floor(windowSize.value);
  const eIdx = Math.min(sIdx + win, spectrogramData.value.length);
  if (sIdx >= eIdx || sIdx < 0 || sIdx >= spectrogramData.value.length)
    return false;

  const startElement = spectrogramData.value[sIdx];
  const endElement =
    spectrogramData.value[Math.min(eIdx - 1, spectrogramData.value.length - 1)];
  if (!startElement || !endElement) return false;

  const duration = endElement.time - startElement.time;
  if (duration <= 0) return false;

  const range: Range = {
    id: Date.now() + Math.random(),
    start: clamp(startElement.time + f0 * duration, 0, audioDuration.value),
    end: clamp(startElement.time + f1 * duration, 0, audioDuration.value),
    color:
      inputSource === 'secondary' ? DEFAULT_RANGE_COLOR : nextRangeColor.value
  };
  ranges.value.push(range);
  emit('range-created', { range, inputSource, anchor });
  updateNextRangeColor(ranges.value);
  return true;
}

// Handle‐drag
const draggingRangeId = ref<Numeric | null>(null); // Changed from number
const draggingHandle = ref<'start' | 'end' | null>(null);

// Hover line
const showHoverLine = ref(false);
const showControls = ref(true);
const hoverLineX = ref(0);
const nextRangeColor = ref<string>('');
// Initialize nextRangeColor
function updateNextRangeColor(ranges: Range[]) {
  const color = props.selectionColorResolver
    ? props.selectionColorResolver(ranges)
    : `hsla(${Math.random() * 360},70%,50%,0.4)`;
  nextRangeColor.value = props.selectionColorResolver
    ? setColorAlpha(color, 0.6)
    : color;
}
// Initialize with current selected ranges
// updateNextRangeColor(props.selected);
// Watch for changes in selected ranges
watch(
  () => props.selected,
  (newSelected) => {
    updateNextRangeColor(newSelected);
  },
  { deep: true, immediate: true }
);

const hoverLineColor = computed(() => {
  if (props.readonly) {
    return 'rgb(220 38 38)'; // Tailwind's red-600
  }
  updateNextRangeColor(props.selected);
  return nextRangeColor.value;
});

// Margin - responsive for mobile
const margin = computed(() => {
  const isMobile = window.innerWidth < 640; // 640px = sm breakpoint
  // If margin prop is explicitly provided, use it; otherwise use responsive defaults
  return (
    props.margin ??
    (isMobile
      ? { top: 15, right: 10, bottom: 25, left: 35 }
      : { top: 20, right: 20, bottom: 30, left: 50 })
  );
});

// Spacebar
const isSpacebarPressed = ref(false);

// New Playback Options
const playInViewportOnly = ref(false);
const playInSelectionOnly = ref(false);
const loopPlayback = ref(false);

const currentActiveSelectionRange = computed(() => {
  if (!isLoaded.value || !ranges.value.length || !spectrogramData.value.length)
    return null;
  for (const r of ranges.value) {
    const { start, end } = getRangeEffectiveBounds(r);
    if (currentTime.value >= start && currentTime.value < end) {
      return r;
    }
  }
  return null;
});

const isProgressInSelection = computed(
  () => !!currentActiveSelectionRange.value
);

// Watchers for playback options interaction
watch(autoScroll, (nv) => {
  if (nv) {
    playInViewportOnly.value = false;
    playInSelectionOnly.value = false;
  }
});
watch(playInViewportOnly, (nv) => {
  if (nv) {
    autoScroll.value = false;
    playInSelectionOnly.value = false;
  }
});
watch(playInSelectionOnly, (nv) => {
  if (nv) {
    autoScroll.value = false;
    playInViewportOnly.value = false;
    if (!isProgressInSelection.value) {
      // If turned on when progress is not in selection, or selection disappears
      playInSelectionOnly.value = false;
    }
  }
});

watch(currentActiveSelectionRange, (newRange) => {
  if (playInSelectionOnly.value && !newRange) {
    playInSelectionOnly.value = false;
    // If audio was playing and confined to a selection that disappeared,
    // it will now play normally or stop based on other conditions.
    // Consider stopping or pausing if it was playing due to this selection.
  }
});

watch(
  ranges,
  () => {
    // Re-evaluate if current time is still in a selection if ranges change
    if (playInSelectionOnly.value && !isProgressInSelection.value) {
      playInSelectionOnly.value = false;
    }
  },
  { deep: true }
);

// Utilities
function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(v, hi));
}
function sanitizeGain(value: number | undefined): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return DEFAULT_GAIN;
  }
  return clamp(value, 0, DEFAULT_GAIN);
}

const FALLBACK_AUDIO_PROGRESS_DENOM = 1024 * 1024; // 1MB heuristic when total size unknown

function updateAudioProgressFromCounters() {
  if (totalAudioBytes.value > 0) {
    audioProgress.value = clamp(
      receivedAudioBytes.value / totalAudioBytes.value,
      0,
      1
    );
  } else {
    const fallback =
      receivedAudioBytes.value /
      (receivedAudioBytes.value + FALLBACK_AUDIO_PROGRESS_DENOM);
    audioProgress.value = clamp(fallback || 0, 0, 1);
  }
}

function incrementTotalBytes(bytes: number): number {
  if (!Number.isFinite(bytes) || bytes <= 0) return 0;
  totalAudioBytes.value += bytes;
  updateAudioProgressFromCounters();
  return bytes;
}

function rollbackTotalBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return;
  totalAudioBytes.value = Math.max(0, totalAudioBytes.value - bytes);
  updateAudioProgressFromCounters();
}

function incrementReceivedBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return;
  receivedAudioBytes.value += bytes;
  updateAudioProgressFromCounters();
}

function createSpectrogramCacheKey(
  urls: string[],
  includeSelections = false
): string {
  const normalized = urls.slice().sort().join('|');
  const parts = [
    normalized,
    props.minFrequency,
    props.maxFrequency,
    props.sampleSize,
    props.colorScheme.join(',')
  ];

  // Include selections in cache key when downloadOnlySelections is enabled
  if (includeSelections && props.downloadOnlySelections && props.selected) {
    const selectionsKey = JSON.stringify(
      props.selected.map((s) => ({ id: s.id, start: s.start, end: s.end }))
    );
    parts.push(selectionsKey);
  }

  return parts.join('::');
}
function hexToRgb(h: string): [number, number, number] {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h);
  if (!m) return [0, 0, 0];
  return [parseInt(m[1]!, 16), parseInt(m[2]!, 16), parseInt(m[3]!, 16)];
}

function buildPaletteFromScheme(colorScheme: string[]): Uint8ClampedArray {
  const palette = new Uint8ClampedArray(256 * 4);
  const safeScheme = colorScheme.length ? colorScheme : ['#000000', '#ffffff'];
  for (let i = 0; i < 256; i++) {
    const norm = i / 255;
    const scaledIndex = norm * (safeScheme.length - 1);
    const baseIdx = Math.floor(scaledIndex);
    const frac = scaledIndex - baseIdx;
    const [r0, g0, b0] = hexToRgb(safeScheme[baseIdx] ?? safeScheme[0]!);
    const [r1, g1, b1] = hexToRgb(
      safeScheme[Math.min(baseIdx + 1, safeScheme.length - 1)] ??
        safeScheme[safeScheme.length - 1]!
    );
    palette[i * 4] = Math.round(r0 + (r1 - r0) * frac);
    palette[i * 4 + 1] = Math.round(g0 + (g1 - g0) * frac);
    palette[i * 4 + 2] = Math.round(b0 + (b1 - b0) * frac);
    palette[i * 4 + 3] = 255;
  }
  return palette;
}

function computeMelBinMapping(
  totalFreqBins: number,
  minFrequency: number,
  maxFrequency: number,
  sampleRate: number
): [number, number][] {
  const melMin = hzToMel(minFrequency);
  const melMax = hzToMel(maxFrequency);
  const nyq = sampleRate / 2;
  let melBinCount = Math.min(
    totalFreqBins,
    Math.max(
      32,
      Math.floor(
        (totalFreqBins * (maxFrequency - minFrequency)) / Math.max(nyq, 1)
      )
    )
  );
  melBinCount = Math.max(16, melBinCount);
  const mapping: [number, number][] = [];
  for (let m = 0; m < melBinCount; m++) {
    const melLo = melMin + (m / melBinCount) * (melMax - melMin);
    const melHi = melMin + ((m + 1) / melBinCount) * (melMax - melMin);
    const hzLo = melToHz(melLo);
    const hzHi = melToHz(melHi);
    const binLo = clamp(
      Math.floor((hzLo / nyq) * totalFreqBins),
      0,
      totalFreqBins - 1
    );
    const binHi = clamp(
      Math.ceil((hzHi / nyq) * totalFreqBins) - 1,
      0,
      totalFreqBins - 1
    );
    mapping.push([binLo, Math.max(binLo, binHi)]);
  }
  return mapping;
}

function aggregateToMel(values: Uint8Array, melMap: [number, number][]) {
  const rows = melMap.length;
  const column = new Uint8Array(rows);
  for (let i = 0; i < rows; i++) {
    const [binLo, binHi] = melMap[i] ?? [0, 0];
    let sum = 0;
    let count = 0;
    for (let b = binLo; b <= binHi; b++) {
      const v = values[b];
      if (v !== undefined) {
        sum += v;
        count++;
      }
    }
    column[i] = count > 0 ? Math.round(sum / count) : 0;
  }
  return column;
}

function setupTileCanvases(totalColumns: number, rows: number) {
  cacheCanvases.value = [];
  cacheTileContexts.length = 0;
  tileColumnOffsets.length = 0;

  if (totalColumns <= CANVAS_COL_LIMIT) {
    const canvas = document.createElement('canvas');
    canvas.width = totalColumns;
    canvas.height = rows;
    cacheCanvases.value.push(canvas);
    cacheTileContexts.push(
      canvas.getContext('2d', { willReadFrequently: true })!
    );
    tileColumnOffsets.push(0);
  } else {
    const numTiles = Math.ceil(totalColumns / TILE_COLS);
    for (let i = 0; i < numTiles; i++) {
      const width =
        i === numTiles - 1 ? totalColumns - i * TILE_COLS : TILE_COLS;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = rows;
      cacheCanvases.value.push(canvas);
      cacheTileContexts.push(
        canvas.getContext('2d', { willReadFrequently: true })!
      );
      tileColumnOffsets.push(i * TILE_COLS);
    }
  }
  cacheCanvas.value = cacheCanvases.value[0] ?? null;
}

function resolveTileForColumn(column: number) {
  if (!cacheCanvases.value.length) return null;
  for (let i = 0; i < cacheCanvases.value.length; i++) {
    const tile = cacheCanvases.value[i];
    if (!tile) continue;
    const start = tileColumnOffsets[i] ?? 0;
    const end = start + tile.width;
    if (column >= start && column < end) {
      const ctx = cacheTileContexts[i];
      if (!ctx) continue;
      return {
        tile,
        ctx,
        localX: column - start,
        tileWidth: tile.width,
        tileIndex: i
      };
    }
  }
  return null;
}

function paintColumnsToTiles(
  startColumn: number,
  columns: Uint8Array[],
  palette: Uint8ClampedArray
) {
  if (!columns.length || !cacheCanvases.value.length) return;
  let processed = 0;
  const rows = cacheHeightBins.value;
  while (processed < columns.length) {
    const absoluteColumn = startColumn + processed;
    const resolved = resolveTileForColumn(absoluteColumn);
    if (!resolved) break;
    const { ctx, localX, tileWidth } = resolved;
    const availableInTile = tileWidth - localX;
    const remaining = columns.length - processed;
    const drawCount = Math.min(availableInTile, remaining);
    const imageData = ctx.createImageData(drawCount, rows);
    const data = imageData.data;
    for (let dx = 0; dx < drawCount; dx++) {
      const columnValues = columns[processed + dx];
      for (let row = 0; row < rows; row++) {
        const v = columnValues?.[row] ?? 0;
        const paletteIdx = v * 4;
        const pixelIndex = (row * drawCount + dx) * 4;
        data[pixelIndex] = palette[paletteIdx] ?? 0;
        data[pixelIndex + 1] = palette[paletteIdx + 1] ?? 0;
        data[pixelIndex + 2] = palette[paletteIdx + 2] ?? 0;
        data[pixelIndex + 3] = 255;
      }
    }
    ctx.putImageData(imageData, localX, 0);
    processed += drawCount;
  }
}

function pcmSampleToFloat(value: number, bitsPerSample: number): number {
  switch (bitsPerSample) {
    case 8:
      return clamp((value - 128) / 128, -1, 1);
    case 16:
      return clamp(value / 32768, -1, 1);
    case 24:
      return clamp(value / 8388608, -1, 1);
    case 32:
      return clamp(value / 2147483648, -1, 1);
    default:
      return 0;
  }
}

function readPcmSample(
  view: DataView,
  byteOffset: number,
  bitsPerSample: number
): number {
  switch (bitsPerSample) {
    case 8:
      return pcmSampleToFloat(view.getUint8(byteOffset), bitsPerSample);
    case 16:
      return pcmSampleToFloat(view.getInt16(byteOffset, true), bitsPerSample);
    case 24: {
      const b0 = view.getUint8(byteOffset);
      const b1 = view.getUint8(byteOffset + 1);
      const b2 = view.getUint8(byteOffset + 2);
      let val = b0 | (b1 << 8) | (b2 << 16);
      if (val & 0x800000) val |= 0xff000000;
      return pcmSampleToFloat(val, bitsPerSample);
    }
    case 32:
      return pcmSampleToFloat(view.getInt32(byteOffset, true), bitsPerSample);
    default:
      return 0;
  }
}

function writePcmChunkToBuffer(
  channelViews: Float32Array[],
  chunk: Uint8Array,
  fmt: WavHeaderInfo,
  destOffsetSamples: number
): number {
  const bytesPerSample = fmt.bitsPerSample / 8;
  if (!bytesPerSample || !channelViews.length) return 0;
  const blockAlign = bytesPerSample * fmt.numChannels;
  if (!blockAlign) return 0;
  const totalSamples = Math.floor(chunk.byteLength / blockAlign);
  if (!totalSamples) return 0;
  const view = new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  let byteOffset = 0;
  for (let sampleIdx = 0; sampleIdx < totalSamples; sampleIdx++) {
    for (let ch = 0; ch < fmt.numChannels; ch++) {
      const sample = readPcmSample(view, byteOffset, fmt.bitsPerSample);
      const channel = channelViews[ch];
      if (channel) {
        channel[destOffsetSamples + sampleIdx] = sample;
      }
      byteOffset += bytesPerSample;
    }
  }
  return totalSamples;
}

function combineAudioBuffers(
  buffers: AudioBuffer[],
  audioCtx: AudioContext
): AudioBuffer {
  if (!buffers.length) {
    throw new Error('Nothing to combine');
  }
  if (buffers.length === 1) {
    return buffers[0]!;
  }
  const firstBuffer = buffers[0]!;
  const numChannels = firstBuffer.numberOfChannels;
  const sampleRate = firstBuffer.sampleRate;
  const totalLength = buffers.reduce((sum, buf) => sum + buf.length, 0);
  const combined = audioCtx.createBuffer(numChannels, totalLength, sampleRate);
  let offset = 0;
  for (const buf of buffers) {
    if (!buf) continue;
    for (let ch = 0; ch < numChannels; ch++) {
      combined.copyToChannel(buf.getChannelData(ch), ch, offset);
    }
    offset += buf.length;
  }
  return combined;
}

// MEL scale helpers
function hzToMel(hz: number): number {
  // HTK formula
  return 2595 * Math.log10(1 + hz / 700);
}

function melToHz(mel: number): number {
  return 700 * (Math.pow(10, mel / 2595) - 1);
}
function timeToIndex(t: number): number {
  const A = spectrogramData.value;
  if (!A.length) return 0;
  let lo = 0,
    hi = A.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    const midElement = A[mid];
    if (midElement && midElement.time < t) {
      // Added check for midElement
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return clamp(lo, 0, A.length - 1);
}

// The stretch of the timeline currently on screen, in seconds, and the pixel
// span it is drawn into.
const viewWindow = computed(() => {
  const total = spectrogramData.value.length;
  if (!isLoaded.value || !total) return null;
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0) return null;
  const sIdx = Math.floor(offsetIndex.value);
  const eIdx = Math.min(sIdx + Math.floor(windowSize.value), total);
  if (sIdx >= eIdx || sIdx < 0 || sIdx >= total) return null;
  const v0 = spectrogramData.value[sIdx]?.time;
  const v1 = spectrogramData.value[Math.max(sIdx, eIdx - 1)]?.time;
  if (v0 === undefined || v1 === undefined || v1 <= v0) return null;
  return { v0, v1, dispW };
});

const ANNOTATION_LANE_HEIGHT = 28;
// Neighbouring elements' boundaries routinely overlap by a few frames; that
// much is trimmed instead of pushing the later one onto a lane of its own.
const ANNOTATION_OVERLAP_TOLERANCE_SECONDS = 0.15;

/**
 * Maps an annotation onto the displayed timeline. When only the selections are
 * shown they are joined back to back, so an annotation is cut to the parts
 * that fall inside a selection and each piece is shifted to its joined place.
 */
function getAnnotationPieces(annotation: SpectrogramAnnotation) {
  const timeline = joinedRangeTimelineMap.value;
  if (!timeline) return [{ start: annotation.start, end: annotation.end }];

  const pieces: { start: number; end: number }[] = [];
  for (const range of ranges.value) {
    const joined = timeline.get(range.id);
    if (!joined) continue;
    const rangeStart = Math.max(0, range.start);
    const start = Math.max(annotation.start, rangeStart);
    const end = Math.min(annotation.end, range.end);
    if (end <= start) continue;
    pieces.push({
      start: joined.start + (start - rangeStart),
      end: joined.start + (end - rangeStart)
    });
  }
  return pieces;
}

// Annotations in view, stacked into lanes so overlapping ones stay readable.
const visibleAnnotations = computed(() => {
  const items: {
    key: string;
    left: number;
    width: number;
    lane: number;
    label: string;
    title: string;
    color: string;
  }[] = [];
  const view = viewWindow.value;
  if (!view || !props.annotations.length) return { items, lanes: 0 };

  const { v0, v1, dispW } = view;
  const dur = v1 - v0;
  const tolerancePx = (ANNOTATION_OVERLAP_TOLERANCE_SECONDS / dur) * dispW;
  const laneEnds: number[] = [];
  const pieces = props.annotations
    .flatMap((annotation) =>
      getAnnotationPieces(annotation).map((piece, index) => ({
        annotation,
        index,
        ...piece
      }))
    )
    .sort((a, b) => a.start - b.start);

  for (const piece of pieces) {
    if (piece.end <= v0 || piece.start >= v1) continue;
    let left =
      margin.value.left + ((Math.max(piece.start, v0) - v0) / dur) * dispW;
    const right =
      margin.value.left + ((Math.min(piece.end, v1) - v0) / dur) * dispW;
    let lane = laneEnds.findIndex((end) => end <= left + tolerancePx);
    if (lane === -1) lane = laneEnds.push(0) - 1;
    left = Math.max(left, laneEnds[lane] ?? left);
    if (right <= left) continue;
    laneEnds[lane] = right;
    items.push({
      key: `${piece.annotation.id}-${piece.index}`,
      left,
      width: Math.max(1, right - left),
      lane,
      label: piece.annotation.label,
      title: piece.annotation.title ?? piece.annotation.label,
      color: piece.annotation.color
    });
  }
  return { items, lanes: laneEnds.length };
});

// Visible ranges in current view
const visibleRanges = computed(() => {
  const out: {
    id: Numeric;
    left: number;
    width: number;
    background: string;
    primaryColor: string;
  }[] = [];
  const total = spectrogramData.value.length;
  if (!isLoaded.value || !total || !canvasRef.value) return out;
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0) return out;
  const sIdx = Math.floor(offsetIndex.value);
  const eIdx = Math.min(sIdx + Math.floor(windowSize.value), total);
  if (sIdx >= eIdx || sIdx < 0 || sIdx >= total) return out;

  const startElement = spectrogramData.value[sIdx];
  const endElement = spectrogramData.value[Math.max(sIdx, eIdx - 1)];

  if (!startElement || !endElement) return out; // Should not happen if total > 0 and indices are valid

  const v0 = startElement.time;
  const v1 = endElement.time;
  const dur = v1 - v0;
  if (dur <= 0) return out;
  for (const r of ranges.value) {
    const { start: effectiveStart, end: effectiveEnd } =
      getRangeEffectiveBounds(r);
    if (effectiveEnd <= v0 || effectiveStart >= v1) continue;
    const rs = Math.max(effectiveStart, v0);
    const re = Math.min(effectiveEnd, v1);
    const left = margin.value.left + ((rs - v0) / dur) * dispW;
    const right = margin.value.left + ((re - v0) / dur) * dispW;
    out.push({
      id: r.id,
      left,
      width: Math.max(0, right - left),
      background: getRangeFillBackground(r),
      primaryColor: getPrimaryRangeColor(r)
    });
  }
  return out;
});

// Render
const debouncedRender = useDebounceFn(() => {
  if (isLoaded.value) renderSpectrogram();
}, 50);

function handleResize() {
  if (!spectrogramContainerRef.value) return;
  const rect = spectrogramContainerRef.value.getBoundingClientRect();
  if (!props.width) containerWidth.value = rect.width;
  if (!props.height) containerHeight.value = rect.height;
  if (canvasRef.value) {
    canvasRef.value.width = containerWidth.value;
    canvasRef.value.height = containerHeight.value;
  }
  // Update scrollbar track widths/heights
  nextTick(() => {
    if (panTrackRef.value)
      panTrackDOMWidth.value = panTrackRef.value.offsetWidth;
    if (zoomTrackRef.value) {
      zoomTrackDOMWidth.value = zoomTrackRef.value.offsetWidth;
      zoomTrackDOMHeight.value = zoomTrackRef.value.offsetHeight;
    }
  });
  debouncedRender();
}

// Process audio
async function loadAndProcessAudio() {
  const requestId = ++loadRequestId;
  loadError.value = null;
  try {
    await loadAndProcessAudioImpl();
  } catch (error) {
    if (requestId !== loadRequestId) return;
    loadError.value =
      error instanceof Error ? error.message : 'Audio se nepodařilo načíst.';
    isLoaded.value = false;
  } finally {
    if (requestId === loadRequestId) isLoading.value = false;
  }
}

async function loadAndProcessAudioImpl() {
  isLoading.value = true;
  audioProgress.value = 0;
  spectroProgress.value = 0;
  totalAudioBytes.value = 0;
  receivedAudioBytes.value = 0;
  isLoaded.value = false;
  spliceTimes.value = [];
  cancelSpectrogramGeneration?.();
  cancelIdleTasks();

  const downloadSelections =
    props.downloadOnlySelections && props.selected && props.selected.length > 0;

  const audioCtx = getAudioContext();
  const urls = Array.isArray(props.audioUrls)
    ? props.audioUrls
    : [props.audioUrls];
  const cacheKey = createSpectrogramCacheKey(
    urls,
    props.downloadOnlySelections
  );
  const cached = getSpectrogramCache(cacheKey);

  if (cached?.audioBuffer) {
    audioBuffer.value = cached.audioBuffer;
    audioDuration.value = cached.audioBuffer.duration;
    audioProgress.value = 1;
    await generateSpectrogramDataOffline(cacheKey);
    isLoading.value = false;
    return;
  }

  if (!downloadSelections) {
    await legacyFullDownload(audioCtx, urls, cacheKey);
    return;
  }

  try {
    interface FileMeta {
      url: string;
      header: WavHeaderInfo;
      duration: number;
    }
    const metas: FileMeta[] = [];

    for (const url of urls) {
      const resp = await fetch(url, { headers: { Range: 'bytes=0-511' } });
      if (!resp.ok) throw new Error(`HTTP ${resp.status} probing header`);
      const headerBuf = await resp.arrayBuffer();
      let header: WavHeaderInfo;
      try {
        header = parseWavHeader(headerBuf);
      } catch (e) {
        console.warn('Header parse failed, fallback to full file', url, e);
        await legacyFullDownload(audioCtx, urls, cacheKey);
        return;
      }
      const dur = header.dataSize / bytesPerSecond(header);
      metas.push({ url, header, duration: dur });
    }

    const refFmt = metas[0]?.header;
    if (!refFmt) {
      console.warn('No header found, fallback to full download');
      await legacyFullDownload(audioCtx, urls, cacheKey);
      return;
    }
    for (const m of metas) {
      if (
        m.header.sampleRate !== refFmt.sampleRate ||
        m.header.bitsPerSample !== refFmt.bitsPerSample ||
        m.header.numChannels !== refFmt.numChannels
      ) {
        console.warn('Files differ in format, fallback to full download');
        await legacyFullDownload(audioCtx, urls, cacheKey);
        return;
      }
    }

    const fileStartTimes: number[] = [];
    let cum = 0;
    for (const m of metas) {
      fileStartTimes.push(cum);
      cum += m.duration;
    }

    const blockAlign = (refFmt.numChannels * refFmt.bitsPerSample) / 8;

    if (useFastSelectionDownloadPath.value) {
      interface SelectionPart {
        fileIndex: number;
        byteStart: number;
        byteEndExclusive: number;
        selectionIndex: number;
        sampleCount: number;
      }

      const sortedSelections = [...props.selected]
        .slice()
        .sort((a, b) =>
          a.start === b.start ? a.end - b.end : a.start - b.start
        );

      const totalSamplesPerFile = metas.map((meta) =>
        Math.floor(meta.header.dataSize / blockAlign)
      );

      const selectionParts: SelectionPart[] = [];

      for (
        let selectionIndex = 0;
        selectionIndex < sortedSelections.length;
        selectionIndex++
      ) {
        const sel = sortedSelections[selectionIndex];
        if (!sel) continue;
        const selStart = Math.max(0, sel.start);
        const selEnd = Math.min(cum, sel.end);
        if (selEnd <= selStart) continue;

        for (let fileIndex = 0; fileIndex < metas.length; fileIndex++) {
          const fileStart = fileStartTimes[fileIndex];
          const metaForFile = metas[fileIndex];
          if (fileStart === undefined || !metaForFile) continue;
          const fileEnd = fileStart + metaForFile.duration;
          const ovStart = Math.max(fileStart, selStart);
          const ovEnd = Math.min(fileEnd, selEnd);
          if (ovEnd <= ovStart) continue;

          const relStartSec = ovStart - fileStart;
          const relEndSec = ovEnd - fileStart;
          const totalSamples = totalSamplesPerFile[fileIndex];
          if (totalSamples === undefined) continue;
          const startSample = Math.max(
            0,
            Math.floor(relStartSec * refFmt.sampleRate)
          );
          const endSample = Math.min(
            totalSamples,
            Math.ceil(relEndSec * refFmt.sampleRate)
          );
          if (endSample <= startSample) continue;

          const sampleCount = endSample - startSample;
          const byteStart =
            metaForFile.header.dataOffset + startSample * blockAlign;
          const byteEndExclusive = byteStart + sampleCount * blockAlign;

          selectionParts.push({
            fileIndex,
            byteStart,
            byteEndExclusive,
            selectionIndex,
            sampleCount
          });
        }
      }

      if (!selectionParts.length) {
        throw new Error('No audio data available for the requested selections');
      }

      const selectionSampleCounts = new Array(sortedSelections.length).fill(0);
      const fetchedParts = await Promise.all(
        selectionParts.map(async (part) => {
          const metaForPart = metas[part.fileIndex];
          if (!metaForPart) return null;
          const rangeHeader = `bytes=${part.byteStart}-${part.byteEndExclusive - 1}`;
          const resp = await fetch(metaForPart.url, {
            headers: { Range: rangeHeader }
          });
          if (resp.status !== 206 && resp.status !== 200) {
            throw new Error(`Server did not honor range (${resp.status})`);
          }
          let buf = new Uint8Array(await resp.arrayBuffer());
          if (resp.status === 200) {
            const sliceStart = part.byteStart;
            const sliceEnd = part.byteEndExclusive;
            if (sliceStart >= buf.byteLength) {
              return null;
            }
            buf = buf.subarray(sliceStart, Math.min(sliceEnd, buf.byteLength));
          }
          if (!buf.byteLength) return null;

          const expectedByteLength = part.sampleCount * blockAlign;
          let usableSampleCount = part.sampleCount;
          if (buf.byteLength < expectedByteLength) {
            usableSampleCount = Math.floor(buf.byteLength / blockAlign);
          }
          const usableByteLength = usableSampleCount * blockAlign;
          if (usableSampleCount <= 0 || usableByteLength <= 0) return null;

          if (buf.byteLength !== usableByteLength) {
            buf = buf.subarray(0, usableByteLength);
          }

          return {
            selectionIndex: part.selectionIndex,
            data: buf,
            sampleCount: usableSampleCount
          };
        })
      );

      interface SelectionPayload {
        selectionIndex: number;
        data: Uint8Array;
        sampleCount: number;
      }

      const partPayloads: SelectionPayload[] = [];
      for (const payload of fetchedParts) {
        if (!payload) continue;
        partPayloads.push(payload);
        selectionSampleCounts[payload.selectionIndex] += payload.sampleCount;
      }

      if (!partPayloads.length) {
        throw new Error('No audio data fetched for selections');
      }

      const totalBytes = partPayloads.reduce(
        (sum, payload) => sum + payload.data.byteLength,
        0
      );
      const headerBytes = buildWavHeader(refFmt, totalBytes);
      const combined = new Uint8Array(headerBytes.byteLength + totalBytes);
      combined.set(headerBytes, 0);
      let offset = headerBytes.byteLength;
      for (const payload of partPayloads) {
        combined.set(payload.data, offset);
        offset += payload.data.byteLength;
      }

      const decoded = await audioCtx.decodeAudioData(combined.buffer);
      audioBuffer.value = decoded;
      audioDuration.value = decoded.duration;
      setSpectrogramCache(cacheKey, { audioBuffer: decoded });

      const nonEmptySampleCounts = selectionSampleCounts.filter(
        (count) => count > 0
      );
      const spliceBoundaries: number[] = [];
      if (nonEmptySampleCounts.length > 1) {
        let cumulativeSamples = 0;
        for (let i = 0; i < nonEmptySampleCounts.length - 1; i++) {
          cumulativeSamples += nonEmptySampleCounts[i];
          spliceBoundaries.push(cumulativeSamples / refFmt.sampleRate);
        }
      }
      spliceTimes.value = spliceBoundaries;

      audioProgress.value = 1;
      await generateSpectrogramDataOffline(cacheKey);
      isLoading.value = false;
      return;
    }

    interface Segment {
      idx: number;
      start: number;
      end: number;
      absStart: number;
      absEnd: number;
    }
    const segments: Segment[] = [];

    for (const sel of props.selected) {
      const selStart = Math.max(0, sel.start);
      const selEnd = Math.min(cum, sel.end);
      if (selEnd <= selStart) continue;

      for (let i = 0; i < metas.length; i++) {
        const fileStart = fileStartTimes[i];
        const metaForFile = metas[i];
        if (fileStart === undefined || !metaForFile) continue;
        const fileEnd = fileStart + metaForFile.duration;
        const ovStart = Math.max(fileStart, selStart);
        const ovEnd = Math.min(fileEnd, selEnd);
        if (ovEnd <= ovStart) continue;
        const relStartSec = ovStart - fileStart;
        const relEndSec = ovEnd - fileStart;
        const bps = bytesPerSecond(metaForFile.header);
        let byteStart =
          metaForFile.header.dataOffset + Math.floor(relStartSec * bps);
        let byteEnd =
          metaForFile.header.dataOffset + Math.ceil(relEndSec * bps) - 1;
        byteStart =
          byteStart -
          ((byteStart - metaForFile.header.dataOffset) % blockAlign);
        byteEnd =
          byteEnd -
          ((byteEnd + 1 - metaForFile.header.dataOffset) % blockAlign) -
          1;
        if (byteEnd < byteStart) continue;
        segments.push({
          idx: i,
          start: byteStart,
          end: byteEnd,
          absStart: ovStart,
          absEnd: ovEnd
        });
      }
    }

    if (!segments.length) {
      throw new Error('No byte segments to download for selections');
    }

    segments.sort((a, b) => a.idx - b.idx || a.start - b.start);
    const merged: (Segment & {
      destSampleStart?: number;
      expectedSamples?: number;
    })[] = [];
    for (const seg of segments) {
      const last = merged[merged.length - 1];
      if (last && last.idx === seg.idx && seg.start <= last.end + 1) {
        last.end = Math.max(last.end, seg.end);
      } else {
        merged.push({ ...seg });
      }
    }

    let destSampleCursor = 0;
    const totalSampleCount = joinSelectionSegments.value
      ? merged.reduce(
          (sum, seg) =>
            sum +
            Math.floor((seg.end - seg.start + 1) / Math.max(1, blockAlign)),
          0
        )
      : Math.floor(refFmt.sampleRate * cum);

    let assembledBuffer = audioCtx.createBuffer(
      refFmt.numChannels,
      totalSampleCount,
      refFmt.sampleRate
    );
    const channelViews = Array.from({ length: refFmt.numChannels }, (_, ch) =>
      assembledBuffer.getChannelData(ch)
    );

    await Promise.all(
      merged.map(async (seg) => {
        const rangeHeader = `bytes=${seg.start}-${seg.end}`;
        const metaForSegment = metas[seg.idx];
        if (!metaForSegment) return;
        const resp = await fetch(metaForSegment.url, {
          headers: { Range: rangeHeader }
        });
        if (resp.status !== 206 && resp.status !== 200) {
          throw new Error(`Server did not honor range (${resp.status})`);
        }
        let chunk = new Uint8Array(await resp.arrayBuffer());
        if (resp.status === 200) {
          const sliceStart = seg.start;
          const sliceEnd = seg.end + 1;
          if (sliceStart >= chunk.byteLength) return;
          chunk = chunk.subarray(
            sliceStart,
            Math.min(sliceEnd, chunk.byteLength)
          );
        }
        if (!chunk.byteLength) return;

        const usableByteLength =
          Math.floor(chunk.byteLength / Math.max(1, blockAlign)) * blockAlign;
        if (!usableByteLength) return;
        if (chunk.byteLength !== usableByteLength) {
          chunk = chunk.subarray(0, usableByteLength);
        }

        const destStart = joinSelectionSegments.value
          ? destSampleCursor
          : Math.floor(seg.absStart * refFmt.sampleRate);

        const samplesWritten = writePcmChunkToBuffer(
          channelViews,
          chunk,
          refFmt,
          destStart
        );
        if (joinSelectionSegments.value) {
          destSampleCursor += samplesWritten;
        }
      })
    );

    if (!totalSampleCount) {
      throw new Error('No audio data fetched for selections');
    }

    if (channelViews[0]?.length && totalSampleCount < channelViews[0].length) {
      const trimmedBuffer = audioCtx.createBuffer(
        refFmt.numChannels,
        totalSampleCount,
        refFmt.sampleRate
      );
      for (let ch = 0; ch < refFmt.numChannels; ch++) {
        const sourceChannel = channelViews[ch];
        if (sourceChannel) {
          trimmedBuffer
            .getChannelData(ch)
            .set(sourceChannel.subarray(0, totalSampleCount));
        }
      }
      assembledBuffer = trimmedBuffer;
    }

    audioBuffer.value = assembledBuffer;
    audioDuration.value = assembledBuffer.duration;
    setSpectrogramCache(cacheKey, { audioBuffer: assembledBuffer });

    audioProgress.value = 1;
    await generateSpectrogramDataOffline(cacheKey);
  } catch (err) {
    console.error('Error loading selection audio:', err);
    isLoaded.value = false;
  } finally {
    isLoading.value = false;
  }
}

// Legacy full download logic extracted for reuse
async function legacyFullDownload(
  audioCtx: AudioContext,
  urls: string[],
  cacheKey: string
) {
  if (!urls.length) {
    throw new Error('No audio URLs provided');
  }

  const loadedBuffers = new Map<number, AudioBuffer>();
  let isBuildingCombinedBuffer = false;
  let hasPendingBuildRequest = false;

  const computeContiguousBuffers = () => {
    const contiguous: AudioBuffer[] = [];
    for (let i = 0; i < urls.length; i++) {
      const buf = loadedBuffers.get(i);
      if (!buf) break;
      contiguous.push(buf);
    }
    return contiguous;
  };

  const updateSpliceMarkersForBuffers = (buffers: AudioBuffer[]) => {
    spliceTimes.value = [];
    if (buffers.length <= 1) return;
    let cumulative = 0;
    for (let i = 0; i < buffers.length - 1; i++) {
      cumulative += buffers[i]!.duration;
      spliceTimes.value.push(cumulative);
    }
  };

  const buildCombinedBuffer = async (buffers: AudioBuffer[]) => {
    if (!buffers.length) return;
    const combined =
      buffers.length === 1
        ? buffers[0]!
        : combineAudioBuffers(buffers, audioCtx);
    audioBuffer.value = combined;
    audioDuration.value = combined.duration;
    updateSpliceMarkersForBuffers(buffers);
    if (buffers.length === urls.length) {
      setSpectrogramCache(cacheKey, { audioBuffer: combined });
    }
    await generateSpectrogramDataOffline(cacheKey);
  };

  const processContiguousPrefix = async () => {
    if (isBuildingCombinedBuffer) {
      hasPendingBuildRequest = true;
      return;
    }
    isBuildingCombinedBuffer = true;
    try {
      do {
        hasPendingBuildRequest = false;
        const contiguous = computeContiguousBuffers();
        if (!contiguous.length) break;
        await buildCombinedBuffer(contiguous);
      } while (hasPendingBuildRequest);
    } finally {
      isBuildingCombinedBuffer = false;
    }
  };

  const downloadFile = (url: string, index: number, rebuild = true) =>
    (async () => {
      const arrayBuffer = await fetchArrayBufferWithProgress(url);
      const buffer = await audioCtx.decodeAudioData(arrayBuffer);
      loadedBuffers.set(index, buffer);
      if (totalAudioBytes.value === 0) {
        // fallback fraction by count if total size unknown
        audioProgress.value = loadedBuffers.size / urls.length;
      }
      if (rebuild) await processContiguousPrefix();
    })().catch((err) => {
      console.error(`Failed to download audio file at index ${index}`, err);
      throw err;
    });

  if (urls[0]) await downloadFile(urls[0], 0);

  let nextIndex = 1;
  const worker = async () => {
    while (nextIndex < urls.length) {
      const index = nextIndex++;
      await downloadFile(urls[index]!, index, false);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(3, Math.max(0, urls.length - 1)) }, worker)
  );
  await processContiguousPrefix();
}

async function generateSpectrogramDataOffline(cacheKey: string) {
  if (!audioBuffer.value) return;
  const buf = audioBuffer.value;
  const jobId = ++activeSpectrogramJobId;
  cancelIdleTasks();
  let cancelled = false;
  cancelSpectrogramGeneration = () => {
    cancelled = true;
    cancelIdleTasks();
  };

  const hopSize = Math.max(1, props.sampleSize);
  const hopDuration = hopSize / buf.sampleRate;
  columnDuration.value = hopDuration;
  const totalColumns = Math.max(
    1,
    Math.ceil(buf.duration / Math.max(hopDuration, 1 / buf.sampleRate))
  );

  const cacheEntry = getSpectrogramCache(cacheKey);
  const palette =
    cacheEntry?.palette ?? buildPaletteFromScheme(props.colorScheme);
  if (!cacheEntry?.palette) {
    setSpectrogramCache(cacheKey, { palette });
  }

  const melMap =
    cacheEntry?.melBinToFreqBin ??
    computeMelBinMapping(
      ANALYSER_FFT_SIZE / 2,
      props.minFrequency,
      props.maxFrequency,
      buf.sampleRate
    );
  if (!cacheEntry?.melBinToFreqBin) {
    setSpectrogramCache(cacheKey, { melBinToFreqBin: melMap });
  }
  cacheHeightBins.value = melMap.length;
  totalBins.value = ANALYSER_FFT_SIZE / 2;

  spectrogramData.value = Array.from({ length: totalColumns }, (_, idx) => ({
    time: idx * hopDuration
  }));

  setupTileCanvases(totalColumns, cacheHeightBins.value);
  // renderCoarsePreview(buf, totalColumns, cacheHeightBins.value, palette);

  initializeViewport();

  if (!props.audioElementProp) {
    const actx = getAudioContext();
    liveAnalyser.value = actx.createAnalyser();
    liveAnalyser.value.fftSize = 2048;
    gainNode.value = actx.createGain();
    gainNode.value.connect(actx.destination);
    applyGain(normalizedGain.value);
  }

  isLoaded.value = true;
  await nextTick();
  handleResize();
  renderSpectrogram();

  const offline = new OfflineAudioContext(
    buf.numberOfChannels,
    buf.length,
    buf.sampleRate
  );
  const analyser = offline.createAnalyser();
  analyser.fftSize = ANALYSER_FFT_SIZE;
  analyser.smoothingTimeConstant = 0;
  analyser.minDecibels = -100;
  analyser.maxDecibels = -30;
  totalBins.value = analyser.frequencyBinCount;

  // Insert gain node so current gain affects spectrogram brightness
  const offlineGain = offline.createGain();
  offlineGain.gain.value = normalizedGain.value;

  const proc = offline.createScriptProcessor(
    hopSize,
    buf.numberOfChannels,
    buf.numberOfChannels
  );
  const src = offline.createBufferSource();
  src.buffer = buf;
  // Connect through the gain node before the analyser
  src.connect(offlineGain);
  offlineGain.connect(analyser);
  analyser.connect(proc);
  proc.connect(offline.destination);

  const freqData = new Uint8Array(analyser.frequencyBinCount);
  let producedColumns = 0;
  const pendingColumns: Uint8Array[] = [];

  const flushColumns = () => {
    if (!pendingColumns.length) return;
    const batch = pendingColumns.splice(0);
    const batchStart = producedColumns - batch.length;
    scheduleIdleTask(() => {
      if (cancelled || jobId !== activeSpectrogramJobId) return;
      paintColumnsToTiles(batchStart, batch, palette);
      renderSpectrogram();
    });
  };

  proc.onaudioprocess = () => {
    if (cancelled || jobId !== activeSpectrogramJobId) return;
    analyser.getByteFrequencyData(freqData);
    pendingColumns.push(aggregateToMel(freqData, melMap));
    producedColumns++;
    spectroProgress.value = Math.min(1, producedColumns / totalColumns);
    if (pendingColumns.length >= PROGRESSIVE_FRAME_BATCH) {
      flushColumns();
    }
  };

  src.start(0);
  try {
    await offline.startRendering();
  } catch (err) {
    console.error('Spectrogram render failed', err);
  } finally {
    flushColumns();
    src.disconnect();
    proc.disconnect();
    analyser.disconnect();
    if (!cancelled && jobId === activeSpectrogramJobId) {
      setSpectrogramCache(cacheKey, {
        audioBuffer: buf,
        palette,
        melBinToFreqBin: melMap
      });
      spectroProgress.value = 1;
    }
    cancelSpectrogramGeneration = null;
  }
}

// Render
function renderSpectrogram() {
  if (
    !canvasRef.value ||
    !cacheCanvas.value ||
    !isLoaded.value ||
    !spectrogramData.value.length
  )
    return;
  const ctx = canvasRef.value.getContext('2d');
  if (!ctx) return;
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  const dispH = containerHeight.value - margin.value.top - margin.value.bottom;
  if (dispW <= 0 || dispH <= 0) return;
  const totalCols = spectrogramData.value.length; // Number of columns equals spectrogram data length
  const sIdx = Math.floor(offsetIndex.value);
  const num = Math.floor(windowSize.value);

  ctx.clearRect(0, 0, containerWidth.value, containerHeight.value);
  ctx.imageSmoothingEnabled = false;

  if (sIdx < totalCols && num > 0 && sIdx >= 0) {
    let remaining = Math.min(num, totalCols - sIdx);
    let destX = margin.value.left;
    let srcStart = sIdx;
    while (remaining > 0) {
      const resolved = resolveTileForColumn(srcStart);
      if (!resolved) break;
      const { tile, tileWidth, localX } = resolved;
      const drawCols = Math.min(remaining, tileWidth - localX);

      ctx.drawImage(
        tile,
        localX,
        0,
        drawCols,
        cacheHeightBins.value,
        destX,
        margin.value.top,
        (drawCols / num) * dispW,
        dispH
      );

      remaining -= drawCols;
      srcStart += drawCols;
      const destW = (drawCols / num) * dispW;
      destX += destW;
    }
  }

  // const startElement = spectrogramData.value[sIdx];
  // const endElement =
  //   spectrogramData.value[
  //     Math.min(sIdx + num - 1, totalCols - 1)
  //   ];
  // if (startElement && endElement) {
  //   drawAxes(startElement.time, endElement.time);
  // }

  updateProgressLinePosition();
}

function drawAxes(v0: number, v1: number) {
  if (!canvasRef.value) return;
  const ctx = canvasRef.value.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.strokeStyle = '#000';
  ctx.fillStyle = '#000';
  ctx.lineWidth = 1;
  ctx.font = '10px Arial';
  const x0 = margin.value.left,
    x1Val = containerWidth.value - margin.value.right;
  const yAxis = containerHeight.value - margin.value.bottom;
  ctx.beginPath();
  ctx.moveTo(x0, yAxis);
  ctx.lineTo(x1Val, yAxis);
  ctx.stroke();
  const steps = 5,
    span = v1 - v0;
  if (span > 0) {
    for (let i = 0; i <= steps; i++) {
      const f = i / steps,
        x = x0 + f * (x1Val - x0),
        t = v0 + span * f;
      ctx.beginPath();
      ctx.moveTo(x, yAxis);
      ctx.lineTo(x, yAxis + 4);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(`${t.toFixed(1)}s`, x, yAxis + 14);
      if (i > 0 && i < steps) {
        ctx.beginPath();
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 0.5;
        ctx.moveTo(x, margin.value.top);
        ctx.lineTo(x, yAxis);
        ctx.stroke();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
      }
    }
  }
  const y0Val = margin.value.top,
    y1Val = containerHeight.value - margin.value.bottom,
    xAxisVal = margin.value.left;
  ctx.beginPath();
  ctx.moveTo(xAxisVal, y0Val);
  ctx.lineTo(xAxisVal, y1Val);
  ctx.stroke();
  // Position ticks using the MEL scale so spacing follows perceived pitch
  const melMin = hzToMel(props.minFrequency);
  const melMax = hzToMel(props.maxFrequency);
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    // frequency for this tick (linear label), but position is determined by mel mapping
    const freq =
      props.minFrequency + (props.maxFrequency - props.minFrequency) * f;
    const melF = hzToMel(freq);
    const frac = (melF - melMin) / (melMax - melMin) || 0;
    const y = y1Val - frac * (y1Val - y0Val);
    const lbl = freq / 1000;
    ctx.beginPath();
    ctx.moveTo(xAxisVal, y);
    ctx.lineTo(xAxisVal - 4, y);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${lbl.toFixed(lbl > 0 ? 1 : 0)}k`, xAxisVal - 6, y);
    if (i > 0 && i < steps) {
      ctx.beginPath();
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 0.5;
      ctx.moveTo(xAxisVal, y);
      ctx.lineTo(containerWidth.value - margin.value.right, y);
      ctx.stroke();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
    }
  }

  // Draw Splice Markers
  if (spliceTimes.value.length > 0 && span > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'; // Color for splice markers
    const markerHeight = 6;
    const markerBaseWidth = 8;
    const tipY = margin.value.top; // Tip points down to the top of spectrogram content
    const baseY = tipY - markerHeight; // Base is above the tip, in the margin area

    for (const spliceTime of spliceTimes.value) {
      if (spliceTime > v0 && spliceTime < v1) {
        // Check if spliceTime is within current view
        const x = x0 + ((spliceTime - v0) / span) * (x1Val - x0);

        ctx.beginPath();
        ctx.moveTo(x, tipY); // Tip of the triangle (points down)
        ctx.lineTo(x - markerBaseWidth / 2, baseY); // Top-left of base
        ctx.lineTo(x + markerBaseWidth / 2, baseY); // Top-right of base
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  ctx.restore();
}
void drawAxes;

// Playback
function getAudioContext() {
  internalAudioContext.value ??= new AudioContext();
  return internalAudioContext.value;
}

function applyGain(gain: number) {
  if (gainNode?.value) {
    try {
      const ctx = gainNode.value.context;
      gainNode.value.gain.setValueAtTime(gain, ctx.currentTime);
    } catch {
      gainNode.value.gain.value = gain;
    }
  }
  if (props.audioElementProp) {
    props.audioElementProp.volume = clamp(gain, 0, 1);
  }
}

function getPlaybackRange(): { start: number; end: number } {
  let start = 0;
  let end = audioDuration.value;

  if (playInSelectionOnly.value && currentActiveSelectionRange.value) {
    const bounds = getRangeEffectiveBounds(currentActiveSelectionRange.value);
    start = bounds.start;
    end = bounds.end;
  } else if (
    playInViewportOnly.value &&
    spectrogramData.value.length > 0 &&
    windowSize.value > 0
  ) {
    const sIdx = Math.floor(offsetIndex.value);
    const num = Math.floor(windowSize.value);
    // Ensure eIdx is within bounds of spectrogramData
    const eIdx = Math.min(sIdx + num - 1, spectrogramData.value.length - 1);

    if (sIdx < spectrogramData.value.length && eIdx >= 0 && sIdx <= eIdx) {
      start = spectrogramData.value[sIdx]?.time ?? 0;
      // If eIdx is valid, use its time. Otherwise, if it's beyond the last data point but still within a conceptual full duration, use audioDuration.
      end = spectrogramData.value[eIdx]?.time ?? audioDuration.value;

      // If start and end are the same (e.g. very zoomed in or at the very end)
      // and it's not the absolute end of audio, try to get a minimal duration.
      if (end <= start) {
        if (eIdx + 1 < spectrogramData.value.length) {
          end = spectrogramData.value[eIdx + 1]?.time ?? audioDuration.value;
        } else {
          end = audioDuration.value; // Fallback to full duration if at the very end
        }
      }
    }
  }
  // Ensure start is not greater than end, and both are within audioDuration
  const finalStart = Math.max(0, Math.min(start, audioDuration.value));
  const finalEnd = Math.max(finalStart, Math.min(end, audioDuration.value)); // end must be >= start

  return { start: finalStart, end: finalEnd };
}

function playAudio() {
  if (props.audioElementProp) {
    const el = props.audioElementProp;
    const { start: playbackStart, end: playbackEnd } = getPlaybackRange();
    let effectiveCurrentTime = el.currentTime;

    const isSegmentActive =
      playInViewportOnly.value ||
      (playInSelectionOnly.value && currentActiveSelectionRange.value);

    if (isSegmentActive) {
      if (
        effectiveCurrentTime < playbackStart ||
        effectiveCurrentTime >= playbackEnd
      ) {
        effectiveCurrentTime = playbackStart;
      }
    }
    el.currentTime = effectiveCurrentTime;
    el.loop = false; // Manual loop for segments in onTime listener

    el.play().catch(console.error);
    // isPlaying, isPaused are handled by event listeners
    return;
  }

  if (
    !internalAudioContext.value ||
    !audioBuffer.value ||
    isPlaying.value ||
    !liveAnalyser.value ||
    !gainNode.value
  )
    return;
  if (internalAudioContext.value.state === 'suspended')
    internalAudioContext.value.resume();

  if (audioSourceNode.value) {
    audioSourceNode.value.onended = null;
    try {
      audioSourceNode.value.stop();
    } catch (e) {}
    audioSourceNode.value.disconnect();
  }

  const src = internalAudioContext.value.createBufferSource();
  src.buffer = audioBuffer.value;
  src.connect(liveAnalyser.value);
  liveAnalyser.value.connect(gainNode.value);

  const { start: playbackStart, end: playbackEnd } = getPlaybackRange();
  let effectiveCurrentTime = currentTime.value;
  const isSegmentActive =
    playInViewportOnly.value ||
    (playInSelectionOnly.value && currentActiveSelectionRange.value);

  if (isSegmentActive) {
    if (
      effectiveCurrentTime < playbackStart ||
      effectiveCurrentTime >= playbackEnd
    ) {
      effectiveCurrentTime = playbackStart;
    }
  }
  currentTime.value = effectiveCurrentTime; // Update reactive currentTime

  startTime.value =
    internalAudioContext.value.currentTime - effectiveCurrentTime;

  let playDuration = undefined;
  if (!loopPlayback.value && isSegmentActive) {
    playDuration = playbackEnd - effectiveCurrentTime;
    if (playDuration <= 0) {
      // If duration is zero or negative, don't play.
      isPlaying.value = false;
      isPaused.value = true; // Consider it paused at the start of segment
      updateProgressLinePosition();
      return;
    }
  } else if (!loopPlayback.value && !isSegmentActive) {
    // Playing full audio, not looping
    playDuration = audioDuration.value - effectiveCurrentTime;
    if (playDuration <= 0) {
      isPlaying.value = false;
      isPaused.value = true;
      updateProgressLinePosition();
      return;
    }
  }
  // If loopPlayback is true, duration is implicitly handled by loopEnd or plays indefinitely if loopEnd is past buffer.

  src.start(0, effectiveCurrentTime, playDuration);

  if (loopPlayback.value) {
    src.loop = true;
    src.loopStart = isSegmentActive ? playbackStart : 0;
    src.loopEnd = isSegmentActive ? playbackEnd : audioDuration.value;
  }

  src.onended = () => {
    if (audioSourceNode.value === src && isPlaying.value) {
      // Check if it's the current source and was supposed to be playing
      // isPlaying will be set by stopAudio
      if (!loopPlayback.value) {
        // Only if not looping, as loop shouldn't 'end' this way via onended
        const { end: currentSegmentEnd } = getPlaybackRange();
        const effectivePlaybackEnd =
          playInViewportOnly.value ||
          (playInSelectionOnly.value && currentActiveSelectionRange.value)
            ? currentSegmentEnd
            : audioDuration.value;

        // Check if currentTime is at or beyond the effective end.
        // Add a small tolerance for floating point comparisons.
        if (currentTime.value >= effectivePlaybackEnd - 0.05) {
          stopAudio(); // stopAudio handles resetting to the correct start point and state
        }
        // If it ended for other reasons (e.g. duration ran out but not at the very end of segment due to precision)
        // stopAudio will still correctly reset it.
      }
      // If looping, onended should not fire unless explicitly stopped.
    }
  };
  audioSourceNode.value = src;
  isPlaying.value = true;
  isPaused.value = false;
  requestAnimationFrame(updateLoop);
}

function pauseAudio() {
  if (props.audioElementProp) {
    props.audioElementProp.pause();
    // isPlaying, isPaused are handled by event listeners
    return;
  }
  if (!internalAudioContext.value || !isPlaying.value) return;
  if (audioSourceNode.value) {
    audioSourceNode.value.onended = null;
    try {
      audioSourceNode.value.stop();
    } catch (e) {}
  }
  isPlaying.value = false;
  isPaused.value = true;
  updateProgressLinePosition();
}

function stopAudio() {
  if (props.audioElementProp) {
    const el = props.audioElementProp;
    el.pause(); // Triggers onpause listener

    const { start: playbackStart } = getPlaybackRange();
    const isSegmentActive =
      playInViewportOnly.value ||
      (playInSelectionOnly.value && currentActiveSelectionRange.value);

    if (isSegmentActive) {
      el.currentTime = playbackStart;
    } else {
      el.currentTime = 0;
    }
    // State (isPlaying, isPaused, currentTime) is updated via event listeners from el.
    return;
  }

  if (audioSourceNode.value) {
    audioSourceNode.value.onended = null; // Important to prevent onended logic from firing due to stop()
    try {
      audioSourceNode.value.stop();
    } catch (e) {}
    audioSourceNode.value.disconnect();
    audioSourceNode.value = null;
  }
  isPlaying.value = false;
  isPaused.value = false;

  const { start: playbackStart } = getPlaybackRange();
  const isSegmentActive =
    playInViewportOnly.value ||
    (playInSelectionOnly.value && currentActiveSelectionRange.value);

  if (isSegmentActive) {
    currentTime.value = playbackStart;
  } else {
    currentTime.value = 0;
  }
  updateProgressLinePosition();
}

function seek(t: number) {
  const nt = clamp(t, 0, audioDuration.value);
  const wasPlaying = isPlaying.value;

  // If "playInSelectionOnly" is on and seek moves outside the selection, turn it off.
  if (playInSelectionOnly.value && currentActiveSelectionRange.value) {
    const bounds = getRangeEffectiveBounds(currentActiveSelectionRange.value);
    if (nt < bounds.start || nt >= bounds.end) {
      playInSelectionOnly.value = false;
    }
  }
  // If "playInViewportOnly" is on and seek moves outside viewport, don't turn it off,
  // but playAudio will adjust currentTime to viewport start if play is hit.

  currentTime.value = nt;

  if (props.audioElementProp) {
    props.audioElementProp.currentTime = nt;
    updateProgressLinePosition();
  } else {
    if (audioSourceNode.value) {
      audioSourceNode.value.onended = null;
      try {
        audioSourceNode.value.stop();
      } catch (e) {}
      audioSourceNode.value.disconnect();
      audioSourceNode.value = null;
    }
    isPlaying.value = false;
    isPaused.value = !(nt === 0 || nt >= audioDuration.value - 0.01);
    updateProgressLinePosition();
    if (wasPlaying) playAudio();
  }
}

function updateProgressLinePosition() {
  if (
    !isLoaded.value ||
    !spectrogramData.value.length ||
    !progressLineRef.value ||
    !canvasRef.value
  ) {
    if (progressLineRef.value && margin.value)
      progressLineRef.value.style.left = `${margin.value.left}px`;
    return;
  }
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0) {
    progressLineRef.value.style.left = `${margin.value.left}px`;
    return;
  }
  const sIdx = Math.floor(offsetIndex.value);
  const win = Math.floor(windowSize.value);
  if (sIdx < 0 || sIdx >= spectrogramData.value.length || win <= 0) {
    progressLineRef.value.style.left = `${margin.value.left}px`;
    return;
  }
  const startElement = spectrogramData.value[sIdx];
  const endElement =
    spectrogramData.value[
      Math.min(sIdx + win - 1, spectrogramData.value.length - 1)
    ];

  if (!startElement || !endElement) {
    // This case should ideally not be hit if prior checks are correct and array is not empty
    if (progressLineRef.value)
      progressLineRef.value.style.left = `${margin.value.left}px`;
    return;
  }
  const vs = startElement.time;
  const ve = endElement.time;

  let xPos: number;
  if (currentTime.value <= vs) xPos = margin.value.left;
  else if (currentTime.value >= ve) xPos = margin.value.left + dispW;
  else {
    const viewDuration = ve - vs;
    if (viewDuration > 0) {
      const frac = (currentTime.value - vs) / viewDuration;
      xPos = margin.value.left + frac * dispW;
    } else {
      xPos = margin.value.left;
    }
  }
  xPos = clamp(
    xPos,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
  progressLineRef.value.style.left = `${xPos}px`;
}

function updateLoop() {
  if (!isPlaying.value || !internalAudioContext.value || !audioSourceNode.value)
    return;

  let newCalculatedTime =
    internalAudioContext.value.currentTime - startTime.value;

  if (loopPlayback.value && audioSourceNode.value.loop) {
    const loopStart = audioSourceNode.value.loopStart;
    const loopEnd = audioSourceNode.value.loopEnd;
    const loopDuration = loopEnd - loopStart;

    if (loopDuration > 0) {
      // Only apply loop logic if the current linear time is at or beyond the loop start point.
      if (newCalculatedTime >= loopStart) {
        const timeSinceLoopStart = newCalculatedTime - loopStart;
        const wrappedTimeInLoop = timeSinceLoopStart % loopDuration;
        newCalculatedTime = loopStart + wrappedTimeInLoop;
      }
      // If newCalculatedTime < loopStart, it means the playhead is before the loop segment begins (or was set there).
      // The linear time is correct in this case until it enters the loop segment.
    }
  }

  // Clamp to overall audio duration as a safeguard, though loop logic should keep it within its bounds.
  currentTime.value = clamp(newCalculatedTime, 0, audioDuration.value);

  if (autoScroll.value) autoScrollView();
  updateProgressLinePosition();
  requestAnimationFrame(updateLoop);
}

function onSpectrogramMouseMove(e: MouseEvent) {
  if (!canvasRef.value || !isLoaded.value) return;
  const rect = canvasRef.value.getBoundingClientRect();
  hoverLineX.value = clamp(
    e.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
}

function onSpectrogramMouseEnter() {
  if (!props.readonly) {
    showHoverLine.value = true;
  }
  // Always show pan/zoom controls on hover, even if noControls is true
  showControls.value = true;
}

function onSpectrogramMouseLeave() {
  showHoverLine.value = false;
  showControls.value = false;
}

function onCanvasMouseDown(e: MouseEvent) {
  if (e.button !== 0) return; // Only handle left-clicks here
  const cls = (e.target as HTMLElement).classList;
  if (cls.contains('progress-line') || cls.contains('range-handle')) return;

  mousedownX = e.clientX;
  mousedownTime = Date.now();

  if (isSpacebarPressed.value) {
    // Spacebar pan initiated by left-click + space
    isSpacePanningActive.value = true;
    isPanning.value = false;
    isSelecting.value = false;
    panStartX = e.clientX;
    panStartOffset = offsetIndex.value;
    document.addEventListener('mousemove', generalPanMoveHandler);
    document.addEventListener('mouseup', onSpacePanEndHandler, { once: true });
    return;
  }
  // Left-click pan when zoomed (no spacebar)
  if (zoomLevel.value > 1) {
    isPanning.value = true;
    isSpacePanningActive.value = false;
    panStartX = e.clientX;
    panStartOffset = offsetIndex.value;
    document.addEventListener('mousemove', generalPanMoveHandler);
    document.addEventListener('mouseup', onRegularPanEndHandler, {
      once: true
    });
  }
  // If not spacebar panning and not zoomed-in panning, left click might start selection via onRangeSelectStart
  // or be a zoom click via onCanvasClick.
}

function onCanvasClick(e: MouseEvent) {
  if (e.button !== 0) return;
  if (
    isSpacePanningActive.value ||
    isPanning.value ||
    isDraggingProgress.value ||
    draggingRangeId.value !== null ||
    isSelecting.value ||
    isMiddleClickPanning.value
  )
    return; // Added isMiddleClickPanning
  const isSimpleClick =
    Date.now() - mousedownTime < CLICK_THRESHOLD_MS &&
    Math.abs(e.clientX - mousedownX) < CLICK_THRESHOLD_PX;
  if (isSimpleClick && zoomLevel.value === MIN_ZOOM_LEVEL) {
    // Changed from DEFAULT_BASE_ZOOM
    onZoomClick(e);
  }
}

// PROGRESS DRAG
function onProgressDragStart(e: MouseEvent) {
  if (!isLoaded.value || e.button !== 0) return;
  isDraggingProgress.value = true;
  document.body.style.cursor = 'col-resize';
  document.addEventListener('mousemove', onProgressDragMove);
  document.addEventListener('mouseup', onProgressDragEndHandler, {
    once: true
  });
}
function onProgressDragMove(e: MouseEvent) {
  if (!isDraggingProgress.value || !canvasRef.value || !progressLineRef.value)
    return;
  const rect = canvasRef.value.getBoundingClientRect();
  const x = clamp(
    e.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
  progressLineRef.value.style.left = `${x}px`;
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0) return;
  const f = clamp((x - margin.value.left) / dispW, 0, 1);
  const sIdx = Math.floor(offsetIndex.value);
  const win = Math.floor(windowSize.value);
  const eIdx = Math.min(sIdx + win, spectrogramData.value.length);
  if (sIdx < eIdx && sIdx >= 0 && sIdx < spectrogramData.value.length) {
    const startElement = spectrogramData.value[sIdx];
    const endElement = spectrogramData.value[Math.max(sIdx, eIdx - 1)];
    if (startElement && endElement) {
      const vs = startElement.time;
      const ve = endElement.time;
      const dur = ve - vs;
      if (dur > 0)
        currentTime.value = clamp(vs + f * dur, 0, audioDuration.value);
    }
  }
}
function onProgressDragEndHandler(e: MouseEvent) {
  document.removeEventListener('mousemove', onProgressDragMove);
  document.body.style.cursor = 'default';
  if (!isDraggingProgress.value) return;
  isDraggingProgress.value = false;
  if (canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect();
    const x = clamp(
      e.clientX - rect.left,
      margin.value.left,
      containerWidth.value - margin.value.right
    );
    const dispW = containerWidth.value - margin.value.left - margin.value.right;
    if (dispW > 0) {
      const f = clamp((x - margin.value.left) / dispW, 0, 1);
      const sIdx = Math.floor(offsetIndex.value);
      const win = Math.floor(windowSize.value);
      const eIdx = Math.min(sIdx + win, spectrogramData.value.length);
      if (sIdx < eIdx && sIdx >= 0 && sIdx < spectrogramData.value.length) {
        const startElement = spectrogramData.value[sIdx];
        const endElement = spectrogramData.value[Math.max(sIdx, eIdx - 1)];
        if (startElement && endElement) {
          const vs = startElement.time;
          const ve = endElement.time;
          const dur = ve - vs;
          if (dur > 0) seek(vs + f * dur);
          else if (audioDuration.value > 0) seek(f * audioDuration.value);
        }
      }
    }
  }
}

// Touch handlers for range selection and panning
function onRangeSelectTouchStart(e: TouchEvent) {
  if (!isLoaded.value || !canvasRef.value) return;

  const touch = e.touches[0];
  if (!touch) return;

  const tgt = e.target as HTMLElement;
  if (
    tgt.classList.contains('range-handle') ||
    tgt.classList.contains('progress-line')
  ) {
    return;
  }

  mousedownX = touch.clientX;
  mousedownTime = Date.now();

  // On mobile, always enable panning by touch
  if (props.readonly || zoomLevel.value > MIN_ZOOM_LEVEL) {
    isPanning.value = true;
    panStartX = touch.clientX;
    panStartOffset = offsetIndex.value;
    document.addEventListener('touchmove', generalPanTouchMoveHandler, {
      passive: false
    });
    document.addEventListener('touchend', onRegularPanTouchEndHandler, {
      once: true
    });
    document.addEventListener('touchcancel', onRegularPanTouchEndHandler, {
      once: true
    });
    return;
  }

  // If not readonly, start selection
  if (!props.readonly) {
    const rect = canvasRef.value.getBoundingClientRect();
    selectStartXPx.value = clamp(
      touch.clientX - rect.left,
      margin.value.left,
      containerWidth.value - margin.value.right
    );
    selectCurrentXPx.value = selectStartXPx.value;
    selectionInputSource.value = 'touch';
    isSelecting.value = true;
    document.addEventListener('touchmove', onRangeSelectTouchMoveHandler, {
      passive: false
    });
    document.addEventListener('touchend', onRangeSelectTouchEndHandler, {
      once: true
    });
    document.addEventListener('touchcancel', onRangeSelectTouchEndHandler, {
      once: true
    });
  }
}

function onRangeSelectTouchMoveHandler(e: TouchEvent) {
  e.preventDefault();
  if (!isSelecting.value || !canvasRef.value) return;
  const touch = e.touches[0];
  if (!touch) return;
  const rect = canvasRef.value.getBoundingClientRect();
  selectCurrentXPx.value = clamp(
    touch.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
}

function onRangeSelectTouchEndHandler(_e: TouchEvent) {
  document.removeEventListener('touchmove', onRangeSelectTouchMoveHandler);

  const wasSelectionProcessActive = isSelecting.value;
  isSelecting.value = false;

  const touchEndTime = Date.now();
  const timeDiff = touchEndTime - mousedownTime;
  const touch = _e.changedTouches[0];
  if (!touch) return;

  const distDiff = Math.abs(touch.clientX - mousedownX);
  const isClick =
    timeDiff < CLICK_THRESHOLD_MS && distDiff < CLICK_THRESHOLD_PX;

  if (wasSelectionProcessActive && !props.readonly) {
    if (
      createRangeFromCurrentSelection('touch', {
        x: touch.clientX,
        y: touch.clientY
      })
    ) {
      return;
    }
  }

  // Fallback to click-to-seek
  if (isClick && canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect();
    const clickX = clamp(
      mousedownX - rect.left,
      margin.value.left,
      containerWidth.value - margin.value.right
    );
    const dispW = containerWidth.value - margin.value.left - margin.value.right;
    if (dispW > 0 && spectrogramData.value.length > 0) {
      const f = clamp((clickX - margin.value.left) / dispW, 0, 1);
      const sIdx = Math.floor(offsetIndex.value);
      const win = Math.floor(windowSize.value);
      const eIdx = Math.min(sIdx + win, spectrogramData.value.length);
      if (sIdx < eIdx && sIdx >= 0 && sIdx < spectrogramData.value.length) {
        const startElement = spectrogramData.value[sIdx];
        const endElement =
          spectrogramData.value[
            Math.min(eIdx - 1, spectrogramData.value.length - 1)
          ];
        if (startElement && endElement) {
          const vs = startElement.time;
          const ve = endElement.time;
          const dur = ve - vs;
          if (dur > 0) seek(vs + f * dur);
          else if (audioDuration.value > 0) seek(f * audioDuration.value);
        }
      }
    }
  }
}

function generalPanTouchMoveHandler(e: TouchEvent) {
  e.preventDefault();
  if (!isPanning.value) return;
  const touch = e.touches[0];
  if (!touch) return;
  const dx = touch.clientX - panStartX;
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0 || windowSize.value <= 0 || spectrogramData.value.length === 0)
    return;
  const colsPerPx = windowSize.value / dispW;
  const targetOffset = panStartOffset - dx * colsPerPx;
  offsetIndex.value = clamp(
    targetOffset,
    0,
    spectrogramData.value.length - windowSize.value
  );
  renderSpectrogram();
}

function onRegularPanTouchEndHandler() {
  document.removeEventListener('touchmove', generalPanTouchMoveHandler);
  isPanning.value = false;
}

// RANGE SELECT
function onRangeSelectStart(e: MouseEvent) {
  if (!isLoaded.value || !canvasRef.value) return; // Basic checks

  // Middle mouse button for panning
  if (e.button === 1) {
    isMiddleClickPanning.value = true;
    isPanning.value = false; // Ensure other pan/select modes are off
    isSpacePanningActive.value = false;
    isSelecting.value = false;

    panStartX = e.clientX;
    panStartOffset = offsetIndex.value;
    document.addEventListener('mousemove', generalPanMoveHandler);
    document.addEventListener('mouseup', onMiddleClickPanEndHandler, {
      once: true
    });
    return; // Middle click handled
  }

  const isSecondarySelection = e.button === 2 && props.secondaryButtonSelection;
  if (e.button !== 0 && !isSecondarySelection) return;
  if (isSecondarySelection) e.preventDefault();

  // Set mousedown time and position for potential click detection in onRangeSelectEndHandler
  // This needs to be done before any early returns for left-clicks that should lead to onRangeSelectEndHandler.
  mousedownX = e.clientX;
  mousedownTime = Date.now();
  selectionInputSource.value = isSecondarySelection ? 'secondary' : 'primary';

  const tgt = e.target as HTMLElement;
  if (
    tgt.classList.contains('range-handle') ||
    tgt.classList.contains('progress-line')
  ) {
    // These elements have their own mousedown handlers.
    // Do not proceed with selection or click-to-seek via this path.
    return;
  }

  // If spacebar is pressed, initiate space panning. This takes precedence over selection/click.
  if (isSpacebarPressed.value) {
    isSpacePanningActive.value = true;
    isPanning.value = false;
    isSelecting.value = false; // Ensure selection is off
    panStartX = e.clientX;
    panStartOffset = offsetIndex.value;
    document.addEventListener('mousemove', generalPanMoveHandler);
    document.addEventListener('mouseup', onSpacePanEndHandler, { once: true });
    return;
  }

  // If readonly, treat left-drag as immediate panning (no selection allowed).
  if (props.readonly) {
    isSelecting.value = false;
    isPanning.value = true;
    isSpacePanningActive.value = false;
    panStartX = e.clientX;
    panStartOffset = offsetIndex.value;
    document.addEventListener('mousemove', generalPanMoveHandler);
    document.addEventListener('mouseup', onRegularPanEndHandler, {
      once: true
    });
    document.addEventListener('mouseup', onRangeSelectEndHandler, {
      once: true
    });
    return; // Skip selection logic entirely in readonly mode
  }

  // If not readonly and not spacebar panning, and not on a specific handle, proceed to start selection.
  // This is where nextRangeColor was, but it's moved to range creation.
  const rect = canvasRef.value.getBoundingClientRect();
  selectStartXPx.value = clamp(
    e.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
  selectCurrentXPx.value = selectStartXPx.value;
  isSelecting.value = true; // Mark that selection process has started
  document.addEventListener('mousemove', onRangeSelectMoveHandler);
  document.addEventListener('mouseup', onRangeSelectEndHandler, { once: true });
}

function onRangeSelectMoveHandler(e: MouseEvent) {
  if (!isSelecting.value || !canvasRef.value) return;
  const rect = canvasRef.value.getBoundingClientRect();
  selectCurrentXPx.value = clamp(
    e.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
}

function onRangeSelectEndHandler(e: MouseEvent) {
  // Always remove the mousemove listener if it could have been added.
  // It's safe because removeEventListener on a non-added listener is a no-op.
  document.removeEventListener('mousemove', onRangeSelectMoveHandler);

  const wasSelectionProcessActive = isSelecting.value; // Check if selection was initiated
  isSelecting.value = false; // Always reset selection state on mouseup

  const isClick =
    Date.now() - mousedownTime < CLICK_THRESHOLD_MS &&
    Math.abs(e.clientX - mousedownX) < CLICK_THRESHOLD_PX;

  // Handle range creation if a selection process was active, not readonly, and it's a drag.
  if (wasSelectionProcessActive && !props.readonly) {
    if (
      createRangeFromCurrentSelection(selectionInputSource.value, {
        x: e.clientX,
        y: e.clientY
      })
    ) {
      return; // Range created, so don't fall through to click-to-seek
    }
  }

  // Fallback to click-to-seek if it was a simple click.
  // This will now execute in readonly mode if it's a click,
  // or in non-readonly mode if the "selection" was too small (i.e., a click).
  if (
    isClick &&
    selectionInputSource.value !== 'secondary' &&
    !isSpacePanningActive.value && // Ensure not part of a space pan
    !isSpacebarPressed.value && // Redundant if isSpacePanningActive is true, but safe
    canvasRef.value
    // No !props.readonly check here, allowing seek in readonly mode
  ) {
    const rect = canvasRef.value.getBoundingClientRect();
    const clickX = clamp(
      mousedownX - rect.left, // Use mousedownX for the click position
      margin.value.left,
      containerWidth.value - margin.value.right
    );
    const dispW = containerWidth.value - margin.value.left - margin.value.right;
    if (dispW > 0 && spectrogramData.value.length > 0) {
      const f = clamp((clickX - margin.value.left) / dispW, 0, 1);
      const sIdx = Math.floor(offsetIndex.value);
      const win = Math.floor(windowSize.value);
      const eIdx = Math.min(sIdx + win, spectrogramData.value.length);
      if (sIdx < eIdx && sIdx >= 0 && sIdx < spectrogramData.value.length) {
        const startElement = spectrogramData.value[sIdx];
        const endElement =
          spectrogramData.value[
            Math.min(eIdx - 1, spectrogramData.value.length - 1)
          ];
        if (startElement && endElement) {
          const vs = startElement.time;
          const ve = endElement.time;
          const dur = ve - vs;
          if (dur > 0) seek(vs + f * dur);
          else if (audioDuration.value > 0) seek(f * audioDuration.value); // Fallback for zero duration view
        }
      }
    }
  }
}

function onEmptySpectrogramContextMenu(event: MouseEvent) {
  if (props.secondaryButtonSelection) event.preventDefault();
}

// HANDLE DRAG
function onHandleMouseDown(id: Numeric, handle: 'start' | 'end') {
  if (props.readonly) return; // Prevent dragging in readonly mode
  draggingRangeId.value = id;
  draggingHandle.value = handle;
  document.body.style.cursor = 'col-resize';
  document.addEventListener('mousemove', onHandleMouseMoveHandler);
  document.addEventListener('mouseup', onHandleMouseUpHandler, { once: true });
}

function onHandleTouchStart(
  id: Numeric,
  handle: 'start' | 'end',
  _e: TouchEvent
) {
  if (props.readonly) return;
  draggingRangeId.value = id;
  draggingHandle.value = handle;
  document.addEventListener('touchmove', onHandleTouchMoveHandler, {
    passive: false
  });
  document.addEventListener('touchend', onHandleTouchEndHandler, {
    once: true
  });
  document.addEventListener('touchcancel', onHandleTouchEndHandler, {
    once: true
  });
}

function onHandleTouchMoveHandler(e: TouchEvent) {
  e.preventDefault();
  if (draggingRangeId.value === null || !canvasRef.value) return;
  const touch = e.touches[0];
  if (!touch) return;

  const r_item = ranges.value.find((r) => r.id === draggingRangeId.value);
  if (!r_item) return;

  const rect = canvasRef.value.getBoundingClientRect();
  const x = clamp(
    touch.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0) return;

  const f = clamp((x - margin.value.left) / dispW, 0, 1);
  const sIdx = Math.floor(offsetIndex.value);
  const win = Math.floor(windowSize.value);
  const eIdx = Math.min(sIdx + win, spectrogramData.value.length);

  if (sIdx < eIdx && sIdx >= 0 && sIdx < spectrogramData.value.length) {
    const startElement = spectrogramData.value[sIdx];
    const endElement = spectrogramData.value[Math.max(sIdx, eIdx - 1)];

    if (startElement && endElement) {
      const vs = startElement.time;
      const ve = endElement.time;
      const dur = ve - vs;

      if (dur > 0) {
        const nt = clamp(vs + f * dur, 0, audioDuration.value);

        if (draggingHandle.value === 'start') {
          if (nt > r_item.end) {
            const originalEnd = r_item.end;
            r_item.end = nt;
            r_item.start = originalEnd;
            draggingHandle.value = 'end';
          } else {
            r_item.start = nt;
          }
        } else if (draggingHandle.value === 'end') {
          if (nt < r_item.start) {
            const originalStart = r_item.start;
            r_item.start = nt;
            r_item.end = originalStart;
            draggingHandle.value = 'start';
          } else {
            r_item.end = nt;
          }
        }
      }
    }
  }
}

function onHandleTouchEndHandler() {
  document.removeEventListener('touchmove', onHandleTouchMoveHandler);
  draggingRangeId.value = null;
  draggingHandle.value = null;
}
function onHandleMouseMoveHandler(e: MouseEvent) {
  if (draggingRangeId.value === null || !canvasRef.value) return;
  const r_item = ranges.value.find((r) => r.id === draggingRangeId.value);
  if (!r_item) return;

  const rect = canvasRef.value.getBoundingClientRect();
  const x = clamp(
    e.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0) return;

  const f = clamp((x - margin.value.left) / dispW, 0, 1);
  const sIdx = Math.floor(offsetIndex.value);
  const win = Math.floor(windowSize.value);
  const eIdx = Math.min(sIdx + win, spectrogramData.value.length);

  if (sIdx < eIdx && sIdx >= 0 && sIdx < spectrogramData.value.length) {
    const startElement = spectrogramData.value[sIdx];
    const endElement = spectrogramData.value[Math.max(sIdx, eIdx - 1)];

    if (startElement && endElement) {
      // Check if elements are defined
      const vs = startElement.time;
      const ve = endElement.time;
      const dur = ve - vs;

      if (dur > 0) {
        const nt = clamp(vs + f * dur, 0, audioDuration.value);

        if (draggingHandle.value === 'start') {
          if (nt > r_item.end) {
            const originalEnd = r_item.end;
            r_item.end = nt;
            r_item.start = originalEnd;
            draggingHandle.value = 'end';
          } else {
            r_item.start = nt;
          }
        } else if (draggingHandle.value === 'end') {
          if (nt < r_item.start) {
            const originalStart = r_item.start;
            r_item.start = nt;
            r_item.end = originalStart;
            draggingHandle.value = 'start';
          } else {
            r_item.end = nt;
          }
        }
      }
    }
  }
}
function onHandleMouseUpHandler() {
  document.removeEventListener('mousemove', onHandleMouseMoveHandler);
  document.body.style.cursor = 'default';
  draggingRangeId.value = null;
  draggingHandle.value = null;
}

// ZOOM & PAN
function updateZoom(newZoom: number, centerPx?: number) {
  const total = spectrogramData.value.length;
  if (!isLoaded.value || !total) return;
  newZoom = clamp(newZoom, MIN_ZOOM_LEVEL, maxZoomLevel.value); // Use MIN_ZOOM_LEVEL
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  let cf = 0.5;
  if (centerPx !== undefined && dispW > 0)
    cf = clamp((centerPx - margin.value.left) / dispW, 0, 1);

  const oldWin = windowSize.value;
  const oldOff = offsetIndex.value;
  const centerIdxInTotal = oldOff + cf * oldWin;

  zoomLevel.value = newZoom;
  // Corrected newWin calculation: use MIN_COLS_AT_MAX_ZOOM_DISPLAY as the floor
  const newWin = Math.min(
    total,
    Math.max(MIN_COLS_AT_MAX_ZOOM_DISPLAY.value, Math.floor(total / newZoom))
  );
  let newOff = Math.floor(centerIdxInTotal - cf * newWin);
  newOff = clamp(newOff, 0, Math.max(0, total - newWin));
  windowSize.value = newWin;
  offsetIndex.value = newOff;

  // Show controls while zooming
  showControls.value = true;

  // console.log(newWin);

  renderSpectrogram();
}

function onZoomClick(e: MouseEvent) {
  if (!canvasRef.value || !isLoaded.value || zoomLevel.value !== MIN_ZOOM_LEVEL)
    return; // Check against MIN_ZOOM_LEVEL
  const rect = canvasRef.value.getBoundingClientRect();
  const x = clamp(
    e.clientX - rect.left,
    margin.value.left,
    containerWidth.value - margin.value.right
  );
  // Zoom in to DEFAULT_BASE_ZOOM or a bit more if already there, capped by maxZoomLevel
  const targetZoom = DEFAULT_BASE_ZOOM; // Zoom to the default initial view
  updateZoom(targetZoom, x);
}

function generalPanMoveHandler(e: MouseEvent) {
  if (
    !isPanning.value &&
    !isSpacePanningActive.value &&
    !isMiddleClickPanning.value
  )
    return; // Added isMiddleClickPanning
  const dx = e.clientX - panStartX;
  const dispW = containerWidth.value - margin.value.left - margin.value.right;
  if (dispW <= 0 || windowSize.value <= 0 || spectrogramData.value.length === 0)
    return;
  const colsPerPx = windowSize.value / dispW;
  const targetOffset = panStartOffset - dx * colsPerPx;
  offsetIndex.value = clamp(
    targetOffset,
    0,
    spectrogramData.value.length - windowSize.value
  );
  renderSpectrogram();
}

function onRegularPanEndHandler() {
  document.removeEventListener('mousemove', generalPanMoveHandler);
  isPanning.value = false;
}
function onSpacePanEndHandler() {
  document.removeEventListener('mousemove', generalPanMoveHandler);
  isSpacePanningActive.value = false;
}

// New handler for middle click pan end
function onMiddleClickPanEndHandler() {
  document.removeEventListener('mousemove', generalPanMoveHandler);
  isMiddleClickPanning.value = false;
  // Cursor should update via computed properties
}

// SPACEBAR
function onSpacebarDown() {
  isSpacebarPressed.value = true;
}
function onSpacebarUp() {
  isSpacebarPressed.value = false;
}

// AUTO SCROLL
function autoScrollView() {
  if (
    !autoScroll.value ||
    windowSize.value <= 0 ||
    !spectrogramData.value.length
  )
    return;
  const idx = timeToIndex(currentTime.value);
  const half = Math.floor(windowSize.value / 2);
  let off = idx - half;
  off = clamp(off, 0, spectrogramData.value.length - windowSize.value);
  if (off !== offsetIndex.value) {
    offsetIndex.value = off;
    renderSpectrogram();
  }
}

// EXTERNAL AUDIO
let cleanupAudioListeners: (() => void) | undefined;
function setupAudioElementListeners() {
  const el = props.audioElementProp;
  if (!el) return;
  const onPlay = () => {
    isPlaying.value = true;
    isPaused.value = false;
    requestAnimationFrame(updateLoopExternalAudio);
  };
  const onPause = () => {
    isPlaying.value = false;
    isPaused.value = true;
    // When paused, if it was due to segment end (non-looping), reset to segment start
    const { start: segmentStart, end: segmentEnd } = getPlaybackRange();
    const isSegmentActive =
      playInViewportOnly.value ||
      (playInSelectionOnly.value && currentActiveSelectionRange.value);
    if (
      isSegmentActive &&
      !loopPlayback.value &&
      el.currentTime >= segmentEnd - 0.05
    ) {
      el.currentTime = segmentStart;
      if (
        playInSelectionOnly.value &&
        currentActiveSelectionRange.value &&
        segmentStart ===
          getRangeEffectiveBounds(currentActiveSelectionRange.value).start
      ) {
        // playInSelectionOnly.value = false; // Kept as per original behavior if desired
      }
    }
    updateProgressLinePosition();
  };
  const onEnded = () => {
    isPlaying.value = false;

    const { start: segmentStart } = getPlaybackRange();
    const isSegmentActive =
      playInViewportOnly.value ||
      (playInSelectionOnly.value && currentActiveSelectionRange.value);

    // Playback has ended. Reset position to the start of the context it was playing in.
    // Looping should be handled by onTime. This is a final state reset.
    if (isSegmentActive) {
      el.currentTime = segmentStart;
    } else {
      el.currentTime = 0;
    }

    // Update isPaused state
    if (
      el.currentTime === 0 &&
      (!isSegmentActive || segmentStart === 0) &&
      el.duration > 0
    ) {
      isPaused.value = false; // Stopped at the very beginning of playable content
    } else if (el.duration > 0 && el.currentTime < el.duration) {
      isPaused.value = true; // Stopped somewhere in the middle or at segment start
    } else {
      // Duration is 0 or currentTime is at/beyond duration (unlikely for ended)
      isPaused.value = false;
    }

    updateProgressLinePosition();
  };
  const onTime = () => {
    if (!isDraggingProgress.value && props.audioElementProp) {
      const currentAudioElement = props.audioElementProp; // Use a local const for clarity

      // Determine looping parameters based on state from *previous* tick or stable settings.
      // This uses currentTime.value as it was BEFORE this onTime event processed currentAudioElement.currentTime.
      const { start: determinedRangeStart, end: determinedRangeEnd } =
        getPlaybackRange();
      // currentActiveSelectionRange (used by getPlaybackRange if playInSelectionOnly) is also based on previous currentTime.value.
      const isPlayingInDeterminedSegment =
        playInViewportOnly.value ||
        (playInSelectionOnly.value && currentActiveSelectionRange.value);

      let currentElementTime = currentAudioElement.currentTime; // Read current physical time of the audio element

      if (isPlaying.value && loopPlayback.value) {
        if (
          isPlayingInDeterminedSegment &&
          currentElementTime >= determinedRangeEnd - 0.015
        ) {
          currentElementTime = determinedRangeStart;
          currentAudioElement.currentTime = currentElementTime; // Apply loop to element
          if (currentAudioElement.paused)
            currentAudioElement.play().catch(console.error);
        } else if (
          !isPlayingInDeterminedSegment &&
          currentElementTime >= audioDuration.value - 0.015
        ) {
          currentElementTime = 0;
          currentAudioElement.currentTime = currentElementTime; // Apply loop to element
          if (currentAudioElement.paused)
            currentAudioElement.play().catch(console.error);
        }
      }

      // Update reactive currentTime with the (potentially looped) element time.
      currentTime.value = currentElementTime;
      // Now, computed properties like currentActiveSelectionRange might recompute if currentTime.value changed significantly.

      // Update visuals and other logic based on the NEW currentTime.value.
      updateProgressLinePosition();

      // Handle non-looping segment end using the same determined range for consistency within this tick.
      if (
        isPlaying.value &&
        !loopPlayback.value &&
        isPlayingInDeterminedSegment &&
        currentTime.value >= determinedRangeEnd - 0.015
      ) {
        currentAudioElement.pause(); // This will trigger the onPause handler.
      }

      if (autoScroll.value) autoScrollView(); // autoScrollView uses the new currentTime.value.
    }
  };
  const onSeek = () => {
    currentTime.value = el.currentTime;
    if (playInSelectionOnly.value && currentActiveSelectionRange.value) {
      const bounds = getRangeEffectiveBounds(currentActiveSelectionRange.value);
      if (el.currentTime < bounds.start || el.currentTime >= bounds.end) {
        playInSelectionOnly.value = false;
      }
    }
    updateProgressLinePosition();
  };
  const onLoad = () => {
    audioDuration.value = el.duration || 0;
    updateProgressLinePosition();
  };

  el.addEventListener('play', onPlay);
  el.addEventListener('pause', onPause);
  el.addEventListener('ended', onEnded);
  el.addEventListener('timeupdate', onTime);
  el.addEventListener('seeked', onSeek);
  el.addEventListener('loadeddata', onLoad);

  if (!el.paused) onPlay();
  else onPause();
  currentTime.value = el.currentTime;
  audioDuration.value = el.duration || 0;
  updateProgressLinePosition();
  applyGain(normalizedGain.value);

  return () => {
    el.removeEventListener('play', onPlay);
    el.removeEventListener('pause', onPause);
    el.removeEventListener('ended', onEnded);
    el.removeEventListener('timeupdate', onTime);
    el.removeEventListener('seeked', onSeek);
    el.removeEventListener('loadeddata', onLoad);
  };
}

function updateLoopExternalAudio() {
  if (
    !props.audioElementProp ||
    props.audioElementProp.paused ||
    !isPlaying.value
  )
    return;
  // Segment boundary checks for external audio are primarily in the 'timeupdate' (onTime) listener.
  // currentTime is updated by onTime, which also calls autoScrollView if enabled.
  // So, direct call to autoScrollView here might be redundant if onTime is frequent enough,
  // but keeping it ensures responsiveness if onTime events are sparse.
  if (autoScroll.value) autoScrollView();
  updateProgressLinePosition(); // Ensure progress line is updated in this loop too.
  requestAnimationFrame(updateLoopExternalAudio);
}

// LIFECYCLE
onMounted(() => {
  if (spectrogramContainerRef.value) spectrogramContainerRef.value.focus();
  if (props.audioElementProp)
    cleanupAudioListeners = setupAudioElementListeners();
  loadAndProcessAudio();
  if (spectrogramContainerRef.value) {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(spectrogramContainerRef.value);
    spectrogramContainerRef.value.addEventListener('wheel', onWheel, {
      passive: false
    });
  }
  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('keydown', handleEscapeKey); // Add escape key listener
  handleResize();
});

onUnmounted(() => {
  loadRequestId++;
  activeAudioRequests.forEach((request) => request.abort());
  activeAudioRequests.clear();
  // 1. Reset and clean up audio-specific resources and state
  resetAndCleanupAudioResources();
  cancelIdleTasks();

  // 2. Remove event listeners bound to window, document, or component's root element
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('keydown', handleEscapeKey);
  if (spectrogramContainerRef.value) {
    // Check if ref still exists
    spectrogramContainerRef.value.removeEventListener('wheel', onWheel);
  }

  // Global listeners for UI interactions (context menu, tooltips, drags)
  document.removeEventListener('click', closeContextMenuOnClickOutside);
  document.removeEventListener('contextmenu', closeContextMenuOnClickOutside);
  document.removeEventListener(
    'click',
    handleClickOutsideRangeTooltipOnCapture,
    true
  );

  document.removeEventListener('mousemove', generalPanMoveHandler);
  document.removeEventListener('mouseup', onRegularPanEndHandler);
  document.removeEventListener('mouseup', onSpacePanEndHandler);
  document.removeEventListener('mouseup', onMiddleClickPanEndHandler);
  document.removeEventListener('mousemove', onProgressDragMove);
  document.removeEventListener('mouseup', onProgressDragEndHandler);
  document.removeEventListener('mousemove', onRangeSelectMoveHandler);
  document.removeEventListener('mouseup', onRangeSelectEndHandler);
  document.removeEventListener('mousemove', onHandleMouseMoveHandler);
  document.removeEventListener('mouseup', onHandleMouseUpHandler);
  document.removeEventListener('mousemove', onPanThumbMouseMove);
  document.removeEventListener('mouseup', onPanThumbMouseUp);
  document.removeEventListener('mousemove', onZoomThumbMouseMove);
  document.removeEventListener('mouseup', onZoomThumbMouseUp);
  document.removeEventListener('touchmove', onHandleTouchMoveHandler);
  document.removeEventListener('touchend', onHandleTouchEndHandler);
  document.removeEventListener('touchcancel', onHandleTouchEndHandler);
  document.removeEventListener('touchmove', onRangeSelectTouchMoveHandler);
  document.removeEventListener('touchend', onRangeSelectTouchEndHandler);
  document.removeEventListener('touchcancel', onRangeSelectTouchEndHandler);
  document.removeEventListener('touchmove', generalPanTouchMoveHandler);
  document.removeEventListener('touchend', onRegularPanTouchEndHandler);
  document.removeEventListener('touchcancel', onRegularPanTouchEndHandler);
  document.removeEventListener('touchmove', onPanThumbTouchMove);
  document.removeEventListener('touchend', onPanThumbTouchEnd);
  document.removeEventListener('touchcancel', onPanThumbTouchEnd);
  document.removeEventListener('touchmove', onZoomThumbTouchMove);
  document.removeEventListener('touchend', onZoomThumbTouchEnd);
  document.removeEventListener('touchcancel', onZoomThumbTouchEnd);

  // 3. Disconnect observers
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }

  // 4. Clean up listeners for external audio element (if any were set up)
  if (cleanupAudioListeners) {
    cleanupAudioListeners();
    cleanupAudioListeners = undefined;
  }

  // 5. Nullify refs to DOM elements (Vue 3 usually handles this, but explicit can be safer for complex cases)
  canvasRef.value = null;
  spectrogramContainerRef.value = null; // Already checked above for listener removal
  progressLineRef.value = null;
  contextMenuRef.value = null;
  rangeTooltipRef.value = null;
  panTrackRef.value = null;
  zoomTrackRef.value = null;
});

// Rewind All Function
function rewindToAbsoluteStart() {
  stopAudio();
  currentTime.value = 0;
  offsetIndex.value = 0;
  if (spectrogramData.value.length > 0) {
    zoomLevel.value = DEFAULT_BASE_ZOOM;
    // Corrected windowSize calculation here as well for consistency
    const minColsForView = Math.max(1, MIN_COLS_AT_MAX_ZOOM_DISPLAY.value);
    windowSize.value = Math.min(
      spectrogramData.value.length,
      Math.max(
        minColsForView,
        Math.floor(spectrogramData.value.length / zoomLevel.value)
      )
    );
    offsetIndex.value = clamp(
      offsetIndex.value,
      0,
      Math.max(0, spectrogramData.value.length - windowSize.value)
    );
  }

  playInViewportOnly.value = false;
  playInSelectionOnly.value = false;
  loopPlayback.value = false;
  autoScroll.value = false; // Reset autoScroll as well

  updateProgressLinePosition();
  renderSpectrogram();
  if (props.audioElementProp) {
    // Ensure external audio element also reflects this
    props.audioElementProp.currentTime = 0;
  }
}

// CURSOR CLASSES
const canvasCursorClass = computed(() => {
  const isPanEligible =
    (props.readonly || zoomLevel.value > MIN_ZOOM_LEVEL) &&
    !isPanning.value &&
    !isMiddleClickPanning.value &&
    !isDraggingProgress.value &&
    draggingRangeId.value === null &&
    !isSpacePanningActive.value &&
    !isSelecting.value &&
    !autoScroll.value;
  const isSpaceGrabEligible =
    isSpacebarPressed.value &&
    !isSpacePanningActive.value &&
    !isMiddleClickPanning.value &&
    !autoScroll.value;

  return {
    'cursor-grabbing':
      isPanning.value ||
      isSpacePanningActive.value ||
      isMiddleClickPanning.value,
    'cursor-grab': isPanEligible || isSpaceGrabEligible,
    'cursor-zoom-in':
      zoomLevel.value === MIN_ZOOM_LEVEL && // Changed from === 1
      !isPanning.value &&
      !isMiddleClickPanning.value &&
      !isDraggingProgress.value &&
      draggingRangeId.value === null &&
      !isSpacebarPressed.value &&
      !isSelecting.value &&
      !autoScroll.value,
    'cursor-col-resize':
      isDraggingProgress.value || draggingRangeId.value !== null,
    'cursor-crosshair':
      !props.readonly &&
      !isSpacebarPressed.value &&
      !isSpacePanningActive.value &&
      !isMiddleClickPanning.value &&
      zoomLevel.value === MIN_ZOOM_LEVEL && // Changed from === 1
      !isDraggingProgress.value &&
      draggingRangeId.value === null &&
      !isSelecting.value &&
      !isPanning.value &&
      !autoScroll.value, // Ensure not panning and not autoScroll
    'cursor-default': autoScroll.value // Default cursor when autoScroll is active and no other specific cursor applies
  };
});
const overlayCursorClass = computed(() => {
  const isReadOnlyGrabEligible =
    props.readonly &&
    !isSpacePanningActive.value &&
    !isMiddleClickPanning.value &&
    !autoScroll.value;
  const isSpaceGrabEligible =
    isSpacebarPressed.value &&
    !isSpacePanningActive.value &&
    !isMiddleClickPanning.value &&
    !autoScroll.value;

  return {
    'cursor-grabbing': isSpacePanningActive.value || isMiddleClickPanning.value,
    'cursor-grab': isReadOnlyGrabEligible || isSpaceGrabEligible,
    'cursor-crosshair':
      !props.readonly &&
      !isSpacebarPressed.value &&
      !isSpacePanningActive.value &&
      !isMiddleClickPanning.value &&
      !isSelecting.value &&
      !isPanning.value &&
      !autoScroll.value, // Ensure not panning and not autoScroll
    'cursor-default': autoScroll.value // Default cursor when autoScroll is active and no other specific cursor applies
  };
});

// WHEEL ZOOM/PAN
function onWheel(e: WheelEvent) {
  if (!isLoaded.value || !canvasRef.value || !spectrogramContainerRef.value)
    return;
  e.preventDefault();

  if (e.altKey) {
    // Panning with Alt + Wheel
    const panDirection = Math.sign(e.deltaY);
    // Pan sensitivity: Pan 5% of current window size or at least 1 data point.
    const panStep = Math.max(1, Math.floor(windowSize.value * 0.05));
    const panAmount = panDirection * panStep;

    const newOffsetIndex = offsetIndex.value + panAmount;
    const maxOffset =
      spectrogramData.value.length > windowSize.value
        ? spectrogramData.value.length - windowSize.value
        : 0;

    offsetIndex.value = clamp(newOffsetIndex, 0, maxOffset);
    renderSpectrogram();
  } else {
    // Zooming with Wheel
    const rect = canvasRef.value.getBoundingClientRect();
    const mouseXOnCanvas = e.clientX - rect.left;

    // Zoom factor: 10% zoom in/out per wheel tick
    const zoomFactor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
    const newZoom = zoomLevel.value * zoomFactor;

    // Show controls while zooming
    showControls.value = true;

    updateZoom(newZoom, mouseXOnCanvas);
  }
}

// Watchers on props.audioUrls and props.audioElementProp (unchanged)
watch(
  () => props.audioUrls,
  (newUrls, oldUrls) => {
    const newArr = Array.isArray(newUrls) ? newUrls : [newUrls];
    const oldArr = Array.isArray(oldUrls) ? oldUrls : [oldUrls];
    if (
      newArr.length === oldArr.length &&
      newArr.every((u, i) => u === oldArr[i])
    ) {
      return;
    }

    resetAndCleanupAudioResources();
    // The reset clears the ranges. When they are the parent's selections that
    // define which audio is loaded, they have to come back: the audio is cut
    // from props.selected regardless, and without the ranges the overlays and
    // the joined timeline (annotations) are gone. Pages that load their audio
    // after mounting - every bearer-authorized one - hit this every time.
    if (props.downloadOnlySelections) {
      isSyncingSelectedFromParent.value = true;
      ranges.value = cloneRanges(props.selected ?? []);
      isSyncingSelectedFromParent.value = false;
    }
    // isLoading will be set to true by loadAndProcessAudio
    loadAndProcessAudio();
  },
  { deep: true }
);

watch(
  () => joinSelectionSegments.value,
  () => {
    if (!props.downloadOnlySelections) return;
    stopAudio();
    loadAndProcessAudio();
  }
);

// Watch for changes in selected segments when downloadOnlySelections is enabled
watch(
  () => props.selected,
  (newSelected, oldSelected) => {
    if (!props.downloadOnlySelections) return;
    // Only refresh if segments actually changed
    const newSnapshot = JSON.stringify(newSelected ?? []);
    const oldSnapshot = JSON.stringify(oldSelected ?? []);
    if (newSnapshot !== oldSnapshot) {
      resetAndCleanupAudioResources();
      // Restore ranges from props.selected after reset (since reset clears ranges)
      isSyncingSelectedFromParent.value = true;
      ranges.value = cloneRanges(newSelected ?? []);
      isSyncingSelectedFromParent.value = false;
      loadAndProcessAudio();
    }
  },
  { deep: true }
);

watch(
  () => props.audioElementProp,
  (newEl, oldEl) => {
    if (oldEl && cleanupAudioListeners) {
      cleanupAudioListeners();
      cleanupAudioListeners = undefined;
    }
    if (newEl) {
      cleanupAudioListeners = setupAudioElementListeners();
      currentTime.value = newEl.currentTime;
      audioDuration.value = newEl.duration || 0;
      isPlaying.value = !newEl.paused;
      isPaused.value = newEl.paused;

      // When audioElementProp is set, close internal tooltips/menus
      closeContextMenu();
      closeRangeTooltip();

      updateProgressLinePosition();
      if (isPlaying.value) requestAnimationFrame(updateLoopExternalAudio);
      applyGain(normalizedGain.value);
    } else {
      stopAudio();
      if (internalAudioContext.value && !liveAnalyser.value) {
        liveAnalyser.value = internalAudioContext.value.createAnalyser();
        liveAnalyser.value.fftSize = 2048;
      }
      if (internalAudioContext.value?.destination && !gainNode.value) {
        gainNode.value = internalAudioContext.value.createGain();
        gainNode.value.connect(internalAudioContext.value.destination);
      }
      applyGain(normalizedGain.value);
    }
  },
  { immediate: false }
);

// New Playback Options
const panTrackRef = ref<HTMLElement | null>(null);
const zoomTrackRef = ref<HTMLElement | null>(null);
const panTrackDOMWidth = ref(0);
const zoomTrackDOMWidth = ref(0);
const zoomTrackDOMHeight = ref(0);

const isDraggingPanThumb = ref(false);
const isDraggingZoomThumb = ref(false);
let panDragStartX = 0;
let panDragInitialOffset = 0;
let zoomDragStartX = 0;
// let zoomDragInitialLevel = 0; // No longer needed for log zoom
let zoomDragInitialLogZoom = 0; // For logarithmic zoom dragging

const Z_THUMB_W = 16; // Width of the zoom thumb (w-4 class -> 1rem -> 16px)

const maxOffsetIndex = computed(() =>
  Math.max(0, spectrogramData.value.length - windowSize.value)
);

const panThumbWidthPx = computed(() => {
  if (
    !panTrackDOMWidth.value ||
    !spectrogramData.value.length ||
    !windowSize.value
  ) {
    return panTrackDOMWidth.value; // Full width if no data or track
  }
  const ratio = Math.min(1, windowSize.value / spectrogramData.value.length);
  return Math.max(10, ratio * panTrackDOMWidth.value); // Min width 10px
});

const panThumbLeftPx = computed(() => {
  if (
    !panTrackDOMWidth.value ||
    maxOffsetIndex.value <= 0 ||
    panThumbWidthPx.value >= panTrackDOMWidth.value
  ) {
    return 0;
  }
  const scrollableTrackWidth = panTrackDOMWidth.value - panThumbWidthPx.value;
  const ratio = offsetIndex.value / maxOffsetIndex.value;
  return ratio * scrollableTrackWidth;
});

const panThumbStyle = computed(() => ({
  width: `${panThumbWidthPx.value}px`,
  left: `${panThumbLeftPx.value}px`,
  cursor: isDraggingPanThumb.value ? 'grabbing' : 'grab'
}));

const zoomRange = computed(() =>
  Math.max(0, maxZoomLevel.value - MIN_ZOOM_LEVEL)
); // Use MIN_ZOOM_LEVEL

// Logarithmic scale constants for zoom
const LOG_MIN_ZOOM_LEVEL_EFFECTIVE = computed(() => Math.log(MIN_ZOOM_LEVEL));
const LOG_MAX_ZOOM_LEVEL_EFFECTIVE = computed(() =>
  Math.log(maxZoomLevel.value)
);

const LOG_ZOOM_RANGE_EFFECTIVE = computed(() => {
  const logMin = LOG_MIN_ZOOM_LEVEL_EFFECTIVE.value;
  const logMax = LOG_MAX_ZOOM_LEVEL_EFFECTIVE.value;
  return Math.max(0, logMax - logMin);
});

const normalizedZoom = computed(() => {
  if (LOG_ZOOM_RANGE_EFFECTIVE.value <= 1e-9) {
    // Handle zero or very small log range
    return 0;
  }
  const currentLogZoom = Math.log(zoomLevel.value);
  return clamp(
    (currentLogZoom - LOG_MIN_ZOOM_LEVEL_EFFECTIVE.value) /
      LOG_ZOOM_RANGE_EFFECTIVE.value,
    0,
    1
  );
});

const zoomThumbTopPx = computed(() => {
  if (!zoomTrackDOMHeight.value) return 0;
  const scrollableTrackHeight = zoomTrackDOMHeight.value - Z_THUMB_W;
  if (scrollableTrackHeight <= 0) return 0;
  // Invert: top is 0 when zoom is max, bottom when zoom is min
  return (1 - normalizedZoom.value) * scrollableTrackHeight;
});

const zoomThumbStyleVertical = computed(() => ({
  top: `${zoomThumbTopPx.value}px`,
  cursor: isDraggingZoomThumb.value ? 'grabbing' : 'grab',
  height: `${Z_THUMB_W}px`
}));

const centerPxToMaintainForZoom = computed(() => {
  const drawWidth =
    containerWidth.value - margin.value.left - margin.value.right;
  if (drawWidth <= 0) return margin.value.left;
  return margin.value.left + drawWidth / 2;
});

function onPanThumbMouseDown(e: MouseEvent) {
  if (!isLoaded.value || maxOffsetIndex.value <= 0) return;
  isDraggingPanThumb.value = true;
  panDragStartX = e.clientX;
  panDragInitialOffset = offsetIndex.value;
  document.addEventListener('mousemove', onPanThumbMouseMove);
  document.addEventListener('mouseup', onPanThumbMouseUp, { once: true });
}

function onPanThumbTouchStart(e: TouchEvent) {
  if (!isLoaded.value || maxOffsetIndex.value <= 0) return;
  const touch = e.touches[0];
  if (!touch) return;
  isDraggingPanThumb.value = true;
  panDragStartX = touch.clientX;
  panDragInitialOffset = offsetIndex.value;
  document.addEventListener('touchmove', onPanThumbTouchMove, {
    passive: false
  });
  document.addEventListener('touchend', onPanThumbTouchEnd, { once: true });
  document.addEventListener('touchcancel', onPanThumbTouchEnd, { once: true });
}

function onPanThumbTouchMove(e: TouchEvent) {
  e.preventDefault();
  if (!isDraggingPanThumb.value || !panTrackRef.value) return;
  const touch = e.touches[0];
  if (!touch) return;
  const deltaX = touch.clientX - panDragStartX;
  const scrollableTrackWidth = panTrackDOMWidth.value - panThumbWidthPx.value;
  if (scrollableTrackWidth <= 0) return;

  const offsetChangeRatio = deltaX / scrollableTrackWidth;
  const newOffset =
    panDragInitialOffset + offsetChangeRatio * maxOffsetIndex.value;
  offsetIndex.value = clamp(newOffset, 0, maxOffsetIndex.value);
  renderSpectrogram();
}

function onPanThumbTouchEnd() {
  isDraggingPanThumb.value = false;
  document.removeEventListener('touchmove', onPanThumbTouchMove);
}

function onPanThumbMouseMove(e: MouseEvent) {
  if (!isDraggingPanThumb.value || !panTrackRef.value) return;
  const deltaX = e.clientX - panDragStartX;
  const scrollableTrackWidth = panTrackDOMWidth.value - panThumbWidthPx.value;
  if (scrollableTrackWidth <= 0) return;

  const offsetChangeRatio = deltaX / scrollableTrackWidth;
  const newOffset =
    panDragInitialOffset + offsetChangeRatio * maxOffsetIndex.value;
  offsetIndex.value = clamp(newOffset, 0, maxOffsetIndex.value);
  renderSpectrogram();
}

function onPanThumbMouseUp() {
  isDraggingPanThumb.value = false;
  document.removeEventListener('mousemove', onPanThumbMouseMove);
}

function onPanTrackMouseDown(e: MouseEvent) {
  if (!isLoaded.value || !panTrackRef.value || maxOffsetIndex.value <= 0)
    return;
  if (
    e.target !== panTrackRef.value &&
    e.target !== panTrackRef.value.firstChild
  )
    return; // Allow click on track or regions

  const rect = panTrackRef.value.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const scrollableTrackWidth = panTrackDOMWidth.value - panThumbWidthPx.value;
  if (scrollableTrackWidth <= 0) return;

  const targetThumbStartX = clickX - panThumbWidthPx.value / 2;
  const newOffsetRatio = clamp(targetThumbStartX / scrollableTrackWidth, 0, 1);
  offsetIndex.value = clamp(
    newOffsetRatio * maxOffsetIndex.value,
    0,
    maxOffsetIndex.value
  );
  renderSpectrogram();
}

function onPanTrackTouchStart(e: TouchEvent) {
  if (!isLoaded.value || !panTrackRef.value || maxOffsetIndex.value <= 0)
    return;
  const touch = e.touches[0];
  if (!touch) return;

  const rect = panTrackRef.value.getBoundingClientRect();
  const touchX = touch.clientX - rect.left;
  const scrollableTrackWidth = panTrackDOMWidth.value - panThumbWidthPx.value;
  if (scrollableTrackWidth <= 0) return;

  const targetThumbStartX = touchX - panThumbWidthPx.value / 2;
  const newOffsetRatio = clamp(targetThumbStartX / scrollableTrackWidth, 0, 1);
  offsetIndex.value = clamp(
    newOffsetRatio * maxOffsetIndex.value,
    0,
    maxOffsetIndex.value
  );
  renderSpectrogram();
}

function onZoomThumbMouseDown(e: MouseEvent) {
  if (!isLoaded.value || zoomRange.value <= 0) return;
  isDraggingZoomThumb.value = true;
  // Use Y for vertical, X for horizontal (backward compatibility)
  zoomDragStartX = zoomTrackDOMHeight.value > 0 ? e.clientY : e.clientX;
  // zoomDragInitialLevel = zoomLevel.value; // No longer needed
  zoomDragInitialLogZoom = Math.log(zoomLevel.value);
  document.addEventListener('mousemove', onZoomThumbMouseMove);
  document.addEventListener('mouseup', onZoomThumbMouseUp, { once: true });
}

function onZoomThumbTouchStart(e: TouchEvent) {
  if (!isLoaded.value || zoomRange.value <= 0) return;
  const touch = e.touches[0];
  if (!touch) return;
  isDraggingZoomThumb.value = true;
  // Use Y for vertical, X for horizontal (backward compatibility)
  zoomDragStartX = zoomTrackDOMHeight.value > 0 ? touch.clientY : touch.clientX;
  zoomDragInitialLogZoom = Math.log(zoomLevel.value);
  document.addEventListener('touchmove', onZoomThumbTouchMove, {
    passive: false
  });
  document.addEventListener('touchend', onZoomThumbTouchEnd, { once: true });
  document.addEventListener('touchcancel', onZoomThumbTouchEnd, { once: true });
}

function onZoomThumbTouchMove(e: TouchEvent) {
  e.preventDefault();
  if (!isDraggingZoomThumb.value || !zoomTrackRef.value) return;
  const touch = e.touches[0];
  if (!touch) return;

  // Use vertical if height is set, otherwise horizontal
  const isVertical = zoomTrackDOMHeight.value > 0;
  const delta = isVertical
    ? touch.clientY - zoomDragStartX
    : touch.clientX - zoomDragStartX;
  const scrollableTrackSize = isVertical
    ? zoomTrackDOMHeight.value - Z_THUMB_W
    : zoomTrackDOMWidth.value - Z_THUMB_W;
  if (scrollableTrackSize <= 0) return;

  if (LOG_ZOOM_RANGE_EFFECTIVE.value <= 1e-9) {
    return;
  }

  // Invert for vertical (top is max zoom)
  const logPositionChangeRatio = isVertical
    ? -delta / scrollableTrackSize
    : delta / scrollableTrackSize;
  const newLogZoom =
    zoomDragInitialLogZoom +
    logPositionChangeRatio * LOG_ZOOM_RANGE_EFFECTIVE.value;
  const newLinearZoom = Math.exp(newLogZoom);

  updateZoom(
    clamp(newLinearZoom, MIN_ZOOM_LEVEL, maxZoomLevel.value),
    centerPxToMaintainForZoom.value
  );
}

function onZoomThumbTouchEnd() {
  isDraggingZoomThumb.value = false;
  document.removeEventListener('touchmove', onZoomThumbTouchMove);
}

function onZoomThumbMouseMove(e: MouseEvent) {
  if (!isDraggingZoomThumb.value || !zoomTrackRef.value) return;

  // Use vertical if height is set, otherwise horizontal
  const isVertical = zoomTrackDOMHeight.value > 0;
  const delta = isVertical
    ? e.clientY - zoomDragStartX
    : e.clientX - zoomDragStartX;
  const scrollableTrackSize = isVertical
    ? zoomTrackDOMHeight.value - Z_THUMB_W
    : zoomTrackDOMWidth.value - Z_THUMB_W;
  if (scrollableTrackSize <= 0) return;

  if (LOG_ZOOM_RANGE_EFFECTIVE.value <= 1e-9) {
    return; // No change if no effective log range
  }

  // Invert for vertical (top is max zoom)
  const logPositionChangeRatio = isVertical
    ? -delta / scrollableTrackSize
    : delta / scrollableTrackSize;
  const newLogZoom =
    zoomDragInitialLogZoom +
    logPositionChangeRatio * LOG_ZOOM_RANGE_EFFECTIVE.value;
  const newLinearZoom = Math.exp(newLogZoom);

  updateZoom(
    clamp(newLinearZoom, MIN_ZOOM_LEVEL, maxZoomLevel.value),
    centerPxToMaintainForZoom.value
  );
}

function onZoomThumbMouseUp() {
  isDraggingZoomThumb.value = false;
  document.removeEventListener('mousemove', onZoomThumbMouseMove);
}

function onZoomTrackMouseDown(e: MouseEvent) {
  if (!isLoaded.value || !zoomTrackRef.value || zoomRange.value <= 0) return;
  if (e.target !== zoomTrackRef.value) return;

  if (LOG_ZOOM_RANGE_EFFECTIVE.value <= 1e-9) {
    updateZoom(MIN_ZOOM_LEVEL, centerPxToMaintainForZoom.value);
    return;
  }

  const rect = zoomTrackRef.value.getBoundingClientRect();
  const isVertical = zoomTrackDOMHeight.value > 0;
  const clickPos = isVertical ? e.clientY - rect.top : e.clientX - rect.left;
  const scrollableTrackSize = isVertical
    ? zoomTrackDOMHeight.value - Z_THUMB_W
    : zoomTrackDOMWidth.value - Z_THUMB_W;

  if (scrollableTrackSize <= 0) {
    const trackSize = isVertical
      ? zoomTrackDOMHeight.value
      : zoomTrackDOMWidth.value;
    const targetNormalizedLogPosition =
      clickPos < trackSize / 2 ? (isVertical ? 1 : 0) : isVertical ? 0 : 1;
    const newLogZoom =
      LOG_MIN_ZOOM_LEVEL_EFFECTIVE.value +
      targetNormalizedLogPosition * LOG_ZOOM_RANGE_EFFECTIVE.value;
    const newLinearZoom = Math.exp(newLogZoom);
    updateZoom(
      clamp(newLinearZoom, MIN_ZOOM_LEVEL, maxZoomLevel.value),
      centerPxToMaintainForZoom.value
    );
    return;
  }

  const targetThumbStart = clickPos - Z_THUMB_W / 2;
  // Invert for vertical (top is max zoom)
  let targetNormalizedLogPosition = clamp(
    targetThumbStart / scrollableTrackSize,
    0,
    1
  );
  if (isVertical) {
    targetNormalizedLogPosition = 1 - targetNormalizedLogPosition;
  }
  const newLogZoom =
    LOG_MIN_ZOOM_LEVEL_EFFECTIVE.value +
    targetNormalizedLogPosition * LOG_ZOOM_RANGE_EFFECTIVE.value;
  const newLinearZoom = Math.exp(newLogZoom);

  updateZoom(
    clamp(newLinearZoom, MIN_ZOOM_LEVEL, maxZoomLevel.value),
    centerPxToMaintainForZoom.value
  );
}

function onZoomTrackTouchStart(e: TouchEvent) {
  if (!isLoaded.value || !zoomTrackRef.value || zoomRange.value <= 0) return;
  const touch = e.touches[0];
  if (!touch) return;

  if (LOG_ZOOM_RANGE_EFFECTIVE.value <= 1e-9) {
    updateZoom(MIN_ZOOM_LEVEL, centerPxToMaintainForZoom.value);
    return;
  }

  const rect = zoomTrackRef.value.getBoundingClientRect();
  const isVertical = zoomTrackDOMHeight.value > 0;
  const touchPos = isVertical
    ? touch.clientY - rect.top
    : touch.clientX - rect.left;
  const scrollableTrackSize = isVertical
    ? zoomTrackDOMHeight.value - Z_THUMB_W
    : zoomTrackDOMWidth.value - Z_THUMB_W;

  if (scrollableTrackSize <= 0) {
    const trackSize = isVertical
      ? zoomTrackDOMHeight.value
      : zoomTrackDOMWidth.value;
    const targetNormalizedLogPosition =
      touchPos < trackSize / 2 ? (isVertical ? 1 : 0) : isVertical ? 0 : 1;
    const newLogZoom =
      LOG_MIN_ZOOM_LEVEL_EFFECTIVE.value +
      targetNormalizedLogPosition * LOG_ZOOM_RANGE_EFFECTIVE.value;
    const newLinearZoom = Math.exp(newLogZoom);
    updateZoom(
      clamp(newLinearZoom, MIN_ZOOM_LEVEL, maxZoomLevel.value),
      centerPxToMaintainForZoom.value
    );
    return;
  }

  const targetThumbStart = touchPos - Z_THUMB_W / 2;
  // Invert for vertical (top is max zoom)
  let targetNormalizedLogPosition = clamp(
    targetThumbStart / scrollableTrackSize,
    0,
    1
  );
  if (isVertical) {
    targetNormalizedLogPosition = 1 - targetNormalizedLogPosition;
  }
  const newLogZoom =
    LOG_MIN_ZOOM_LEVEL_EFFECTIVE.value +
    targetNormalizedLogPosition * LOG_ZOOM_RANGE_EFFECTIVE.value;
  const newLinearZoom = Math.exp(newLogZoom);

  updateZoom(
    clamp(newLinearZoom, MIN_ZOOM_LEVEL, maxZoomLevel.value),
    centerPxToMaintainForZoom.value
  );
}

const panBarRegions = computed(() => {
  if (
    !isLoaded.value ||
    !panTrackDOMWidth.value ||
    !audioDuration.value ||
    ranges.value.length === 0 ||
    panTrackDOMWidth.value <= 0 // Ensure track width is positive
  ) {
    return [];
  }
  const trackWidth = panTrackDOMWidth.value;
  return ranges.value
    .map((r) => {
      const { start, end } = getRangeEffectiveBounds(r);
      const startPercent = start / audioDuration.value;
      const endPercent = end / audioDuration.value;

      // Clamp percentages to [0, 1] to handle ranges outside audioDuration (should not happen with valid ranges)
      const clampedStartPercent = clamp(startPercent, 0, 1);
      const clampedEndPercent = clamp(endPercent, 0, 1);

      const left = clampedStartPercent * trackWidth;
      const right = clampedEndPercent * trackWidth;

      return {
        id: r.id,
        leftPx: left,
        widthPx: Math.max(0, right - left), // Ensure width is not negative
        background: getRangeFillBackground(r)
      };
    })
    .filter((r) => r.widthPx >= 1); // Only show if width is at least 1px
});

const panBarSpliceMarkers = computed(() => {
  if (
    !isLoaded.value ||
    !panTrackDOMWidth.value ||
    !audioDuration.value ||
    spliceTimes.value.length === 0 ||
    panTrackDOMWidth.value <= 0
  ) {
    return [];
  }
  const trackWidth = panTrackDOMWidth.value;
  return spliceTimes.value.map((spliceTime, index) => {
    const percent = spliceTime / audioDuration.value;
    const clampedPercent = clamp(percent, 0, 1); // Should already be within [0,1] if spliceTime <= audioDuration
    const left = clampedPercent * trackWidth;

    return {
      id: `splice-${index}`, // Unique ID for v-for key
      leftPx: left
    };
  });
});

function closeContextMenu() {
  isContextMenuVisible.value = false;
  contextMenuRangeId.value = null;
  document.removeEventListener('click', closeContextMenuOnClickOutside);
  document.removeEventListener('contextmenu', closeContextMenuOnClickOutside);
}

onBeforeUnmount(() => {
  // Ensure context menu and range tooltip are closed and listeners removed
  closeContextMenu();
  closeRangeTooltip();
});

function closeContextMenuOnClickOutside(event: MouseEvent | PointerEvent) {
  // Only close if the menu is visible, the ref exists,
  // and the event target is not within the context menu.
  if (
    isContextMenuVisible.value &&
    contextMenuRef.value &&
    !contextMenuRef.value.contains(event.target as Node)
  ) {
    closeContextMenu();
  }
  // If the click/contextmenu is inside the menu, do nothing.
  // Left-clicks inside are already handled by @click.stop on the menu element.
  // This check ensures right-clicks inside also don't close the menu.
}

function onRangeContextMenu(event: MouseEvent, rangeId: Numeric) {
  event.preventDefault();
  event.stopPropagation(); // Prevent event from bubbling to document
  if (props.readonly) return;

  // Close range tooltip if open
  if (isRangeTooltipVisible.value) closeRangeTooltip();

  // If a context menu is already visible for another range, close it first
  if (isContextMenuVisible.value && contextMenuRangeId.value !== rangeId) {
    closeContextMenu();
  }

  contextMenuRangeId.value = rangeId;
  contextMenuPosition.value = { x: event.clientX, y: event.clientY };
  isContextMenuVisible.value = true;

  nextTick(() => {
    const menu = contextMenuRef.value;
    if (menu) {
      const margin = 8;
      const width = menu.offsetWidth;
      const height = menu.offsetHeight;
      contextMenuPosition.value = {
        x: Math.max(
          margin,
          Math.min(event.clientX, window.innerWidth - width - margin)
        ),
        y: Math.max(
          margin,
          Math.min(event.clientY, window.innerHeight - height - margin)
        )
      };
    }
    document.addEventListener('click', closeContextMenuOnClickOutside);
    document.addEventListener('contextmenu', closeContextMenuOnClickOutside);
  });
}

function handleEscapeKey(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    if (isContextMenuVisible.value) {
      closeContextMenu();
    }
    if (isRangeTooltipVisible.value) {
      closeRangeTooltip();
    }
  }
}

// Range Tooltip Functions
function closeRangeTooltip() {
  if (!isRangeTooltipVisible.value) return;
  isRangeTooltipVisible.value = false;
  selectedRangeForTooltip.value = null;
  isTooltipOpenedByHover.value = false;
  document.removeEventListener(
    'click',
    handleClickOutsideRangeTooltipOnCapture,
    true
  );
}

function handleClickOutsideRangeTooltipOnCapture(event: MouseEvent) {
  if (
    isRangeTooltipVisible.value &&
    rangeTooltipRef.value &&
    !rangeTooltipRef.value.contains(event.target as Node)
  ) {
    // Check if the click target is another range fill. If so, handleRangeFillClick will manage opening the new tooltip.
    const targetIsRangeFill = (event.target as HTMLElement)?.closest(
      '.range-fill'
    );
    if (!targetIsRangeFill) {
      // Only close if not clicking another range fill which would open a new tooltip.
      closeRangeTooltip();
    }
  }
}

function openRangeTooltip(
  range: Range,
  event: MouseEvent,
  openedByHover = false
) {
  if (!props.readonly) return;

  // If clicking the same range that already has an open tooltip, toggle it (close it).
  // Only toggle on click, not on hover
  if (
    !openedByHover &&
    isRangeTooltipVisible.value &&
    selectedRangeForTooltip.value?.id === range.id
  ) {
    closeRangeTooltip();
    return;
  }

  // Close context menu if it's open
  if (isContextMenuVisible.value) closeContextMenu();
  // Close any existing range tooltip first before opening a new one
  closeRangeTooltip();

  selectedRangeForTooltip.value = range;
  isTooltipOpenedByHover.value = openedByHover;
  // Position tooltip slightly offset from cursor for better visibility
  // Use clientX/clientY for viewport-relative positioning (fixed positioning)
  rangeTooltipPosition.value = {
    x: event.clientX + 15,
    y: event.clientY + 15
  };
  isRangeTooltipVisible.value = true;

  nextTick(() => {
    document.addEventListener(
      'click',
      handleClickOutsideRangeTooltipOnCapture,
      true
    );
  });
}

function handleRangeFillClick(rangeId: Numeric, event: MouseEvent) {
  // event.stopPropagation() is handled by @click.stop in template
  const range = ranges.value.find((r) => r.id === rangeId);
  if (!range) return;

  if (props.readonly) {
    openRangeTooltip(range, event, false); // false = opened by click, not hover
  }
  // In non-readonly mode, clicking a range fill currently does nothing by itself
  // as the event is stopped. This prevents interference with underlying canvas click handlers.
}

function handleRangeFillHover(rangeId: Numeric, event: MouseEvent) {
  if (!props.readonly || !props.showTooltipOnHover) return;
  const range = ranges.value.find((r) => r.id === rangeId);
  if (!range) return;

  // Only open tooltip on hover if it's not already open for this range
  if (
    !isRangeTooltipVisible.value ||
    selectedRangeForTooltip.value?.id !== rangeId
  ) {
    openRangeTooltip(range, event, true); // true = opened by hover
  }
}

function handleRangeFillHoverLeave(rangeId: Numeric) {
  // Only close tooltip on hover leave if it was opened by hover
  if (
    isTooltipOpenedByHover.value &&
    selectedRangeForTooltip.value?.id === rangeId
  ) {
    closeRangeTooltip();
  }
}

function handleRangeFillMouseMove(rangeId: Numeric, event: MouseEvent) {
  // Update tooltip position when mouse moves, but only if tooltip was opened by hover
  if (
    isTooltipOpenedByHover.value &&
    isRangeTooltipVisible.value &&
    selectedRangeForTooltip.value?.id === rangeId
  ) {
    rangeTooltipPosition.value = {
      x: event.clientX + 15,
      y: event.clientY + 15
    };
  }
}

watch(
  () => props.readonly,
  (isReadonly) => {
    if (!isReadonly) {
      if (isRangeTooltipVisible.value) closeRangeTooltip();
    } else {
      if (isContextMenuVisible.value) closeContextMenu();
    }
  }
);

function resetAndCleanupAudioResources() {
  loadRequestId++;
  activeAudioRequests.forEach((request) => request.abort());
  activeAudioRequests.clear();
  stopAudio(); // Stops current playback and disconnects audioSourceNode
  cancelSpectrogramGeneration?.();
  cancelSpectrogramGeneration = null;
  cancelIdleTasks();

  totalAudioBytes.value = 0;
  receivedAudioBytes.value = 0;
  audioProgress.value = 0;
  spectroProgress.value = 0;

  // Release internal audio graph nodes (if they exist)
  if (liveAnalyser.value) {
    liveAnalyser.value.disconnect();
    liveAnalyser.value = null;
  }
  if (gainNode.value) {
    gainNode.value.disconnect();
    gainNode.value = null;
  }

  // Close and release the internal AudioContext if it exists
  // getAudioContext() will create a new one if needed later
  if (internalAudioContext.value) {
    internalAudioContext.value.close().catch((e) => {
      console.warn('Error closing AudioContext during resource reset:', e);
    });
    internalAudioContext.value = null;
  }

  audioBuffer.value = null; // Release reference to the decoded audio buffer

  // Release canvas and large data arrays
  if (cacheCanvas.value) {
    cacheCanvas.value.width = 0; // Attempt to release graphics memory
    cacheCanvas.value.height = 0;
    cacheCanvas.value = null;
  }
  cacheCanvases.value = [];
  cacheTileContexts.length = 0;
  tileColumnOffsets.length = 0;
  spectrogramData.value = [];
  columnDuration.value = 0;
  spliceTimes.value = [];
  ranges.value = []; // Clear ranges when audio source changes

  // Reset state variables
  isLoaded.value = false;
  isLoading.value = false; // loadAndProcessAudio will set it to true again
  audioDuration.value = 0;
  currentTime.value = 0;
  offsetIndex.value = 0;
  zoomLevel.value = DEFAULT_BASE_ZOOM; // Reset zoom to default
  windowSize.value = 0; // Will be recalculated by generateSpectrogramDataOffline
  totalBins.value = 0;
  cacheHeightBins.value = 0;

  // Reset interaction states
  isPanning.value = false;
  isSpacePanningActive.value = false;
  isMiddleClickPanning.value = false;
  isDraggingProgress.value = false;
  draggingRangeId.value = null;
  isSelecting.value = false;
  selectStartXPx.value = 0;
  selectCurrentXPx.value = 0;

  // Reset UI states
  showHoverLine.value = false;
  isContextMenuVisible.value = false;
  contextMenuRangeId.value = null;
  isRangeTooltipVisible.value = false;
  selectedRangeForTooltip.value = null;

  // Reset playback options
  playInViewportOnly.value = false;
  playInSelectionOnly.value = false;
  loopPlayback.value = false;
  autoScroll.value = false;
}

// Helper: fetch ArrayBuffer with progress reporting
async function fetchArrayBufferWithProgress(url: string): Promise<ArrayBuffer> {
  if (typeof window === 'undefined' || typeof XMLHttpRequest === 'undefined') {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const buf = await resp.arrayBuffer();
    incrementTotalBytes(buf.byteLength);
    incrementReceivedBytes(buf.byteLength);
    return buf;
  }

  return await new Promise<ArrayBuffer>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    activeAudioRequests.add(xhr);
    xhr.open('GET', url, true);
    xhr.responseType = 'arraybuffer';
    let lastLoaded = 0;
    let registeredTotalForDownload = 0;

    xhr.onprogress = (event: ProgressEvent) => {
      if (event.lengthComputable && registeredTotalForDownload === 0) {
        registeredTotalForDownload = incrementTotalBytes(event.total);
      }
      const delta = event.loaded - lastLoaded;
      if (delta > 0) {
        incrementReceivedBytes(delta);
        lastLoaded = event.loaded;
      }
      if (!event.lengthComputable) {
        updateAudioProgressFromCounters();
      }
    };

    xhr.onload = () => {
      activeAudioRequests.delete(xhr);
      if (xhr.status >= 200 && xhr.status < 300) {
        if (registeredTotalForDownload === 0) {
          const headerTotal = parseInt(
            xhr.getResponseHeader('Content-Length') || '0'
          );
          registeredTotalForDownload = incrementTotalBytes(headerTotal);
        }
        const responseBuffer = xhr.response ?? new ArrayBuffer(0);
        const bufLength = responseBuffer.byteLength;
        if (bufLength > lastLoaded) {
          incrementReceivedBytes(bufLength - lastLoaded);
        }
        resolve(responseBuffer);
      } else {
        rollbackTotalBytes(registeredTotalForDownload);
        reject(
          new Error(`HTTP ${xhr.status} while downloading audio resource`)
        );
      }
    };

    xhr.onerror = () => {
      activeAudioRequests.delete(xhr);
      rollbackTotalBytes(registeredTotalForDownload);
      reject(new Error('Network error while downloading audio resource'));
    };

    xhr.onabort = () => {
      activeAudioRequests.delete(xhr);
      rollbackTotalBytes(registeredTotalForDownload);
      reject(new Error('Audio download was cancelled'));
    };

    xhr.send();
  });
}
</script>
