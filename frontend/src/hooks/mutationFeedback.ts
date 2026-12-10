import { toast } from 'sonner'
import { toApiError } from '../api/client'

/** Shared onSuccess/onError handlers that give the user visual feedback. */
export function mutationFeedback(successMessage: string) {
  return {
    onSuccess: () => {
      toast.success(successMessage)
    },
    onError: (error: unknown) => {
      toast.error(toApiError(error).messages.join('\n'))
    },
  }
}
