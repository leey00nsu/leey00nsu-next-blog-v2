import { X } from 'lucide-react'
import type { BlogChatTranslation } from '@/widgets/chatbot/model/companion'

interface BlogChatCompanionHeaderProps {
  statusLabel: string
  translate: BlogChatTranslation
  onClose: () => void
}

export function BlogChatCompanionHeader({
  statusLabel,
  translate,
  onClose,
}: BlogChatCompanionHeaderProps) {
  return (
    <>
      <div className="min-w-0 flex-1">
        <h2 className="text-foreground text-sm font-semibold">
          {translate('companion.name')}
        </h2>
        <p
          className="text-muted-foreground mt-2 text-xs leading-relaxed"
          data-testid="companion-status"
          role="status"
          aria-live="polite"
        >
          {statusLabel}
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={translate('close')}
        className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-9 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <X aria-hidden="true" className="pointer-events-none size-4" />
      </button>
    </>
  )
}
