<template>
  <!-- 1. Custom Home Content: Full Page Mode (100% preserved) -->
  <div v-if="hasHomeContent" class="min-h-screen">
    <iframe
      v-if="isHomeContentUrl"
      :src="homeContent.trim()"
      class="h-screen w-full border-0"
      allowfullscreen
    ></iframe>
    <div v-else v-html="homeContent"></div>
  </div>

  <!-- 2. Compact Home Mode (Refined Art Design Pro Minimal Card) -->
  <div
    v-else-if="compactHomeEnabled"
    data-testid="compact-home"
    class="art-home-root flex min-h-screen flex-col"
  >
    <header class="art-nav-bar">
      <nav class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div class="flex min-w-0 items-center gap-3">
          <div class="art-brand-icon">
            <img :src="siteLogo || '/logo.svg'" alt="Logo" class="h-full w-full object-contain" />
          </div>
          <span class="truncate text-base font-bold tracking-tight">{{ siteName }}</span>
        </div>
        <div class="flex items-center gap-2">
          <LocaleSwitcher />
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="art-nav-icon"
            :title="t('home.viewDocs')"
          >
            <Icon name="book" size="md" />
          </a>
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="art-nav-pill"
            :title="t('nav.modelPlaza')"
          >
            <Icon name="grid" size="sm" />
            <span class="hidden sm:inline">{{ t('nav.modelPlaza') }}</span>
          </router-link>
          <button
            type="button"
            class="art-nav-icon"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
            @click="toggleDark"
          >
            <Icon v-if="isDark" name="sun" size="md" />
            <Icon v-else name="moon" size="md" />
          </button>
          <router-link :to="isAuthenticated ? dashboardPath : '/login'" class="btn btn-primary btn-sm">
            {{ isAuthenticated ? t('home.dashboard') : t('home.login') }}
          </router-link>
        </div>
      </nav>
    </header>

    <main class="relative flex flex-1 items-center justify-center px-4 py-16">
      <div class="art-compact-card">
        <div class="art-brand-icon mx-auto mb-5 h-16 w-16 rounded-2xl p-2">
          <img :src="siteLogo || '/logo.svg'" alt="Logo" class="h-full w-full object-contain" />
        </div>
        <h1 class="text-3xl font-bold tracking-tight md:text-4xl">{{ siteName }}</h1>
        <p class="mt-3 text-sm leading-relaxed text-gray-600 dark:text-dark-300 md:text-base">
          {{ siteSubtitle }}
        </p>
        <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
          <router-link :to="isAuthenticated ? dashboardPath : '/login'" class="btn btn-primary px-6 py-2.5">
            {{ isAuthenticated ? t('home.goToDashboard') : t('home.login') }}
            <Icon name="arrowRight" size="sm" />
          </router-link>
          <router-link v-if="showModelPlazaEntry" to="/model-plaza" class="btn btn-secondary px-5 py-2.5">
            {{ t('nav.modelPlaza') }}
          </router-link>
        </div>
      </div>
    </main>

    <footer class="border-t border-gray-200/70 px-6 py-5 text-center text-xs text-gray-500 dark:border-dark-800 dark:text-dark-400">
      &copy; {{ currentYear }} {{ siteName }}
    </footer>
  </div>

  <!-- 3. Flagship Modern AI API Gateway Landing Page -->
  <div v-else class="art-home-root relative flex min-h-screen flex-col overflow-x-clip">
    <!-- Ambient Background Layer -->
    <div class="art-home-bg" aria-hidden="true">
      <div class="bg-grid"></div>
      <div class="bg-orb bg-orb-1"></div>
      <div class="bg-orb bg-orb-2"></div>
      <div class="bg-orb bg-orb-3"></div>
    </div>

    <!-- Sticky Glass Header -->
    <header class="art-nav-bar sticky top-0 z-40">
      <nav class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <!-- Brand -->
        <router-link to="/home" class="flex min-w-0 items-center gap-2.5">
          <div class="art-brand-icon">
            <img :src="siteLogo || '/logo.svg'" alt="Logo" class="h-full w-full object-contain" />
          </div>
          <span class="truncate text-base font-bold tracking-tight text-gray-900 dark:text-white">
            {{ siteName }}
          </span>
        </router-link>

        <!-- Center Section Links -->
        <div class="hidden items-center gap-1 md:flex">
          <a href="#features" class="art-nav-link">{{ copy.navFeatures }}</a>
          <a href="#providers" class="art-nav-link">{{ copy.navProviders }}</a>
          <a href="#quickstart" class="art-nav-link">{{ copy.navQuickstart }}</a>
          <router-link v-if="showModelPlazaEntry" to="/model-plaza" class="art-nav-link">
            {{ t('nav.modelPlaza') }}
          </router-link>
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="art-nav-link"
          >
            {{ t('home.docs') }}
          </a>
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-2">
          <LocaleSwitcher />

          <button
            type="button"
            class="art-nav-icon"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
            @click="toggleDark"
          >
            <Icon v-if="isDark" name="sun" size="md" />
            <Icon v-else name="moon" size="md" />
          </button>

          <button
            type="button"
            class="art-nav-icon hidden sm:inline-flex"
            :title="copy.themeTitle"
            @click="openDrawer"
          >
            <span class="h-3.5 w-3.5 rounded-full" :style="{ backgroundColor: state.primaryColor }"></span>
          </button>

          <router-link
            v-if="isAuthenticated"
            :to="dashboardPath"
            class="btn btn-primary btn-sm rounded-full px-3.5"
          >
            <span class="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px] font-bold">
              {{ userInitial || 'U' }}
            </span>
            <span>{{ t('home.dashboard') }}</span>
          </router-link>
          <router-link
            v-else
            to="/login"
            class="btn btn-primary btn-sm rounded-full px-4"
          >
            {{ t('home.login') }}
          </router-link>
        </div>
      </nav>
    </header>

    <main class="relative z-10 flex-1">
      <!-- ==================== HERO SECTION ==================== -->
      <section class="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-18">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <!-- Hero Left Copy -->
          <div class="text-center lg:col-span-6 lg:text-left">
            <div class="art-hero-eyebrow">
              <span class="live-dot"></span>
              <span>{{ copy.eyebrow }}</span>
            </div>

            <h1 class="art-hero-title">
              {{ siteName }}
              <span class="art-title-accent block">{{ copy.heroAccent }}</span>
            </h1>

            <p class="art-hero-desc">
              {{ siteSubtitle }}
            </p>

            <!-- Hero CTAs -->
            <div class="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start">
              <router-link
                :to="isAuthenticated ? dashboardPath : '/login'"
                class="btn btn-primary px-7 py-3 text-sm font-semibold"
              >
                <span>{{ isAuthenticated ? t('home.goToDashboard') : t('home.getStarted') }}</span>
                <Icon name="arrowRight" size="sm" :stroke-width="2" />
              </router-link>

              <router-link
                v-if="showModelPlazaEntry"
                to="/model-plaza"
                class="btn btn-secondary px-6 py-3 text-sm font-semibold"
              >
                <Icon name="grid" size="sm" />
                <span>{{ t('nav.modelPlaza') }}</span>
              </router-link>

              <a
                v-else-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-secondary px-6 py-3 text-sm font-semibold"
              >
                <Icon name="book" size="sm" />
                <span>{{ t('home.viewDocs') }}</span>
              </a>

              <a v-else href="#quickstart" class="btn btn-secondary px-6 py-3 text-sm font-semibold">
                <span>{{ copy.navQuickstart }}</span>
              </a>
            </div>

            <!-- Hero Capability Highlights -->
            <div class="mt-10 grid grid-cols-3 gap-3 border-t border-gray-200/80 pt-7 dark:border-dark-700/80">
              <div v-for="stat in heroStats" :key="stat.label" class="text-center lg:text-left">
                <div class="text-xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-2xl">
                  {{ stat.value }}
                </div>
                <div class="mt-0.5 text-xs text-gray-500 dark:text-dark-400">
                  {{ stat.label }}
                </div>
              </div>
            </div>
          </div>

          <!-- Hero Right: Interactive Multi-Protocol Gateway Playground Card -->
          <div class="lg:col-span-6">
            <div class="art-playground-card">
              <!-- Window Header + Protocol Tabs -->
              <div class="art-pg-header">
                <div class="flex items-center gap-2">
                  <span class="h-2.5 w-2.5 rounded-full bg-rose-400"></span>
                  <span class="h-2.5 w-2.5 rounded-full bg-amber-400"></span>
                  <span class="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                </div>

                <div class="art-pg-tabs">
                  <button
                    v-for="tab in protocolTabs"
                    :key="tab.id"
                    type="button"
                    class="art-pg-tab"
                    :class="{ 'is-active': activeProtocol === tab.id }"
                    @click="activeProtocol = tab.id"
                  >
                    {{ tab.label }}
                  </button>
                </div>

                <button
                  type="button"
                  class="art-pg-copy"
                  @click="copySnippet(currentProtocol.code, 'hero')"
                >
                  {{ copiedId === 'hero' ? copy.copied : copy.copy }}
                </button>
              </div>

              <!-- Live Visual Routing Pipeline -->
              <div class="art-pg-pipeline">
                <div class="pipe-node">
                  <span class="pipe-tag">SDK</span>
                  <span class="pipe-text">Client</span>
                </div>
                <div class="pipe-line">
                  <span class="pipe-pulse"></span>
                </div>
                <div class="pipe-node is-primary">
                  <span class="pipe-tag">GATEWAY</span>
                  <span class="pipe-text">{{ currentProtocol.endpoint }}</span>
                </div>
                <div class="pipe-line">
                  <span class="pipe-pulse"></span>
                </div>
                <div class="pipe-node">
                  <span class="pipe-tag">MODEL</span>
                  <span class="pipe-text">{{ currentProtocol.model }}</span>
                </div>
              </div>

              <!-- Code Body -->
              <pre class="art-pg-code"><code>{{ currentProtocol.code }}</code></pre>

              <!-- Simulated Response Status Bar -->
              <div class="art-pg-footer">
                <div class="flex items-center gap-2">
                  <span class="art-status-200">200 OK</span>
                  <span class="font-mono text-xs text-slate-300">{{ currentProtocol.responsePreview }}</span>
                </div>
                <span class="font-mono text-[11px] text-emerald-400">{{ currentProtocol.latency }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== FEATURE PILLS MARQUEE BAR ==================== -->
      <section class="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div class="art-capability-strip">
          <div class="art-cap-item">
            <Icon name="swap" size="sm" class="text-primary-500" />
            <span>{{ t('home.tags.subscriptionToApi') }}</span>
          </div>
          <div class="art-cap-divider"></div>
          <div class="art-cap-item">
            <Icon name="shield" size="sm" class="text-emerald-500" />
            <span>{{ t('home.tags.stickySession') }}</span>
          </div>
          <div class="art-cap-divider"></div>
          <div class="art-cap-item">
            <Icon name="chart" size="sm" class="text-violet-500" />
            <span>{{ t('home.tags.realtimeBilling') }}</span>
          </div>
          <div class="art-cap-divider"></div>
          <div class="art-cap-item">
            <Icon name="bolt" size="sm" class="text-amber-500" />
            <span>{{ copy.tagFailover }}</span>
          </div>
        </div>
      </section>

      <!-- ==================== BENTO FEATURES SECTION ==================== -->
      <section id="features" class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div class="mx-auto mb-12 max-w-2xl text-center">
          <span class="art-section-kicker">{{ copy.featuresKicker }}</span>
          <h2 class="art-section-title">{{ copy.featuresHeading }}</h2>
          <p class="art-section-sub">{{ copy.featuresSub }}</p>
        </div>

        <div class="grid grid-cols-1 gap-5 md:grid-cols-12">
          <!-- Bento 1: Unified Gateway (Large) -->
          <div class="art-bento-card md:col-span-7">
            <div class="flex items-start justify-between gap-4">
              <div class="art-bento-icon bg-primary-500/12 text-primary-500">
                <Icon name="server" size="lg" />
              </div>
              <span class="art-bento-tag">Multi-Protocol</span>
            </div>
            <h3 class="mt-5 text-xl font-bold text-gray-900 dark:text-white">
              {{ t('home.features.unifiedGateway') }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-dark-400">
              {{ t('home.features.unifiedGatewayDesc') }}
            </p>
            <div class="mt-6 flex flex-wrap gap-2">
              <span class="art-proto-chip">POST /v1/messages</span>
              <span class="art-proto-chip">POST /v1/chat/completions</span>
              <span class="art-proto-chip">POST /v1/responses</span>
              <span class="art-proto-chip">POST /v1beta/models</span>
            </div>
          </div>

          <!-- Bento 2: Account Pool & Smart Scheduling -->
          <div class="art-bento-card md:col-span-5">
            <div class="flex items-start justify-between gap-4">
              <div class="art-bento-icon bg-emerald-500/12 text-emerald-500">
                <Icon name="shield" size="lg" />
              </div>
              <span class="art-bento-tag">Auto Failover</span>
            </div>
            <h3 class="mt-5 text-xl font-bold text-gray-900 dark:text-white">
              {{ t('home.features.multiAccount') }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-dark-400">
              {{ t('home.features.multiAccountDesc') }}
            </p>
            <div class="mt-5 space-y-2">
              <div class="art-mini-node">
                <span class="flex items-center gap-2 text-xs font-medium">
                  <i class="h-2 w-2 rounded-full bg-emerald-500"></i>
                  Pool Node #01 · Claude OAuth
                </span>
                <span class="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">Healthy</span>
              </div>
              <div class="art-mini-node">
                <span class="flex items-center gap-2 text-xs font-medium">
                  <i class="h-2 w-2 rounded-full bg-emerald-500"></i>
                  Pool Node #02 · OpenAI Pool
                </span>
                <span class="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">Sticky</span>
              </div>
            </div>
          </div>

          <!-- Bento 3: Real-time Billing & Quota -->
          <div class="art-bento-card md:col-span-5">
            <div class="flex items-start justify-between gap-4">
              <div class="art-bento-icon bg-violet-500/12 text-violet-500">
                <Icon name="dollar" size="lg" />
              </div>
              <span class="art-bento-tag">Token Precision</span>
            </div>
            <h3 class="mt-5 text-xl font-bold text-gray-900 dark:text-white">
              {{ t('home.features.balanceQuota') }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-dark-400">
              {{ t('home.features.balanceQuotaDesc') }}
            </p>
            <div class="mt-5 rounded-xl border border-gray-200/70 bg-gray-50/80 p-3 dark:border-dark-700 dark:bg-dark-900/60">
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-500 dark:text-dark-400">{{ copy.cacheHitLabel }}</span>
                <span class="font-mono font-bold text-violet-600 dark:text-violet-400">86.4%</span>
              </div>
              <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-dark-700">
                <div class="h-full w-[86%] rounded-full bg-gradient-to-r from-violet-500 to-primary-500"></div>
              </div>
            </div>
          </div>

          <!-- Bento 4: Observability & Enterprise Control -->
          <div class="art-bento-card md:col-span-7">
            <div class="flex items-start justify-between gap-4">
              <div class="art-bento-icon bg-amber-500/12 text-amber-500">
                <Icon name="chart" size="lg" />
              </div>
              <span class="art-bento-tag">Observability</span>
            </div>
            <h3 class="mt-5 text-xl font-bold text-gray-900 dark:text-white">
              {{ copy.bentoObsTitle }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-dark-400">
              {{ copy.bentoObsDesc }}
            </p>
            <div class="mt-5 grid grid-cols-3 gap-3">
              <div class="art-obs-metric">
                <div class="text-xs text-gray-500 dark:text-dark-400">RPM / TPM</div>
                <div class="mt-1 text-sm font-bold text-gray-900 dark:text-white">{{ copy.obsRealtime }}</div>
              </div>
              <div class="art-obs-metric">
                <div class="text-xs text-gray-500 dark:text-dark-400">{{ copy.obsAudit }}</div>
                <div class="mt-1 text-sm font-bold text-gray-900 dark:text-white">{{ copy.obsAuditVal }}</div>
              </div>
              <div class="art-obs-metric">
                <div class="text-xs text-gray-500 dark:text-dark-400">{{ copy.obsLimit }}</div>
                <div class="mt-1 text-sm font-bold text-gray-900 dark:text-white">{{ copy.obsLimitVal }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== PROVIDERS ECOSYSTEM ==================== -->
      <section id="providers" class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div class="mx-auto mb-10 max-w-2xl text-center">
          <span class="art-section-kicker">{{ copy.providersKicker }}</span>
          <h2 class="art-section-title">{{ t('home.providers.title') }}</h2>
          <p class="art-section-sub">{{ t('home.providers.description') }}</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div v-for="p in providers" :key="p.name" class="art-provider-card" :class="{ 'opacity-70': p.soon }">
            <div class="flex items-center justify-between">
              <div class="art-provider-logo" :style="{ background: p.gradient }">
                {{ p.abbr }}
              </div>
              <span class="art-provider-badge" :class="p.soon ? 'is-soon' : 'is-live'">
                {{ p.soon ? t('home.providers.soon') : t('home.providers.supported') }}
              </span>
            </div>
            <h3 class="mt-4 text-base font-bold text-gray-900 dark:text-white">{{ p.name }}</h3>
            <p class="mt-1 text-xs text-gray-500 dark:text-dark-400">{{ p.desc }}</p>
          </div>
        </div>
      </section>

      <!-- ==================== 30s QUICKSTART SECTION ==================== -->
      <section id="quickstart" class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div class="art-quickstart-box">
          <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div class="lg:col-span-5">
              <span class="art-section-kicker">{{ copy.quickKicker }}</span>
              <h2 class="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
                {{ copy.quickTitle }}
              </h2>
              <p class="mt-3 text-sm leading-relaxed text-gray-600 dark:text-dark-400">
                {{ copy.quickDesc }}
              </p>

              <ol class="mt-6 space-y-3.5">
                <li v-for="(step, idx) in quickSteps" :key="idx" class="flex items-start gap-3">
                  <span class="art-step-num">{{ idx + 1 }}</span>
                  <div>
                    <div class="text-sm font-semibold text-gray-900 dark:text-white">{{ step.title }}</div>
                    <div class="text-xs text-gray-500 dark:text-dark-400">{{ step.desc }}</div>
                  </div>
                </li>
              </ol>
            </div>

            <div class="lg:col-span-7">
              <div class="art-code-panel">
                <div class="art-code-panel-head">
                  <div class="art-pg-tabs">
                    <button
                      v-for="lang in quickCodeTabs"
                      :key="lang.id"
                      type="button"
                      class="art-pg-tab"
                      :class="{ 'is-active': activeQuickTab === lang.id }"
                      @click="activeQuickTab = lang.id"
                    >
                      {{ lang.label }}
                    </button>
                  </div>
                  <button
                    type="button"
                    class="art-pg-copy"
                    @click="copySnippet(currentQuickCode.code, 'quick')"
                  >
                    {{ copiedId === 'quick' ? copy.copied : copy.copy }}
                  </button>
                </div>
                <pre class="art-pg-code"><code>{{ currentQuickCode.code }}</code></pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== FINAL CTA BANNER ==================== -->
      <section class="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div class="art-cta-banner">
          <div class="relative z-10 mx-auto max-w-2xl text-center">
            <h2 class="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {{ copy.ctaTitle }}
            </h2>
            <p class="mt-3 text-sm text-white/85 sm:text-base">
              {{ copy.ctaSub }}
            </p>
            <div class="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <router-link
                :to="isAuthenticated ? dashboardPath : '/login'"
                class="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-gray-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-gray-50"
              >
                <span>{{ isAuthenticated ? t('home.goToDashboard') : t('home.getStarted') }}</span>
                <Icon name="arrowRight" size="sm" />
              </router-link>
              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Icon name="book" size="sm" />
                <span>{{ t('home.viewDocs') }}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="relative z-10 border-t border-gray-200/70 bg-white/60 backdrop-blur-md dark:border-dark-800 dark:bg-dark-900/60">
      <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-7 sm:flex-row sm:px-6 lg:px-8">
        <div class="flex items-center gap-2.5">
          <div class="art-brand-icon h-7 w-7 rounded-lg p-1">
            <img :src="siteLogo || '/logo.svg'" alt="Logo" class="h-full w-full object-contain" />
          </div>
          <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ siteName }}</span>
          <span class="text-xs text-gray-400">·</span>
          <span class="text-xs text-gray-500 dark:text-dark-400">
            &copy; {{ currentYear }} {{ t('home.footer.allRightsReserved') }}
          </span>
        </div>

        <div class="flex items-center gap-5 text-sm">
          <router-link
            v-if="showModelPlazaEntry"
            to="/model-plaza"
            class="text-gray-500 transition hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400"
          >
            {{ t('nav.modelPlaza') }}
          </router-link>
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-gray-500 transition hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400"
          >
            {{ t('home.docs') }}
          </a>
          <a
            :href="githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-gray-500 transition hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore, useAppStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import Icon from '@/components/icons/Icon.vue'
import { sanitizeUrl } from '@/utils/url'
import { FeatureFlags, isFeatureFlagEnabled } from '@/utils/featureFlags'
import { useArtTheme } from '../useArtTheme'

const { t, locale } = useI18n()
const authStore = useAuthStore()
const appStore = useAppStore()
const { state, isDark, toggleDark, openDrawer } = useArtTheme()

const isZh = computed(() => String(locale.value || '').toLowerCase().startsWith('zh'))

const siteName = computed(
  () => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'Sub2API'
)
const siteLogo = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', {
    allowRelative: true,
    allowDataUrl: true
  })
)
const siteSubtitle = computed(
  () =>
    appStore.cachedPublicSettings?.site_subtitle ||
    (isZh.value
      ? '一站式多模型 AI API 聚合网关，将多平台订阅配额转化为高可用标准 API 服务'
      : 'Unified AI API Gateway platform transforming multi-provider quotas into reliable standard APIs')
)
const docUrl = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || '')
)
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasHomeContent = computed(() => homeContent.value.trim().length > 0)
const compactHomeEnabled = computed(
  () => appStore.cachedPublicSettings?.compact_home_enabled === true
)
const modelPlazaEnabled = computed(() => isFeatureFlagEnabled(FeatureFlags.modelPlaza))
const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})

