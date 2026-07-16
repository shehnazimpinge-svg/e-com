const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const filter = req.query.filter || 'Monthly'; // Weekly, Monthly, Yearly

    // Create date boundary
    let startDate = new Date();
    if (filter === 'Weekly') startDate.setDate(startDate.getDate() - 7);
    else if (filter === 'Monthly') startDate.setMonth(startDate.getMonth() - 1);
    else if (filter === 'Yearly') startDate.setFullYear(startDate.getFullYear() - 1);
    else startDate.setFullYear(2000); // All time fallback

    if (isAdmin) {
      // Admin Stats
      const totalOrdersCount = await Order.countDocuments({ createdAt: { $gte: startDate } });
      
      const revenueResult = await Order.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
      ]);
      const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;
      
      // Assume 60% of revenue is cost, 40% is profit
      const totalCost = totalRevenue * 0.6;
      const totalProfit = totalRevenue * 0.4;
      
      const usersCount = await User.countDocuments();

      const categorySales = await Order.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $unwind: "$products" },
        {
          $lookup: {
            from: "products",
            localField: "products.product",
            foreignField: "_id",
            as: "productDetails"
          }
        },
        { $unwind: "$productDetails" },
        {
          $group: {
            _id: "$productDetails.category",
            sales: { $sum: { $multiply: ["$products.quantity", "$products.price"] } }
          }
        }
      ]);

      const salesData = categorySales.map(c => ({
        name: c._id,
        sales: c.sales
      }));

      // Order Status breakdown (Delivered, In Progress, etc)
      const orderStatusAgg = await Order.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]);
      const orderStatusStats = orderStatusAgg.map(s => ({
        name: s._id,
        value: s.count
      }));

      // Dynamically calculate Revenue over Time
      const revenueTrend = await Order.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { 
          $group: { 
            _id: { $dateToString: { format: filter === 'Yearly' ? "%Y-%m" : "%Y-%m-%d", date: "$createdAt" } }, 
            revenue: { $sum: "$totalAmount" } 
          } 
        },
        { $sort: { _id: 1 } }
      ]);
      
      const revenueData = revenueTrend.map(r => ({
        name: r._id,
        revenue: r.revenue,
        profit: r.revenue * 0.4
      }));

      return res.status(200).json({
        success: true,
        data: {
          admin: {
            revenueToday: totalRevenue,
            totalCost,
            totalProfit,
            ordersComplete: totalOrdersCount,
            returningCustomers: usersCount
          },
          revenueData,
          orderStatusStats,
          salesData
        }
      });
    } else {
      // Standard User Stats
      const userOrders = await Order.find({ user: req.user._id, createdAt: { $gte: startDate } });
      
      const totalSpent = userOrders.reduce((acc, order) => acc + order.totalAmount, 0);
      const pendingDeliveries = userOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
      const totalCashback = totalSpent * 0.05; // 5% cashback mock

      const revenueData = [
        { name: 'Week 1', profit: totalSpent * 0.2 },
        { name: 'Week 2', profit: totalSpent * 0.3 },
        { name: 'Week 3', profit: totalSpent * 0.1 },
        { name: 'Week 4', profit: totalSpent * 0.4 },
      ];

      return res.status(200).json({
        success: true,
        data: {
          user: {
            totalOrders: userOrders.length,
            totalSpent,
            pendingDeliveries,
            totalCashback
          },
          revenueData
        }
      });
    }
  } catch (error) {
    next(error);
  }
};
