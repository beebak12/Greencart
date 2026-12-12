const Notification = require('../models/Notification.models');
const { sendEmail } = require('./emailUtils');

// Create notification for farmer when new order is placed
const notifyFarmerNewOrder = async (farmerId, order, farmerItems) => {
  try {
    const itemNames = farmerItems.map(item => `${item.name} (${item.quantity} ${item.unit})`).join(', ');
    const totalAmount = farmerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const notification = await Notification.createNotification({
      recipient: farmerId,
      type: 'new_order',
      title: `New Order Received - #${order.orderNumber}`,
      message: `You have received a new order for: ${itemNames}. Total: Rs. ${totalAmount.toFixed(2)}`,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        amount: totalAmount,
        customData: {
          items: farmerItems,
          customerName: order.shippingAddress.fullName,
          customerPhone: order.shippingAddress.phone
        }
      },
      priority: 'high'
    });

    return notification;
  } catch (error) {
    console.error('Error creating farmer notification:', error);
    throw error;
  }
};

// Send email notification to farmer
const emailFarmerNewOrder = async (farmerEmail, farmerName, order, farmerItems) => {
  try {
    const itemsList = farmerItems.map(item => 
      `• ${item.name} - Quantity: ${item.quantity} ${item.unit} - Rs. ${item.price} each`
    ).join('\n');
    
    const totalAmount = farmerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const subject = `New Order Alert - Order #${order.orderNumber}`;
    const message = `
Dear ${farmerName},

You have received a new order on GreenCart!

Order Details:
- Order Number: #${order.orderNumber}
- Customer: ${order.shippingAddress.fullName}
- Phone: ${order.shippingAddress.phone}
- Address: ${order.shippingAddress.street}, ${order.shippingAddress.city}

Your Items in this Order:
${itemsList}

Total Amount for Your Items: Rs. ${totalAmount.toFixed(2)}

Please log in to your farmer dashboard to view full order details and update the status.

Best regards,
GreenCart Team
    `;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0;">🌱 GreenCart</h1>
          <h2 style="margin: 10px 0 0 0;">New Order Alert!</h2>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #ddd;">
          <p style="font-size: 16px; color: #333;">Dear ${farmerName},</p>
          
          <p style="font-size: 16px; color: #333;">You have received a new order on GreenCart!</p>
          
          <div style="background-color: #fff; padding: 20px; border-radius: 5px; border-left: 4px solid #4CAF50; margin: 20px 0;">
            <h3 style="margin: 0 0 15px 0; color: #4CAF50;">Order Details</h3>
            <p style="margin: 5px 0;"><strong>Order Number:</strong> #${order.orderNumber}</p>
            <p style="margin: 5px 0;"><strong>Customer:</strong> ${order.shippingAddress.fullName}</p>
            <p style="margin: 5px 0;"><strong>Phone:</strong> ${order.shippingAddress.phone}</p>
            <p style="margin: 5px 0;"><strong>Address:</strong> ${order.shippingAddress.street}, ${order.shippingAddress.city}</p>
          </div>
          
          <div style="background-color: #fff; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin: 0 0 15px 0; color: #333;">Your Items in this Order:</h3>
            ${farmerItems.map(item => `
              <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
                <strong>${item.name}</strong><br>
                Quantity: ${item.quantity} ${item.unit} - Rs. ${item.price} each
              </div>
            `).join('')}
            <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #4CAF50;">
              <strong style="font-size: 18px; color: #4CAF50;">Total Amount: Rs. ${totalAmount.toFixed(2)}</strong>
            </div>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <p style="color: #666;">Please log in to your farmer dashboard to view full order details and update the status.</p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="font-size: 14px; color: #888;">
              Best regards,<br>
              <strong>GreenCart Team</strong>
            </p>
          </div>
        </div>
      </div>
    `;

    await sendEmail({
      email: farmerEmail,
      subject,
      message,
      html
    });

    console.log(`✅ Email notification sent to farmer: ${farmerEmail}`);
  } catch (error) {
    console.error('❌ Error sending email to farmer:', error);
    // Don't throw error - email failure shouldn't break order creation
  }
};

// Notify customer when order status is updated
const notifyCustomerStatusUpdate = async (customerId, order, newStatus, updatedBy) => {
  try {
    const statusMessages = {
      confirmed: 'Your order has been confirmed and is being prepared.',
      processing: 'Your order is currently being processed.',
      packed: 'Your order has been packed and is ready for shipment.',
      shipped: 'Your order has been shipped and is on its way.',
      out_for_delivery: 'Your order is out for delivery.',
      delivered: 'Your order has been delivered successfully.',
      cancelled: 'Your order has been cancelled.'
    };

    const notification = await Notification.createNotification({
      recipient: customerId,
      sender: updatedBy,
      type: 'order_status_update',
      title: `Order Status Updated - #${order.orderNumber}`,
      message: statusMessages[newStatus] || `Your order status has been updated to ${newStatus}.`,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: newStatus
      },
      priority: newStatus === 'delivered' ? 'high' : 'medium'
    });

    return notification;
  } catch (error) {
    console.error('Error creating customer status notification:', error);
    throw error;
  }
};

module.exports = {
  notifyFarmerNewOrder,
  emailFarmerNewOrder,
  notifyCustomerStatusUpdate
};