const githubUrl = 'https://github.com/Wei-Shaw/sub2api'
const isAuthenticated = computed(() => authStore.isAuthenticated)
const modelPlazaRequiresAuth = computed(
  () => appStore.cachedPublicSettings?.model_plaza_require_auth === true
)
const showModelPlazaEntry = computed(
  () => modelPlazaEnabled.value && (isAuthenticated.value || !modelPlazaRequiresAuth.value)
)
const dashboardPath = computed(() => (authStore.isAdmin ? '/admin/dashboard' : '/dashboard'))
const userInitial = computed(() => {
  const user = authStore.user
  if (!user || !user.email) return ''
  return user.email.charAt(0).toUpperCase()
})
const currentYear = computed(() => new Date().getFullYear())

const apiOrigin = computed(() => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }
  return 'https://your-gateway.example.com'
})

const copy = computed(() =>
  isZh.value
    ? {
        navFeatures: '核心能力',
        navProviders: '模型生态',
        navQuickstart: '快速接入',
        themeTitle: '外观与主题设置 (Alt+T)',
        eyebrow: '企业级 AI API 统一调度网关',
        heroAccent: '统一路由 · 稳定并发 · 精确计费',
        tagFailover: '毫秒级故障自动转移',
        featuresKicker: 'CORE ARCHITECTURE',
        featuresHeading: '专为高并发 AI 应用打造的基础设施',
        featuresSub: '从协议兼容、账号池调度、粘性会话到精准 Token 计费与可观测性，开箱即用。',
        cacheHitLabel: 'Prompt Cache 缓存命中率',
        bentoObsTitle: '全链路可观测性与风控配额管理',
        bentoObsDesc:
          '实时追踪 RPM / TPM、模型与分组消耗占比、响应延迟与异常诊断，支持用户级、分组级与平台级精细限额。',
        obsRealtime: '实时监控',
        obsAudit: '费用明细',
        obsAuditVal: 'Token 级审计',
        obsLimit: '配额控制',
        obsLimitVal: '日 / 周 / 月限额',
        providersKicker: 'ECOSYSTEM',
        quickKicker: 'QUICK START',
        quickTitle: '30 秒完成现有客户端接入',
        quickDesc: '无需修改业务逻辑，替换 Base URL 与 API Key 即可无缝兼容主流 SDK 与 AI 编程工具。',
        ctaTitle: '准备好开始使用统一的 AI API 网关了吗？',
        ctaSub: '立即登录控制台创建你的专属 API Key，实时掌握每一笔 Token 消耗与模型调度。',
        copy: '复制',
        copied: '已复制'
      }
    : {
        navFeatures: 'Features',
        navProviders: 'Providers',
        navQuickstart: 'Quick Start',
        themeTitle: 'Appearance & Theme (Alt+T)',
        eyebrow: 'Enterprise AI API Unified Gateway',
        heroAccent: 'Smart Routing · High Availability · Precise Billing',
        tagFailover: 'Sub-second Auto Failover',
        featuresKicker: 'CORE ARCHITECTURE',
        featuresHeading: 'Production-Ready Infrastructure for AI Apps',
        featuresSub:
          'Protocol compatibility, multi-account pools, sticky sessions, and real-time token metering out of the box.',
        cacheHitLabel: 'Prompt Cache Hit Rate',
        bentoObsTitle: 'Full Observability & Granular Quotas',
        bentoObsDesc:
          'Track live RPM/TPM, model & group distribution, latency health, and per-user or per-platform spending caps.',
        obsRealtime: 'Live Telemetry',
        obsAudit: 'Cost Ledger',
        obsAuditVal: 'Token-Level',
        obsLimit: 'Rate & Quota',
        obsLimitVal: 'Daily / Monthly',
        providersKicker: 'ECOSYSTEM',
        quickKicker: 'QUICK START',
        quickTitle: 'Integrate in Under 30 Seconds',
        quickDesc:
          'Drop-in replacement for official SDKs and AI coding tools — just swap the Base URL and API Key.',
        ctaTitle: 'Ready to Unify Your AI API Infrastructure?',
        ctaSub:
          'Sign in to generate your API key and monitor real-time token usage, cost, and upstream routing.',
        copy: 'Copy',
        copied: 'Copied'
      }
)

