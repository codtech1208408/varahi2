import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardList,
  FileText,
  HelpCircle,
  MapPin,
  Navigation,
  Package,
  Phone,
  Shield,
  Star,
  Store,
  Truck,
  Upload,
} from 'lucide-react';

interface RiderOrder {
  id: string;
  total: number;
  paymentMethod?: string;
  vendorStatus?: string;
  pickupOtp?: string;
  deliveryOtp?: string;
  address?: {
    fullName?: string;
    phone?: string;
    street?: string;
    city?: string;
  };
  items?: { name?: string; quantity?: number; vendorName?: string }[];
}

interface Props {
  section: string;
  orders: RiderOrder[];
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onUpdateOrderStatus: (orderId: string, status: string) => void;
  riderProfile: {
    name?: string;
    phone?: string;
    email?: string;
    city?: string;
    vehicleType?: string;
    vehicleNumber?: string;
  };
}

const STATUS_FLOW = [
  'Order Assigned',
  'Order Accepted',
  'Reached Vendor',
  'Products Picked Up',
  'Out for Delivery',
  'Reached Customer',
  'Successfully Delivered',
  'Cancelled / Returned',
];

export const RiderExtraModules: React.FC<Props> = ({
  section,
  orders,
  showToast,
  onUpdateOrderStatus,
  riderProfile,
}) => {
  const [failReason, setFailReason] = useState('');
  const [complaintText, setComplaintText] = useState('');
  const [complaints, setComplaints] = useState<{ id: string; text: string; status: string }[]>([]);
  const [proofName, setProofName] = useState('');

  const [orderTab, setOrderTab] = useState<'recent' | 'delivered'>('recent');
  if (section === 'orders') {
    const readyOrders = orders.filter((ord) =>
      [
        'Packed / Ready',
        'Out for Delivery',
        'Order Assigned',
        'Order Accepted',
        'Reached Vendor',
        'Products Picked Up',
        'Rider Assigned',
        'Picked Up',
      ].includes(ord.vendorStatus || '')
    );
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-brand-700" /> Order Management ({readyOrders.length})
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOrderTab('recent')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
              orderTab !== 'delivered' ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            Recent Orders
          </button>
          <button
            type="button"
            onClick={() => setOrderTab('delivered')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
              orderTab === 'delivered' ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            Delivered Orders
          </button>
        </div>
        {readyOrders.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No orders ready for pickup right now.</p>
        ) : (
          <div className="space-y-3">
            {readyOrders.map((ord) => (
              <div key={ord.id} className="border border-slate-100 rounded-2xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Order #{ord.id}</p>
                    <p className="text-xs text-slate-500">
                      Customer: {ord.address?.fullName || 'Customer'} • {ord.address?.city || 'City'} • ₹
                      {ord.total.toLocaleString('en-IN')} ({ord.paymentMethod || 'COD'})
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-50 text-brand-700">
                    {ord.vendorStatus || 'Order Assigned'}
                  </span>
                </div>
                <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 space-y-1">
                  <p>
                    <strong>Pickup:</strong> {ord.items?.[0]?.vendorName || 'Varahi Partner Store'}
                  </p>
                  <p>
                    <strong>Drop:</strong> {ord.address?.street || 'Customer Delivery Address'},{' '}
                    {ord.address?.city || ''}
                  </p>
                  <p>
                    <strong>Items:</strong>{' '}
                    {(ord.items || []).map((i) => `${i.name} × ${i.quantity}`).join(', ') || '1 item'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateOrderStatus(ord.id, 'Order Accepted')}
                    className="px-3.5 py-1.5 rounded-xl bg-brand-700 text-white text-xs font-bold"
                  >
                    Accept Request
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast(`Rejected order #${ord.id}`, 'info')}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (section === 'pickup') {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Store className="w-5 h-5 text-brand-700" /> Multi-Vendor Pickup Management
        </h2>
        <div className="space-y-3">
          {(orders.length > 0 ? orders : [{ id: 'VH-DEMO', total: 499, pickupOtp: '1008', items: [{ name: 'Sample Item', quantity: 1, vendorName: 'Ramya Store' }] }]).map((ord) => (
            <div key={ord.id} className="border border-slate-100 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-extrabold text-slate-900">
                  Order #{ord.id} • {ord.items?.[0]?.vendorName || 'Partner Store'}
                </p>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold">
                  Pickup OTP: {ord.pickupOtp || '1008'}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Verify items &amp; quantities before marking Products Picked Up.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateOrderStatus(ord.id, 'Reached Vendor')}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold"
                >
                  Reached Vendor
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateOrderStatus(ord.id, 'Products Picked Up')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Confirm OTP &amp; Picked Up
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'delivery') {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Truck className="w-5 h-5 text-brand-700" /> Delivery Management
        </h2>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <a
            href="https://www.google.com/maps"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-brand-700 text-white font-bold"
          >
            <Navigation className="w-4 h-4" /> Open Google Maps Navigation
          </a>
          <button
            type="button"
            onClick={() => showToast('Calling customer...', 'info')}
            className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-slate-100 text-slate-800 font-bold"
          >
            <Phone className="w-4 h-4" /> Contact Customer / Vendor
          </button>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
          <p className="font-bold text-slate-800 flex items-center gap-1.5">
            <Upload className="w-4 h-4 text-brand-700" /> Upload Delivery Proof
          </p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setProofName(f.name);
                showToast(`Delivery proof "${f.name}" attached`, 'success');
              }
            }}
            className="text-xs"
          />
          {proofName && <p className="text-emerald-700 font-semibold">Attached: {proofName}</p>}
        </div>
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2 text-xs">
          <p className="font-bold text-rose-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Failed Delivery / Return to Vendor
          </p>
          <div className="flex gap-2">
            <input
              value={failReason}
              onChange={(e) => setFailReason(e.target.value)}
              placeholder="Reason (e.g. Customer unreachable)..."
              className="flex-1 border border-rose-200 rounded-xl px-3 py-1.5 bg-white"
            />
            <button
              type="button"
              onClick={() => {
                if (!failReason.trim()) return;
                showToast(`Marked failed delivery: ${failReason}`, 'info');
                setFailReason('');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
            >
              Submit
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'status') {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Package className="w-5 h-5 text-brand-700" /> Order Status Management
        </h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {STATUS_FLOW.map((st, idx) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                if (orders[0]) onUpdateOrderStatus(orders[0].id, st);
                else showToast(`Status updated to: ${st}`, 'success');
              }}
              className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-brand-400 text-left text-xs font-bold text-slate-800"
            >
              <span>
                {idx + 1}. {st}
              </span>
              <CheckCircle2 className="w-4 h-4 text-brand-700" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'reports') {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-brand-700" /> Delivery History &amp; Reports
        </h2>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-slate-500">Daily Report</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">0 Deliveries • ₹0</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-slate-500">Weekly Report</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">0 Deliveries • ₹0</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-slate-500">Customer Rating</p>
            <p className="text-lg font-extrabold text-amber-600 mt-0.5 flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400" /> 4.9 / 5.0
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'notifications') {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Bell className="w-5 h-5 text-brand-700" /> Notifications
        </h2>
        {(<p className="text-xs text-slate-500 py-4 text-center">No notifications yet.</p>)}
      </div>
    );
  }

  if (section === 'support') {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-brand-700" /> Help &amp; Support
        </h2>
        <div className="text-xs text-slate-600 space-y-1">
          <p>
            <strong>Rider:</strong> {riderProfile.name || 'Rider'} • {riderProfile.vehicleType || 'Bike'} (
            {riderProfile.vehicleNumber || 'TS-09'})
          </p>
          <p>
            <strong>City:</strong> {riderProfile.city || 'Hyderabad'}
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <input
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
            placeholder="Raise a delivery-related complaint or support ticket..."
            className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2"
          />
          <button
            type="button"
            onClick={() => {
              if (!complaintText.trim()) return;
              setComplaints([{ id: `TCK-${Date.now()}`, text: complaintText, status: 'Open' }, ...complaints]);
              setComplaintText('');
              showToast('Support ticket submitted!', 'success');
            }}
            className="bg-brand-700 text-white font-bold px-4 rounded-xl"
          >
            Submit
          </button>
        </div>
        {complaints.map((c) => (
          <div key={c.id} className="p-3 rounded-xl bg-slate-50 text-xs flex justify-between">
            <span>{c.text}</span>
            <span className="font-bold text-amber-700">{c.status}</span>
          </div>
        ))}
        <div className="flex items-center gap-4 pt-2 text-[11px] font-bold text-brand-700">
          <span className="flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" /> Terms &amp; Conditions
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> Privacy Policy
          </span>
        </div>
      </div>
    );
  }

  return null;
};
