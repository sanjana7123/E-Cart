import './Confirmation.css'

export default function Confirmation({ success, error, onReset }) {
  if (!success && !error) return null

  return (
    <div className="confirmation-container">
      <div className={`confirmation ${success ? 'success' : 'error'}`}>
        {success ? (
          <>
            <div className="confirmation-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <h2>Order Confirmed!</h2>
            <p>Thank you for your purchase. You'll receive SMS and Telegram confirmation shortly.</p>
          </>
        ) : (
          <>
            <div className="confirmation-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="15" y1="9" x2="9" y2="15"></line>
                <line x1="9" y1="9" x2="15" y2="15"></line>
              </svg>
            </div>
            <h2>Order Failed</h2>
            <p>{error}</p>
          </>
        )}
        <button className="continue-shopping-btn" onClick={onReset}>
          Continue Shopping
        </button>
      </div>
    </div>
  )
}