const heroStats = computed(() =>
  isZh.value
    ? [
        { value: '99.9%', label: '多节点自动容灾' },
        { value: '< 15ms', label: '网关转发开销' },
        { value: '100%', label: '原生协议兼容' }
      ]
    : [
        { value: '99.9%', label: 'Auto Failover' },
        { value: '< 15ms', label: 'Gateway Overhead' },
        { value: '100%', label: 'Native Protocols' }
      ]
)

const activeProtocol = ref<'claude' | 'openai' | 'gemini'>('claude')

const protocolTabs = [
  { id: 'claude' as const, label: 'Claude' },
  { id: 'openai' as const, label: 'OpenAI' },
  { id: 'gemini' as const, label: 'Gemini' }
]

const currentProtocol = computed(() => {
  const origin = apiOrigin.value
  if (activeProtocol.value === 'openai') {
    return {
      endpoint: '/v1/responses',
      model: 'gpt-5',
      latency: '312ms · 148 tok/s',
      responsePreview: '{"status":"completed","usage":{"total_tokens":184}}',
      code: `curl -X POST ${origin}/v1/responses \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "gpt-5",
    "input": "Design a resilient API gateway"
  }'`
    }
  }
  if (activeProtocol.value === 'gemini') {
    return {
      endpoint: '/v1beta/models',
      model: 'gemini-2.5-pro',
      latency: '278ms · 162 tok/s',
      responsePreview: '{"candidates":[{"finishReason":"STOP"}]}',
      code: `curl -X POST ${origin}/v1beta/models/gemini-2.5-pro:generateContent \\
  -H "x-goog-api-key: sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "contents": [{"parts": [{"text": "Hello Gemini!"}]}]
  }'`
    }
  }
  return {
    endpoint: '/v1/messages',
    model: 'claude-sonnet-4',
    latency: '264ms · Cache Hit',
    responsePreview: '{"type":"message","usage":{"cache_read":2048}}',
    code: `curl -X POST ${origin}/v1/messages \\
  -H "x-api-key: sk-your-api-key" \\
  -H "anthropic-version: 2023-06-01" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "claude-sonnet-4-20250514",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`
  }
})

