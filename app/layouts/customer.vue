<template>
  <CommonBaseButton
  variant="primary",
  
  >
<div>
  Submit
</div>
  </CommonBaseButton>
  <CommonBaseButton
  variant="secondary",
  
  >
<div>
  Submit
</div>
  </CommonBaseButton>
  <CommonBaseButton
  variant="outline",
  
  >
<div>
  Submit

</div>
  </CommonBaseButton>
  <CommonBaseButton
  variant="danger",
  
  >
<div>
  Submit
</div>
  </CommonBaseButton>
<div class="min-h-screen bg-[#f7f6f1] text-[#19362f]">
    <header class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5 sm:px-10 ">
      <NuxtLink class="flex items-center gap-3 text-lg font-semibold tracking-tight" to="/">
        <span class="grid size-10 place-items-center rounded-full bg-[#234d40] font-serif text-xl text-white">H</span>
        <span>Harbor<span class="font-normal text-[#82908a]"> &amp; House</span></span>
      </NuxtLink>
      <span class="hidden text-sm text-[#52655f] sm:block">Guest workspace</span>
      <NuxtLink class="text-sm font-medium text-[#234d40] hover:underline" to="/">Back to home</NuxtLink>
    </header>
    <slot />
    <footer class="mx-auto mt-16 max-w-7xl border-t border-[#e7e9e1] px-6 py-7 text-sm text-[#82908a] sm:px-10">
      Harbor &amp; House <span class="px-2">·</span> Made for a more comfortable stay
    </footer>
  </div>
</template>
