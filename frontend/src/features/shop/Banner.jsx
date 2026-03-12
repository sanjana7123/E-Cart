import './Banner.css'

export default function Banner() {
  return (
    <div className="banner">
      <div className="banner-content">
        <h1 className="banner-title">Discover Premium Products</h1>
        <p className="banner-subtitle">Shop the finest collection of quality products at exceptional prices</p>
        <button className="banner-cta">Start Shopping</button>
      </div>
      <div className="banner-overlay"></div>
    </div>
  )
}