const providers = computed(() => [
  {
    name: t('home.providers.claude'),
    abbr: 'C',
    gradient: 'linear-gradient(135deg, #f97316, #ea580c)',
    desc: 'Messages API · Prompt Cache · Claude Code',
    soon: false
  },
  {
    name: 'OpenAI GPT',
    abbr: 'G',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
    desc: 'Chat Completions · Responses · Codex',
    soon: false
  },
  {
    name: t('home.providers.gemini'),
    abbr: 'Ge',
    gradient: 'linear-gradient(135deg, #3b82f6, #2563eb)',
    desc: 'Native Gemini API · Multimodal · Long Context',
    soon: false
  },
  {
    name: t('home.providers.antigravity'),
    abbr: 'A',
    gradient: 'linear-gradient(135deg, #ec4899, #e11d48)',
    desc: 'Unified Multi-Model Pool · Smart Routing',
    soon: false
  },
  {
    name: t('home.providers.more'),
    abbr: '+',
    gradient: 'linear-gradient(135deg, #64748b, #475569)',
    desc: 'Grok · DeepSeek · Kimi · GLM',
    soon: true
  }
])

const quickSteps = computed(() =>
  isZh.value
    ? [
        { title: '登录并创建专属 API Key', desc: '在控制台一键生成密钥并按需绑定分组或限额。' },
        { title: '配置 Base URL 与 Key', desc: '将客户端的请求地址指向当前网关域名即可。' },
        { title: '实时查看用量与消耗明细', desc: '仪表盘实时统计 Token、缓存命中率与费用。' }
      ]
    : [
        { title: 'Create an API Key', desc: 'Generate a scoped key in the dashboard with optional quotas.' },
        { title: 'Point Your SDK to the Gateway', desc: 'Set Base URL to this domain — zero code rewrite needed.' },
        { title: 'Monitor Usage in Real Time', desc: 'Inspect tokens, cache hit rate, and latency live.' }
      ]
)

