import { toast } from 'sonner'
import { errorMessage } from '../api/errorMessages'

/** Shared onSuccess/onError handlers that give the user visual feedback. */
export function mutationFeedback(successMessage: string) {
  return {
    onSuccess: () => {
      toast.success(successMessage)
    },
    onError: (error: unknown) => {
      toast.error(errorMessage(error))
    },
  }
}
