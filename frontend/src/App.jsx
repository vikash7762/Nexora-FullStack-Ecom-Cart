// frontend/src/App.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; 

function App() {
  // --- STATE DEFINITIONS ---
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ cartItems: [], total: 0 }); 
  const [loading, setLoading] = useState(true);
  
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false); 
  const [receipt, setReceipt] = useState(null); 
  const [checkoutForm, setCheckoutForm] = useState({ name: '', email: '' }); 

  // --- API FETCH FUNCTIONS ---

  const fetchCart = async () => {
    try {
        const response = await axios.get('/api/cart');
        setCart(response.data);
    } catch (error) {
        console.error('Error fetching cart:', error);
        setCart({ cartItems: [], total: 0 });
    }
  };

  const addToCart = async (productId) => {
    try {
      const response = await axios.post('/api/cart', { productId, qty: 1 });
      console.log('Item added to cart:', response.data);
      alert(`${response.data.name} added to cart!`);
      fetchCart(); // Refresh the cart view
    } catch (error) {
      console.error('Error adding to cart:', error.response ? error.response.data : error.message);
      alert('Failed to add item to cart. Check console.');
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
        await axios.delete(`/api/cart/${cartItemId}`); 
        alert(`Item removed from cart!`);
        fetchCart(); // Refresh the cart view
    } catch (error) {
        console.error('Error removing item:', error);
        alert('Failed to remove item.');
    }
  };

  const handleCheckout = async () => {
    if (cart.cartItems.length === 0) return alert("Your cart is empty!");
    if (!checkoutForm.name || !checkoutForm.email) return alert("Please fill out Name and Email for checkout.");

    try {
        const response = await axios.post('/api/cart/checkout', {
            ...checkoutForm,
        });
        
        setReceipt(response.data);
        setIsCheckoutModalOpen(true);
        fetchCart(); // Clear the local cart view

    } catch (error) {
        console.error('Checkout failed:', error.response.data);
        alert('Checkout failed: ' + error.response.data.msg);
    }
  };


  // --- INITIAL DATA FETCH ---
  useEffect(() => {
      const fetchProducts = async () => {
          try {
              const response = await axios.get('/api/products'); 
              setProducts(response.data);
          } catch (error) {
              console.error('Error fetching products:', error);
          }
      };

      const fetchAllData = async () => {
          await fetchProducts(); 
          await fetchCart(); 
          setLoading(false);
      };
      
      fetchAllData();
  }, []);


  // --- RENDERING ---
  if (loading) {
    return <h1 style={{ textAlign: 'center', marginTop: '50px' }}>Loading Products...</h1>;
  }
  
  // Basic inline styles (for immediate responsive layout)
  const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px', padding: '20px' };
  const cardStyle = { border: '1px solid #ccc', padding: '15px', borderRadius: '5px', boxShadow: '2px 2px 5px rgba(0,0,0,0.1)' };
  const buttonStyle = { padding: '8px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };


  return (
    <div className="App" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{textAlign: 'center'}}>Vibe Commerce - Product List</h1>
      
      {/* 1. PRODUCT GRID */}
      <div style={gridStyle}>
        {Array.isArray(products) && products.length > 0 ? (
          products.map(product => (
            <div key={product._id} style={cardStyle}>
              <h3>{product.name}</h3>
              <p>Price: **${product.price.toFixed(2)}**</p>
              <button 
                style={buttonStyle} 
                onClick={() => addToCart(product._id)}
              >
                Add to Cart
              </button>
            </div>
          ))
        ) : (
          <p style={{textAlign: 'center', gridColumn: '1 / -1'}}>No products available.</p>
        )}
      </div>

      {/* 2. CART VIEW */}
      <div className="cart-view" style={{ padding: '20px', borderTop: '2px solid #555', marginTop: '40px' }}>
          <h2 style={{ textAlign: 'center' }}>Your Shopping Cart</h2>
          
          {cart.cartItems.length === 0 ? (
              <p style={{ textAlign: 'center' }}>Your cart is empty.</p>
          ) : (
              <div>
                  {cart.cartItems.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderBottom: '1px solid #444' }}>
                          <span style={{flexGrow: 1}}>{item.name} (x{item.quantity})</span>
                          <span style={{marginRight: '20px'}}>${(item.price * item.quantity).toFixed(2)}</span>
                          
                          {/* REMOVE BUTTON */}
                          <button 
                            style={{ background: 'red', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}
                            onClick={() => removeFromCart(item._id)}
                          >
                              Remove
                          </button>
                      </div>
                  ))}
                  
                  <h3 style={{ textAlign: 'right', marginTop: '15px' }}>
                      Grand Total: **${cart.total}**
                  </h3>
                  
                  {/* CHECKOUT FORM & BUTTONS */}
                  <div style={{ float: 'right', marginTop: '10px' }}>
                      <input 
                          type="text" 
                          placeholder="Name" 
                          value={checkoutForm.name} 
                          onChange={(e) => setCheckoutForm({...checkoutForm, name: e.target.value})}
                          style={{ padding: '8px', marginRight: '5px' }}
                          required
                      />
                      <input 
                          type="email" 
                          placeholder="Email" 
                          value={checkoutForm.email} 
                          onChange={(e) => setCheckoutForm({...checkoutForm, email: e.target.value})}
                          style={{ padding: '8px', marginRight: '10px' }}
                          required
                      />
                      <button 
                          onClick={handleCheckout} 
                          style={{ padding: '10px 20px', backgroundColor: 'green', color: 'white', border: 'none', cursor: 'pointer' }}>
                          Proceed to Checkout
                      </button>
                  </div>
                  <div style={{ clear: 'both' }}></div>
              </div>
          )}
      </div>

      {/* 3. RECEIPT MODAL */}
      {isCheckoutModalOpen && receipt && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
              <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', color: 'black', maxWidth: '400px', width: '90%' }}>
                  <h2 style={{ color: 'green', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>✅ Order Successful!</h2>
                  <p><strong>Name:</strong> {checkoutForm.name}</p>
                  <p><strong>Email:</strong> {checkoutForm.email}</p>
                  <p><strong>Total Paid:</strong> ${receipt.totalAmount}</p>
                  <p><strong>Transaction ID:</strong> {receipt.transactionId ? receipt.transactionId.slice(-8) : 'N/A'}</p>
                  <p><strong>Time:</strong> {new Date(receipt.timestamp).toLocaleTimeString()}</p>
                  <button 
                      onClick={() => setIsCheckoutModalOpen(false)} 
                      style={{ marginTop: '20px', padding: '10px 20px', backgroundColor: 'black', color: 'white', border: 'none', cursor: 'pointer' }}>
                      Close
                  </button>
              </div>
          </div>
      )}
    </div>
  );
}

export default App;