const activeQuickTab = ref<'claudecode' | 'python' | 'curl'>('claudecode')
const quickCodeTabs = [
  { id: 'claudecode' as const, label: 'Claude Code' },
  { id: 'python' as const, label: 'Python SDK' },
  { id: 'curl' as const, label: 'cURL' }
]

const currentQuickCode = computed(() => {
  const origin = apiOrigin.value
  if (activeQuickTab.value === 'python') {
    return {
      code: `from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="${origin}/v1"
)

resp = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "Hello!"}]
)
print(resp.choices[0].message.content)`
    }
  }
  if (activeQuickTab.value === 'curl') {
    return {
      code: `curl ${origin}/v1/chat/completions \\
  -H "Authorization: Bearer sk-your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "claude-sonnet-4-20250514",
    "messages": [{"role": "user", "content": "Ping"}]
  }'`
    }
  }
  return {
    code: `# Configure Claude Code CLI in 2 lines
export ANTHROPIC_BASE_URL="${origin}"
export ANTHROPIC_AUTH_TOKEN="sk-your-api-key"

claude`
  }
})

const copiedId = ref<string | null>(null)
async function copySnippet(text: string, id: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedId.value = id
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = null
    }, 1800)
  } catch {
    // ignore clipboard failures
  }
}

onMounted(() => {
  authStore.checkAuth()
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }
})
</script>

