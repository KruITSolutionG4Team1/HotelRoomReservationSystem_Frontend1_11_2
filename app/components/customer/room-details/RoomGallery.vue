
<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'

const props = withDefaults(
  defineProps<{
    images?: string[]
    roomName?: string
  }>(),
  {
    images: () => [],
    roomName: 'Hotel Room',
  },
)

const selectedIndex = ref(0)
const isGalleryOpen = ref(false)
const failedImages = ref<string[]>([])

const selectedImage = computed(() => {
  return props.images[selectedIndex.value] || ''
})

const hasImages = computed(() => props.images.length > 0)

const isImageFailed = computed(() =>
  failedImages.value.includes(selectedImage.value),
)

const thumbnails = computed(() =>
  props.images
    .map((image, index) => ({ image, index }))
    .filter(item => item.index !== selectedIndex.value)
)

function selectImage(index: number) {
  if (index < 0 || index >= props.images.length) return

  selectedIndex.value = index
}

function nextImage() {
  if (props.images.length <= 1) return

  selectedIndex.value =
    (selectedIndex.value + 1) % props.images.length
}

function previousImage() {
  if (props.images.length <= 1) return

  selectedIndex.value =
    (selectedIndex.value - 1 + props.images.length) %
    props.images.length
}

function handleImageError(image: string) {
  if (!failedImages.value.includes(image)) {
    failedImages.value.push(image)
  }
}

function openGallery(index?: number) {
  if (!hasImages.value) return

  if (typeof index === 'number') {
    selectImage(index)
  }

  isGalleryOpen.value = true
}

function closeGallery() {
  isGalleryOpen.value = false
}

function handleKeyboard(event: KeyboardEvent) {
  if (!isGalleryOpen.value) return

  if (event.key === 'Escape') {
    closeGallery()
  }

  if (event.key === 'ArrowRight') {
    nextImage()
  }

  if (event.key === 'ArrowLeft') {
    previousImage()
  }
}

watch(
  () => props.images,
  () => {
    selectedIndex.value = 0
    failedImages.value = []
    isGalleryOpen.value = false
  },
  { deep: true },
)

watch(isGalleryOpen, (isOpen) => {
  if (isOpen) {
    window.addEventListener('keydown', handleKeyboard)
    document.body.style.overflow = 'hidden'
  } else {
    window.removeEventListener('keydown', handleKeyboard)
    document.body.style.overflow = ''
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyboard)
  document.body.style.overflow = ''
})
</script>

<template>
  <section class="w-full space-y-4">

    <!-- Main Gallery -->
    <!-- Main Stacked Gallery (Top Hero + Bottom 3-Column Thumbnails) -->
