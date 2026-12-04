
<script setup lang="ts">
definePageMeta({
  layout: 'auth'
})

useHead({
  title: 'Create Account | StayZen Hotel'
})
</script>

<template>
  <div class="register-card">

    <!-- Header -->
    <div class="register-header">
      <h1>Create Account</h1>
      <p>
        Public registration is available for hotel guests only.
      </p>
    </div>

    <!-- Register Form -->
    <form @submit.prevent>

      <!-- Full Name -->
      <div class="form-group">
        <label for="fullName">Full Name</label>

        <input
          id="fullName"
          type="text"
          placeholder="Enter your full name"
          autocomplete="name"
        />
      </div>

      <!-- Email -->
      <div class="form-group">
        <label for="email">Email Address</label>

        <input
          id="email"
          type="email"
          placeholder="example@gmail.com"
          autocomplete="email"
        />
      </div>

      <!-- Phone Number -->
      <div class="form-group">
        <label for="phone">Phone Number</label>

        <input
          id="phone"
          type="tel"
          placeholder="+855 12 345 678"
          autocomplete="tel"
        />
      </div>

      <!-- Password Row -->
      <div class="password-row">

        <div class="form-group">
          <label for="password">Password</label>

          <input
            id="password"
            type="password"
            placeholder="Min. 8 chars"
            autocomplete="new-password"
          />
        </div>

        <div class="form-group">
          <label for="confirmPassword">
            Confirm Password
          </label>

          <input
            id="confirmPassword"
            type="password"
            placeholder="Re-enter"
            autocomplete="new-password"
          />
        </div>

      </div>

      <!-- Terms and Conditions -->
      <div class="terms-group">

        <input
          id="terms"
          type="checkbox"
        />

        <label for="terms">
          I agree to the StayZen Hotel
          <strong>Terms &amp; Conditions</strong>
          and booking policies.
        </label>

      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        class="register-button"
      >
        Create Account
      </button>

    </form>

    <!-- Footer -->
    <div class="register-footer">

      <p>
        Already have an account?

        <NuxtLink to="/auth/login">
          Sign In
        </NuxtLink>
      </p>

      <small>
        Staff and Admin accounts are created
        by authorized administrators.
      </small>

    </div>

  </div>
</template>

<style scoped>
.register-card {
  width: 100%;
  max-width: 450px;
  padding: 32px;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  box-sizing: border-box;
}

/* Header */
.register-header {
  margin-bottom: 24px;
}

.register-header h1 {
  font-family: Georgia, serif;
  font-size: 34px;
  font-weight: 600;
  color: #233548;
  margin: 0 0 8px;
}

.register-header p {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
  margin: 0;
}

/* Form Group */
.form-group {
  margin-bottom: 16px;
  min-width: 0;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

/* Input */
.form-group input {
  width: 100%;
  height: 42px;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background-color: #fcfcfc;
  font-size: 13px;
  color: #233548;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.form-group input:focus {
  border-color: #233548;
  box-shadow: 0 0 0 3px rgba(35, 53, 72, 0.08);
}

.form-group input::placeholder {
  color: #9ca3af;
}

/* Password Row */
.password-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

/* Terms and Conditions */
.terms-group {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 20px;
}

.terms-group input {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  margin-top: 3px;
  accent-color: #233548;
}

.terms-group label {
  font-size: 12px;
  line-height: 1.6;
  color: #6b7280;
}

.terms-group strong {
  color: #233548;
}

/* Register Button */
.register-button {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 6px;
  background-color: #233548;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.register-button:hover {
  background-color: #354c63;
}

/* Footer */
.register-footer {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
  text-align: center;
}

.register-footer p {
  font-size: 13px;
  color: #6b7280;
  margin: 0 0 8px;
}

.register-footer a {
  color: #233548;
  font-weight: 600;
  text-decoration: none;
}

.register-footer a:hover {
  text-decoration: underline;
}

.register-footer small {
  font-size: 11px;
  color: #6b7280;
  line-height: 1.6;
}

/* Responsive */
@media (max-width: 480px) {
  .register-card {
    padding: 24px;
  }

  .password-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>

