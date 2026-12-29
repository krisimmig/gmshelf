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
          <MultiSelect
            id="filter-system"
            :options="systemOptions"
            :model-value="selectedSystems"
            placeholder="All"
            @update:model-value="$emit('update:selectedSystems', $event)"
          />
        </div>

        <div class="filter-field">
          <label for="filter-platform">Platform</label>
          <MultiSelect
            id="filter-platform"
            :options="PLATFORMS"
            :model-value="selectedPlatforms"
            placeholder="Any"
            @update:model-value="$emit('update:selectedPlatforms', $event)"
          />
        </div>

        <div class="filter-field">
          <label for="filter-pricing">Pricing</label>
          <MultiSelect
            id="filter-pricing"
            :options="PRICING_MODELS"
            :model-value="selectedPricing"
            placeholder="Any"
            @update:model-value="$emit('update:selectedPricing', $event)"
          />
        </div>

        <div class="filter-field">
          <label for="filter-stage">Maturity</label>
          <MultiSelect
            id="filter-stage"
            :options="stageOptions"
            :model-value="selectedStages"
            placeholder="Any"
            @update:model-value="$emit('update:selectedStages', $event)"
          />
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
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="hideAi"
            @change="$emit('update:hideAi', $event.target.checked)"
          />
          <span>Hide projects with confirmed AI usage</span>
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
import { PRICING_MODELS, PLATFORMS } from '../toolOptions.js';
import MultiSelect from './MultiSelect.vue';

const props = defineProps({
  categories: { type: Array, default: () => [] },
  systems: { type: Array, default: () => [] },
  search: { type: String, default: '' },
  selectedCategories: { type: Array, default: () => [] },
  selectedSystems: { type: Array, default: () => [] },
  selectedPlatforms: { type: Array, default: () => [] },
  selectedPricing: { type: Array, default: () => [] },
  selectedStages: { type: Array, default: () => [] },
  verifiedOnly: { type: Boolean, default: false },
  openSourceOnly: { type: Boolean, default: false },
  hideAi: { type: Boolean, default: false },
  includeAgnostic: { type: Boolean, default: true },
});

defineEmits([
  'update:search',
  'toggle-category',
  'clear-categories',
  'update:selectedSystems',
  'update:selectedPlatforms',
  'update:selectedPricing',
  'update:selectedStages',
  'update:verifiedOnly',
  'update:openSourceOnly',
  'update:hideAi',
  'update:includeAgnostic',
]);

const systemOptions = computed(() => props.systems.map((sys) => sys.name));
const stageOptions = [
  ...PROJECT_STAGES.map((s) => ({ value: s.value, label: s.label })),
  { value: 'undetermined', label: UNDETERMINED_LABEL },
];

const showAgnosticToggle = computed(() =>
  props.selectedSystems.some((s) => s !== 'System-Agnostic' && s !== 'Multi-System')
);
</script>
