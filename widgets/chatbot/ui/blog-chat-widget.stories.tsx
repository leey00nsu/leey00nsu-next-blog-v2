import type { Meta, StoryObj } from '@storybook/react'
import 'lee-chat-sdk/style.css'
import koMessages from '@/messages/ko.json'
import { BlogChatWidgetView } from '@/widgets/chatbot/ui/blog-chat-widget-view'
import { BlogChatAvatar } from '@/widgets/chatbot/ui/blog-chat-avatar'

function translate(
  key: string,
  values?: Record<string, string | number>,
): string {
  const resolvedValue = key
    .split('.')
    .reduce<unknown>((currentValue, segment) => {
      if (currentValue && typeof currentValue === 'object') {
        return (currentValue as Record<string, unknown>)[segment]
      }

      return null
    }, koMessages.chatbot)

  if (typeof resolvedValue !== 'string') return key
  return resolvedValue.replace(/\{(\w+)\}/g, (match, name: string) =>
    String(values?.[name] ?? match),
  )
}

const meta: Meta<typeof BlogChatWidgetView> = {
  title: 'widgets/chatbot/BlogChatWidget',
  component: BlogChatWidgetView,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
}

export default meta
type Story = StoryObj<typeof BlogChatWidgetView>

export const Default: Story = {
  args: {
    locale: 'ko',
    translate,
  },
}

export const BlogPostContext: Story = {
  args: {
    locale: 'ko',
    currentPostSlug: 'building-ai-chat-for-my-blog',
    translate,
  },
}

export const CompanionExpressions: Story = {
  args: { locale: 'ko', translate },
  render: () => (
    <div className="bg-background text-foreground flex flex-wrap items-center gap-8 p-8">
      {(['idle', 'attentive', 'thinking', 'happy', 'error'] as const).map(
        (state) => (
          <div key={state} className="flex flex-col items-center gap-2">
            <BlogChatAvatar state={state} />
            <span className="text-muted-foreground text-xs">
              {translate(`companion.status.${state}`)}
            </span>
          </div>
        ),
      )}
    </div>
  ),
}
