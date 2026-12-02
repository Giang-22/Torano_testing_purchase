import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import ClientLink from './ClientLink'
import { chatbotApi } from '../features/chatbot/chatbotApi'
import { useAuth } from '../context/AuthContext'

const GREETING = {
  text: 'Dạ Torano xin chào bạn! 👋 Mình là trợ lý tư vấn thời trang của shop.\n\nBạn đang tìm mẫu áo, quần, cần gợi ý phối đồ, chọn size hay kiểm tra ưu đãi & đơn hàng nè? Chọn nhanh gợi ý bên dưới hoặc nhắn cho mình nha! 😊',
  from: 'bot',
  role: 'GREETING',
}

const INITIAL_SUGGESTIONS = [
  '👕 Tư vấn áo polo đang bán',
  '👔 Gợi ý phối đồ đi làm',
  '📏 Tư vấn chọn size theo chiều cao cân nặng',
  '🎉 Torano đang có khuyến mãi & voucher nào?',
  '📦 Cách theo dõi đơn hàng',
]

const MAX_MESSAGE_LENGTH = 500
const PRODUCT_LINK_PATTERN = /(\/san-pham\/\d+)/g

function stripSuggestionEmoji(text) {
  return String(text).replace(/^[\p{Emoji}\p{Emoji_Presentation}\uFE0F\s]+/u, '').trim()
}

function renderInlineFormatting(text, keyPrefix) {
  return String(text)
    .split(/(\*\*[^*]+\*\*)/g)
    .map((segment, idx) => {
      if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
        return <strong key={`${keyPrefix}-b-${idx}`}>{segment.slice(2, -2)}</strong>
      }
      return segment
    })
}

