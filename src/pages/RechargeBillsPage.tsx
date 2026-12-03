import React, { useState } from 'react';
import {
  Smartphone,
  Tv,
  Zap,
  Wifi,
  Droplets,
  Flame,
  Car,
  CheckCircle2,
  Clock,
  Sparkles,
  ReceiptIndianRupee,
} from 'lucide-react';
import {
  TELECOM_OPERATORS,
  DTH_OPERATORS,
  ELECTRICITY_BOARDS,
  MOBILE_PLANS,
  RechargePlan,
} from '../data/recharge';
import { useStore } from '../context/StoreContext';
import { RechargeTransaction } from '../types';

type BillTab = 'prepaid' | 'postpaid' | 'dth' | 'electricity' | 'utilities';

export const RechargeBillsPage: React.FC = () => {
  const { rechargeHistory, addRechargeTransaction, showToast } = useStore();

  const [activeTab, setActiveTab] = useState<BillTab>('prepaid');
  const [mobileNumber, setMobileNumber] = useState('9847055120');
  const [selectedOperator, setSelectedOperator] = useState(TELECOM_OPERATORS[0].name);
  const [planFilter, setPlanFilter] = useState<'All' | RechargePlan['category']>('All');
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(MOBILE_PLANS[1]);

  // Postpaid & DTH & Electricity states
  const [customAmount, setCustomAmount] = useState('599');
  const [dthId, setDthId] = useState('1094827112');
  const [dthOperator, setDthOperator] = useState(DTH_OPERATORS[0].name);
  const [elecBoard, setElecBoard] = useState(ELECTRICITY_BOARDS[0]);
  const [consumerNo, setConsumerNo] = useState('11548920341');
  const [fetchedBill, setFetchedBill] = useState<{
    consumerName: string;
    amount: number;
    dueDate: string;
  } | null>(null);

  const [utilityService, setUtilityService] = useState<'Broadband' | 'Water' | 'Gas' | 'FASTag'>('Broadband');
  const [utilityProvider, setUtilityProvider] = useState('ACT Fibernet');
  const [utilityAccount, setUtilityAccount] = useState('102938475');

  const filteredPlans = MOBILE_PLANS.filter(
    (p) => planFilter === 'All' || p.category === planFilter
  );

  const handlePayNow = () => {
    let txType: RechargeTransaction['type'] = 'Mobile Prepaid';
    let operator = selectedOperator;
    let identifier = mobileNumber;
    let amount = selectedPlan?.amount || 349;
    let planSummary = selectedPlan
      ? `${selectedPlan.data} • ${selectedPlan.validity}`
      : 'Custom Recharge';

    if (activeTab === 'prepaid') {
      if (mobileNumber.length < 10) {
        showToast('Enter a valid 10-digit mobile number', 'error');
        return;
      }
      txType = 'Mobile Prepaid';
    } else if (activeTab === 'postpaid') {
      txType = 'Mobile Postpaid';
      amount = Number(customAmount) || 599;
      planSummary = 'Monthly Postpaid Bill Settlement';
    } else if (activeTab === 'dth') {
      txType = 'DTH';
      operator = dthOperator;
      identifier = `Sub ID: ${dthId}`;
      amount = Number(customAmount) || 425;
      planSummary = 'Monthly HD Pack Renewal';
    } else if (activeTab === 'electricity') {
      txType = 'Electricity';
      operator = elecBoard;
      identifier = `Cons. No: ${consumerNo}`;
      amount = fetchedBill?.amount || 1420;
      planSummary = 'Electricity Utility Bill';
    } else {
      txType = utilityService;
      operator = utilityProvider;
      identifier = `Acct: ${utilityAccount}`;
      amount = Number(customAmount) || 999;
      planSummary = `${utilityService} Bill Payment`;
    }

    addRechargeTransaction({
      type: txType,
      operator,
      identifier,
      amount,
      status: 'Success',
      planSummary,
      cashback: amount >= 300 ? 15 : 5,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-950 via-brand-800 to-purple-700 text-white p-6 sm:p-10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 bg-gold-400 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> ZERO CONVENIENCE FEE
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold">
            Mobile Recharge &amp; Utility Bill Payments
          </h1>
          <p className="text-sm text-brand-100 max-w-2xl">
            Instant prepaid &amp; postpaid mobile recharge, DTH, electricity, broadband, piped gas
            and FASTag payments with guaranteed VARAHI Wallet cashback.
          </p>
        </div>
      </div>

      {/* Service Tabs */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'prepaid', label: 'Mobile Prepaid', icon: Smartphone },
          { id: 'postpaid', label: 'Mobile Postpaid', icon: Smartphone },
          { id: 'dth', label: 'DTH Recharge', icon: Tv },
          { id: 'electricity', label: 'Electricity Bill', icon: Zap },
          { id: 'utilities', label: 'Other Utility Bills', icon: Wifi },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as BillTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all ${
                active
                  ? 'bg-brand-700 text-white shadow-md'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-brand-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form & Plans */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-card space-y-6">
          {(activeTab === 'prepaid' || activeTab === 'postpaid') && (
            <>
              <h2 className="text-xl font-extrabold text-slate-900">
                {activeTab === 'prepaid' ? 'Mobile Prepaid Recharge' : 'Mobile Postpaid Bill Payment'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">
                    10-Digit Mobile Number
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter mobile number"
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">
                    Select Telecom Operator
                  </label>
                  <select
                    value={selectedOperator}
                    onChange={(e) => setSelectedOperator(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold bg-slate-50 outline-none focus:border-brand-600"
                  >
                    {TELECOM_OPERATORS.map((op) => (
                      <option key={op.id} value={op.name}>
                        {op.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeTab === 'prepaid' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-sm font-extrabold text-slate-800">Browse Plans</h3>
                    <div className="flex gap-1.5 flex-wrap">
                      {(['All', 'Unlimited', 'Yearly', 'Data', 'Top-up'] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setPlanFilter(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            planFilter === cat
                              ? 'bg-brand-700 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {filteredPlans.map((plan) => {
                      const active = selectedPlan?.id === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlan(plan)}
                          className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                            active
                              ? 'border-brand-700 bg-brand-50/70'
                              : 'border-slate-100 hover:border-brand-200'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-extrabold text-brand-900 tabular-nums">
                                ₹{plan.amount}
                              </span>
                              {plan.tag && (
                                <span className="text-[10px] font-extrabold bg-gold-300 text-slate-950 px-2 py-0.5 rounded-full">
                                  {plan.tag}
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold text-slate-800">
                              {plan.data} • Validity: {plan.validity} • {plan.calls}
                            </p>
                            <p className="text-xs text-slate-500">{plan.benefits}</p>
                          </div>
                          <span
                            className={`text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 ${
                              active ? 'bg-brand-700 text-white' : 'bg-brand-50 text-brand-800'
                            }`}
                          >
                            {active ? 'Selected' : 'Choose'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">
                    Postpaid Bill Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full sm:w-64 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:border-brand-600"
                  />
                </div>
              )}
            </>
          )}

          {activeTab === 'dth' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">DTH Recharge</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DTH_OPERATORS.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => setDthOperator(op.name)}
                    className={`p-3 rounded-xl border-2 text-xs font-bold transition-all ${
                      dthOperator === op.name
                        ? 'border-brand-700 bg-brand-50 text-brand-900'
                        : 'border-slate-100 text-slate-700'
                    }`}
                  >
                    {op.name}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">
                    Subscriber / Viewing Card ID
                  </label>
                  <input
                    type="text"
                    value={dthId}
                    onChange={(e) => setDthId(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1.5">
                    Recharge Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'electricity' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">Electricity Bill Payment</h2>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1.5">
                  Select Electricity Board
                </label>
                <select
                  value={elecBoard}
                  onChange={(e) => setElecBoard(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold bg-slate-50 outline-none"
                >
                  {ELECTRICITY_BOARDS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={consumerNo}
                  onChange={(e) => setConsumerNo(e.target.value)}
                  placeholder="Enter Consumer Number"
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFetchedBill({
                      consumerName: 'Arjun Menon',
                      amount: 1420,
                      dueDate: '12 Dec 2026',
                    })
                  }
                  className="bg-brand-50 hover:bg-brand-100 text-brand-800 border border-brand-200 font-bold text-xs px-5 py-2.5 rounded-xl"
                >
                  Fetch Bill Details
                </button>
              </div>
              {fetchedBill && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                  <p className="font-extrabold text-emerald-900">Bill Fetched Successfully</p>
                  <p className="text-emerald-800">
                    Consumer: <strong>{fetchedBill.consumerName}</strong> • Due Date:{' '}
                    <strong>{fetchedBill.dueDate}</strong>
                  </p>
                  <p className="text-base font-extrabold text-emerald-950 pt-1">
                    Bill Amount: ₹{fetchedBill.amount}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'utilities' && (
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">Other Utility Bill Payments</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'Broadband', icon: Wifi, provider: 'ACT Fibernet' },
                  { id: 'Water', icon: Droplets, provider: 'Kerala Water Authority' },
                  { id: 'Gas', icon: Flame, provider: 'Indane Piped Gas' },
                  { id: 'FASTag', icon: Car, provider: 'NETC ICICI FASTag' },
                ].map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setUtilityService(u.id as typeof utilityService);
                      setUtilityProvider(u.provider);
                    }}
                    className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 text-xs font-bold ${
                      utilityService === u.id
                        ? 'border-brand-700 bg-brand-50 text-brand-900'
                        : 'border-slate-100 text-slate-600'
                    }`}
                  >
                    <u.icon className="w-5 h-5" />
                    {u.id}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={utilityProvider}
                  onChange={(e) => setUtilityProvider(e.target.value)}
                  placeholder="Provider Name"
                  className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold outline-none"
                />
                <input
                  value={utilityAccount}
                  onChange={(e) => setUtilityAccount(e.target.value)}
                  placeholder="Account / Vehicle No."
                  className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold outline-none"
                />
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Amount (₹)"
                  className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              Instant payment via UPI, Card, or VARAHI Wallet • Up to ₹15 cashback
            </div>
            <button
              type="button"
              onClick={handlePayNow}
              className="bg-brand-700 hover:bg-brand-800 text-white font-extrabold text-sm px-7 py-3.5 rounded-2xl shadow-lg transition-colors"
            >
              Proceed to Pay{' '}
              {activeTab === 'prepaid'
                ? `₹${selectedPlan?.amount || 349}`
                : activeTab === 'electricity'
                ? `₹${fetchedBill?.amount || 1420}`
                : `₹${customAmount || 499}`}
            </button>
          </div>
        </div>

        {/* Right: Recharge & Bill History */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <ReceiptIndianRupee className="w-5 h-5 text-brand-700" />
              Recent Transactions
            </h2>
            <span className="text-xs font-bold text-brand-700">{rechargeHistory.length} records</span>
          </div>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {rechargeHistory.map((tx) => (
              <div
                key={tx.id}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-brand-800 bg-brand-50 px-2.5 py-0.5 rounded-full">
                    {tx.type}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      tx.status === 'Success'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {tx.status === 'Success' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {tx.status}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <p className="font-bold text-sm text-slate-900">{tx.operator}</p>
                    <p className="text-xs text-slate-500">{tx.identifier}</p>
                  </div>
                  <p className="text-base font-extrabold text-slate-900 tabular-nums">
                    ₹{tx.amount.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>{tx.date}</span>
                  <span>ID: {tx.id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
