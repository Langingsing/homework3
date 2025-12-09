import { useCallback, useEffect, useState, useRef } from '@lynx-js/react'

import './App.css'

interface Message {
  id: string
  userId: string
  content: string
  timestamp: number
}

// Local storage key for messages
const MESSAGES_STORAGE_KEY = 'chat_messages'

export function App(props: {
  onRender?: () => void
}) {
  const [userId, setUserId] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [connected, setConnected] = useState(false)
  const [showLogin, setShowLogin] = useState(true)
  const wsRef = useRef<WebSocket | null>(null)

  const scrollToBottom = () => {
    // Scroll to bottom functionality
  }

  // Load messages from local storage on initial render
  useEffect(() => {
    try {
      // Check if localStorage is available
      if (typeof localStorage !== 'undefined') {
        const storedMessages = localStorage.getItem(MESSAGES_STORAGE_KEY)
        if (storedMessages) {
          setMessages(JSON.parse(storedMessages))
        }
      } else {
        console.log('localStorage is not available, using default messages')
      }
    } catch (error) {
      console.error('Failed to load messages from local storage:', error)
    }
  }, [])

  // Save messages to local storage whenever messages change
  useEffect(() => {
    try {
      // Check if localStorage is available
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages))
      }
    } catch (error) {
      console.error('Failed to save messages to local storage:', error)
    }
  }, [messages])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const connectWebSocket = () => {
    console.log('connectWebSocket called, userId:', userId)
    if (!userId.trim()) {
      console.log('connectWebSocket: userId is empty, returning')
      return
    }

    try {
      const ws = new WebSocket('ws://10.112.227.142:3001')
      console.log('WebSocket instance created')
      wsRef.current = ws

      ws.onopen = () => {
          console.log('WebSocket connected')
          setConnected(true)
          setShowLogin(false)
          console.log('setShowLogin(false) called')
          
          // 发送用户ID给服务器
          if (userId.trim()) {
            ws.send(JSON.stringify({
              type: 'user_connected',
              userId: userId.trim()
            }))
            console.log('Sent user ID to server:', userId.trim())
          }
        }

      ws.onmessage = (event: any) => {
        try {
          // Handle message data based on @lynx-js/websocket API
          const data = typeof event === 'string' ? event : event.data;
          const newMessage = JSON.parse(data) as Message
          setMessages(prev => [...prev, newMessage])
        } catch (error: any) {
          console.error('Failed to parse message:', error)
        }
      }

      ws.onclose = (event: any) => {
        console.log(`WebSocket disconnected, code: ${event.code || 'unknown'}, reason: ${event.reason || 'unknown'}`)
        setConnected(false)
      }

      ws.onerror = (error: any) => {
        console.error('WebSocket error:', error)
      }
    } catch (error) {
      console.error('Failed to connect WebSocket:', error)
    }
  }

  const sendMessage = () => {
    if (!message.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return

    const newMessage: Message = {
      id: Date.now().toString(),
      userId,
      content: message,
      timestamp: Date.now()
    }

    wsRef.current.send(JSON.stringify(newMessage))
    setMessage('')
  }

  const handleLogin = () => {
    console.log('handleLogin called, userId:', userId, 'trimmed:', userId.trim())
    if (userId.trim()) {
      // For debugging purposes, directly set showLogin to false first
      console.log('Directly setting showLogin to false for testing')
      setShowLogin(false)
      // Then try to connect WebSocket
      console.log('Now calling connectWebSocket')
      connectWebSocket()
    } else {
      console.log('UserId is empty, not connecting')
    }
  }

  return (
    <view style={{width: '100%', height: '100%', backgroundColor: '#1a1a2e'}}>
      {showLogin ? (
        <view style={{padding: '20px'}}>
          <text style={{fontSize: '32px', fontWeight: 'bold', color: '#6c63ff', marginBottom: '10px'}}>Hybrid Chat App</text>
          <text style={{fontSize: '16px', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '30px'}}>Enter your user ID to join</text>
          
          <input
            style={{width: '100%', padding: '15px', fontSize: '16px', border: '2px solid #6c63ff', borderRadius: '8px', backgroundColor: '#0f3460', color: 'white'}}
            placeholder='User ID'
            bindinput={(e) => setUserId(e.detail.value)}
          />
          
          {/* Simple button without complex styles */}
          <view 
            style={{width: '100%', height: '50px', backgroundColor: '#6c63ff', marginTop: '20px', justifyContent: 'center', alignItems: 'center'}} 
            bindtap={handleLogin}
          >
            <text style={{color: 'white', fontSize: '16px'}}>Join Chat</text>
          </view>
        </view>
      ) : (
        <view className='ChatContainer'>
          <view className='Header'>
            <text className='HeaderTitle'>Chat Room</text>
            <text className='UserInfo'>User: {userId}</text>
            <text className={`ConnectionStatus ${connected ? 'Connected' : 'Disconnected'}`}>
              {connected ? '🟢 Connected' : '🔴 Disconnected'}
            </text>
          </view>
          
          <view className='MessagesContainer'>
            {messages.map(msg => (
              <view 
                key={msg.id} 
                className={`Message ${msg.userId === userId ? 'Sent' : 'Received'}`}
              >
                <view className='MessageContent'>
                  <text className='MessageUserId'>{msg.userId}:</text>
                  <text className='MessageText'>{msg.content}</text>
                  <text className='MessageTime'>
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </text>
                </view>
              </view>
            ))}
            <view />
          </view>
          
          <view className='InputContainer'>
            <input
              className='MessageInput'
              placeholder='Type a message...'
              bindinput={(e) => setMessage(e.detail.value)}
              bindconfirm={sendMessage}
            />
            <view className='SendButton' bindtap={sendMessage}>
              <text className='ButtonText'>Send</text>
            </view>
          </view>
        </view>
      )}
    </view>
  )
}