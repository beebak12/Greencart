import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbarr from '../components/common/Navbarr';
import './OrderDetails.css';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/signin');
      return;
    }

    fetchOrderDetails();
  }, [id, token, navigate]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/orders/${id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }

      const data = await response.json();
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return '#2e7d32';
      case 'pending': return '#ff9800';
      case 'cancelled': return '#f44336';
      case 'shipped': return '#2196f3';
      case 'confirmed': return '#4caf50';
      case 'processing': return '#9c27b0';
      case 'packed': return '#607d8b';
      case 'out_for_delivery': return '#ff5722';
      default: return '#757575';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'Pending',
      'confirmed': 'Confirmed',
      'processing': 'Processing',
      'packed': 'Packed',
      'shipped': 'Shipped',
      'out_for_delivery': 'Out for Delivery',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
  };

  if (loading) {
    return (
      <div>
        <Navbarr />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbarr />
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/orderhistory')} className="back-btn">
            Back to Order History
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div>
        <Navbarr />
        <div className="error-container">
          <h2>Order Not Found</h2>
          <p>The order you're looking for doesn't exist or you don't have permission to view it.</p>
          <button onClick={() => navigate('/orderhistory')} className="back-btn">
            Back to Order History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbarr />
      <div className="order-details-container">
        <div className="order-details-header">
          <button onClick={() => navigate('/orderhistory')} className="back-btn">
            ← Back to Order History
          </button>
          <h1>Order Details</h1>
        </div>

        <div className="order-details-content">
          {/* Order Summary Card */}
          <div className="details-card order-summary-card">
            <div className="card-header">
              <h2>Order #{order.orderNumber}</h2>
              <span 
                className="status-badge"
                style={{ backgroundColor: getStatusColor(order.orderStatus) }}
              >
                {getStatusText(order.orderStatus)}
              </span>
            </div>
            <div className="order-meta">
              <p><strong>Order Date:</strong> {formatDate(order.createdAt)}</p>
              <p><strong>Payment Method:</strong> {order.paymentInfo?.method?.replace('_', ' ').toUpperCase() || 'Cash on Delivery'}</p>
              <p><strong>Payment Status:</strong> {order.paymentInfo?.status || 'Pending'}</p>
            </div>
          </div>

          {/* Items Card */}
          <div className="details-card items-card">
            <h3>Order Items</h3>
            <div className="items-list">
              {order.items.map((item, index) => (
                <div key={index} className="item-row">
                  <div className="item-info">
                    <div className="item-image">
                      {item.product?.images?.[0] ? (
                        <img src={item.product.images[0]} alt={item.name} />
                      ) : (
                        <div className="no-image">📦</div>
                      )}
                    </div>
                    <div className="item-details">
                      <h4>{item.name}</h4>
                      <p>Farmer: {item.farmer?.name || 'Unknown'}</p>
                      <p>Unit: {item.unit}</p>
                    </div>
                  </div>
                  <div className="item-quantity">
                    <span>Qty: {item.quantity}</span>
                  </div>
                  <div className="item-price">
                    <span>Rs. {item.price}</span>
                    <small>Rs. {(item.price * item.quantity).toFixed(2)} total</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address Card */}
          <div className="details-card shipping-card">
            <h3>Shipping Address</h3>
            <div className="address-info">
              <p><strong>{order.shippingAddress.fullName}</strong></p>
              <p>{order.shippingAddress.phone}</p>
              {order.shippingAddress.email && <p>{order.shippingAddress.email}</p>}
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
              <p>{order.shippingAddress.zipCode} {order.shippingAddress.country}</p>
              {order.shippingAddress.deliveryInstructions && (
                <div className="delivery-instructions">
                  <strong>Delivery Instructions:</strong>
                  <p>{order.shippingAddress.deliveryInstructions}</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Card */}
          <div className="details-card summary-card">
            <h3>Order Summary</h3>
            <div className="summary-breakdown">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>Rs. {order.orderSummary.subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee:</span>
                <span>Rs. {order.orderSummary.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Tax (VAT):</span>
                <span>Rs. {order.orderSummary.tax.toFixed(2)}</span>
              </div>
              {order.orderSummary.discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount:</span>
                  <span>-Rs. {order.orderSummary.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row total">
                <span><strong>Total Amount:</strong></span>
                <span><strong>Rs. {order.orderSummary.totalAmount.toFixed(2)}</strong></span>
              </div>
            </div>
          </div>

          {/* Status History Card */}
          {order.statusHistory && order.statusHistory.length > 0 && (
            <div className="details-card status-history-card">
              <h3>Order Status History</h3>
              <div className="status-timeline">
                {order.statusHistory.map((status, index) => (
                  <div key={index} className="timeline-item">
                    <div className="timeline-dot" style={{ backgroundColor: getStatusColor(status.status) }}></div>
                    <div className="timeline-content">
                      <h4>{getStatusText(status.status)}</h4>
                      <p>{formatDate(status.timestamp)}</p>
                      {status.note && <p className="status-note">{status.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
