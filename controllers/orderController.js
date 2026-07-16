const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.getOrders = async (req, res, next) => {
  try {
    // If admin, see all orders. If user, see only their own.
    let query = {};
    if (req.user.role !== 'admin') {
      query.user = req.user.id;
    }
    const orders = await Order.find(query).populate('user', 'name email').populate('products.product', 'name price');
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.createOrder = async (req, res, next) => {
  try {
    req.body.user = req.user.id;
    const { products } = req.body;

    // Validate and decrement stock
    for (const item of products) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, error: `Insufficient stock for ${product.name}` });
      }
      product.stock -= item.quantity;
      await product.save();
    }

    const order = await Order.create(req.body);
    
    // Notify all Admins about new order
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await Notification.create({
        user: admin._id,
        title: 'New Order Received',
        message: `An order #${order._id.toString().substring(0, 8).toUpperCase()} was placed for $${order.totalAmount}.`
      });
    }

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    
    const previousStatus = order.status;
    order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    
    // Notify the user if status changed
    if (previousStatus !== req.body.status) {
      await Notification.create({
        user: order.user,
        title: 'Order Update',
        message: `Your order #${order._id.toString().substring(0, 8).toUpperCase()} is now ${req.body.status}.`
      });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
