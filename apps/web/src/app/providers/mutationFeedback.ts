import { MutationCache, type Mutation } from '@tanstack/react-query'
import i18n from 'i18next'
import { toast } from 'sonner'

/**
 * Feedback for every change sent to the API (`useMutation`), set once for the whole app:
 * - pending: a "Saving…" notice when the request takes longer than a moment;
 * - success: a notice with `meta.success` (or a generic "Saved");
 * - error: the backend's message.
 * A mutation tunes it with `meta` (typed below): turn a part off where the screen already shows
 * it, so nothing is said twice.
 */
// A type, not an interface: React Query only uses meta types that fit Record<string, unknown>.
export type MutationFeedback = {
  /**
   * "Saving…" notice: an i18n key (default `feedback.saving`); `false` when the screen shows it
   * (button spinner, pending row, "Sending…").
   */
  pending?: string | false
  /**
   * Success notice: an i18n key, or a function giving the text (e.g. with a name); default
   * "Saved". `false` when the screen shows the result itself (success alert, changed row).
   */
  success?: string | ((data: unknown, variables: unknown) => string) | false
  /** `false` when the screen shows the error itself (an alert in a dialog or on the page). */
  error?: false
  /** Background work (heartbeats, marking read): no notice at all. */
  silent?: true
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: MutationFeedback
  }
}

/** Show "Saving…" only for requests slower than this, so quick ones don't flash. */
const PENDING_DELAY_MS = 400
const timers = new Map<number, ReturnType<typeof setTimeout>>()

const meta = (mutation: Mutation<unknown, unknown, unknown>): MutationFeedback =>
  mutation.options.meta ?? {}

function stopPending(id: number) {
  clearTimeout(timers.get(id))
  timers.delete(id)
}

export function createMutationCache(): MutationCache {
  return new MutationCache({
    onMutate: (_variables, mutation) => {
      const { pending, silent } = meta(mutation)
      if (silent || pending === false) return
      const id = mutation.mutationId
      const show = () => toast.loading(i18n.t(pending ?? 'feedback.saving'), { id })
      timers.set(id, setTimeout(show, PENDING_DELAY_MS))
    },
    onSuccess: (data, variables, _result, mutation) => {
      const { success, silent } = meta(mutation)
      const id = mutation.mutationId
      stopPending(id)
      if (silent || success === false) {
        toast.dismiss(id)
        return
      }
      const text =
        typeof success === 'function'
          ? success(data, variables)
          : i18n.t(success ?? 'feedback.saved')
      toast.success(text, { id })
    },
    onError: (error, _variables, _result, mutation) => {
      const { error: shown, silent } = meta(mutation)
      const id = mutation.mutationId
      stopPending(id)
      if (silent || shown === false) {
        toast.dismiss(id)
        return
      }
      toast.error(error.message || i18n.t('feedback.failed'), { id })
    },
  })
}
