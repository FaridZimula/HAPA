import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  MapPin,
  Truck,
  CreditCard,
  Smartphone,
  Banknote,
  ShieldCheck,
  MessageCircle,
  Edit3,
  ArrowLeft,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { API_BASE_URL } from '../utils/api';
import {
  UGANDA_REGIONS,
  FREE_DELIVERY_THRESHOLD,
  formatUGX,
} from '../utils/marketplace';

type DeliveryMethod = 'pickup' | 'door';
type PaymentMethod = 'mtn_momo' | 'airtel_money' | 'pay_on_delivery' | 'card';

interface PlacedOrder {
  orderNumber: string;
  customerName: string;
  phone: string;
  region: string;
  deliverySummary: string;
  paymentLabel: string;
  paymentStatus: 'paid' | 'unpaid';
  paymentReference?: string;
  momoMessage?: string;
  momoError?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: { name: string; quantity: number; price: number }[];
}

const ADMIN_WHATSAPP_NUMBER = '256765458906';

export default function Checkout() {
  const { cartItems, cartCount, cartSubtotal, clearCart } = useCart();
  const navigate = useNavigate();

  // 3-step Jumia Checkout state (1: Customer Address, 2: Delivery Details, 3: Payment Method)
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [completedSteps, setCompletedSteps] = useState<{ 1: boolean; 2: boolean }>({
    1: false,
    2: false,
  });

  // Step 1: Customer Address
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regionName, setRegionName] = useState(UGANDA_REGIONS[0].name);
  const [address, setAddress] = useState('');

  // Step 2: Delivery Details
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [selectedStationIndex, setSelectedStationIndex] = useState(0);

  // Step 3: Payment Method
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mtn_momo');
  const [momoPhone, setMomoPhone] = useState('');

  // Order Confirmation State
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);

  const selectedRegion = useMemo(
    () => UGANDA_REGIONS.find((r) => r.name === regionName) || UGANDA_REGIONS[0],
    [regionName]
  );

  const selectedStation =
    selectedRegion.pickupStations[selectedStationIndex] || selectedRegion.pickupStations[0];

  const deliveryFee = useMemo(() => {
    if (deliveryMethod === 'pickup') {
      return cartSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : selectedRegion.pickupFee;
    }
    return selectedRegion.doorFee;
  }, [deliveryMethod, cartSubtotal, selectedRegion]);

  const grandTotal = cartSubtotal + deliveryFee;

  const paymentLabels: Record<PaymentMethod, string> = {
    mtn_momo: 'MTN Mobile Money',
    airtel_money: 'Airtel Money',
    pay_on_delivery: 'Pay on Delivery (Cash or Mobile Money)',
    card: 'Visa / Mastercard',
  };

  const handleSaveStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!momoPhone) setMomoPhone(phone);
    setCompletedSteps((prev) => ({ ...prev, 1: true }));
    setActiveStep(2);
  };

  const handleSaveStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setCompletedSteps((prev) => ({ ...prev, 2: true }));
    setActiveStep(3);
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingOrder(true);
    const orderNumber = `HP-UG-${Math.floor(100000 + Math.random() * 900000)}`;
    const deliverySummary =
      deliveryMethod === 'pickup'
        ? `Pickup Station: ${selectedStation.name} (${selectedStation.address})`
        : `Door Delivery: ${address}, ${selectedRegion.name}`;

    const isMobileMoney = paymentMethod === 'mtn_momo' || paymentMethod === 'airtel_money';
    let paymentStatus: 'paid' | 'unpaid' = paymentMethod === 'card' ? 'paid' : 'unpaid';
    let paymentReference = '';
    let momoMessage = '';
    let momoError = '';

    // 1. Save order to Coolify SQLite backend
    try {
      await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          customerName: fullName,
          email,
          phone,
          region: selectedRegion.name,
          deliveryMethod,
          deliverySummary,
          paymentMethod,
          paymentStatus,
          momoPhone,
          items: cartItems.map((i) => ({
            productId: i.id,
            name: i.name,
            quantity: i.quantity,
            price: i.price,
          })),
          subtotal: cartSubtotal,
          deliveryFee,
          total: grandTotal,
        }),
      });
    } catch {
      // Keep checkout flow smooth even if backend is offline
    }

    // 2. If MTN Mobile Money or Airtel Money, trigger LIVE LapterPay USSD Push to HAPA sub-account
    if (isMobileMoney) {
      try {
        const payRes = await fetch(`${API_BASE_URL}/api/payments/lapter/collect`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderNumber,
            amount: grandTotal,
            phone: momoPhone || phone,
            paymentMethod,
            description: `HAPA Order ${orderNumber}`,
          }),
        });
        const payData = await payRes.json();
        if (payRes.ok && payData.success) {
          paymentReference = payData.reference || '';
          momoMessage = payData.message || 'USSD PIN prompt sent to your phone!';
          if (payData.isPaid) paymentStatus = 'paid';
        } else {
          momoError = payData.message || 'Could not send USSD prompt right now.';
        }
      } catch {
        momoError = 'Could not reach payment server. You can still confirm via WhatsApp.';
      }
    }

    const summary: PlacedOrder = {
      orderNumber,
      customerName: fullName,
      phone,
      region: selectedRegion.name,
      deliverySummary,
      paymentLabel: paymentLabels[paymentMethod],
      paymentStatus,
      paymentReference,
      momoMessage,
      momoError,
      subtotal: cartSubtotal,
      deliveryFee,
      total: grandTotal,
      items: cartItems.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
    };

    // 3. Trigger immediate WhatsApp order alert to +256 765 458 906
    window.open(buildWhatsAppUrl(summary), '_blank', 'noopener,noreferrer');

    setSubmittingOrder(false);
    setPlacedOrder(summary);
    clearCart();
  };

  const handleCheckPaymentStatus = async () => {
    if (!placedOrder?.paymentReference) return;
    setCheckingPayment(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/payments/lapter/status/${encodeURIComponent(
          placedOrder.paymentReference
        )}`
      );
      const data = await res.json();
      if (data.isPaid) {
        setPlacedOrder((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: 'paid',
                momoMessage: 'Payment confirmed! Thank you for paying with Mobile Money.',
                momoError: '',
              }
            : prev
        );
      } else {
        setPlacedOrder((prev) =>
          prev
            ? {
                ...prev,
                momoMessage: `Current status: ${data.status || 'pending'}. Please complete the USSD PIN prompt on your phone and check again.`,
              }
            : prev
        );
      }
    } catch {
      // ignore transient errors
    } finally {
      setCheckingPayment(false);
    }
  };

  const buildWhatsAppUrl = (order: PlacedOrder) => {
    const itemsText = order.items
      .map((item) => `• ${item.name} (x${item.quantity}) — ${formatUGX(item.price * item.quantity)}`)
      .join('\n');

    const message = [
      `🔔 NEW HAPA ORDER ALERT (${order.orderNumber})`,
      ``,
      `👤 Customer: ${order.customerName}`,
      `📞 Phone: ${order.phone}`,
      `📍 Delivery Point: ${order.deliverySummary}`,
      ``,
      `📦 Items Ordered:`,
      itemsText,
      ``,
      `Subtotal: ${formatUGX(order.subtotal)}`,
      `Delivery Fee: ${order.deliveryFee === 0 ? 'FREE' : formatUGX(order.deliveryFee)}`,
      `💰 TOTAL: ${formatUGX(order.total)}`,
      `💳 Payment: ${order.paymentLabel} (${order.paymentStatus === 'paid' ? 'PAID' : 'PAY ON DELIVERY'})`,
    ].join('\n');

    return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  // Order Confirmation Receipt Screen
  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-[#150089] text-white p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-[#20ce41] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold">Thank You! Your Order is Confirmed</h1>
            <p className="text-sm text-white/85 mt-1">
              Order Number: <strong className="text-[#20ce41]">{placedOrder.orderNumber}</strong>
            </p>
          </div>

          <div className="p-6 space-y-5 text-sm">
            {/* Live LapterPay Mobile Money USSD Status Card */}
            {(placedOrder.momoMessage || placedOrder.momoError) && (
              <div
                className={`p-4 rounded-lg border text-xs sm:text-sm ${
                  placedOrder.paymentStatus === 'paid'
                    ? 'bg-green-50 border-green-200 text-[#158029]'
                    : placedOrder.momoError
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-blue-50 border-blue-200 text-[#150089]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-extrabold">
                      {placedOrder.paymentStatus === 'paid'
                        ? '✅ Mobile Money Payment Confirmed'
                        : placedOrder.momoError
                        ? '⚠️ Mobile Money Prompt Notice'
                        : '📱 Mobile Money USSD Prompt Sent'}
                    </p>
                    <p className="mt-1">{placedOrder.momoError || placedOrder.momoMessage}</p>
                    {placedOrder.paymentReference && (
                      <p className="text-[11px] opacity-80 mt-1">
                        Transaction Ref: <strong>{placedOrder.paymentReference}</strong>
                      </p>
                    )}
                  </div>
                  {placedOrder.paymentReference && placedOrder.paymentStatus !== 'paid' && (
                    <button
                      type="button"
                      onClick={handleCheckPaymentStatus}
                      disabled={checkingPayment}
                      className="bg-[#150089] hover:bg-[#0f0066] text-white text-xs font-bold px-4 py-2 rounded-md shrink-0 disabled:opacity-60"
                    >
                      {checkingPayment ? 'Checking...' : 'Check Payment Status'}
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md border border-gray-100">
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Customer</p>
                <p className="font-bold text-gray-900 mt-0.5">{placedOrder.customerName}</p>
                <p className="text-gray-600">{placedOrder.phone}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Payment Method</p>
                <p className="font-bold text-gray-900 mt-0.5">{placedOrder.paymentLabel}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-bold uppercase text-gray-400">Delivery Details</p>
                <p className="text-gray-800 mt-0.5">{placedOrder.deliverySummary}</p>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-2">
                Ordered Items
              </h2>
              <div className="divide-y divide-gray-100 border rounded-md">
                {placedOrder.items.map((item, idx) => (
                  <div key={idx} className="px-4 py-2.5 flex items-center justify-between gap-4">
                    <span className="text-gray-800">
                      {item.name} <strong className="text-gray-500">× {item.quantity}</strong>
                    </span>
                    <span className="font-bold text-gray-900 shrink-0">
                      {formatUGX(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="px-4 py-2.5 flex justify-between text-gray-600 bg-gray-50">
                  <span>Delivery Fee</span>
                  <span className="font-semibold">
                    {placedOrder.deliveryFee === 0 ? 'FREE' : formatUGX(placedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between text-base font-extrabold text-[#150089] bg-gray-50">
                  <span>Total Amount</span>
                  <span>{formatUGX(placedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(placedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-sm py-3 px-4 rounded-md flex items-center justify-center gap-2 uppercase transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Send WhatsApp Alert (+256 765 458 906)
              </a>
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="flex-1 bg-[#150089] hover:bg-[#0f0066] text-white font-bold text-sm py-3 px-4 rounded-md uppercase transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart fallback
  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-md shadow-sm border border-gray-200 p-10">
          <h2 className="text-xl font-extrabold text-[#150089] mb-3">Your cart is empty</h2>
          <p className="text-sm text-gray-500 mb-6">
            Add products to your cart before proceeding to checkout.
          </p>
          <Link
            to="/products"
            className="inline-block bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-sm px-6 py-3 rounded-md uppercase transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5">
      <div className="flex items-center justify-between mb-4">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#150089] hover:text-[#20ce41] uppercase"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cart
        </Link>
        <span className="text-xs text-gray-500 flex items-center gap-1">
          <ShieldCheck className="w-4 h-4 text-[#20ce41]" /> Secure Uganda Checkout
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: 3-Step Jumia Checkout Accordion (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* STEP 1: CUSTOMER ADDRESS */}
          <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className={`w-5 h-5 ${
                    completedSteps[1] ? 'text-[#20ce41]' : 'text-gray-300'
                  }`}
                />
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-gray-900">
                  1. Customer Address
                </h2>
              </div>
              {completedSteps[1] && activeStep !== 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="text-xs font-bold text-[#150089] hover:text-[#20ce41] inline-flex items-center gap-1 uppercase"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Change
                </button>
              )}
            </div>

            {activeStep === 1 ? (
              <form onSubmit={handleSaveStep1} className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Sarah Nakato"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#150089]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Phone Number (Uganda) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 0776 203 930"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#150089]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#150089]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Region / District *
                    </label>
                    <select
                      value={regionName}
                      onChange={(e) => {
                        setRegionName(e.target.value);
                        setSelectedStationIndex(0);
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#150089] bg-white"
                    >
                      {UGANDA_REGIONS.map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Delivery Area / Street / Landmark *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Plot 14 Bukoto Street, near Acacia Mall"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-[#150089]"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-xs px-6 py-2.5 rounded-md uppercase tracking-wide transition-colors"
                  >
                    Save &amp; Continue
                  </button>
                </div>
              </form>
            ) : completedSteps[1] ? (
              <div className="px-5 py-3 text-xs text-gray-700">
                <p className="font-bold text-gray-900">{fullName}</p>
                <p>
                  {address}, {regionName} | {phone}
                </p>
              </div>
            ) : null}
          </div>

          {/* STEP 2: DELIVERY DETAILS (PICKUP STATION VS DOOR DELIVERY) */}
          <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className={`w-5 h-5 ${
                    completedSteps[2] ? 'text-[#20ce41]' : 'text-gray-300'
                  }`}
                />
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-gray-900">
                  2. Delivery Details
                </h2>
              </div>
              {completedSteps[2] && activeStep !== 2 && (
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="text-xs font-bold text-[#150089] hover:text-[#20ce41] inline-flex items-center gap-1 uppercase"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Change
                </button>
              )}
            </div>

            {activeStep === 2 ? (
              <form onSubmit={handleSaveStep2} className="p-4 sm:p-5 space-y-4">
                {/* Pickup Station Option */}
                <label
                  className={`block border rounded-md p-4 cursor-pointer transition-colors ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#150089] bg-blue-50/30'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      checked={deliveryMethod === 'pickup'}
                      onChange={() => setDeliveryMethod('pickup')}
                      className="mt-1 text-[#20ce41] focus:ring-[#20ce41]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#150089]" />
                          Pick-up Station ({selectedRegion.name})
                        </span>
                        <span className="font-extrabold text-sm text-[#158029]">
                          {cartSubtotal >= FREE_DELIVERY_THRESHOLD
                            ? 'FREE'
                            : formatUGX(selectedRegion.pickupFee)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {selectedRegion.deliveryTimeline}. Lower fees and flexible collection hours.
                      </p>

                      {deliveryMethod === 'pickup' && (
                        <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                          <p className="text-[11px] font-bold uppercase text-gray-500">
                            Select Pickup Station:
                          </p>
                          {selectedRegion.pickupStations.map((st, idx) => (
                            <label
                              key={st.name}
                              className={`flex items-start gap-2.5 p-2.5 rounded border text-xs cursor-pointer ${
                                selectedStationIndex === idx
                                  ? 'border-[#20ce41] bg-green-50/60'
                                  : 'border-gray-200 bg-white'
                              }`}
                            >
                              <input
                                type="radio"
                                name="pickupStation"
                                checked={selectedStationIndex === idx}
                                onChange={() => setSelectedStationIndex(idx)}
                                className="mt-0.5 text-[#20ce41]"
                              />
                              <div>
                                <p className="font-bold text-gray-900">{st.name}</p>
                                <p className="text-gray-600">{st.address}</p>
                                <p className="text-[11px] text-gray-400">{st.hours}</p>
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </label>

                {/* Door Delivery Option */}
                <label
                  className={`block border rounded-md p-4 cursor-pointer transition-colors ${
                    deliveryMethod === 'door'
                      ? 'border-[#150089] bg-blue-50/30'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      checked={deliveryMethod === 'door'}
                      onChange={() => setDeliveryMethod('door')}
                      className="mt-1 text-[#20ce41] focus:ring-[#20ce41]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-[#20ce41]" />
                          Door Delivery
                        </span>
                        <span className="font-extrabold text-sm text-gray-900">
                          {formatUGX(selectedRegion.doorFee)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Delivered directly to <strong>{address || selectedRegion.name}</strong>.{' '}
                        {selectedRegion.deliveryTimeline}.
                      </p>
                    </div>
                  </div>
                </label>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-[#20ce41] hover:bg-[#1ab338] text-white font-bold text-xs px-6 py-2.5 rounded-md uppercase tracking-wide transition-colors"
                  >
                    Confirm Delivery Details
                  </button>
                </div>
              </form>
            ) : completedSteps[2] ? (
              <div className="px-5 py-3 text-xs text-gray-700">
                <p className="font-bold text-gray-900">
                  {deliveryMethod === 'pickup' ? 'Pick-up Station' : 'Door Delivery'} (
                  {deliveryFee === 0 ? 'FREE' : formatUGX(deliveryFee)})
                </p>
                <p>
                  {deliveryMethod === 'pickup'
                    ? `${selectedStation.name} — ${selectedStation.address}`
                    : `${address}, ${selectedRegion.name}`}
                </p>
              </div>
            ) : null}
          </div>

          {/* STEP 3: PAYMENT METHOD */}
          <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-gray-200 flex items-center gap-2.5">
              <CheckCircle2
                className={`w-5 h-5 ${activeStep === 3 ? 'text-[#150089]' : 'text-gray-300'}`}
              />
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-gray-900">
                3. Payment Method
              </h2>
            </div>

            {activeStep === 3 && (
              <form onSubmit={handleConfirmOrder} className="p-4 sm:p-5 space-y-3">
                {/* MTN Mobile Money */}
                <label
                  className={`block border rounded-md p-3.5 cursor-pointer ${
                    paymentMethod === 'mtn_momo'
                      ? 'border-[#150089] bg-blue-50/30'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'mtn_momo'}
                      onChange={() => setPaymentMethod('mtn_momo')}
                      className="mt-1 text-[#20ce41]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-amber-500" />
                        <span className="font-bold text-sm text-gray-900">MTN Mobile Money</span>
                        <span className="text-[10px] font-extrabold bg-yellow-400 text-gray-900 px-1.5 py-0.5 rounded">
                          MoMo
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Instant USSD prompt sent directly to your MTN number.
                      </p>
                      {paymentMethod === 'mtn_momo' && (
                        <input
                          type="tel"
                          required
                          value={momoPhone}
                          onChange={(e) => setMomoPhone(e.target.value)}
                          placeholder="Enter MTN MoMo Number (e.g. 077...)"
                          className="mt-2.5 w-full sm:w-72 px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#150089]"
                        />
                      )}
                    </div>
                  </div>
                </label>

                {/* Airtel Money */}
                <label
                  className={`block border rounded-md p-3.5 cursor-pointer ${
                    paymentMethod === 'airtel_money'
                      ? 'border-[#150089] bg-blue-50/30'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'airtel_money'}
                      onChange={() => setPaymentMethod('airtel_money')}
                      className="mt-1 text-[#20ce41]"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-red-600" />
                        <span className="font-bold text-sm text-gray-900">Airtel Money</span>
                        <span className="text-[10px] font-extrabold bg-red-600 text-white px-1.5 py-0.5 rounded">
                          Airtel
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Fast &amp; secure payment via your Airtel Money wallet.
                      </p>
                      {paymentMethod === 'airtel_money' && (
                        <input
                          type="tel"
                          required
                          value={momoPhone}
                          onChange={(e) => setMomoPhone(e.target.value)}
                          placeholder="Enter Airtel Number (e.g. 070... / 075...)"
                          className="mt-2.5 w-full sm:w-72 px-3 py-2 text-xs border border-gray-300 rounded focus:outline-none focus:border-[#150089]"
                        />
                      )}
                    </div>
                  </div>
                </label>

                {/* Pay on Delivery */}
                <label
                  className={`block border rounded-md p-3.5 cursor-pointer ${
                    paymentMethod === 'pay_on_delivery'
                      ? 'border-[#150089] bg-blue-50/30'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'pay_on_delivery'}
                      onChange={() => setPaymentMethod('pay_on_delivery')}
                      className="mt-1 text-[#20ce41]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-[#20ce41]" />
                        <span className="font-bold text-sm text-gray-900">
                          Pay on Delivery (Cash or Mobile Money)
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Pay when your package arrives at your doorstep or pickup station.
                      </p>
                    </div>
                  </div>
                </label>

                {/* Card Payment */}
                <label
                  className={`block border rounded-md p-3.5 cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-[#150089] bg-blue-50/30'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="mt-1 text-[#20ce41]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#150089]" />
                        <span className="font-bold text-sm text-gray-900">
                          Visa / Mastercard
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Pay securely online using your debit or credit card.
                      </p>
                    </div>
                  </div>
                </label>

                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={submittingOrder}
                    className="w-full bg-[#20ce41] hover:bg-[#1ab338] text-white font-extrabold text-sm py-3.5 rounded-md shadow-md uppercase tracking-wide transition-colors disabled:opacity-70"
                  >
                    {submittingOrder
                      ? 'Sending Payment Prompt...'
                      : `Confirm Order (${formatUGX(grandTotal)})`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right: Sticky Order Summary (4 cols) */}
        <aside className="lg:col-span-4 bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden lg:sticky lg:top-28">
          <div className="px-4 py-3 border-b border-gray-200">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
              Order Summary ({cartCount} {cartCount === 1 ? 'item' : 'items'})
            </h2>
          </div>

          <div className="p-4 space-y-3 text-sm">
            <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 pr-1">
              {cartItems.map((item) => (
                <div key={item.id} className="py-2 flex items-center gap-3 first:pt-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-11 h-11 object-contain border border-gray-100 rounded bg-white p-0.5 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-800 line-clamp-1">{item.name}</p>
                    <p className="text-[11px] text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold text-gray-900 shrink-0">
                    {formatUGX(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Item&apos;s total ({cartCount})</span>
                <span className="font-bold text-gray-900">{formatUGX(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery fees</span>
                <span className="font-bold text-[#158029]">
                  {deliveryFee === 0 ? 'FREE' : formatUGX(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#150089] pt-2 border-t border-gray-200">
                <span>Total</span>
                <span>{formatUGX(grandTotal)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
