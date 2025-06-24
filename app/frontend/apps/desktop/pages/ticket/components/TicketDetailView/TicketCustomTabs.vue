<!-- Copyright (C) 2012-2025 Zammad Foundation, https://zammad-foundation.org/ -->

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { TicketById } from '#shared/entities/ticket/types'
import type { AppSpecificTicketArticleType } from '#shared/entities/ticket-article/action/plugins/types.ts'

// Assuming CommonTabGroup and ArticleReply are auto-imported or globally registered
// For now, explicit imports for clarity, might need adjustment based on project setup
import CommonTabGroup from '#desktop/components/CommonTabGroup/CommonTabGroup.vue'
import type { Tab } from '#desktop/components/CommonTabGroup/types.ts'
import ArticleReply from './ArticleReply.vue'
// Placeholder for API fetching composable/service
// import { useTicketToolAPI } from './useTicketToolAPI'; // This will be created later

/**
 * @component TicketCustomTabs
 * @description Renders a tabbed interface for displaying ticket summary, recommendations,
 * and the article composition area.
 *
 * @props {TicketById} ticket - The current ticket object.
 * @props {boolean} [newArticlePresent] - Controls visibility/state of the article reply area.
 * @props {string | null} [createArticleType] - Default article type for new replies.
 * @props {AppSpecificTicketArticleType[]} ticketArticleTypes - List of available article types.
 * @props {boolean} [isTicketCustomer] - True if the current user is viewing as a customer.
 * @props {boolean} [hasInternalArticle] - True if the current reply is internal.
 * @props {boolean} parentReachedBottomScroll - True if the parent scroll container has reached the bottom.
 *
 * @emits show-article-form - When an action to show the article form is triggered.
 * @emits discard-form - When the discard action for the article form is triggered.
 * @emits update:newArticlePresent - For two-way binding of newArticlePresent.
 */
interface Props {
  ticket: TicketById
  newArticlePresent?: boolean
  createArticleType?: string | null
  ticketArticleTypes: AppSpecificTicketArticleType[]
  isTicketCustomer?: boolean
  hasInternalArticle?: boolean
  parentReachedBottomScroll: boolean
  // Add ticketId for fetching data, can be derived from props.ticket.internalId
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'show-article-form': [
    articleType: string,
    performReply: AppSpecificTicketArticleType['performReply'],
  ]
  'discard-form': []
  // Proxy any other events ArticleReply might emit if needed by parent
  'update:newArticlePresent': [value: boolean] // Assuming newArticlePresent might be two-way bound
}>()

const ticketId = computed(() => props.ticket.internalId)

const activeTabKey = ref<string>('summary') // Default to Summary tab

const tabs = computed<Tab[]>(() => [
  { key: 'summary', label: __('Summary') },
  { key: 'recommendations', label: __('Recommendations') },
  { key: 'compose', label: __('Compose') },
])

// Data for Summary and Recommendations tabs
const summaryData = ref<string | null>(null)
const recommendationsData = ref<string | null>(null)
const isLoadingSummary = ref(false)
const isLoadingRecommendations = ref(false)
const errorSummary = ref<string | null>(null)
const errorRecommendations = ref<string | null>(null)

// Placeholder for actual API call logic
async function fetchSummary() {
  if (!ticketId.value) return
  isLoadingSummary.value = true
  errorSummary.value = null
  summaryData.value = null
  try {
    // TODO: Replace with actual API call.
    // Example: const data = await useTicketToolAPI.fetchSummary(ticketId.value);
    // summaryData.value = data.content; // Assuming data has a content field.
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
    summaryData.value = `<div><p>Summary for ticket <b>${ticketId.value}</b> would be displayed here.</p><p>This is mock HTML content.</p><strong>Raw Response (mock):</strong><pre class="bg-gray-100 dark:bg-gray-800 p-2 rounded text-xs">${JSON.stringify({ mock: true, ticket: ticketId.value, type: 'summary' }, null, 2)}</pre></div>`
  } catch (e: any) {
    errorSummary.value = e.message || __('Failed to fetch summary.');
    console.error('Error fetching summary:', e)
  } finally {
    isLoadingSummary.value = false
  }
}