<style scoped>
.art-home-root {
  background: var(--default-bg-color);
  color: var(--art-gray-900);
}

.art-home-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(rgb(var(--art-primary-500) / 0.14) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse 75% 55% at 50% 15%, black 20%, transparent 80%);
}

.bg-orb {
  position: absolute;
  border-radius: 9999px;
  filter: blur(95px);
}

.bg-orb-1 {
  width: 34rem;
  height: 34rem;
  top: -12rem;
  left: -8rem;
  background: rgb(var(--art-primary-500) / 0.16);
}

.bg-orb-2 {
  width: 28rem;
  height: 28rem;
  top: 6rem;
  right: -8rem;
  background: rgba(73, 190, 255, 0.14);
}

.bg-orb-3 {
  width: 26rem;
  height: 26rem;
  bottom: -10rem;
  left: 35%;
  background: rgba(19, 222, 185, 0.1);
}

/* Header */
.art-nav-bar {
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--art-card-border);
}

.dark .art-nav-bar {
  background: rgba(15, 18, 25, 0.82);
}

.art-brand-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.35rem;
  height: 2.35rem;
  border-radius: 0.7rem;
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: 0 4px 12px rgb(var(--art-primary-500) / 0.16);
  padding: 0.25rem;
  overflow: hidden;
  flex-shrink: 0;
}

