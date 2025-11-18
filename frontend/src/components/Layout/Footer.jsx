import './Footer.css'

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToProducts = () => {
    const productsSection = document.querySelector('.item-list') || document.querySelector('.main-content')
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <footer className="footer">
      {/* Back to Top Arrow */}
      <button className="back-to-top" onClick={scrollToTop}>
        ↑
      </button>

      <div className="footer-content">
        {/* Company Info */}
        <div className="footer-section">
          <h3>EliteCart</h3>
          <p>Your trusted online shopping destination</p>
          <p>Quality products • Fast delivery • Best prices</p>
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><button onClick={scrollToProducts}>Shop Products</button></li>
            <li><a href="#about">About Us</a></li>
            <li><a href="#contact">Contact</a></li>
            <li><a href="#terms">Terms & Conditions</a></li>
          </ul>
        </div>

        {/* Social Media */}
        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              📘 Facebook
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              📷 Instagram
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              🐦 Twitter
            </a>
            <a href="https://telegram.org" target="_blank" rel="noopener noreferrer">
              ✈️ Telegram
            </a>
          </div>
        </div>

        {/* Contact Info */}
        <div className="footer-section">
          <h4>Contact</h4>
          <p>📧 support@elitecart.com</p>
          <p>📞 +1 234 567 8900</p>
          <p>📍 123 Shopping Street, City</p>
        </div>
      </div>

      {/* Copyright */}
      <div className="footer-bottom">
        <p>&copy; 2025 EliteCart. All rights reserved.</p>
      </div>
    </footer>
  )
}