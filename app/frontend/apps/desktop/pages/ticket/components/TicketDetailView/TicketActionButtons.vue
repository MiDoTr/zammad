<!-- Copyright (C) 2012-2025 Zammad Foundation, https://zammad-foundation.org/ -->

<script setup lang="ts">
import { ref } from 'vue'
import CommonButton from '#desktop/components/CommonButton/CommonButton.vue'
import { useDialog } from '#desktop/components/CommonDialog/useDialog.ts'
import type { TicketById } from '#shared/entities/ticket/types'

/**
 * @component TicketActionButtons
 * @description Renders a set of action buttons (e.g., Spellcheck, Optimize) that, when clicked,
 * make an API call and display the results in a modal dialog.
 *
 * @props {TicketById} ticket - The current ticket object, used to get the ticket ID.
 */
interface Props {
  ticket: TicketById
}

const props = defineProps<Props>()

const dialog = useDialog()

interface ActionButton {
  id: string
  label: string
  endpointSlug: string
}

// TODO: This list of actions is currently hardcoded.
// Consider making this configurable via props or a central service if actions vary significantly.
const actions = ref<ActionButton[]>([
  { id: 'spellcheck', label: __('Spellcheck'), endpointSlug: 'spellcheck' },
  { id: 'optimize', label: __('Optimize Text'), endpointSlug: 'optimize' },
  { id: 'evaluate', label: __('Evaluate Tone'), endpointSlug: 'evaluate' },
])

const isLoading = ref(false) // Global loading state for all action buttons
// Store data for the modal
const modalContent = ref<{ title: string; request?: any; response?: any; error?: string } | null>(null)

