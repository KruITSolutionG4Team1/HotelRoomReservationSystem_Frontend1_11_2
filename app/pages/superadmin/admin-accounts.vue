<script setup lang="ts">
import { reactive, ref } from 'vue'

definePageMeta({
  layout: 'superadmin',
  public: true,
})

type AdminAccount = {
  id: string
  fullName: string
  email: string
  avatarSrc?: string
  createdDate: string
  status: 'Active' | 'Suspended'
}

const accounts = ref<AdminAccount[]>([
  {
    id: 'ADM-001',
    fullName: 'Arthur Lin',
    email: 'a.lin@aureliagrand.com',
    createdDate: 'Jan 10, 2026',
    status: 'Active',
  },
  {
    id: 'ADM-002',
    fullName: 'Beatrice Holloway',
    email: 'b.holloway@aureliagrand.com',
    createdDate: 'Mar 18, 2026',
    status: 'Active',
  },
  {
    id: 'ADM-003',
    fullName: 'Victor Sterling',
    email: 'v.sterling@aureliagrand.com',
    createdDate: 'Feb 02, 2026',
    status: 'Suspended',
  },
])

const form = reactive({ fullName: '', email: '', avatarSrc: '', password: '' })
const editingAccountId = ref<string | null>(null)
const isDialogOpen = ref(false)
const avatarError = ref('')
const avatarFileName = ref('')

function openCreateDialog() {
  editingAccountId.value = null
  form.fullName = ''
  form.email = ''
  form.avatarSrc = ''
  form.password = ''
  avatarError.value = ''
  avatarFileName.value = ''
  isDialogOpen.value = true
}

function openEditDialog(account: AdminAccount) {
  editingAccountId.value = account.id
  form.fullName = account.fullName
  form.email = account.email
  form.avatarSrc = account.avatarSrc ?? ''
  form.password = ''
  avatarError.value = ''
  avatarFileName.value = ''
  isDialogOpen.value = true
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Could not read the selected image.'))
      }
    }
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

async function handleAvatarChange(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return

  const file = input.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    avatarError.value = 'Choose an image file.'
    input.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    avatarError.value = 'Choose an image smaller than 5 MB.'
    input.value = ''
    return
  }

  try {
    form.avatarSrc = await readImageAsDataUrl(file)
    avatarFileName.value = file.name
    avatarError.value = ''
  } catch (error) {
    avatarError.value = error instanceof Error ? error.message : 'Could not read the selected image.'
  } finally {
    input.value = ''
  }
}

function removeAvatar() {
  form.avatarSrc = ''
  avatarFileName.value = ''
  avatarError.value = ''
}

function saveAccount() {
  const fullName = form.fullName.trim()
  const email = form.email.trim()
  const password = form.password
  if (!fullName || !email || password.length < 8) return

  if (editingAccountId.value) {
    const account = accounts.value.find(({ id }) => id === editingAccountId.value)
    if (account) {
      account.fullName = fullName
      account.email = email
      account.avatarSrc = form.avatarSrc || undefined
    }
  } else {
    const nextId = String(accounts.value.length + 1).padStart(3, '0')
    accounts.value.push({
      id: `ADM-${nextId}`,
      fullName,
      email,
      avatarSrc: form.avatarSrc || undefined,
      createdDate: new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }).format(new Date()),
      status: 'Active',
    })
  }

  form.password = ''
  isDialogOpen.value = false
}

function toggleAccountStatus(account: AdminAccount) {
  account.status = account.status === 'Active' ? 'Suspended' : 'Active'
}