.art-nav-link {
  padding: 0.42rem 0.8rem;
  border-radius: 0.55rem;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--art-gray-700);
  transition: background-color 0.16s ease, color 0.16s ease;
}

.art-nav-link:hover {
  background: var(--art-hover-color);
  color: var(--main-color);
}

.art-nav-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.15rem;
  height: 2.15rem;
  border-radius: 0.6rem;
  color: var(--art-gray-600);
  transition: background-color 0.16s ease, color 0.16s ease;
}

.art-nav-icon:hover {
  background: var(--art-hover-color);
  color: var(--art-gray-900);
}

.art-nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.7rem;
  border-radius: 0.6rem;
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--art-gray-700);
}

.art-nav-pill:hover {
  background: var(--art-hover-color);
}

.art-compact-card {
  width: 100%;
  max-width: 34rem;
  padding: 2.75rem 2rem;
  text-align: center;
  border-radius: calc(var(--custom-radius) + 8px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
}

/* Hero */
.art-hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.32rem 0.85rem;
  border-radius: 9999px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--main-color);
  background: rgb(var(--art-primary-500) / 0.1);
  border: 1px solid rgb(var(--art-primary-500) / 0.22);
}

.live-dot {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 9999px;
  background: #13deb9;
  box-shadow: 0 0 0 3px rgba(19, 222, 185, 0.28);
}

.art-hero-title {
  margin-top: 1.25rem;
  font-size: 2.5rem;
  line-height: 1.16;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--art-gray-900);
}

@media (min-width: 768px) {
  .art-hero-title {
    font-size: 3.35rem;
  }
}

