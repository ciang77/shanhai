<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="header-inner">
        <RouterLink to="/" class="brand">
          <span class="brand-seal">山海</span>
          <div class="brand-text">
            <h1 class="brand-title">观山海 · 山海异兽录</h1>
            <p class="brand-sub">SHAN HAI JING · FIVE-DIRECTIONAL BESTIARY</p>
          </div>
        </RouterLink>

        <nav class="header-meta" aria-label="图鉴卷目">
          <span class="meta-pill">五方经卷：东 · 西 · 南 · 北 · 中</span>
        </nav>
      </div>
    </header>

    <main class="site-main">
      <RouterView v-slot="{ Component }">
        <Transition name="scroll-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <footer class="site-footer">
      <div class="footer-divider" />
      <p>考据源自《山海经》 · 观山海工笔重彩博物图鉴</p>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  backdrop-filter: blur(14px);
  background: rgba(10, 11, 15, 0.82);
  border-bottom: 1px solid var(--gold-border);
}

.header-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.brand-seal {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 0.08em;
  color: #fceeed;
  background: linear-gradient(145deg, var(--cinnabar-bright), var(--cinnabar));
  border: 1px solid rgba(255, 224, 216, 0.35);
  box-shadow: 0 6px 18px rgba(184, 59, 53, 0.35);
  flex-shrink: 0;
}

.brand-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--gold-bright);
  line-height: 1.2;
}

.brand-sub {
  margin: 3px 0 0;
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--text-muted);
}

.meta-pill {
  display: inline-block;
  padding: 6px 14px;
  border: 1px solid var(--gold-border);
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--text-secondary);
  background: rgba(212, 175, 55, 0.05);
}

.site-main {
  flex: 1;
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 32px 24px 64px;
}

.site-footer {
  max-width: 1240px;
  width: 100%;
  margin: 0 auto;
  padding: 0 24px 36px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  letter-spacing: 0.08em;
}

.footer-divider {
  height: 1px;
  margin-bottom: 20px;
  background: linear-gradient(90deg, transparent, var(--gold-border), transparent);
}

.scroll-fade-enter-active,
.scroll-fade-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}

.scroll-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.scroll-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 720px) {
  .header-inner {
    padding: 14px 16px;
    flex-direction: column;
    align-items: flex-start;
  }

  .brand-title {
    font-size: 18px;
  }

  .site-main {
    padding: 20px 16px 48px;
  }
}
</style>
