<script setup lang="ts">
definePageMeta(
    {layout: false}
)
</script>

<template>
 <CommonBaseInput
 v-model="password"
            label="Password"
            required
            :disabled="isDisabled"
            :loading="isLoading"
            :error="showErrors ? 'Password must be at least 8 characters.' : ''"

 >

 </CommonBaseInput>

</template>