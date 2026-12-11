<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { allBeasts } from '../data/beasts'
import type { BeastCategory, BeastRegion, BeastVolume } from '../types/beast'

const router = useRouter()
const baseUrl = import.meta.env.BASE_URL
const resolveAsset = (path: string) => `${baseUrl}${path.replace(/^\/+/, '')}`

const keyword = ref('')
const selectedRegion = ref<'全部' | BeastRegion>('全部')
const selectedVolume = ref<'全部' | BeastVolume>('全部')
const selectedCategory = ref<'全部' | BeastCategory>('全部')

const regionOptions: Array<{ value: '全部' | BeastRegion; label: string }> = [
  { value: '全部', label: '全卷' },
  { value: '东方', label: '东方卷' },
  { value: '西方', label: '西方卷' },
  { value: '南方', label: '南方卷' },
  { value: '北方', label: '北方卷' },
  { value: '中原', label: '中原卷' },
]

const categoryOptions: Array<'全部' | BeastCategory> = ['全部', '神明', '神兽', '瑞禽', '凶兽']

const availableVolumes = computed<Array<'全部' | BeastVolume>>(() => {
  const pool =
    selectedRegion.value === '全部'
      ? allBeasts
      : allBeasts.filter((b) => b.region === selectedRegion.value)
  const set = new Set<BeastVolume>(pool.map((b) => b.volume))
  return ['全部', ...Array.from(set)]
})

const regionCountMap = computed(() => {
  const counts: Record<'全部' | BeastRegion, number> = {
    全部: allBeasts.length,
    东方: 0,
    西方: 0,
    南方: 0,
    北方: 0,
    中原: 0,
  }
  for (const b of allBeasts) {
    counts[b.region] += 1
  }
  return counts
})

const filteredBeasts = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return allBeasts.filter((beast) => {
    const matchRegion = selectedRegion.value === '全部' || beast.region === selectedRegion.value
    const matchVolume = selectedVolume.value === '全部' || beast.volume === selectedVolume.value
    const matchCategory =
      selectedCategory.value === '全部' || beast.category === selectedCategory.value
    const matchKeyword =
      !q ||
      beast.name.toLowerCase().includes(q) ||
      beast.alias.toLowerCase().includes(q) ||
      beast.habitat.toLowerCase().includes(q) ||
      beast.summary.toLowerCase().includes(q)
    return matchRegion && matchVolume && matchCategory && matchKeyword
  })
})

function selectRegion(region: '全部' | BeastRegion) {
  selectedRegion.value = region
  if (!availableVolumes.value.includes(selectedVolume.value)) {
    selectedVolume.value = '全部'
  }
}

function openDetail(id: string) {
  router.push({ name: 'beast-detail', params: { id } })
}

function resetFilters() {
  keyword.value = ''
  selectedRegion.value = '全部'
  selectedVolume.value = '全部'
  selectedCategory.value = '全部'
}
</script>

