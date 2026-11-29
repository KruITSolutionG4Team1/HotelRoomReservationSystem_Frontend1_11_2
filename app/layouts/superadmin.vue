<template>
  <div class="workspace-layout">
    <header class="workspace-header">
      <NuxtLink class="brand" to="/">
        <span class="brand-mark">H</span><span>Harbor<span class="brand-light"> &amp; House</span></span>
      </NuxtLink>
      <span class="workspace-label">System administration workspace</span>
      <NuxtLink class="header-link" to="/">Back to home</NuxtLink>
    </header>
    <slot />
    <footer class="workspace-footer">Harbor &amp; House <span>·</span> Made for a more comfortable stay</footer>
  </div>
</template>
