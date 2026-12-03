import React, { useState } from 'react';
import { Eye, Bike, Navigation, XCircle } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { AdminOrder, AdminOrderStatus } from '../types';
import { DataTable, StatusBadge, SubTabBar, ModalDialog, ColumnDef } from '../components/AdminUI';

const ORDER_STATUSES: ('All' | AdminOrderStatus)[] = [
  'All',
  'New',
  'Pending',
  'Accepted',
  'Processing',
  'Ready for Pickup',
  'Assigned',
  'Picked Up',
  'On the Way',
  'Delivered',
  'Cancelled',
  'Refunded',
];

export const AdminOrdersPage: React.FC = () => {
  const { orders, setOrders, riders, askConfirm, notify } = useAdmin();
  const [tab, setTab] = useState<'orders' | 'dispatch'>('orders');
  const [statusFilter, setStatusFilter] = useState<'All' | AdminOrderStatus>('All');
  const [viewingOrder, setViewingOrder] = useState<AdminOrder | null>(null);
  const [trackedOrderId, setTrackedOrderId] = useState(orders[0]?.id || '');

  const filteredOrders = orders.filter(
    (o) => statusFilter === 'All' || o.status === statusFilter
  );

  const waitingForRider = orders.filter(
    (o) => !o.riderId && !['Delivered', 'Cancelled', 'Refunded'].includes(o.status)
  );
  const activeRiders = riders.filter((r) => r.status === 'Active');
  const trackedOrder = orders.find((o) => o.id === trackedOrderId) || orders[0];

  const assignRiderToOrder = (orderId: string, riderId: string) => {
    const rider = riders.find((r) => r.id === riderId);
    if (!rider) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, riderId: rider.id, riderName: rider.name, status: 'Assigned', stageIndex: 2 }
          : o
      )
    );
    notify(`Assigned ${rider.name} to Order #${orderId}`);
  };

  const updateOrderStatus = (orderId: string, nextStatus: AdminOrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    if (viewingOrder?.id === orderId) {
      setViewingOrder({ ...viewingOrder, status: nextStatus });
    }
    notify(`Order #${orderId} updated to ${nextStatus}`);
  };

  const columns: ColumnDef<AdminOrder>[] = [
    {
      key: 'id',
      header: 'Order ID',
      sortValue: (o) => o.id,
      render: (o) => <span className="font-extrabold text-brand-800">#{o.id}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (o) => (
        <div className="text-xs">
          <p className="font-bold text-slate-900">{o.customerName}</p>
          <p className="text-slate-400">{o.customerPhone}</p>
        </div>
      ),
    },
    {
      key: 'vendor',
      header: 'Vendor & Rider',
      render: (o) => (
        <div className="text-xs">
          <p className="font-semibold text-slate-800">{o.vendorName}</p>
          <p className="text-slate-500">
            Rider: {o.riderName || <span className="text-amber-700 font-bold">Unassigned</span>}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount & Payment',
      sortValue: (o) => o.amount,
      render: (o) => (
        <div className="text-xs tabular-nums">
          <p className="font-extrabold text-slate-900">₹{o.amount.toLocaleString('en-IN')}</p>
          <p className="text-slate-500">{o.paymentMethod} • {o.paymentStatus}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Order Status',
      render: (o) => <StatusBadge status={o.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (o) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewingOrder(o)}
            className="p-1.5 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100"
            title="View & manage order"
          >
            <Eye className="w-4 h-4" />
          </button>
          {!['Delivered', 'Cancelled', 'Refunded'].includes(o.status) && (
            <button
              type="button"
              onClick={() =>
                askConfirm({
                  title: `Cancel Order #${o.id}?`,
                  message: 'This will cancel the order and trigger a refund if already paid.',
                  tone: 'danger',
                  confirmLabel: 'Cancel Order',
                  onConfirm: () => updateOrderStatus(o.id, 'Cancelled'),
                })
              }
              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
              title="Cancel order"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Orders &amp; Rider Dispatch</h1>
        <p className="text-sm text-slate-500">
          Monitor multi-vendor orders across every lifecycle stage, assign riders, and track live deliveries
        </p>
      </div>

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'orders', label: 'All Orders', count: orders.length },
          { id: 'dispatch', label: 'Rider Assignment & Tracking', count: waitingForRider.length },
        ]}
      />

      {tab === 'orders' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {ORDER_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === st
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <DataTable
            data={filteredOrders}
            columns={columns}
            searchPlaceholder="Search by Order ID, customer, or vendor..."
            searchFilter={(o, q) =>
              o.id.toLowerCase().includes(q) ||
              o.customerName.toLowerCase().includes(q) ||
              o.vendorName.toLowerCase().includes(q)
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Waiting for Rider Assignment */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                Orders Waiting for Rider ({waitingForRider.length})
              </h2>
              {waitingForRider.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">All active orders have riders assigned.</p>
              ) : (
                <div className="space-y-3">
                  {waitingForRider.map((o) => (
                    <div key={o.id} className="p-4 rounded-2xl border border-amber-100 bg-amber-50/40 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-sm text-brand-900">#{o.id} • {o.vendorName}</span>
                        <StatusBadge status={o.status} />
                      </div>
                      <p className="text-xs text-slate-600">
                        Pickup: {o.pickupAddress} → Drop: {o.deliveryAddress}
                      </p>
                      <div className="flex items-center gap-2">
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value) assignRiderToOrder(o.id, e.target.value);
                          }}
                          className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-white outline-none"
                        >
                          <option value="" disabled>
                            Assign Available Rider...
                          </option>
                          {activeRiders.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name} ({r.onlineStatus} • {r.city})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Available Riders */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Bike className="w-4 h-4 text-brand-700" /> Available Riders ({activeRiders.length})
              </h2>
              <div className="space-y-2">
                {activeRiders.map((r) => (
                  <div key={r.id} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{r.name} ({r.id})</p>
                      <p className="text-slate-500">{r.vehicle} • {r.assignedDeliveries} active</p>
                    </div>
                    <StatusBadge status={r.onlineStatus} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Map-Based Live Delivery Tracking */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-brand-700" /> Live Delivery Tracking Map
              </h2>
              <select
                value={trackedOrderId}
                onChange={(e) => setTrackedOrderId(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold bg-slate-50"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    #{o.id} ({o.status})
                  </option>
                ))}
              </select>
            </div>

            {trackedOrder && (
              <>
                <div className="relative h-64 rounded-2xl bg-[#EEF2FF] border border-brand-100 overflow-hidden">
                  <svg viewBox="0 0 600 280" className="w-full h-full">
                    <rect width="600" height="280" fill="#EEF2FF" />
                    <path d="M0 80 H600 M0 190 H600 M160 0 V280 M420 0 V280" stroke="#fff" strokeWidth="10" />
                    <path
                      d="M110 210 C220 200, 260 95, 480 90"
                      fill="none"
                      stroke="#6D28D9"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <circle cx="110" cy="210" r="12" fill="#F59E0B" stroke="#fff" strokeWidth="3" />
                    <circle cx="320" cy="135" r="13" fill="#5B21B6" stroke="#fff" strokeWidth="3" />
                    <circle cx="480" cy="90" r="12" fill="#10B981" stroke="#fff" strokeWidth="3" />
                  </svg>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
                  <div>
                    <p className="text-slate-400 font-bold uppercase">Pickup</p>
                    <p className="font-bold text-slate-900 mt-0.5">{trackedOrder.pickupAddress}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-bold uppercase">Drop Location</p>
                    <p className="font-bold text-slate-900 mt-0.5">{trackedOrder.deliveryAddress}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-bold uppercase">Assigned Rider</p>
                    <p className="font-bold text-brand-800 mt-0.5">
                      {trackedOrder.riderName || 'Pending Assignment'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-bold uppercase">Status</p>
                    <div className="mt-0.5"><StatusBadge status={trackedOrder.status} /></div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Order Details & Admin Action Modal */}
      <ModalDialog
        open={Boolean(viewingOrder)}
        onClose={() => setViewingOrder(null)}
        title={`Order #${viewingOrder?.id || ''} Details`}
        maxWidth="max-w-2xl"
      >
        {viewingOrder && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl">
              <div><p className="text-slate-400 font-bold">Customer</p><p className="font-bold">{viewingOrder.customerName} ({viewingOrder.customerPhone})</p></div>
              <div><p className="text-slate-400 font-bold">Vendor</p><p className="font-bold">{viewingOrder.vendorName}</p></div>
              <div><p className="text-slate-400 font-bold">Order Date</p><p className="font-bold">{viewingOrder.dateTime}</p></div>
              <div><p className="text-slate-400 font-bold">Payment</p><p className="font-bold">{viewingOrder.paymentMethod} • {viewingOrder.paymentStatus}</p></div>
              <div className="col-span-2"><p className="text-slate-400 font-bold">Items</p><p className="font-bold">{viewingOrder.itemsSummary}</p></div>
              <div className="col-span-2"><p className="text-slate-400 font-bold">Delivery Address</p><p className="font-bold">{viewingOrder.deliveryAddress}</p></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Update Order Status</label>
                <select
                  value={viewingOrder.status}
                  onChange={(e) => updateOrderStatus(viewingOrder.id, e.target.value as AdminOrderStatus)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                >
                  {ORDER_STATUSES.filter((s) => s !== 'All').map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Assign / Change Rider</label>
                <select
                  value={viewingOrder.riderId || ''}
                  onChange={(e) => assignRiderToOrder(viewingOrder.id, e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                >
                  <option value="">Select Rider...</option>
                  {activeRiders.map((r) => (
                    <option key={r.id} value={r.id}>{r.name} ({r.onlineStatus})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
