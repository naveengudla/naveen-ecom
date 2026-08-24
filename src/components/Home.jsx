import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppContext from "../Context/Context";
import placeholder from "../assets/placeholder.svg";
import "./Home.css";

const FALLBACK_IMAGE = placeholder;

const Home = ({ selectedCategory }) => {
  const { data, isError, addToCart, refreshData } = useContext(AppContext);
  const [isDataFetched, setIsDataFetched] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastProduct, setToastProduct] = useState(null);

  useEffect(() => {
    if (!isDataFetched) {
      refreshData();
      setIsDataFetched(true);
    }
  }, [refreshData, isDataFetched]);

  useEffect(() => {
    console.log(data, 'data from home page');
  }, [data]);

  useEffect(() => {
    let toastTimer;
    if (showToast) {
      toastTimer = setTimeout(() => {
        setShowToast(false);
      }, 3000);
    }
    return () => clearTimeout(toastTimer);
  }, [showToast]);

  // Function to convert base64 string to data URL
  const convertBase64ToDataURL = (base64String, mimeType = 'image/jpeg') => {
    if (!base64String) return FALLBACK_IMAGE;
    
    // If it's already a data URL, return as is
    if (base64String.startsWith('data:')) {
      return base64String;
    }
    
    // If it's already a URL, return as is
    if (base64String.startsWith('http')) {
      return base64String;
    }
    
    // Convert base64 string to data URL
    return `data:${mimeType};base64,${base64String}`;
  };

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    addToCart(product);
    setToastProduct(product);
    setShowToast(true);
  };

  const filteredProducts = selectedCategory
    ? data.filter((product) => product.category === selectedCategory)
    : data;

  if (isError) {
    return (
      <div className="error-container">
        <div className="error-content">
          <i className="bi bi-exclamation-triangle fs-1 text-danger"></i>
          <h4>Something went wrong</h4>
          <p>Please try refreshing the page</p>
        </div>
      </div>
    );
  }
  
  return (
    <>
      {/* Toast Notification */}
      {showToast && (
        <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1050 }}>
          <div 
            className={`toast-card ${showToast ? 'show' : 'hide'}`}
          >
            <div className="toast-success-header">
              <div>
                <i className="bi bi-check-circle me-2"></i>
                <strong>Added to Cart</strong>
              </div>
              <button 
              type="button" 
              className="btn-close btn-close-white" 
              onClick={() => setShowToast(false)}
            ></button>
          </div>
          <div className="toast-body-custom">
            {toastProduct && (
              <div className="d-flex align-items-center">
                <img 
                  src={convertBase64ToDataURL(toastProduct.imageData)} 
                  alt={toastProduct.name} 
                  className="toast-product-img" 
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="width: 50px; height: 50px;"><rect width="100" height="100" fill="#e9ecef"/></svg>';
                  }}
                />
                <div className="ms-3">
                  <div className="fw-bold text-dark">{toastProduct.name}</div>
                  <small className="text-muted">Successfully added to your cart!</small>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>)}

      {/* Hero Section */}
      <div className="hero-section">
        <h1 className="hero-title">Premium Electronics & Gadgets</h1>
        <p className="hero-subtitle">Discover the latest technology at unbeatable prices</p>
      </div>

      {/* Products Section */}
      <div className="products-container">
        <div className="container-fluid">
          <div className="section-header">
            <h2 className="section-title">
              {selectedCategory ? `${selectedCategory} Collection` : "Featured Products"}
            </h2>
            <div className="title-underline"></div>
          </div>

          {!filteredProducts || filteredProducts.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-inbox"></i>
              <h4>No Products Available</h4>
              <p>Check back soon for more products</p>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => {
                const { id, brand, name, price, productAvailable, imageData, stockQuantity } = product;
                
                return (
                  <div className="product-card-wrapper" key={id}>
                    <Link to={`/product/${id}`} className="product-card-link">
                      <div className={`product-card ${!productAvailable ? 'unavailable' : ''}`}>
                        {/* Product Image */}
                        <div className="product-image-container">
                          <img
                            src={convertBase64ToDataURL(imageData)} 
                            alt={name}
                            className="product-image"
                            onError={(e) => {
                              e.target.src = FALLBACK_IMAGE;
                            }}
                          />
                          {!productAvailable && (
                            <div className="out-of-stock-badge">Out of Stock</div>
                          )}
                          {productAvailable && stockQuantity < 5 && (
                            <div className="low-stock-badge">Low Stock</div>
                          )}
                          <div className="product-overlay">
                            <button className="view-details-btn" onClick={(e) => e.preventDefault()}>
                              <i className="bi bi-eye me-2"></i>Quick View
                            </button>
                          </div>
                        </div>

                        {/* Product Details */}
                        <div className="product-info">
                          <div className="product-brand">{brand.toUpperCase()}</div>
                          <h5 className="product-name">{name}</h5>
                          
                          <div className="product-rating">
                            <span className="stars">★★★★☆</span>
                            <span className="rating-count">(120)</span>
                          </div>

                          <div className="product-footer">
                            <div className="product-price">
                              <span className="currency">₹</span>
                              <span className="price-value">{price}</span>
                            </div>
                            <button
                              className={`add-to-cart-btn ${!productAvailable || stockQuantity === 0 ? 'disabled' : ''}`}
                              onClick={(e) => handleAddToCart(e, product)}
                              disabled={!productAvailable || stockQuantity === 0}
                            >
                              <i className="bi bi-cart-plus me-2"></i>
                              {stockQuantity !== 0 ? "Add" : "Out"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Home;