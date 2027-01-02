<script setup lang="ts">
import { roomAdminService } from '~/services/admin/roomAdminService'
import { normalizeApiError } from '~/utils/normalizeApiError'
import type { RoomType, RoomTypeCategory } from '~/types/admin'

definePageMeta({
  layout: 'admin',
  roles: ['HOTEL_ADMIN'],
})

const toast = useToast()

const roomTypes = ref<RoomType[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// Create / Edit Modal State
const showModal = ref(false)
const editingId = ref<string | null>(null)
const saving = ref(false)
const amenityInput = ref('')

const categoryOptions: RoomTypeCategory[] = ['STANDARD', 'DELUXE', 'SUITE', 'FAMILY']

const form = reactive({
  name: '',
  description: '',
  basePrice: 0,
  maxOccupancy: 2,
  category: 'STANDARD' as RoomTypeCategory,
  bedType: '',
  roomSize: null as number | null,
  amenities: [] as string[],
  isActive: true,
})

async function fetchRoomTypes() {
  loading.value = true
  error.value = null
  try {
    roomTypes.value = await roomAdminService.getRoomTypes()
  } catch (err) {
    error.value = normalizeApiError(err).message
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  editingId.value = null
  form.name = ''
  form.description = ''
  form.basePrice = 0
  form.maxOccupancy = 2
  form.category = 'STANDARD'
  form.bedType = ''
  form.roomSize = null
  form.amenities = []
  form.isActive = true
  amenityInput.value = ''
  showModal.value = true
}

function openEditModal(rt: RoomType) {
  editingId.value = rt.id
  form.name = rt.name
  form.description = rt.description
  form.basePrice = rt.basePrice
  form.maxOccupancy = rt.maxOccupancy
  form.category = rt.category ?? 'STANDARD'
  form.bedType = rt.bedType ?? ''
  form.roomSize = rt.roomSize ?? null
  form.amenities = [...rt.amenities]
  form.isActive = rt.isActive
  amenityInput.value = ''
  showModal.value = true
}

function addAmenity() {
  const val = amenityInput.value.trim()
  if (val && !form.amenities.includes(val)) {
    form.amenities.push(val)
  }
  amenityInput.value = ''
}

function removeAmenity(index: number) {
  form.amenities.splice(index, 1)
}

async function handleSave() {
  if (!form.name.trim()) {
    toast.error('Room type name is required.')
    return
  }
  if (form.roomSize != null && form.roomSize > 0 && form.roomSize < 9) {
    toast.error('Room size must be at least 9 m².')
    return
  }
  saving.value = true
  try {
    const payload = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      basePrice: form.basePrice,
      maxOccupancy: form.maxOccupancy,
      bedType: form.bedType.trim() || undefined,
      roomSize: form.roomSize != null && form.roomSize > 0 ? form.roomSize : undefined,
    }

    let id = editingId.value
    if (id) {
      const wasActive = roomTypes.value.find((r) => r.id === id)?.isActive
      await roomAdminService.updateRoomType(id, payload)
      if (wasActive !== form.isActive) {
        await roomAdminService.setRoomTypeActive(id, form.isActive)
      }
      toast.success('Room type updated.')
    } else {
      const created = await roomAdminService.createRoomType({
        ...payload,
        active: form.isActive,
      })
      id = created.id
      toast.success('Room type created.')
    }

    await roomAdminService.syncRoomTypeFacilities(id, form.amenities)

    showModal.value = false
    await fetchRoomTypes()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    saving.value = false
  }
}

async function handleImageUpload(roomTypeId: string, event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    await roomAdminService.uploadRoomTypeImage(roomTypeId, file)
    toast.success('Image uploaded.')
    await fetchRoomTypes()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  } finally {
    input.value = ''
  }
}

async function handleDeleteImage(roomTypeId: string, imageId: string) {
  try {
    await roomAdminService.deleteRoomTypeImage(roomTypeId, imageId)
    toast.success('Image removed.')
    await fetchRoomTypes()
  } catch (err) {
    toast.error(normalizeApiError(err).message)
  }
}

