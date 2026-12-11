<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { allBeasts } from '../data/beasts'

const route = useRoute()
const router = useRouter()

const isZoomed = ref(false)
const baseUrl = import.meta.env.BASE_URL
const resolveAsset = (path: string) => `${baseUrl}${path.replace(/^\/+/, '')}`

const currentIndex = computed(() =>
  allBeasts.findIndex((item) => item.id === String(route.params.id ?? '')),
)

const beast = computed(() =>
  currentIndex.value >= 0 ? allBeasts[currentIndex.value] : undefined,
)

const prevBeast = computed(() => {
  if (currentIndex.value < 0) return undefined
  const idx = (currentIndex.value - 1 + allBeasts.length) % allBeasts.length
  return allBeasts[idx]
})

const nextBeast = computed(() => {
  if (currentIndex.value < 0) return undefined
  const idx = (currentIndex.value + 1) % allBeasts.length
  return allBeasts[idx]
})

watchEffect(() => {
  if (beast.value) {
    document.title = `${beast.value.name} · 观山海 山海异兽录`
  }
})

function goBack() {
  router.push({ name: 'home' })
}

function goToBeast(id: string) {
  isZoomed.value = false
  router.push({ name: 'beast-detail', params: { id } })
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isZoomed.value) {
    isZoomed.value = false
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div v-if="beast" class="detail-page">
    <!-- 顶部导航 -->
    <div class="detail-topbar">
      <button type="button" class="back-btn" @click="goBack">
        <span aria-hidden="true">←</span>
        <span>返回山海异兽录</span>
      </button>
      <span class="archive-tag">{{ beast.region }}卷 · {{ beast.archiveNo }} · {{ beast.volume }}</span>
    </div>

    <!-- 主体双栏赏析 -->
    <article class="detail-layout">
      <!-- 左侧画卷 -->
      <div class="artwork-panel">
        <div class="artwork-frame" @click="isZoomed = true">
          <img :src="resolveAsset(beast.image)" :alt="beast.name" class="artwork-img" />
          <span class="seal-stamp artwork-seal">{{ beast.sealText }}</span>
          <span class="zoom-hint">点击画卷赏析细部</span>
        </div>
      </div>

      <!-- 右侧考据 -->
      <div class="info-panel">
        <header class="info-header">
          <div class="title-row">
            <div>
              <p class="beast-pinyin">{{ beast.pinyin }}</p>
              <h2 class="beast-name">
                {{ beast.name }}
                <span class="beast-alias">（又名：{{ beast.alias }}）</span>
              </h2>
            </div>
            <span class="category-badge">{{ beast.category }}</span>
          </div>
          <p class="beast-habitat">出没山川：{{ beast.habitat }}</p>
        </header>

        <section class="lore-block">
          <h3 class="block-title">典籍原文</h3>
          <blockquote class="original-quote">
            {{ beast.originalText }}
          </blockquote>
        </section>

        <section class="lore-block">
          <h3 class="block-title">白话译文</h3>
          <p class="block-text">{{ beast.translation }}</p>
        </section>

        <section class="lore-block">
          <h3 class="block-title">形貌与神通</h3>
          <ul class="traits-list">
            <li v-for="(trait, index) in beast.traits" :key="index">{{ trait }}</li>
          </ul>
        </section>

        <section class="lore-block">
          <h3 class="block-title">文化渊源</h3>
          <p class="block-text">{{ beast.lore }}</p>
        </section>
      </div>
    </article>

    <!-- 上下卷切换 -->
    <nav class="detail-pager" aria-label="异兽翻页">
      <button
        v-if="prevBeast"
        type="button"
        class="pager-btn"
        @click="goToBeast(prevBeast.id)"
      >
        <span class="pager-dir">← 上一灵兽</span>
        <span class="pager-name">{{ prevBeast.name }} · {{ prevBeast.archiveNo }}</span>
      </button>

      <button
        v-if="nextBeast"
        type="button"
        class="pager-btn pager-btn--next"
        @click="goToBeast(nextBeast.id)"
      >
        <span class="pager-dir">下一灵兽 →</span>
        <span class="pager-name">{{ nextBeast.name }} · {{ nextBeast.archiveNo }}</span>
      </button>
    </nav>

    <!-- 大图灯箱 -->
    <Teleport to="body">
      <div v-if="isZoomed" class="lightbox" role="dialog" aria-modal="true" @click="isZoomed = false">
        <button type="button" class="lightbox-close" aria-label="关闭大图" @click.stop="isZoomed = false">
          ✕
        </button>
        <img :src="resolveAsset(beast.image)" :alt="beast.name" class="lightbox-img" @click.stop />
        <p class="lightbox-caption">{{ beast.name }} · {{ beast.volume }}（按 Esc 或点击空白关闭）</p>
      </div>
    </Teleport>
  </div>

  <!-- 未找到异兽兜底 -->
  <div v-else class="not-found">
    <h2>此卷尚未收录该异兽</h2>
    <p>请返回西北异兽录重新挑选灵兽展卷。</p>
    <button type="button" class="back-btn" @click="goBack">返回首页</button>
  </div>
</template>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--gold-border);
  background: rgba(18, 20, 28, 0.85);
  color: var(--gold-bright);
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s, transform 0.2s;
}

