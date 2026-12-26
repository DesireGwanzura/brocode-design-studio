import { useEffect } from 'react'
import { ChatPanel, focusConversation, openChatWith, useSession } from '@kasi/ui'
import { navigate, useLocation } from '../router.tsx'

/** Navigates to the chat page focused on a conversation. */
export const goChat = (conversationId: string) => navigate(`/chat?c=${encodeURIComponent(conversationId)}`)
/** Opens (or creates) a direct chat with a teammate and shows it. */
export async function chatWith(userId: string) {
  const c = await openChatWith(userId)
  goChat(c.id)
}

export function ChatPage() {
  const { can } = useSession()
  const { query } = useLocation()
  const c = query.get('c')
  useEffect(() => {
    if (!c) return
    const t = setTimeout(() => focusConversation(c), 0)
    return () => clearTimeout(t)
  }, [c])
  return (
    <div className="one-chat-page">
      <ChatPanel title="Chat" emptyHint={can('group_chat') ? 'Start a direct chat or a group with your team.' : 'Start a direct chat. Group chats unlock on Business.'} />
    </div>
  )
}