onMounted(fetchRoomTypes)
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] p-6 space-y-6 font-sans">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          Room Types
        </h1>
        <p class="text-sm text-[#34495E]">
          Manage room categories, descriptions, amenities, and images.
        </p>
      </div>
      <button
        class="rounded-lg bg-[#26364A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#34495E] transition"
        @click="openCreateModal"
      >
        + Create Room Type
      </button>
    </div>

    <CommonApiError v-if="error" :error="error" retryable @retry="fetchRoomTypes" />

    <div v-else-if="loading" class="py-16 text-center text-sm text-[#34495E]">
      Loading room types...
    </div>

    <!-- Room Type Cards -->
    <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="rt in roomTypes"
        :key="rt.id"
        class="flex flex-col justify-between rounded-xl border border-[#D6C2A3]/40 bg-white p-5 shadow-sm space-y-4"
      >
        <div class="space-y-3">
          <!-- Title & Status -->
          <div class="flex items-start justify-between gap-2">
            <div>
              <h2 class="text-lg font-semibold text-[#26364A]">{{ rt.name }}</h2>
              <p class="text-sm font-medium text-[#34495E]">
                ${{ rt.basePrice }}/night · Max {{ rt.maxOccupancy }} guests
                <span v-if="rt.category" class="text-[#8A7561]"> · {{ rt.category }}</span>
              </p>
            </div>
            <span
              :class="[
                'rounded-full px-2.5 py-0.5 text-xs font-medium',
                rt.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600',
              ]"
            >
              ● {{ rt.isActive ? 'Active' : 'Inactive' }}
            </span>
          </div>

          <p class="text-sm text-slate-600 line-clamp-3">{{ rt.description }}</p>

          <!-- Amenities -->
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="a in rt.amenities"
              :key="a"
              class="rounded-md bg-[#F7F5F0] border border-[#D6C2A3]/50 px-2 py-0.5 text-xs text-[#26364A]"
            >
              {{ a }}
            </span>
          </div>

          <!-- Images -->
          <div class="space-y-2 pt-2 border-t border-slate-100">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-[#34495E]">Images ({{ rt.images.length }})</span>
              <label class="cursor-pointer text-xs font-medium text-[#26364A] underline hover:text-[#34495E]">
                + Upload
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="handleImageUpload(rt.id, $event)"
                />
              </label>
            </div>
            <div v-if="rt.images.length" class="flex gap-2 overflow-x-auto pb-1">
              <div v-for="img in rt.images" :key="img.id" class="relative shrink-0">
                <img :src="img.url" alt="Room" class="h-14 w-20 rounded-md object-cover border" />
                <button
                  class="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] text-white"
                  @click="handleDeleteImage(rt.id, img.id)"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        </div>

        <button
          class="w-full rounded-lg border border-slate-200 py-2 text-sm font-medium text-[#26364A] hover:bg-[#F7F5F0] transition"
          @click="openEditModal(rt)"
        >
          Edit Room Type
        </button>
      </div>
    </div>

    <!-- Create / Edit Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl space-y-4">
        <h2 class="text-xl font-semibold text-[#26364A]" style="font-family: 'Playfair Display', serif">
          {{ editingId ? 'Edit Room Type' : 'Create Room Type' }}
        </h2>

        <div class="space-y-3">
          <div>
            <label class="block text-xs font-medium text-[#34495E] mb-1">Name</label>
            <input v-model="form.name" type="text" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label class="block text-xs font-medium text-[#34495E] mb-1">Category</label>
            <select v-model="form.category" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-medium text-[#34495E] mb-1">Base Price ($)</label>
              <input v-model.number="form.basePrice" type="number" min="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-medium text-[#34495E] mb-1">Max Occupancy</label>
              <input v-model.number="form.maxOccupancy" type="number" min="1" max="50" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-medium text-[#34495E] mb-1">Size (m²)</label>
              <input
                v-model.number="form.roomSize"
                type="number"
                min="9"
                step="0.5"
                placeholder="optional"
                class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-medium text-[#34495E] mb-1">Bed Type</label>
            <input
              v-model="form.bedType"
              type="text"
              placeholder="e.g. King Bed, Twin Beds"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[#34495E] mb-1">Description</label>
            <textarea v-model="form.description" rows="3" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <!-- Amenities Editor -->
          <div>
            <label class="block text-xs font-medium text-[#34495E] mb-1">Amenities</label>
            <div class="flex gap-2">
              <input
                v-model="amenityInput"
                type="text"
                placeholder="e.g. Wi-Fi, King Bed, Balcony"
                class="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                @keyup.enter.prevent="addAmenity"
              />
              <button
                type="button"
                class="rounded-lg bg-[#D6C2A3] px-3 py-2 text-sm font-medium text-[#26364A]"
                @click="addAmenity"
              >
                Add
              </button>
            </div>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <span
                v-for="(item, idx) in form.amenities"
                :key="item"
                class="inline-flex items-center gap-1 rounded-md bg-[#F7F5F0] px-2 py-1 text-xs text-[#26364A]"
              >
                {{ item }}
                <button type="button" class="text-red-600 font-bold" @click="removeAmenity(idx)">×</button>
              </span>
            </div>
          </div>

          <label class="flex items-center gap-2 text-sm text-[#26364A]">
            <input v-model="form.isActive" type="checkbox" class="rounded border-slate-300" />
            Active Room Type
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            class="rounded-lg border border-slate-200 px-4 py-2 text-sm text-[#26364A]"
            :disabled="saving"
            @click="showModal = false"
          >
            Cancel
          </button>
          <button
            class="rounded-lg bg-[#26364A] px-4 py-2 text-sm font-medium text-white hover:bg-[#34495E] disabled:opacity-50"
            :disabled="saving"
            @click="handleSave"
          >
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>