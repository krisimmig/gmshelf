<template>
  <section class="container">
    <div class="filters-box">
      <div class="search-row">
        <div class="filter-field filter-field-search">
          <label for="filter-search">Search</label>
          <div class="search-input-wrap">
            <input
              id="filter-search"
              :value="search"
              type="text"
              class="search-input"
              placeholder="Search tools..."
              @input="$emit('update:search', $event.target.value)"
            />
            <button
              v-if="search"
              type="button"
              class="search-clear"
              aria-label="Clear search"
              @click="$emit('update:search', '')"
            >
              ×
            </button>
          </div>
        </div>

        <div class="filter-field">
          <label for="filter-system">Systems</label>
          <select
            id="filter-system"
            class="control-select"
            :value="system"
            @change="$emit('update:system', $event.target.value)"
          >
            <option value="all">All</option>
            <option v-for="sys in systems" :key="sys.name" :value="sys.name">
              {{ sys.name }}
            </option>
          </select>
        </div>

        <div class="filter-field">
          <label for="filter-pricing">Pricing</label>
          <select
            id="filter-pricing"
            class="control-select"
            :value="pricing"
            @change="$emit('update:pricing', $event.target.value)"
          >
            <option value="all">Any</option>
            <option v-for="model in PRICING_MODELS" :key="model" :value="model">{{ model }}</option>
          </select>
        </div>

        <div class="filter-field">
          <label for="filter-stage">Maturity</label>
          <select
            id="filter-stage"
            class="control-select"
            :value="stage"
            @change="$emit('update:stage', $event.target.value)"
          >
            <option value="all">Any</option>
            <option v-for="s in PROJECT_STAGES" :key="s.value" :value="s.value">{{ s.label }}</option>
            <option value="undetermined">{{ UNDETERMINED_LABEL }}</option>
          </select>
        </div>

        <div class="filter-field">
          <label for="filter-ai">AI usage</label>
          <select
            id="filter-ai"
            class="control-select"
            :value="ai"
            @change="$emit('update:ai', $event.target.value)"
          >
            <option value="all">Any</option>
            <option v-for="opt in AI_USAGE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.filterLabel }}
            </option>
          </select>
        </div>
      </div>

      <div class="checkbox-row">
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="verifiedOnly"
            @change="$emit('update:verifiedOnly', $event.target.checked)"
          />
          <span>Verified listings only</span>
        </label>
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="openSourceOnly"
            @change="$emit('update:openSourceOnly', $event.target.checked)"
          />
          <span>Open source only</span>
        </label>
        <label v-if="showAgnosticToggle" class="checkbox-label">
          <input
            type="checkbox"
            :checked="includeAgnostic"
            @change="$emit('update:includeAgnostic', $event.target.checked)"
          />
          <span>Include system-agnostic &amp; multi-system tools</span>
        </label>
      </div>

      <div class="filter-line">
        <button
          type="button"
          class="filter-tag"
          :class="{ active: selectedCategories.length === 0 }"
          @click="$emit('clear-categories')"
        >
          All
        </button>
        <button
          v-for="cat in categories"
          :key="cat.slug"
          type="button"
          class="filter-tag"
          :class="{ active: selectedCategories.includes(cat.slug) }"
          @click="$emit('toggle-category', cat.slug)"
        >
          {{ cat.name }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { PROJECT_STAGES, UNDETERMINED_LABEL } from '../projectStages.js';
import { PRICING_MODELS, AI_USAGE_OPTIONS } from '../toolOptions.js';

const props = defineProps({
  categories: { type: Array, default: () => [] },
  systems: { type: Array, default: () => [] },
  search: { type: String, default: '' },
  selectedCategories: { type: Array, default: () => [] },
  system: { type: String, default: 'all' },
  pricing: { type: String, default: 'all' },
  stage: { type: String, default: 'all' },
  ai: { type: String, default: 'all' },
  verifiedOnly: { type: Boolean, default: false },
  openSourceOnly: { type: Boolean, default: false },
  includeAgnostic: { type: Boolean, default: true },
});

defineEmits([
  'update:search',
  'toggle-category',
  'clear-categories',
  'update:system',
  'update:pricing',
  'update:stage',
  'update:ai',
  'update:verifiedOnly',
  'update:openSourceOnly',
  'update:includeAgnostic',
]);

const showAgnosticToggle = computed(
  () =>
    props.system !== 'all' &&
    props.system !== 'System-Agnostic' &&
    props.system !== 'Multi-System'
);
</script>