async function fetchRecommendations() {
  if (!ticketId.value) return
  isLoadingRecommendations.value = true
  errorRecommendations.value = null
  recommendationsData.value = null
  try {
    // TODO: Replace with actual API call.
    // Example: const data = await useTicketToolAPI.fetchRecommendations(ticketId.value);
    // recommendationsData.value = data.content;
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
    recommendationsData.value = `<div><p>Recommendations for ticket <b>${ticketId.value}</b> would be displayed here.</p><p>This is mock HTML content for actions.</p><strong>Raw Response (mock):</strong><pre class="bg-gray-100 dark:bg-gray-800 p-2 rounded text-xs">${JSON.stringify({ mock: true, ticket: ticketId.value, type: 'recommendations', actions: ['Review X', 'Update Y'] }, null, 2)}</pre></div>`
  } catch (e: any) {
    errorRecommendations.value = e.message || __('Failed to fetch recommendations.');
    console.error('Error fetching recommendations:', e)
  } finally {
    isLoadingRecommendations.value = false
  }
}

watch(activeTabKey, (newTab) => {
  if (newTab === 'summary' && !summaryData.value && !isLoadingSummary.value) {
    fetchSummary()
  } else if (newTab === 'recommendations' && !recommendationsData.value && !isLoadingRecommendations.value) {
    fetchRecommendations()
  }
}, { immediate: true })

watch(() => props.ticket.internalId, (newTicketId, oldTicketId) => {
  if (newTicketId !== oldTicketId) {
    summaryData.value = null
    recommendationsData.value = null
    if (activeTabKey.value === 'summary') {
      fetchSummary()
    } else if (activeTabKey.value === 'recommendations') {
      fetchRecommendations()
    }
  }
})

// Proxy props for ArticleReply
// We need a local ref for newArticlePresent if it's two-way bound
const localNewArticlePresent = ref(props.newArticlePresent)
watch(() => props.newArticlePresent, (val) => {
  localNewArticlePresent.value = val
})
watch(localNewArticlePresent, (val) => {
  emit('update:newArticlePresent', val)
})

const articleReplyPinned = ref(false) // ArticleReply uses v-model:pinned

// Event handlers for ArticleReply
function handleShowArticleForm(articleType: string, performReply: AppSpecificTicketArticleType['performReply']) {
  emit('show-article-form', articleType, performReply)
}

function handleDiscardForm() {
  emit('discard-form')
}

</script>

<template>
  <div class="ticket-custom-tabs">
    <CommonTabGroup
      v-model="activeTabKey"
      :tabs="tabs"
      class="mb-4 sticky top-0 z-10 bg-neutral-50 dark:bg-gray-500 py-2"
    />

    <div class="tab-content p-4 min-h-[200px]">
      <div v-if="activeTabKey === 'summary'">
        <div v-if="isLoadingSummary" class="text-center p-4">{{ __('Loading Summary...') }}</div>
        <div v-else-if="errorSummary" class="text-red-600 dark:text-red-400 p-4">{{ errorSummary }}</div>
        <!-- SECURITY: Ensure that 'summaryData' is sanitized if it comes from an untrusted source or contains user-generated HTML. -->
        <!-- For now, assuming data is trusted or will be sanitized before being assigned to summaryData. -->
        <div v-else-if="summaryData" v-html="summaryData" class="prose dark:prose-invert max-w-none"></div>
        <div v-else class="text-center p-4 text-gray-500 dark:text-gray-400">{{ __('No summary data available.') }}</div>
      </div>

      <div v-else-if="activeTabKey === 'recommendations'">
        <div v-if="isLoadingRecommendations" class="text-center p-4">{{ __('Loading Recommendations...') }}</div>
        <div v-else-if="errorRecommendations" class="text-red-600 dark:text-red-400 p-4">{{ errorRecommendations }}</div>
        <!-- SECURITY: Ensure that 'recommendationsData' is sanitized. -->
        <div v-else-if="recommendationsData" v-html="recommendationsData" class="prose dark:prose-invert max-w-none"></div>
        <div v-else class="text-center p-4 text-gray-500 dark:text-gray-400">{{ __('No recommendations available.') }}</div>
      </div>

      <div v-else-if="activeTabKey === 'compose'">
        <ArticleReply
          :ticket="props.ticket"
          :new-article-present="localNewArticlePresent"
          :create-article-type="props.createArticleType"
          :ticket-article-types="props.ticketArticleTypes"
          :is-ticket-customer="props.isTicketCustomer"
          :has-internal-article="props.hasInternalArticle"
          :parent-reached-bottom-scroll="props.parentReachedBottomScroll"
          @show-article-form="handleShowArticleForm"
          @discard-form="handleDiscardForm"
          v-model:pinned="articleReplyPinned"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.ticket-custom-tabs {
  /* Add any specific styling for the tabs container if needed */
}
.tab-content {
  /* Styling for the content area below the tabs */
  border-top: 1px solid var(--color-neutral-300, #ccc); /* Example border */
}
/* Consider sticky positioning for CommonTabGroup if page scrolls and tabs should remain visible */
</style>