<template>
  <section class="home-page">
    <!-- 序言卷首 -->
    <header class="hero-scroll">
      <div class="hero-corner hero-corner--tl" />
      <div class="hero-corner hero-corner--tr" />
      <div class="hero-corner hero-corner--bl" />
      <div class="hero-corner hero-corner--br" />

      <div class="hero-badge">
        <span class="seal-stamp">五方全卷</span>
        <span class="hero-count">已收录 {{ allBeasts.length }} 尊山海灵兽</span>
      </div>

      <h2 class="hero-title">五方山海 · 异兽博物图鉴</h2>
      <p class="hero-desc">
        依循《山海经》东、西、南、北、中五方经卷脉络，精选历代传颂的奇谲神兽与瑞禽凶兽。
        以工笔重彩绘其神形，溯其原典，展卷可观上古山海气象。
      </p>

      <!-- 五方卷域切换 -->
      <div class="region-tabs" role="tablist" aria-label="五方卷域切换">
        <button
          v-for="item in regionOptions"
          :key="item.value"
          type="button"
          role="tab"
          :aria-selected="selectedRegion === item.value"
          class="region-tab"
          :class="{ 'is-active': selectedRegion === item.value }"
          @click="selectRegion(item.value)"
        >
          <span class="region-tab-label">{{ item.label }}</span>
          <span class="region-tab-count">{{ regionCountMap[item.value] }}</span>
        </button>
      </div>
    </header>

    <!-- 检索与筛选栏 -->
    <section class="filter-bar" aria-label="异兽检索与筛选">
      <div class="search-box">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input
          v-model="keyword"
          type="search"
          class="search-input"
          placeholder="搜索异兽名号、别名或出没山川（如：应龙、九尾狐、夫诸）"
        />
      </div>

      <div class="filter-groups">
        <div class="filter-group">
          <span class="filter-label">经卷</span>
          <div class="chip-list">
            <button
              v-for="vol in availableVolumes"
              :key="vol"
              type="button"
              class="filter-chip"
              :class="{ 'is-active': selectedVolume === vol }"
              @click="selectedVolume = vol"
            >
              {{ vol }}
            </button>
          </div>
        </div>

        <div class="filter-group">
          <span class="filter-label">品秩</span>
          <div class="chip-list">
            <button
              v-for="cat in categoryOptions"
              :key="cat"
              type="button"
              class="filter-chip"
              :class="{ 'is-active': selectedCategory === cat }"
              @click="selectedCategory = cat"
            >
              {{ cat }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 异兽图鉴卡片网格 -->
    <div v-if="filteredBeasts.length > 0" class="beast-grid">
      <article
        v-for="beast in filteredBeasts"
        :key="beast.id"
        class="beast-card"
        tabindex="0"
        role="button"
        :aria-label="`查看${beast.name}详情`"
        @click="openDetail(beast.id)"
        @keydown.enter.prevent="openDetail(beast.id)"
        @keydown.space.prevent="openDetail(beast.id)"
      >
        <div class="card-media">
          <img :src="resolveAsset(beast.image)" :alt="beast.name" class="card-image" loading="lazy" />
          <div class="card-vignette" />
          <span class="card-archive">{{ beast.region }} · {{ beast.archiveNo }}</span>
          <span class="seal-stamp card-seal">{{ beast.sealText }}</span>
        </div>

        <div class="card-body">
          <div class="card-head">
            <div>
              <p class="card-pinyin">{{ beast.pinyin }}</p>
              <h3 class="card-name">
                {{ beast.name }}
                <span class="card-alias">· {{ beast.alias }}</span>
              </h3>
            </div>
            <span class="card-category">{{ beast.category }}</span>
          </div>

          <p class="card-habitat">{{ beast.volume }} · {{ beast.habitat }}</p>
          <p class="card-summary">{{ beast.summary }}</p>

          <div class="card-footer">
            <span class="card-cta">展卷详考</span>
            <span class="card-arrow" aria-hidden="true">→</span>
          </div>
        </div>
      </article>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <p class="empty-title">山海茫茫，未寻得契合之灵兽</p>
      <p class="empty-sub">可尝试清空关键词或切换其他方位与经卷</p>
      <button type="button" class="reset-btn" @click="resetFilters">重展全卷</button>
    </div>
  </section>
</template>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.hero-scroll {
  position: relative;
  padding: 34px 32px 28px;
  border-radius: 14px;
  background:
    linear-gradient(135deg, rgba(212, 175, 55, 0.09), rgba(18, 20, 28, 0.92) 48%, rgba(184, 59, 53, 0.08));
  border: 1px solid var(--gold-border);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.hero-corner {
  position: absolute;
  width: 14px;
  height: 14px;
  border-color: var(--gold);
  border-style: solid;
  opacity: 0.72;
}
.hero-corner--tl { top: 10px; left: 10px; border-width: 2px 0 0 2px; }
.hero-corner--tr { top: 10px; right: 10px; border-width: 2px 2px 0 0; }
.hero-corner--bl { bottom: 10px; left: 10px; border-width: 0 0 2px 2px; }
.hero-corner--br { bottom: 10px; right: 10px; border-width: 0 2px 2px 0; }

.hero-badge {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.hero-count {
  font-size: 13px;
  letter-spacing: 0.1em;
  color: var(--gold-bright);
}

.hero-title {
  margin: 0 0 12px;
  font-family: var(--font-serif);
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--text-primary);
}

.hero-desc {
  margin: 0;
  max-width: 780px;
  font-size: 15px;
  line-height: 1.85;
  color: var(--text-secondary);
}

.region-tabs {
  margin-top: 22px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.region-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 10px;
  border: 1px solid rgba(212, 175, 55, 0.22);
  background: rgba(10, 11, 15, 0.58);
  color: var(--text-secondary);
  font-family: var(--font-serif);
  font-size: 14px;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: all 0.22s ease;
}

.region-tab:hover {
  border-color: var(--gold);
  color: var(--gold-bright);
}

.region-tab.is-active {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.24), rgba(184, 59, 53, 0.14));
  border-color: var(--gold);
  color: var(--gold-bright);
  box-shadow: 0 6px 18px rgba(212, 175, 55, 0.16);
}

