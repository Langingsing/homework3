import { useState } from '@lynx-js/react'

export function TestPage() {
  const [showLogin, setShowLogin] = useState(true)
  const [userId, setUserId] = useState('')

  // Define a separate handler function
  const handleButtonTap = () => {
    console.log('handleButtonTap called!')
    console.log('Current userId:', userId)
    setShowLogin(false)
  }

  return (
    <view style={{width: '100%', height: '100%', backgroundColor: '#1a1a2e', padding: '20px'}}>
      <text style={{color: 'white', fontSize: '24px', marginBottom: '20px'}}>Simple Test Page</text>
      
      {/* Debug information */}
      <text style={{color: 'white', fontSize: '14px', marginBottom: '10px'}}>Debug: showLogin = {String(showLogin)}</text>
      <text style={{color: 'white', fontSize: '14px', marginBottom: '20px'}}>Debug: userId = '{userId}'</text>
      
      {showLogin ? (
        <view>
          <text style={{color: 'white', fontSize: '16px', marginBottom: '10px'}}>Enter your user ID:</text>
          
          <input
            style={{width: '100%', padding: '10px', fontSize: '16px', border: '1px solid white', marginBottom: '20px', backgroundColor: 'black', color: 'white'}}
            placeholder='User ID'
            bindinput={(e) => {
              console.log('Input event:', e)
              setUserId(e.detail.value)
            }}
          />
          
          {/* Try with a separate handler function */}
          <view 
            style={{width: '100%', height: '40px', backgroundColor: 'blue', justifyContent: 'center', alignItems: 'center', marginBottom: '20px'}}
            bindtap={handleButtonTap}
          >
            <text style={{color: 'white', fontSize: '16px'}}>Join Chat (with handler)</text>
          </view>
          
          {/* Try with inline arrow function */}
          <view 
            style={{width: '100%', height: '40px', backgroundColor: 'green', justifyContent: 'center', alignItems: 'center'}}
            bindtap={() => {
              console.log('Inline arrow function called!')
              console.log('UserId:', userId)
              setShowLogin(false)
            }}
          >
            <text style={{color: 'white', fontSize: '16px'}}>Join Chat (inline)</text>
          </view>
        </view>
      ) : (
        <view>
          <text style={{color: 'white', fontSize: '20px', marginBottom: '20px'}}>Chat Interface</text>
          <text style={{color: 'white', marginBottom: '20px'}}>Welcome {userId}!</text>
          
          <view 
            style={{width: '100%', height: '40px', backgroundColor: 'red', justifyContent: 'center', alignItems: 'center'}}
            bindtap={() => setShowLogin(true)}
          >
            <text style={{color: 'white', fontSize: '16px'}}>Back to Login</text>
          </view>
        </view>
      )}
    </view>
  )
}