.back-btn:hover {
  border-color: var(--gold);
  background: rgba(212, 175, 55, 0.12);
  transform: translateX(-2px);
}

.archive-tag {
  font-family: var(--font-serif);
  font-size: 13px;
  letter-spacing: 0.12em;
  color: var(--text-secondary);
}

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 440px) minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

.artwork-panel {
  position: sticky;
  top: 96px;
}

.artwork-frame {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(212, 175, 55, 0.4);
  background: #08090d;
  box-shadow: var(--shadow-card), var(--shadow-gold);
  cursor: zoom-in;
}

.artwork-img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  display: block;
}

.artwork-seal {
  position: absolute;
  top: 16px;
  right: 16px;
}

.zoom-hint {
  position: absolute;
  left: 50%;
  bottom: 14px;
  transform: translateX(-50%);
  padding: 5px 14px;
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--text-primary);
  background: rgba(10, 11, 15, 0.72);
  border: 1px solid rgba(212, 175, 55, 0.3);
  backdrop-filter: blur(6px);
  opacity: 0.85;
  transition: opacity 0.2s;
}

.artwork-frame:hover .zoom-hint {
  opacity: 1;
}

.info-panel {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 28px 30px;
  border-radius: 14px;
  background: var(--bg-card);
  border: 1px solid var(--gold-border);
  box-shadow: var(--shadow-card);
}

.info-header {
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.16);
}

.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.beast-pinyin {
  margin: 0 0 4px;
  font-size: 12px;
  letter-spacing: 0.22em;
  color: var(--gold);
}

.beast-name {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 32px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--text-primary);
}

.beast-alias {
  font-size: 15px;
  font-weight: 400;
  color: var(--text-muted);
}

.category-badge {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
  color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.12);
  border: 1px solid rgba(212, 175, 55, 0.35);
  white-space: nowrap;
}

.beast-habitat {
  margin: 10px 0 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.lore-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.block-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--gold-bright);
  display: flex;
  align-items: center;
  gap: 8px;
}

.block-title::before {
  content: '';
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: linear-gradient(to bottom, var(--gold-bright), var(--cinnabar));
}

.original-quote {
  margin: 0;
  padding: 14px 18px;
  border-left: 3px solid var(--gold);
  border-radius: 0 8px 8px 0;
  background: rgba(212, 175, 55, 0.06);
  font-family: var(--font-serif);
  font-size: 16px;
  line-height: 1.9;
  color: var(--text-primary);
}

.block-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.85;
  color: var(--text-secondary);
}

.traits-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 15px;
}

.traits-list li::marker {
  color: var(--gold);
}

/* 上下卷翻页 */
.detail-pager {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 8px;
}

.pager-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 16px 20px;
  border-radius: 12px;
  border: 1px solid var(--gold-border);
  background: var(--bg-card);
  color: var(--text-primary);
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s, background-color 0.2s;
}

.pager-btn--next {
  align-items: flex-end;
  text-align: right;
}

.pager-btn:hover {
  border-color: var(--gold);
  background: var(--bg-card-hover);
  transform: translateY(-2px);
}

.pager-dir {
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--gold);
}

.pager-name {
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 600;
}

/* 灯箱 */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(5, 6, 9, 0.92);
  backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  gap: 14px;
}

.lightbox-close {
  position: fixed;
  top: 20px;
  right: 24px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--gold-border);
  background: rgba(18, 20, 28, 0.9);
  color: var(--gold-bright);
  font-size: 18px;
  cursor: pointer;
}

.lightbox-img {
  max-width: min(92vw, 720px);
  max-height: 82vh;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 55, 0.45);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75);
}

.lightbox-caption {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  letter-spacing: 0.08em;
}

.not-found {
  text-align: center;
  padding: 64px 24px;
  border-radius: 14px;
  border: 1px solid var(--gold-border);
  background: var(--bg-card);
}

@media (max-width: 960px) {
  .detail-layout {
    grid-template-columns: 1fr;
    gap: 22px;
  }

  .artwork-panel {
    position: static;
    max-width: 460px;
    width: 100%;
    margin: 0 auto;
  }
}

@media (max-width: 640px) {
  .info-panel {
    padding: 20px 18px;
  }

  .beast-name {
    font-size: 26px;
  }

  .detail-pager {
    grid-template-columns: 1fr;
  }

  .pager-btn--next {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