function deleteAccount(account: AdminAccount) {
  if (!window.confirm(`Delete the admin account for ${account.fullName}?`)) return

  accounts.value = accounts.value.filter(({ id }) => id !== account.id)
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <p class="max-w-2xl text-sm leading-6 text-slate-600">
        Create, edit, activate, or suspend Hotel Admin accounts. Admins cannot manage Super Admin accounts.
      </p>
      <button
        type="button"
        class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        @click="openCreateDialog"
      >
        <Icon name="lucide:user-plus" class="h-4 w-4" />
        Create Admin
      </button>
    </div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[960px] table-fixed text-left text-sm">
          <thead class="bg-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th class="w-[11%] px-4 py-3.5">Admin ID</th>
              <th class="w-[19%] px-4 py-3.5">Full Name</th>
              <th class="w-[25%] px-4 py-3.5">Email</th>
              <th class="w-[13%] px-4 py-3.5">Created Date</th>
              <th class="w-[11%] px-4 py-3.5">Status</th>
              <th class="w-[21%] px-4 py-3.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 text-slate-700">
            <tr v-for="account in accounts" :key="account.id" class="transition hover:bg-slate-50/70">
              <td class="px-4 py-4 font-semibold text-[#24364b]">{{ account.id }}</td>
              <td class="px-4 py-4">
                <div class=" flex min-w-0 items-center gap-3">
                  <CommonBaseAvatar
                    :src="account.avatarSrc"
                    :name="account.fullName"
                    :alt="`${account.fullName} avatar`"
                    size="sm"
                    variant="neutral"
                    class="cursor-pointer"
                  />
                  <span class="truncate font-medium text-slate-800">{{ account.fullName }}</span>
                </div>
              </td>
              <td class="break-all px-4 py-4 text-slate-600">{{ account.email }}</td>
              <td class="px-4 py-4 text-slate-600">{{ account.createdDate }}</td>
              <td class="px-4 py-4">
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  :class="account.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'"
                >
                  {{ account.status }}
                </span>
              </td>
              <td class="px-4 py-4">
                <div class="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    class="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
                    @click="openEditDialog(account)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2"
                    :class="account.status === 'Active'
                      ? 'border-rose-100 bg-white text-rose-600 hover:bg-rose-50 focus-visible:outline-rose-500 '
                      : 'border-primary bg-primary text-white hover:bg-primary-hover focus-visible:outline-primary'"
                    @click="toggleAccountStatus(account)"
                  >
                    {{ account.status === 'Active' ? 'Suspend' : 'Activate' }}
                  </button>
                  <button
                    type="button"
                    class="cursor-pointer rounded-md border border-rose-100 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                    :aria-label="`Delete ${account.fullName}`"
                    @click="deleteAccount(account)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="accounts.length === 0">
              <td colspan="6" class="px-4 py-12 text-center text-sm text-slate-500">
                No admin accounts yet. Select “Create Admin” to add one.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <p class="text-right text-xs text-slate-400">Preview data only · Changes are not saved to a server</p>

    <div
      v-if="isDialogOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="presentation"
      @click.self="isDialogOpen = false"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
        class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <div class="mb-5">
          <h2 id="admin-dialog-title" class="text-lg font-semibold text-[#24364b]">
            {{ editingAccountId ? 'Edit Admin' : 'Create Admin' }}
          </h2>
          <p class="mt-1 text-sm text-slate-500">Enter the Hotel Admin’s account details.</p>
        </div>

        <form class="space-y-4" @submit.prevent="saveAccount">
          <div class="flex items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-primary/50">
            <CommonBaseAvatar
              :src="form.avatarSrc"
              :name="form.fullName"
              :alt="`${form.fullName || 'Admin'} avatar preview`"
              size="xl"
              variant="neutral"
              bordered
            />
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-slate-800">Profile photo</p>
              <p class="mt-1 truncate text-xs text-slate-500">
                {{ avatarFileName || (form.avatarSrc ? 'Current photo selected' : 'Add a photo to personalize this account') }}
              </p>
              <p id="avatar-file-help" class="mt-1 text-[11px] text-slate-400">
                JPG, PNG, or other image · Up to 5 MB
              </p>
              <input
                id="admin-avatar-upload"
                type="file"
                accept="image/*"
                class="peer sr-only"
                aria-describedby="avatar-file-help"
                @change="handleAvatarChange"
              >
              <div class="mt-3 flex flex-wrap items-center gap-2">
                <label
                  for="admin-avatar-upload"
                  class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2"
                >
                  <Icon name="lucide:upload" class="h-3.5 w-3.5" />
                  {{ form.avatarSrc ? 'Change photo' : 'Choose photo' }}
                </label>
                <button
                  v-if="form.avatarSrc"
                  type="button"
                  class="cursor-pointer rounded-md px-2 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                  aria-label="Remove profile photo"
                  @click="removeAvatar"
                >
                  Remove
                </button>
              </div>
              <p v-if="avatarError" class="mt-2 text-xs font-medium text-rose-600" role="alert">
                {{ avatarError }}
              </p>
            </div>
          </div>
          <label class="block space-y-1.5">
            <span class="text-sm font-medium text-slate-700">Full name</span>
            <input
              v-model="form.fullName"
              required
              autocomplete="name"
              class="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#24364b] focus:ring-2 focus:ring-[#24364b]/15"
              placeholder="e.g. Alex Morgan"
            >
          </label>
          <label class="block space-y-1.5">
            <span class="text-sm font-medium text-slate-700">Email address</span>
            <input
              v-model="form.email"
              required
              type="email"
              autocomplete="email"
              class="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#24364b] focus:ring-2 focus:ring-[#24364b]/15"
              placeholder="name@hotel.com"
            >
          </label>
          <label class="block space-y-1.5">
            <span class="text-sm font-medium text-slate-700">
              {{ editingAccountId ? 'New password' : 'Password' }}
            </span>
            <input
              v-model="form.password"
              required
              type="password"
              minlength="8"
              autocomplete="new-password"
              class="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-[#24364b] focus:ring-2 focus:ring-[#24364b]/15"
              placeholder="At least 8 characters"
            >
          </label>
          <p class="rounded-md bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800" role="note">
            Preview only: passwords are not stored or sent to a server until backend support is added.
          </p>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="cursor-pointer rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              @click="isDialogOpen = false"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="cursor-pointer rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              {{ editingAccountId ? 'Save Changes' : 'Create Admin' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>
