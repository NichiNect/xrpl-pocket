<template>
  <div class="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
    <header class="border-b border-gray-200 dark:border-gray-800">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <h1 class="text-xl font-bold">
          XRPLPocket
        </h1>
        <nav class="flex items-center gap-4">
          <NuxtLink
            to="/"
            class="text-sm hover:underline"
          >
            Home
          </NuxtLink>
          <NuxtLink
            to="/wallet"
            class="text-sm hover:underline"
          >
            Wallet
          </NuxtLink>
          <NuxtLink
            to="/settings"
            class="text-sm hover:underline"
          >
            Settings
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-4 py-8">
      <slot />
    </main>
  </div>
</template>
