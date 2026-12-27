<script setup lang="ts">
import { reactive, ref } from 'vue'
import { superAdminPreviewService } from '~/services/superAdminPreviewService'

definePageMeta({
  layout: 'superadmin',
})

const initialSettings = await superAdminPreviewService.getSystemSettings()
const emailSettings = reactive({ ...initialSettings.email })
const smtpMessage = ref('')
const saveMessage = ref('')
const saveSucceeded = ref<boolean | null>(null)

async function testConnection() {
  const result = await superAdminPreviewService.testSmtpConnection()
  smtpMessage.value = result.message
}

async function saveSettings() {
  const result = await superAdminPreviewService.saveSystemSettings({
    email: {
      senderName: emailSettings.senderName,
      senderEmail: emailSettings.senderEmail,
      smtpHost: emailSettings.smtpHost,
      smtpPort: emailSettings.smtpPort,
    },
  })

  saveSucceeded.value = result.succeeded
  saveMessage.value = result.message
}
</script>

<template>
  <section class="space-y-5">
    <header>
      <p class="text-xs font-semibold uppercase tracking-widest text-[#b08b52]">Platform Governance</p>
      <h1 class="mt-2 text-2xl font-bold text-[#172b43] sm:text-3xl">Global System Settings</h1>
      <p class="mt-2 text-sm leading-6 text-slate-600">
        Configure application-wide email delivery used for system notifications.
      </p>
    </header>

    <form class="space-y-5" @submit.prevent="saveSettings">
      <section class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div class="mb-5 flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-start">
          <div>
            <h2 class="font-display text-xl font-semibold text-slate-800">Platform email delivery</h2>
            <p class="mt-1 text-sm text-slate-500">
              Set the sender identity and mail server for application-wide messages.
            </p>
            <p class="mt-1 text-xs text-slate-400">
              Preview data only. Secure credential management and server updates are unavailable here.
            </p>
          </div>
          <button
            type="button"
            class="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            @click="testConnection"
          >
            <Icon name="lucide:plug-zap" class="mr-2 h-4 w-4" />
            Test Connection
          </button>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="space-y-1.5">
            <span class="text-xs font-medium text-slate-700">Sender Name</span>
            <input
              v-model.trim="emailSettings.senderName"
              required
              autocomplete="organization"
              class="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="StayZen system notifications"
            >
          </label>
          <label class="space-y-1.5">
            <span class="text-xs font-medium text-slate-700">Sender Email</span>
            <input
              v-model.trim="emailSettings.senderEmail"
              required
              type="email"
              autocomplete="email"
              class="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="no-reply@example.com"
            >
          </label>
          <label class="space-y-1.5">
            <span class="text-xs font-medium text-slate-700">SMTP Host</span>
            <input
              v-model.trim="emailSettings.smtpHost"
              required
              autocomplete="off"
              class="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="smtp.example.com"
            >
          </label>
          <label class="space-y-1.5">
            <span class="text-xs font-medium text-slate-700">SMTP Port</span>
            <input
              v-model.trim="emailSettings.smtpPort"
              required
              type="number"
              min="1"
              max="65535"
              inputmode="numeric"
              class="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="587"
            >
          </label>
        </div>

        <p v-if="smtpMessage" class="mt-4 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800" role="status">
          {{ smtpMessage }}
        </p>

        <div class="mt-5 flex flex-col-reverse items-start justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
          <p
            v-if="saveMessage"
            class="rounded-md px-3 py-2 text-xs"
            :class="saveSucceeded ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'"
            role="status"
          >
            {{ saveMessage }}
          </p>
          <span v-else class="text-xs text-slate-400">
            Preview only · Values are not saved to a server
          </span>
          <button
            type="submit"
            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Icon name="lucide:save" class="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </section>
    </form>
  </section>
</template>