.art-title-accent {
  margin-top: 0.35rem;
  font-size: 1.35rem;
  font-weight: 700;
  background: linear-gradient(120deg, var(--main-color) 0%, #49beff 55%, #13deb9 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

@media (min-width: 768px) {
  .art-title-accent {
    font-size: 1.75rem;
  }
}

.art-hero-desc {
  margin-top: 1.15rem;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--art-gray-600);
  max-width: 34rem;
}

@media (max-width: 1023px) {
  .art-hero-desc {
    margin-left: auto;
    margin-right: auto;
  }
}

/* Interactive Playground Card */
.art-playground-card,
.art-code-panel {
  border-radius: calc(var(--custom-radius) + 6px);
  background: #111521;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 24px 60px -16px rgba(15, 23, 42, 0.45),
    0 0 0 1px rgb(var(--art-primary-500) / 0.18);
  overflow: hidden;
  color: #e2e8f0;
}

.art-pg-header,
.art-code-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.art-pg-tabs {
  display: inline-flex;
  gap: 0.25rem;
  padding: 0.2rem;
  border-radius: 0.55rem;
  background: rgba(255, 255, 255, 0.06);
}

.art-pg-tab {
  padding: 0.24rem 0.65rem;
  border-radius: 0.42rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.15s ease;
}

.art-pg-tab.is-active {
  background: var(--main-color);
  color: #ffffff;
  font-weight: 600;
}

.art-pg-copy {
  padding: 0.24rem 0.6rem;
  border-radius: 0.45rem;
  font-size: 0.72rem;
  font-weight: 500;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.08);
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.art-pg-copy:hover {
  background: rgba(255, 255, 255, 0.16);
}

.art-pg-pipeline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.85rem 1.15rem;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.pipe-node {
  display: flex;
  flex-direction: column;
  padding: 0.4rem 0.65rem;
  border-radius: 0.55rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  min-width: 0;
}

.pipe-node.is-primary {
  background: rgb(var(--art-primary-500) / 0.18);
  border-color: rgb(var(--art-primary-500) / 0.45);
}

.pipe-tag {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #94a3b8;
}

.pipe-node.is-primary .pipe-tag {
  color: #93c5fd;
}

.pipe-text {
  font-family: ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 600;
  color: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pipe-line {
  position: relative;
  flex: 1;
  height: 2px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
  border-radius: 999px;
}

.pipe-pulse {
  position: absolute;
  inset: 0;
  width: 45%;
  background: linear-gradient(90deg, transparent, var(--main-color), #13deb9);
  animation: artPipeFlow 2.2s linear infinite;
}

@keyframes artPipeFlow {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(260%);
  }
}

.art-pg-code {
  margin: 0;
  padding: 1.15rem 1.25rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.8rem;
  line-height: 1.65;
  overflow-x: auto;
  color: #dbeafe;
}

.art-pg-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.7rem 1.15rem;
  background: rgba(16, 185, 129, 0.08);
  border-top: 1px solid rgba(16, 185, 129, 0.16);
}

.art-status-200 {
  padding: 0.12rem 0.45rem;
  border-radius: 0.35rem;
  font-family: ui-monospace, monospace;
  font-size: 0.7rem;
  font-weight: 700;
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}

/* Capability Strip */
.art-capability-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-around;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
}

.art-cap-item {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--art-gray-800);
}

.art-cap-divider {
  display: none;
  width: 1px;
  height: 1.25rem;
  background: var(--art-card-border);
}

@media (min-width: 768px) {
  .art-cap-divider {
    display: block;
  }
}

/* Section Headers */
.art-section-kicker {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--main-color);
}

.art-section-title {
  margin-top: 0.4rem;
  font-size: 1.85rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--art-gray-900);
}

.art-section-sub {
  margin-top: 0.6rem;
  font-size: 0.92rem;
  color: var(--art-gray-600);
}

/* Bento Cards */
.art-bento-card {
  border-radius: calc(var(--custom-radius) + 6px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 1.65rem;
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}

.art-bento-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--art-card-shadow-hover);
  border-color: rgb(var(--art-primary-500) / 0.32);
}

.art-bento-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.85rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.art-bento-tag {
  padding: 0.2rem 0.6rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  color: var(--art-gray-600);
}

.art-proto-chip {
  padding: 0.3rem 0.65rem;
  border-radius: 0.55rem;
  font-family: ui-monospace, monospace;
  font-size: 0.74rem;
  font-weight: 600;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  color: var(--art-gray-800);
}

.art-mini-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-radius: 0.65rem;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  color: var(--art-gray-800);
}

.art-obs-metric {
  padding: 0.7rem 0.85rem;
  border-radius: 0.75rem;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
}

/* Provider Cards */
.art-provider-card {
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 1.25rem;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.art-provider-card:hover {
  transform: translateY(-3px);
  border-color: rgb(var(--art-primary-500) / 0.35);
  box-shadow: var(--art-card-shadow-hover);
}

.art-provider-logo {
  width: 2.65rem;
  height: 2.65rem;
  border-radius: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 800;
  color: #ffffff;
  box-shadow: 0 6px 14px -4px rgba(15, 23, 42, 0.25);
}

.art-provider-badge {
  padding: 0.16rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.68rem;
  font-weight: 600;
}

.art-provider-badge.is-live {
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
}

.art-provider-badge.is-soon {
  background: var(--art-gray-200);
  color: var(--art-gray-600);
}

/* Quickstart Box */
.art-quickstart-box {
  border-radius: calc(var(--custom-radius) + 8px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 2rem 1.5rem;
}

@media (min-width: 768px) {
  .art-quickstart-box {
    padding: 2.5rem;
  }
}

.art-step-num {
  width: 1.65rem;
  height: 1.65rem;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: #ffffff;
  background: var(--main-color);
  flex-shrink: 0;
  margin-top: 0.1rem;
}

/* Final CTA Banner */
.art-cta-banner {
  position: relative;
  overflow: hidden;
  border-radius: calc(var(--custom-radius) + 10px);
  padding: 3.25rem 1.75rem;
  background: linear-gradient(135deg, var(--main-color) 0%, #3b5bdb 55%, #1d4ed8 100%);
  box-shadow: 0 22px 50px -16px rgb(var(--art-primary-500) / 0.55);
}
</style>