// Function to simulate API call and open modal
async function handleActionClick(action: ActionButton) {
  isLoading.value = true
  modalContent.value = null // Clear previous content for the new action

  const ticketId = props.ticket.internalId
  const apiUrl = `https://some.tl/tools/ticket/${action.endpointSlug}/${ticketId}` // Mock API URL
  let requestData = { ticketId: ticketId, action: action.id, timestamp: new Date().toISOString() }

  try {
    // TODO: Replace with actual API call.
    // Example: const response = await fetch(apiUrl, { method: 'POST', body: JSON.stringify(requestData), headers: {'Content-Type': 'application/json'} });
    // if (!response.ok) throw new Error(await response.text() || `HTTP error! status: ${response.status}`);
    // const data = await response.json();

    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
    const isSuccess = Math.random() > 0.2; // Simulate occasional errors for demonstration

    if (!isSuccess) {
      throw new Error(__('The action failed due to a simulated server error. Please try again.'));
    }

    // Mock successful response structure
    const mockResponse = {
      status: 'success',
      message: __('%{actionLabel} completed successfully for ticket #%{ticketId}.', { actionLabel: action.label, ticketId }),
      originalRequest: requestData, // Echoing request for display
      processedData: {
        summary: `Processed output for ${action.label.toLowerCase()} on ticket ${ticketId}.`,
        changesDetected: Math.floor(Math.random() * 5),
        confidenceScore: Math.random().toFixed(2),
      },
    }

    modalContent.value = {
      title: __('%{actionLabel} Results', { actionLabel: action.label }),
      request: requestData,
      response: mockResponse,
    }

  } catch (error: any) {
    console.error(`Error during ${action.label}:`, error);
    modalContent.value = {
      title: __('%{actionLabel} Error', { actionLabel: action.label }),
      request: requestData, // Still show what was attempted
      error: error.message || __('An unknown error occurred.'),
    }
  } finally {
    isLoading.value = false;
    if (modalContent.value) {
      dialog.open({
        name: `action-dialog-${action.id}`, // Unique name for the dialog instance
        component: 'CommonDialog', // This tells useDialog to use CommonDialog
        props: { // Props for CommonDialog
          headerTitle: modalContent.value.title,
          hideFooter: false, // Show default footer or customize
          footerActionOptions: {
            primaryAction: { label: __('Close'), handler: () => dialog.close(`action-dialog-${action.id}`) },
            hideCancel: true,
          }
        },
        slots: { // Pass content via slots
            default: () => {
              if (modalContent.value?.error) {
                // Displaying the attempted request even on error might be useful for debugging.
                let errorHtml = `<div class="p-4 text-left text-sm">
                                  <div class="text-red-600 dark:text-red-400 mb-2">${modalContent.value.error}</div>`;
                if (modalContent.value.request) {
                  errorHtml += `<h4 class="font-semibold mt-3 mb-1 text-base">${__('Attempted Request:')}</h4>`;
                  errorHtml += '<div class="grid grid-cols-[max-content_1fr] gap-x-2 gap-y-1 border p-2 rounded bg-gray-100 dark:bg-gray-700 max-h-40 overflow-y-auto">';
                  for (const key in modalContent.value.request) {
                    if (Object.prototype.hasOwnProperty.call(modalContent.value.request, key)) {
                      errorHtml += `<div class="font-medium text-gray-600 dark:text-gray-400 py-0.5">${key}:</div>`;
                      errorHtml += `<div class="break-all text-gray-800 dark:text-gray-200 py-0.5">${String(modalContent.value.request[key])}</div>`;
                    }
                  }
                  errorHtml += '</div>';
                }
                errorHtml += '</div>';
                return errorHtml;
              }

              let contentHtml = '<div class="p-4 text-left text-sm">';

              // Function to render an object in a 2-column style
              const renderObject = (obj: any, title: string, isResponse = false) => {
                if (obj && typeof obj === 'object' && Object.keys(obj).length > 0) {
                  contentHtml += `<h4 class="font-semibold mt-3 mb-1 text-base">${title}</h4>`;
                  contentHtml += `<div class="grid grid-cols-[max-content_1fr] gap-x-2 gap-y-1 border p-2 rounded bg-gray-50 dark:bg-gray-800 ${isResponse ? 'max-h-96' : 'max-h-40'} overflow-y-auto">`;
                  for (const key in obj) {
                    if (Object.prototype.hasOwnProperty.call(obj, key)) {
                      contentHtml += `<div class="font-medium text-gray-700 dark:text-gray-300 py-0.5">${key}:</div>`;
                      let value = obj[key];
                      if (typeof value === 'object' || Array.isArray(value)) {
                        value = JSON.stringify(value, null, 2);
                        // For nested objects/arrays, use a <pre> tag that spans both columns for better readability.
                        contentHtml += `<div class="col-span-2 mt-0.5 mb-1">
                                          <pre class="whitespace-pre-wrap break-all bg-gray-100 dark:bg-gray-700 p-1 rounded text-xs">${value}</pre>
                                        </div>`;
                      } else {
                        contentHtml += `<div class="break-all text-gray-900 dark:text-gray-100 py-0.5">${String(value)}</div>`;
                      }
                    }
                  }
                  contentHtml += '</div>';
                }
              };

              if (modalContent.value?.request) {
                renderObject(modalContent.value.request, __('Request Data:'));
              }
              if (modalContent.value?.response) {
                renderObject(modalContent.value.response, __('Response Data:'), true);
              }

              contentHtml += '</div>';
              return contentHtml;
            }
          }
        });
    }
  }
}

</script>

<template>
  <div class="ticket-action-buttons p-4 border-t border-neutral-300 dark:border-gray-700">
    <h3 class="text-md font-semibold mb-2">{{ __('Ticket Actions') }}</h3>
    <div class="flex space-x-2">
      <CommonButton
        v-for="action in actions"
        :key="action.id"
        variant="secondary"
        size="medium"
        :disabled="isLoading"
        @click="handleActionClick(action)"
      >
        {{ isLoading ? __('Processing...') : action.label }}
      </CommonButton>
    </div>
    <!--
      CommonDialog instances are typically managed by the useDialog composable
      and teleported to the body or a specific outlet.
      No need to declare <CommonDialog> here unless useDialog requires it differently.
    -->
  </div>
</template>

<style scoped>
.ticket-action-buttons {
  /* Add styling if needed */
}
pre {
  white-space: pre-wrap;       /* Since CSS 2.1 */
  word-wrap: break-word;     /* Internet Explorer 5.5+ */
}
</style>