.region-tab-count {
  padding: 1px 7px;
  border-radius: 999px;
  font-family: var(--font-sans);
  font-size: 12px;
  background: rgba(212, 175, 55, 0.14);
  color: var(--gold-bright);
}

.filter-bar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 22px;
  border-radius: 12px;
  background: var(--bg-card);
  border: 1px solid var(--gold-border);
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 14px;
  font-size: 18px;
  color: var(--gold);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 11px 16px 11px 40px;
  border-radius: 8px;
  border: 1px solid rgba(212, 175, 55, 0.2);
  background: rgba(10, 11, 15, 0.72);
  color: var(--text-primary);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-input::placeholder { color: var(--text-muted); }

.search-input:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.12);
}

.filter-groups {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 28px;
}

.filter-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-label {
  font-family: var(--font-serif);
  font-size: 13px;
  letter-spacing: 0.1em;
  color: var(--gold);
}

.chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-chip {
  padding: 5px 13px;
  border-radius: 999px;
  border: 1px solid rgba(212, 175, 55, 0.2);
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-chip:hover {
  border-color: var(--gold);
  color: var(--gold-bright);
}

.filter-chip.is-active {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.08));
  border-color: var(--gold);
  color: var(--gold-bright);
  box-shadow: 0 4px 14px rgba(212, 175, 55, 0.14);
}

.beast-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.beast-card {
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  background: var(--bg-card);
  border: 1px solid var(--gold-border);
  box-shadow: var(--shadow-card);
  cursor: pointer;
  transition: transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease,
    background-color 0.28s ease;
}

.beast-card:hover,
.beast-card:focus-visible {
  transform: translateY(-6px);
  border-color: rgba(212, 175, 55, 0.65);
  background: var(--bg-card-hover);
  box-shadow: var(--shadow-card), var(--shadow-gold);
  outline: none;
}

.card-media {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: #08090d;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.beast-card:hover .card-image { transform: scale(1.05); }

.card-vignette {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(10, 11, 15, 0.12) 0%,
    transparent 42%,
    rgba(10, 11, 15, 0.85) 100%
  );
  pointer-events: none;
}

.card-archive {
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 3px 10px;
  border-radius: 999px;
  font-family: var(--font-serif);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--gold-bright);
  background: rgba(10, 11, 15, 0.72);
  border: 1px solid rgba(212, 175, 55, 0.35);
  backdrop-filter: blur(6px);
}

.card-seal {
  position: absolute;
  top: 14px;
  right: 14px;
}

.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 18px 20px 20px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.card-pinyin {
  margin: 0 0 2px;
  font-size: 11px;
  letter-spacing: 0.18em;
  color: var(--gold);
  opacity: 0.88;
}

.card-name {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--text-primary);
}

.card-alias {
  font-size: 13px;
  font-weight: 400;
  color: var(--text-muted);
}

.card-category {
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 12px;
  color: var(--gold-bright);
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.25);
  white-space: nowrap;
}

.card-habitat {
  margin: 8px 0 10px;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.card-summary {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
  flex: 1;
}

.card-footer {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(212, 175, 55, 0.14);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-serif);
  font-size: 13px;
  letter-spacing: 0.1em;
  color: var(--gold-bright);
}

.card-arrow { transition: transform 0.22s ease; }
.beast-card:hover .card-arrow { transform: translateX(4px); }

.empty-state {
  padding: 56px 24px;
  text-align: center;
  border-radius: 14px;
  border: 1px dashed var(--gold-border);
  background: rgba(18, 20, 28, 0.55);
}

.empty-title {
  margin: 0 0 8px;
  font-family: var(--font-serif);
  font-size: 20px;
  color: var(--text-primary);
}

.empty-sub {
  margin: 0 0 20px;
  font-size: 14px;
  color: var(--text-muted);
}

.reset-btn {
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid var(--gold);
  background: rgba(212, 175, 55, 0.12);
  color: var(--gold-bright);
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.reset-btn:hover { background: rgba(212, 175, 55, 0.22); }

@media (max-width: 1024px) {
  .beast-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 640px) {
  .hero-scroll { padding: 24px 18px; }
  .hero-title { font-size: 22px; }
  .beast-grid { grid-template-columns: 1fr; gap: 18px; }
}
</style>