<div class="flex flex-col gap-3">

  <!-- Main Image -->
  <div
    class="group relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden
           rounded-xl bg-[#eae8df] shadow-sm sm:aspect-[16/10]"
    @click="openGallery()"
  >
    <img
      v-if="selectedImage && !isImageFailed"
      :src="selectedImage"
      :alt="props.roomName"
      class="h-full w-full object-cover transition-transform
             duration-700 group-hover:scale-105"
      @error="handleImageError(selectedImage)"
    />

    <div
      v-else
      class="flex h-full flex-col items-center justify-center
             text-[#8c8b82]"
    >
      <Icon name="lucide:image-off" class="mb-3 h-12 w-12" />
      <p class="text-sm font-medium">Image unavailable</p>
    </div>

    <!-- Subtle Hover Expand Pill -->
    <div
      v-if="hasImages"
      class="absolute inset-0 flex items-center justify-center
             bg-black/0 transition duration-300
             group-hover:bg-black/15"
    >
      <span
        class="flex items-center gap-2 rounded-full bg-white/95
               px-4 py-2 text-xs font-semibold text-[#172b43]
               opacity-0 shadow-md transition duration-300
               group-hover:opacity-100"
      >
        <Icon name="lucide:expand" class="h-3.5 w-3.5" />
        Expand view
      </span>
    </div>

    <!-- Previous Button -->
    <button
      v-if="props.images.length > 1"
      type="button"
      aria-label="Previous image"
      class="absolute left-3 top-1/2 z-10 flex h-9 w-9
             -translate-y-1/2 items-center justify-center
             rounded-full border border-white/60 bg-white/85
             text-[#172b43] opacity-0 shadow-md backdrop-blur-md
             transition-all duration-300 hover:scale-105
             hover:bg-[#c5a46d] hover:text-white group-hover:opacity-100"
      @click.stop="previousImage"
    >
      <Icon name="lucide:chevron-left" class="h-5 w-5" />
    </button>

    <!-- Next Button -->
    <button
      v-if="props.images.length > 1"
      type="button"
      aria-label="Next image"
      class="absolute right-3 top-1/2 z-10 flex h-9 w-9
             -translate-y-1/2 items-center justify-center
             rounded-full border border-white/60 bg-white/85
             text-[#172b43] opacity-0 shadow-md backdrop-blur-md
             transition-all duration-300 hover:scale-105
             hover:bg-[#c5a46d] hover:text-white group-hover:opacity-100"
      @click.stop="nextImage"
    >
      <Icon name="lucide:chevron-right" class="h-5 w-5" />
    </button>

    <!-- Image Counter -->
    <div
      v-if="hasImages"
      class="absolute bottom-3 right-3 rounded-md
             bg-black/60 px-2.5 py-1 text-xs font-medium
             text-white backdrop-blur-sm"
    >
      {{ selectedIndex + 1 }} / {{ props.images.length }}
    </div>
  </div>

  <!-- Bottom Thumbnail Row (3 Columns Directly Below Main Image) -->
  <div
    v-if="props.images.length > 1"
    class="grid grid-cols-3 gap-2.5 sm:gap-3"
  >
    <button
      v-for="(image, index) in props.images.slice(0, 3)"
      :key="index"
      type="button"
      :aria-label="`Select photo ${index + 1}`"
      class="group relative aspect-[4/3] w-full overflow-hidden
             rounded-lg bg-[#eae8df] transition-all duration-200
             focus:outline-none"
      :class="
        selectedIndex === index
          ? 'ring-2 ring-[#172b43] ring-offset-2 opacity-100'
          : 'opacity-80 hover:opacity-100'
      "
      @click="selectImage(index)"
    >
      <img
        :src="image"
        :alt="`${props.roomName} thumbnail ${index + 1}`"
        class="h-full w-full object-cover transition-transform
               duration-500 group-hover:scale-105"
        @error="handleImageError(image)"
      />

      <!-- "+X more" overlay on the 3rd thumbnail if there are more than 3 photos -->
      <div
        v-if="index === 2 && props.images.length > 3"
        class="absolute inset-0 flex items-center justify-center
               bg-black/45 backdrop-blur-[1px] transition
               group-hover:bg-black/55"
        @click.stop="openGallery(index)"
      >
        <span class="text-xs font-semibold text-white sm:text-sm">
          +{{ props.images.length - 3 }} more
        </span>
      </div>
    </button>
  </div>
</div>

<!-- Clean Minimal Gallery Footer -->
<div class="flex items-center justify-between pt-1">
  <p class="text-xs font-medium text-slate-500 sm:text-sm">
    {{ props.images.length }} {{ props.images.length === 1 ? 'photo' : 'photos' }} available
  </p>

  <button
    v-if="props.images.length > 1"
    type="button"
    class="inline-flex items-center gap-1.5 rounded-lg
           border border-slate-200 bg-white px-3 py-1.5
           text-xs font-semibold text-[#172b43] shadow-sm
           transition duration-200 hover:border-[#c5a46d]
           hover:bg-[#c5a46d] hover:text-white sm:text-sm"
    @click="openGallery()"
  >
    <Icon name="lucide:images" class="h-3.5 w-3.5" />
    View all photos
  </button>
</div>

<!-- Fullscreen Preview Modal -->
<Teleport to="body">
  <Transition name="gallery">
    <div
      v-if="isGalleryOpen"
      class="fixed inset-0 z-[100] flex flex-col
             bg-[#101820]/[0.97] p-4 text-white
             sm:p-6 lg:p-8"
      @click.self="closeGallery"
    >
      <!-- Header -->
      <header class="flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold uppercase
                    tracking-[0.2em] text-[#c5a46d]">
            Photo Gallery
          </p>

          <h2 class="mt-1 text-lg font-semibold sm:text-xl">
            {{ props.roomName }}
          </h2>

          <p class="mt-1 text-sm text-white/50">
            Photo {{ selectedIndex + 1 }} of
            {{ props.images.length }}
          </p>
        </div>

        <button
          type="button"
          aria-label="Close gallery"
          class="flex h-11 w-11 items-center justify-center
                 rounded-full border border-white/20
                 bg-white/10 text-white transition
                 hover:rotate-90 hover:bg-white/20"
          @click="closeGallery"
        >
          <Icon name="lucide:x" class="h-5 w-5" />
        </button>
      </header>

      <!-- Main Preview -->
      <div
        class="relative flex min-h-0 flex-1 items-center
               justify-center py-6"
      >
        <img
          v-if="selectedImage && !isImageFailed"
          :key="selectedImage"
          :src="selectedImage"
          :alt="props.roomName"
          class="max-h-full max-w-full rounded-xl
                 object-contain shadow-2xl"
          @error="handleImageError(selectedImage)"
        />

        <p v-else class="text-white/60">
          Image unavailable
        </p>

        <!-- Previous -->
        <button
          v-if="props.images.length > 1"
          type="button"
          aria-label="Previous image"
          class="absolute left-0 flex h-12 w-12 items-center
                 justify-center rounded-full border border-white/20
                 bg-white/10 text-white backdrop-blur-md
                 transition hover:scale-110 hover:bg-[#c5a46d]
                 sm:left-4 sm:h-14 sm:w-14"
          @click="previousImage"
        >
          <Icon name="lucide:chevron-left" class="h-7 w-7" />
        </button>

        <!-- Next -->
        <button
          v-if="props.images.length > 1"
          type="button"
          aria-label="Next image"
          class="absolute right-0 flex h-12 w-12 items-center
                 justify-center rounded-full border border-white/20
                 bg-white/10 text-white backdrop-blur-md
                 transition hover:scale-110 hover:bg-[#c5a46d]
                 sm:right-4 sm:h-14 sm:w-14"
          @click="nextImage"
        >
          <Icon name="lucide:chevron-right" class="h-7 w-7" />
        </button>
      </div>

      <!-- Thumbnail Navigation -->
      <div class="mx-auto w-full max-w-4xl">
        <p class="mb-3 text-center text-xs text-white/50">
          Select a photo to preview
        </p>

        <div class="flex justify-start gap-3 overflow-x-auto pb-3">
          <button
            v-for="(image, index) in props.images"
            :key="index"
            type="button"
            :aria-label="`Select photo ${index + 1}`"
            class="h-16 w-24 shrink-0 overflow-hidden
                   rounded-lg border-2 transition-all
                   sm:h-20 sm:w-28"
            :class="selectedIndex === index
              ? 'border-[#c5a46d] opacity-100'
              : 'border-transparent opacity-50 hover:opacity-100'"
            @click="selectImage(index)"
          >
            <img
              :src="image"
              :alt="`Photo ${index + 1}`"
              class="h-full w-full object-cover"
            />
          </button>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>

  </section>
</template>

<style scoped>
.gallery-enter-active,
.gallery-leave-active {
  transition: opacity 0.25s ease;
}

.gallery-enter-from,
.gallery-leave-to {
  opacity: 0;
}
</style>
