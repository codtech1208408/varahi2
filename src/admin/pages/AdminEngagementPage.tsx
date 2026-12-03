import React, { useState } from 'react';
import { Send, MessageSquare, Star, Save } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { SupportTicket } from '../types';
import { DataTable, StatusBadge, SubTabBar, ModalDialog, ColumnDef } from '../components/AdminUI';

export const AdminEngagementPage: React.FC = () => {
  const {
    tickets,
    setTickets,
    notificationLogs,
    setNotificationLogs,
    cmsPages,
    setCmsPages,
    notify,
  } = useAdmin();

  const [tab, setTab] = useState<'support' | 'notifications' | 'cms'>('support');
  const [ticketAudience, setTicketAudience] = useState('All');
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');

  // Push Notification form
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [notifAudience, setNotifAudience] = useState<'Customers' | 'Vendors' | 'Riders' | 'All Users'>('Customers');

  // CMS state
  const [selectedCmsSlug, setSelectedCmsSlug] = useState(cmsPages[0]?.slug || 'about');
  const activeCms = cmsPages.find((p) => p.slug === selectedCmsSlug) || cmsPages[0];
  const [cmsDraft, setCmsDraft] = useState(activeCms?.content || '');

  const filteredTickets = tickets.filter(
    (t) => ticketAudience === 'All' || t.requesterType === ticketAudience
  );

  const ticketColumns: ColumnDef<SupportTicket>[] = [
    { key: 'id', header: 'Ticket ID', render: (t) => <span className="font-extrabold text-brand-800">{t.id}</span> },
    { key: 'req', header: 'Requester', render: (t) => <div><p className="font-bold">{t.requesterName}</p><p className="text-[11px] text-slate-500">{t.requesterType} • {t.date}</p></div> },
    { key: 'sub', header: 'Subject', render: (t) => <span className="text-xs font-semibold text-slate-800">{t.subject}</span> },
    { key: 'staff', header: 'Assigned', render: (t) => <span className="text-xs">{t.assignedStaff}</span> },
    { key: 'priority', header: 'Priority', render: (t) => <StatusBadge status={t.priority} /> },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
    {
      key: 'action',
      header: 'Action',
      render: (t) => (
        <button
          type="button"
          onClick={() => {
            setActiveTicket(t);
            setReplyText(t.reply || '');
          }}
          className="text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg"
        >
          Reply / Manage
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Support, Push Notifications &amp; CMS</h1>
        <p className="text-sm text-slate-500">
          Resolve customer/vendor/rider tickets, broadcast push notifications, and edit website CMS pages
        </p>
      </div>

      <SubTabBar
        activeTab={tab}
        onChange={(id) => setTab(id as typeof tab)}
        tabs={[
          { id: 'support', label: 'Support Tickets & Reviews', count: tickets.filter((t) => t.status !== 'Resolved').length },
          { id: 'notifications', label: 'Push Notifications', count: notificationLogs.length },
          { id: 'cms', label: 'CMS Pages', count: cmsPages.length },
        ]}
      />

      {tab === 'support' && (
        <div className="space-y-5">
          <DataTable
            data={filteredTickets}
            columns={ticketColumns}
            searchPlaceholder="Search ticket ID, requester, or subject..."
            searchFilter={(t, q) =>
              t.id.toLowerCase().includes(q) ||
              t.requesterName.toLowerCase().includes(q) ||
              t.subject.toLowerCase().includes(q)
            }
            toolbarExtra={
              <select
                value={ticketAudience}
                onChange={(e) => setTicketAudience(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50"
              >
                <option value="All">All Requesters</option>
                <option value="Customer">Customers</option>
                <option value="Vendor">Vendors</option>
                <option value="Rider">Riders</option>
              </select>
            }
          />

          {/* Customer Reviews & Feedback Snapshot */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-card space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">Recent Customer Feedback &amp; Reviews</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                { author: 'Karthik Nair', target: 'NovaPhone X5 5G', rating: 5, text: 'Display is super crisp and delivered next morning.' },
                { author: 'Lakshmi Menon', target: 'Aashirvaad Atta 5kg', rating: 5, text: 'Fresh stock delivered in 14 minutes!' },
              ].map((rev) => (
                <div key={rev.author} className="p-3.5 rounded-xl bg-slate-50 space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-900">{rev.author} • {rev.target}</span>
                    <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-gold-400 text-gold-400" /> {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-slate-600">{rev.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setNotificationLogs((prev) => [
                {
                  id: `NTF-${Date.now()}`,
                  title: notifTitle,
                  message: notifMsg,
                  audience: notifAudience,
                  sentAt: 'Just now',
                  recipientsCount: notifAudience === 'Customers' ? 14820 : notifAudience === 'Vendors' ? 68 : notifAudience === 'Riders' ? 312 : 15200,
                },
                ...prev,
              ]);
              notify(`Push notification sent to ${notifAudience}!`);
              setNotifTitle('');
              setNotifMsg('');
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4"
          >
            <h2 className="text-base font-extrabold text-slate-900">Send Push Notification</h2>
            <select
              value={notifAudience}
              onChange={(e) => setNotifAudience(e.target.value as typeof notifAudience)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold bg-slate-50"
            >
              <option value="Customers">Customers</option>
              <option value="Vendors">Vendors</option>
              <option value="Riders">Riders</option>
              <option value="All Users">All Platform Users</option>
            </select>
            <input
              required
              placeholder="Notification Title"
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none"
            />
            <textarea
              required
              rows={4}
              placeholder="Notification message..."
              value={notifMsg}
              onChange={(e) => setNotifMsg(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-none"
            />
            <button type="submit" className="w-full inline-flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs py-3 rounded-xl">
              <Send className="w-4 h-4" /> Send Push Notification
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Notification History</h2>
            {notificationLogs.map((n) => (
              <div key={n.id} className="p-4 rounded-xl bg-slate-50 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-sm text-slate-900">{n.title}</span>
                  <span className="text-[11px] font-bold bg-brand-50 text-brand-800 px-2.5 py-0.5 rounded-full">
                    {n.audience} ({n.recipientsCount.toLocaleString('en-IN')})
                  </span>
                </div>
                <p className="text-xs text-slate-600">{n.message}</p>
                <p className="text-[11px] text-slate-400">{n.sentAt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'cms' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 p-4 shadow-card space-y-1.5">
            <p className="text-xs font-extrabold uppercase text-slate-400 px-2 mb-2">Website Pages</p>
            {cmsPages.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  setSelectedCmsSlug(p.slug);
                  setCmsDraft(p.content);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  selectedCmsSlug === p.slug
                    ? 'bg-brand-700 text-white'
                    : 'text-slate-700 hover:bg-brand-50'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{activeCms?.title}</h2>
                <p className="text-xs text-slate-400">Last updated: {activeCms?.lastUpdated}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCmsPages((prev) =>
                    prev.map((p) =>
                      p.slug === selectedCmsSlug
                        ? { ...p, content: cmsDraft, lastUpdated: 'Just now' }
                        : p
                    )
                  );
                  notify(`Saved "${activeCms?.title}" CMS content!`);
                }}
                className="inline-flex items-center gap-1.5 bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                <Save className="w-4 h-4" /> Save Content
              </button>
            </div>
            <textarea
              rows={9}
              value={cmsDraft}
              onChange={(e) => setCmsDraft(e.target.value)}
              className="w-full border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 outline-none focus:border-brand-600"
            />
          </div>
        </div>
      )}

      {/* Ticket Reply Modal */}
      <ModalDialog
        open={Boolean(activeTicket)}
        onClose={() => setActiveTicket(null)}
        title={`Ticket ${activeTicket?.id || ''}`}
      >
        {activeTicket && (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-2xl space-y-1">
              <p className="font-extrabold text-sm text-slate-900">{activeTicket.subject}</p>
              <p className="text-slate-600">{activeTicket.description}</p>
              <p className="text-slate-400 pt-1">
                From: {activeTicket.requesterName} ({activeTicket.requesterType})
              </p>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Assign Staff</label>
              <select
                value={activeTicket.assignedStaff}
                onChange={(e) => {
                  const staff = e.target.value;
                  setTickets((prev) =>
                    prev.map((t) => (t.id === activeTicket.id ? { ...t, assignedStaff: staff } : t))
                  );
                  setActiveTicket({ ...activeTicket, assignedStaff: staff });
                }}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
              >
                <option>Priya S.</option>
                <option>Vikram M.</option>
                <option>Anjali R.</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write reply to requester..."
              className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setTickets((prev) =>
                    prev.map((t) =>
                      t.id === activeTicket.id
                        ? { ...t, reply: replyText, status: 'Resolved' }
                        : t
                    )
                  );
                  notify(`Ticket ${activeTicket.id} resolved & reply sent`);
                  setActiveTicket(null);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-700 text-white font-bold py-2.5 rounded-xl"
              >
                <MessageSquare className="w-4 h-4" /> Reply &amp; Resolve
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
