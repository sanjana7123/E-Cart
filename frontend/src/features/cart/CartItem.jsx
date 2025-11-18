import './CartItem.css'

export default function CartItem({ item, onToggle, onUpdateQty, onRemove }) {
  return (
    <div className="cart-item">
      <div className="cart-item-select">
        <input 
          type="checkbox" 
          checked={item.selected || false}
          onChange={() => onToggle(item.id)}
        />
      </div>
      <div className="cart-item-image">
        <img src={item.image_url} alt={item.name} />
      </div>
      <div className="cart-item-details">
        <h3 className="cart-item-name">{item.name}</h3>
        <p className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</p>
      </div>
      <div className="cart-item-controls">
        <div className="quantity-controls">
          <button 
            onClick={() => onUpdateQty(item.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
          >-</button>
          <span>{item.quantity}</span>
          <button onClick={() => onUpdateQty(item.id, item.quantity + 1)}>+</button>
        </div>
        <button className="remove-btn" onClick={() => onRemove(item.id)}>
          Remove
        </button>
      </div>
      <div className="cart-item-total">
        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
      </div>
    </div>
  )
}