function ChatbotLogo({ idPrefix = 'bot-logo' }) {
  return (
    <svg className="chatbot-logo-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id={`${idPrefix}-bg`} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#46c497" />
          <stop offset="55%" stopColor="#278764" />
          <stop offset="100%" stopColor="#144d38" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-body`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="75%" stopColor="#f3f8f6" />
          <stop offset="100%" stopColor="#d9e8e2" />
        </linearGradient>
        <radialGradient id={`${idPrefix}-bulb`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="50%" stopColor="#ffd43b" />
          <stop offset="100%" stopColor="#f08c00" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-screen`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e352f" />
          <stop offset="100%" stopColor="#0f1e1a" />
        </linearGradient>
        <filter id={`${idPrefix}-shadow`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#07271c" floodOpacity="0.42" />
        </filter>
      </defs>

      {/* Vòng tròn nền 3D */}
      <circle cx="50" cy="50" r="48" fill={`url(#${idPrefix}-bg)`} />

      <g filter={`url(#${idPrefix}-shadow)`}>
        {/* Tai trái & phải */}
        <ellipse cx="20.5" cy="54" rx="6" ry="11" fill={`url(#${idPrefix}-body)`} />
        <path d="M22.5 44.5 A4 9.5 0 0 0 22.5 63.5" fill="none" stroke="#278764" strokeWidth="2.2" strokeLinecap="round" />

        <ellipse cx="79.5" cy="54" rx="6" ry="11" fill={`url(#${idPrefix}-body)`} />
        <path d="M77.5 44.5 A4 9.5 0 0 1 77.5 63.5" fill="none" stroke="#278764" strokeWidth="2.2" strokeLinecap="round" />

        {/* Đế và thân ăng-ten */}
        <ellipse cx="50" cy="33" rx="5.5" ry="2.2" fill="#b8cec5" />
        <path d="M48.2 33 L49 23.5 L51 23.5 L51.8 33 Z" fill="#2c4a40" />

        {/* Quả cầu ăng-ten phát sáng */}
        <circle cx="50" cy="19.5" r="6.2" fill={`url(#${idPrefix}-bulb)`} />
        <circle cx="48" cy="17.5" r="1.8" fill="#ffffff" opacity="0.85" />

        {/* Thân đầu robot kiêm bong bóng chat */}
        <path
          d="M36 33 H64 C74.5 33 79 39.5 79 52.5 C79 65.5 73.5 72 62.5 72 H61 L64.5 82.5 C65 84 63.5 85 62.2 84.1 L50.5 72 H36 C25.5 72 21 65.5 21 52.5 C21 39.5 25.5 33 36 33 Z"
          fill={`url(#${idPrefix}-body)`}
        />

        {/* Màn hình khuôn mặt */}
        <rect x="27.5" y="40.5" width="45" height="24.5" rx="11.5" fill={`url(#${idPrefix}-screen)`} />

        {/* Mắt và miệng cười phát sáng */}
        <circle cx="38.5" cy="52" r="4.3" fill="#5ef2b8" />
        <circle cx="37.3" cy="50.8" r="1.3" fill="#ffffff" />

        <circle cx="61.5" cy="52" r="4.3" fill="#5ef2b8" />
        <circle cx="60.3" cy="50.8" r="1.3" fill="#ffffff" />

        {/* Má hồng nhẹ thân thiện */}
        <ellipse cx="33.5" cy="57" rx="2.6" ry="1.4" fill="#ff8787" opacity="0.55" />
        <ellipse cx="66.5" cy="57" rx="2.6" ry="1.4" fill="#ff8787" opacity="0.55" />

        {/* Miệng cười */}
        <path
          d="M45.5 55.5 Q50 60 54.5 55.5"
          fill="none"
          stroke="#5ef2b8"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

function renderMessageText(text) {
  return String(text)
    .split(PRODUCT_LINK_PATTERN)
    .map((part, index) =>
      /^\/san-pham\/\d+$/.test(part) ? (
        <ClientLink className="chat-product-link" href={part} key={`${part}-${index}`}>
          Xem chi tiết sản phẩm ↗
        </ClientLink>
      ) : (
        <span key={`txt-${index}`}>{renderInlineFormatting(part, index)}</span>
      )
    )
}

function ShopInteractions() {
  const { logout } = useAuth()
  const [cartOpen, setCartOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([GREETING])
  const [sending, setSending] = useState(false)
  const chatBodyRef = useRef(null)
  const conversationRef = useRef(0)

  useEffect(() => {
    const openCart = () => setCartOpen(true)
    window.addEventListener('torano:open-cart', openCart)
    return () => window.removeEventListener('torano:open-cart', openCart)
  }, [])

  useEffect(() => {
    if (chatBodyRef.current) chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight
  }, [messages, chatOpen, sending])

  const sendMessage = async (event, suggestedMessage) => {
    event?.preventDefault()
    if (sending) return
    const rawText = (suggestedMessage ?? message).trim()
    const text = suggestedMessage ? stripSuggestionEmoji(rawText) : rawText
    if (!text || text.length > MAX_MESSAGE_LENGTH) return
    const history = messages
      .filter((item) => item.from === 'me' || item.from === 'bot')
      .slice(-8)
      .map((item) => ({ role: item.from === 'me' ? 'user' : 'assistant', content: item.text }))
    setMessages((current) => [...current, { text, from: 'me' }])
    setMessage('')
    setSending(true)
    const conversation = conversationRef.current
    try {
      const response = await chatbotApi.sendMessage(text, history)
      if (conversation !== conversationRef.current) return
      if (response.data?.loginRequired) logout()
      setMessages((current) => [
        ...current,
        {
          text:
            response.data?.message ||
            'Dạ hệ thống đang bận một chút, bạn vui lòng thử lại sau ít phút nha!',
          from: 'bot',
          role: response.data?.role || 'OUT_OF_SCOPE',
          loginRequired: Boolean(response.data?.loginRequired),
          contactUrl: response.data?.contactUrl,
        },
      ])
    } catch {
      if (conversation !== conversationRef.current) return
      setMessages((current) => [
        ...current,
        {
          text: 'Dạ hiện tại kết nối với trợ lý đang gặp chút gián đoạn 😅 Bạn thử gửi lại sau ít phút hoặc liên hệ CSKH Torano để được hỗ trợ ngay nha!',
          from: 'bot',
          role: 'OUT_OF_SCOPE',
          contactUrl: 'mailto:cskh@torano.vn',
        },
      ])
    } finally {
      if (conversation === conversationRef.current) setSending(false)
    }
  }

  const resetConversation = () => {
    conversationRef.current += 1
    setMessages([GREETING])
    setMessage('')
    setSending(false)
  }

  const closeChat = () => {
    setChatOpen(false)
  }

  const goToLogin = () => {
    closeChat()
    window.history.pushState({}, '', '/dang-nhap')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const closePanels = () => setCartOpen(false)

  const goToCartPage = () => {
    closePanels()
    window.history.pushState({}, '', '/gio-hang')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeSuggestions = messages.length === 1 && !sending ? INITIAL_SUGGESTIONS : []

  return (
    <>
      {cartOpen && (
        <>
          <button className="overlay on" aria-label="Đóng giỏ hàng" onClick={closePanels} />
          <aside className="panel right on">
            <div className="panel-head">
              GIỎ HÀNG{' '}
              <button onClick={closePanels} aria-label="Đóng">
                <Icon name="close" />
              </button>
            </div>
            <p style={{ padding: '20px 0', textAlign: 'center', color: '#656565' }}>
              Quản lý các sản phẩm trong túi đồ của bạn.
            </p>
            <button className="btn" onClick={goToCartPage}>
              Xem giỏ hàng & Thanh toán
            </button>
          </aside>
        </>
      )}
      <section className={`chat${chatOpen ? ' on' : ''}`} aria-label="Trợ lý TORANO" aria-hidden={!chatOpen}>
        <div className="chat-h">
          <div className="chat-h-info">
            <span className="chat-avatar" aria-hidden="true">
              <ChatbotLogo idPrefix="chat-header-logo" />
            </span>
            <div>
              <div className="chat-title">Trợ lý thời trang TORANO</div>
              <small className="chat-status">
                <span className="chat-status-dot" /> Luôn sẵn sàng hỗ trợ bạn
              </small>
            </div>
          </div>
          <div className="chat-h-actions">
            {messages.length > 1 && (
              <button
                type="button"
                className="chat-reset-btn"
                onClick={resetConversation}
                title="Làm mới cuộc trò chuyện"
                aria-label="Làm mới cuộc trò chuyện"
              >
                Làm mới
              </button>
            )}
            <button type="button" onClick={closeChat} aria-label="Đóng chatbot">
              <Icon name="close" />
            </button>
          </div>
        </div>
        <div className="chat-b" ref={chatBodyRef} aria-live="polite">
          {messages.map((item, index) => (
            <div className="chat-message-wrap" key={`${index}-${item.from}`}>
              {item.from === 'bot' && <span className="chat-msg-label">Trợ lý Torano</span>}
              <div className={`msg${item.from === 'me' ? ' me' : ''}`}>{renderMessageText(item.text)}</div>
              {item.loginRequired && (
                <button type="button" className="chat-login-link" onClick={goToLogin}>
                  🔑 Đăng nhập ngay để tra cứu đơn hàng
                </button>
              )}
              {item.contactUrl && (
                <a className="chat-contact-link" href={item.contactUrl}>
                  ✉️ Liên hệ CSKH Torano
                </a>
              )}
            </div>
          ))}
          {activeSuggestions.length > 0 && !sending && (
            <div className="chat-suggestions" aria-label="Câu hỏi gợi ý">
              {activeSuggestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={(event) => sendMessage(event, suggestion)}
                  disabled={sending}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          {sending && (
            <div className="msg chat-typing" role="status">
              <span className="typing-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>{' '}
              Trợ lý Torano đang tìm thông tin cho bạn…
            </div>
          )}
        </div>
        <form className="chat-f" onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Nhập tin nhắn..."
            autoComplete="off"
            maxLength={MAX_MESSAGE_LENGTH}
            aria-label="Tin nhắn"
            disabled={sending}
          />
          <button type="submit" aria-label="Gửi" disabled={sending || !message.trim()}>
            ➤
          </button>
        </form>
      </section>
      <div className="float">
        <button
          className="chat-fab"
          onClick={() => (chatOpen ? closeChat() : setChatOpen(true))}
          aria-label={chatOpen ? 'Đóng chatbot' : 'Mở chatbot'}
          aria-expanded={chatOpen}
        >
          <ChatbotLogo idPrefix="chat-fab-logo" />
        </button>
        <button
          className="up"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Lên đầu trang"
        >
          <Icon name="arrow" />
        </button>
      </div>
    </>
  )
}

export default ShopInteractions
