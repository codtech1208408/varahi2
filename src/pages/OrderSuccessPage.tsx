import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, MapPin, CreditCard, Truck, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const OrderSuccessPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useStore();

  const order = orders.find((o) => o.id === orderId) || orders[0];

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <Link to="/" className="text-brand-700 font-bold underline">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-card text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-11 h-11" />
        </div>
        <span className="inline-block bg-emerald-50 text-emerald-700 text-xs font-extrabold px-3 py-1 rounded-full">
          ORDER CONFIRMED
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
          Thank You! Your Order is Placed
        </h1>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Order <strong className="text-brand-800">#{order.id}</strong> has been confirmed and sent
          to the vendor. {order.estimatedDelivery}.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={`/track-order/${order.id}`}
            className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg"
          >
            <Truck className="w-4 h-4 text-gold-300" />
            Track Order Live
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-brand-50 hover:bg-brand-100 text-brand-800 font-extrabold text-sm px-6 py-3.5 rounded-2xl"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Order Details Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-brand-700" /> Delivery Address
          </h2>
          <div className="text-sm text-slate-600 space-y-1">
            <p className="font-bold text-slate-900">{order.address.fullName}</p>
            <p>
              {order.address.line1}
              {order.address.line2 ? `, ${order.address.line2}` : ''}
            </p>
            <p>
              {order.address.city}, {order.address.state} - {order.address.pincode}
            </p>
            <p className="font-semibold text-slate-700 pt-1">{order.address.phone}</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm">
            <CreditCard className="w-4 h-4 text-brand-700" /> Payment Information
          </h2>
          <div className="text-sm space-y-1.5 text-slate-600">
            <div className="flex justify-between">
              <span>Method</span>
              <strong className="text-slate-900">{order.paymentMethod}</strong>
            </div>
            <div className="flex justify-between">
              <span>Status</span>
              <strong className="text-emerald-700">{order.paymentStatus}</strong>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100">
              <span className="font-bold text-slate-900">Total Paid</span>
              <strong className="text-lg text-brand-800 tabular-nums">
                ₹{order.total.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Ordered Items */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
          <ShoppingBag className="w-4 h-4 text-brand-700" /> Ordered Items ({order.items.length})
        </h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 rounded-xl object-cover bg-slate-100"
                />
                <div>
                  <p className="font-bold text-sm text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.vendorName} • Qty {item.quantity}
                  </p>
                </div>
              </div>
              <span className="font-extrabold text-slate-900 text-sm tabular-nums">
                ₹{(item.price * item.quantity).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
