<script setup lang="ts">
import { reactive, ref } from 'vue'

definePageMeta({
  layout: 'superadmin',
  public: true,
})

const emailSettings = reactive({
  senderName: 'The Aurelia Grand Reservations',
  senderEmail: 'reservations@aureliagrand.com',
  smtpHost: 'smtp.mailservice.internal',
  smtpPort: '587',
  smtpSecret: '',
})

const paymentSettings = reactive({
  supportedMethods: ['Cash (Front Desk)', 'Bank Transfer', 'Simulated Online Payment'],
  currency: 'USD',
  instructions: 'A 1-night deposit is required to confirm reservations. Remaining balance is settled upon arrival or check-out.',
})

const smtpMessage = ref('')
const saveMessage = ref('')

function testConnection() {
  smtpMessage.value = 'Connection testing is a preview only; no SMTP service is connected.'
}

function saveSettings() {
  saveMessage.value = 'Settings updated in this preview only. Changes are not saved to a server.'
}
</script>

<template>
  <section class="space-y-5">
    <form class="space-y-5" @submit.prevent="saveSettings">
      <section class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div class="mb-5 flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-start">
          <div>
            <h2 class="font-display text-xl font-semibold text-slate-800">Email Configuration (SMTP)</h2>
            <p class="mt-1 text-sm text-slate-500">
              Configure the sender and mail server used for reservation emails.
            </p>
            <p class="mt-1 text-xs text-slate-400">
              SMTP secrets are masked in this preview; secure backend storage is not connected.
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
              placeholder="Hotel reservations"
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
              placeholder="reservations@example.com"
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
          <label class="space-y-1.5 sm:col-span-2">
            <span class="text-xs font-medium text-slate-700">SMTP Secret Key / App Password</span>
            <input
              v-model="emailSettings.smtpSecret"
              type="password"
              autocomplete="new-password"
              class="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="Enter SMTP secret or app password"
            >
          </label>
        </div>
        <p v-if="smtpMessage" class="mt-4 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800" role="status">
          {{ smtpMessage }}
        </p>
      </section>

      <section class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div class="mb-5 border-b border-slate-200 pb-4">
          <h2 class="font-display text-xl font-semibold text-slate-800">Payment Configuration</h2>
          <p class="mt-1 text-sm text-slate-500">
            Configure supported methods, display currency, and guest payment instructions.
          </p>
        </div>

        <div class="grid gap-5 sm:grid-cols-2">
          <fieldset class="space-y-2">
            <legend class="mb-2 text-xs font-medium text-slate-700">Supported Methods</legend>
            <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                v-model="paymentSettings.supportedMethods"
                type="checkbox"
                value="Cash (Front Desk)"
                class="h-4 w-4 accent-primary"
              >
              Cash (Front Desk)
            </label>
            <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                v-model="paymentSettings.supportedMethods"
                type="checkbox"
                value="Bank Transfer"
                class="h-4 w-4 accent-primary"
              >
              Bank Transfer
            </label>
            <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                v-model="paymentSettings.supportedMethods"
                type="checkbox"
                value="Simulated Online Payment"
                class="h-4 w-4 accent-primary"
              >
              Simulated Online Payment
            </label>
          </fieldset>

          <label class="space-y-1.5">
            <span class="text-xs font-medium text-slate-700">Default Currency</span>
            <select
              v-model="paymentSettings.currency"
              class="w-full cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
              <option value="KHR">KHR (៛) — Cambodian Riel</option>
            </select>
          </label>

          <label class="space-y-1.5 sm:col-span-2">
            <span class="text-xs font-medium text-slate-700">Payment Instructions</span>
            <textarea
              v-model.trim="paymentSettings.instructions"
              rows="3"
              class="w-full resize-y rounded-md border border-slate-200 px-3 py-2.5 text-sm leading-6 text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              placeholder="Explain deposits, balances, or accepted payment details for guests."
            />
          </label>
        </div>

        <div class="mt-5 flex flex-col-reverse items-start justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
          <p v-if="saveMessage" class="text-xs text-emerald-700" role="status">
            {{ saveMessage }}
          </p>
          <span v-else class="text-xs text-slate-400">
            Preview only · Settings are not saved to a server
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
