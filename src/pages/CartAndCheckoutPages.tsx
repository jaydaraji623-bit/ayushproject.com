import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  Maximize2,
  Minus,
  Phone,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import type { Order, PaymentMethod } from '../types.ts';

const MERCHANT_UPI_NUMBER = '9714303074';
const MERCHANT_UPI_ID = '9714303074@ptaxis';
const MERCHANT_PAYEE_NAME = 'Gajjar Ayush Dharmendrabhai';
const MERCHANT_QR_IMAGE = '/assets/aistudio/WhatsApp_Image_2026-11-30_at_8.48.30_PM_b055fcc3.jpeg';

const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India (SBI)',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Bank of Baroda',
  'Punjab National Bank (PNB)',
  'IndusInd Bank',
  'Yes Bank',
  'Canara Bank',
  'Union Bank of India',
  'IDFC First Bank',
];

const WALLET_PROVIDERS = [
  'Paytm Wallet',
  'PhonePe Wallet',
  'Amazon Pay',
  'Mobikwik',
  'Freecharge',
  'Airtel Money',
];

function detectCardBrand(digits: string): 'Visa' | 'Mastercard' | 'RuPay' | 'Amex' {
  if (/^3[47]/.test(digits)) return 'Amex';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|6521|6522|81|82|508)/.test(digits)) return 'RuPay';
  return 'Visa';
}

function luhnValid(digits: string): boolean {
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (dbl) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function CartPage() {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    appliedCoupon,
    setAppliedCoupon,
    navigate,
  } = useStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponErr, setCouponErr] = useState<string | null>(null);

  const discount = appliedCoupon?.discountAmount ?? 0;
  const taxable = Math.max(0, cartSubtotal - discount);
  const shippingFee = taxable === 0 ? 0 : taxable >= 999 ? 0 : 79;
  const total = taxable + shippingFee;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponErr(null);
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode.trim(), subtotal: cartSubtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCouponErr(data.error || 'Invalid coupon');
      setAppliedCoupon(null);
    } else {
      setAppliedCoupon({ code: data.coupon.code, discountAmount: data.discountAmount });
      setCouponCode('');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-3xl font-semibold text-[#F5F3EE] sm:text-4xl">Shopping Bag</h1>
      <p className="mt-1 text-sm text-[#9E9A90]">
        Complimentary insured shipping across India on orders ₹999 and above.
      </p>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#141416] p-8 text-center sm:mt-10 sm:p-14">
          <ShoppingBag className="mx-auto mb-4 h-10 w-10 text-[#D4AF37]" />
          <p className="font-display text-2xl text-[#F5F3EE]">Your bag is currently empty</p>
          <p className="mt-2 text-sm text-[#9E9A90]">
            Discover signature keychains or craft a personalized design in our 3D studio.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#0A0A0B]"
            >
              Shop Keychains
            </button>
            <button
              type="button"
              onClick={() => navigate('customize')}
              className="rounded-lg border border-white/15 px-5 py-2.5 text-xs font-medium text-[#F5F3EE]"
            >
              Customize in 3D
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.map((item) => (
              <div
                key={item.cartItemId}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-[#141416] p-4 sm:flex-nowrap sm:gap-5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="h-20 w-24 shrink-0 rounded-xl object-cover sm:h-24 sm:w-28"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#9E9A90]">{item.category}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F5F3EE] sm:text-base">{item.name}</p>
                  <p className="mt-1 text-xs text-[#A39E93]">Finish: {item.selectedColor.name}</p>
                  {item.customization?.engravingText && (
                    <p className="mt-1 text-xs text-[#E5C56B]">
                      Custom Engraving: &ldquo;{item.customization.engravingText}&rdquo;
                      {item.customization.shape ? ` · ${item.customization.shape}` : ''}
                    </p>
                  )}
                </div>

                <div className="flex w-full items-center justify-between gap-4 border-t border-white/10 pt-3 sm:w-auto sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#0A0A0B]">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                      className="px-2.5 py-2 text-[#A39E93] hover:text-white"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 font-mono text-xs tabular-nums text-[#F5F3EE]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                      className="px-2.5 py-2 text-[#A39E93] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#E5C56B] sm:w-24 sm:text-right">
                      ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="p-1.5 text-[#78746B] hover:text-red-400"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/10 bg-[#141416] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">Order Summary</h2>

              <div className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#9E9A90]" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="SHREEJI10 or WELCOME15"
                    className="w-full rounded-lg border border-white/10 bg-[#0A0A0B] py-2 pr-3 pl-8 text-xs text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-lg border border-[#D4AF37]/50 px-3.5 py-2 text-xs font-medium text-[#E5C56B] hover:bg-[#D4AF37] hover:text-[#0A0A0B]"
                >
                  Apply
                </button>
              </div>
              {couponErr && <p className="mt-2 text-xs text-red-400">{couponErr}</p>}
              {appliedCoupon && (
                <p className="mt-2 text-xs text-emerald-400">
                  Applied {appliedCoupon.code} (-₹{appliedCoupon.discountAmount.toLocaleString('en-IN')})
                </p>
              )}

              <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs text-[#A39E93]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-[#F5F3EE]">
                    ₹{cartSubtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon Discount</span>
                    <span className="font-mono tabular-nums">-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-mono tabular-nums text-[#F5F3EE]">
                    {shippingFee === 0 ? 'Free' : `₹${shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold text-[#F5F3EE]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums text-[#E5C56B]">
                    ₹{total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('checkout')}
                className="mt-6 w-full rounded-lg bg-[#D4AF37] py-3 text-sm font-semibold text-[#0A0A0B] hover:bg-[#E5C56B]"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    appliedCoupon,
    user,
    token,
    clearCart,
    refreshProducts,
    navigate,
    showToast,
  } = useStore();

  const defaultAddr = user?.addresses.find((a) => a.isDefault) ?? user?.addresses[0];

  const [customerName, setCustomerName] = useState(defaultAddr?.fullName || user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(defaultAddr?.phone || user?.phone || '');
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [stateName, setStateName] = useState(defaultAddr?.state || '');
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Online UPI / QR');
  const [upiMode, setUpiMode] = useState<'qr' | 'vpa'>('qr');
  const [upiReference, setUpiReference] = useState('');
  const [upiVpa, setUpiVpa] = useState('');

  // Credit / Debit Card state (validated locally; only cardBrand + last4 sent to server)
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(defaultAddr?.fullName || user?.name || '');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Net Banking state
  const [selectedBank, setSelectedBank] = useState(POPULAR_BANKS[0]);

  // Digital Wallet state
  const [walletProvider, setWalletProvider] = useState(WALLET_PROVIDERS[0]);
  const [walletPhone, setWalletPhone] = useState(defaultAddr?.phone || user?.phone || '');

  // Optional Razorpay live gateway availability
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);

  const [copiedField, setCopiedField] = useState<'number' | 'upi' | null>(null);
  const [qrZoomOpen, setQrZoomOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((d) => {
        if (d?.razorpayEnabled) setRazorpayEnabled(true);
      })
      .catch(() => {});
  }, []);

  const discount = appliedCoupon?.discountAmount ?? 0;
  const taxable = Math.max(0, cartSubtotal - discount);
  const shippingFee = taxable === 0 ? 0 : taxable >= 999 ? 0 : 79;
  const total = taxable + shippingFee;

  const copyValue = async (text: string, field: 'number' | 'upi') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      showToast(field === 'number' ? 'Payment number copied' : 'UPI ID copied');
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      showToast('Copy not permitted by browser');
    }
  };

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=${encodeURIComponent(
    MERCHANT_PAYEE_NAME
  )}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Shreeji Accessories Order')}`;

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#141416] p-5 text-center sm:p-8">
          <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-[#D4AF37]" />
          <p className="text-xs font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
            Order Confirmed
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#F5F3EE] sm:text-4xl">
            Thank You, {confirmedOrder.customerName}
          </h1>
          <p className="mt-2 text-sm text-[#A39E93]">
            Order <span className="font-mono font-semibold text-[#E5C56B]">{confirmedOrder.id}</span>{' '}
            has been queued at the Shreeji Keychain Atelier.
          </p>

          <div className="mt-6 space-y-2.5 rounded-xl border border-white/10 bg-[#0A0A0B] p-4 text-left text-xs sm:p-5">
            <div className="flex flex-wrap justify-between gap-1.5">
              <span className="text-[#8D8980]">Payment Method</span>
              <span className="text-[#F5F3EE]">
                {confirmedOrder.paymentMethod} ({confirmedOrder.paymentStatus})
              </span>
            </div>
            {confirmedOrder.upiReference && (
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-[#8D8980]">UPI Reference / UTR</span>
                <span className="font-mono text-[#E5C56B]">{confirmedOrder.upiReference}</span>
              </div>
            )}
            {confirmedOrder.paymentDetails?.cardLast4 && (
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-[#8D8980]">Card Used</span>
                <span className="font-mono text-[#E5C56B]">
                  {confirmedOrder.paymentDetails.cardBrand} •••• {confirmedOrder.paymentDetails.cardLast4}
                </span>
              </div>
            )}
            {confirmedOrder.paymentDetails?.bankName && (
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-[#8D8980]">Net Banking Bank</span>
                <span className="text-[#E5C56B]">{confirmedOrder.paymentDetails.bankName}</span>
              </div>
            )}
            {confirmedOrder.paymentDetails?.walletProvider && (
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-[#8D8980]">Wallet</span>
                <span className="text-[#E5C56B]">
                  {confirmedOrder.paymentDetails.walletProvider} ({confirmedOrder.paymentDetails.walletPhoneMasked})
                </span>
              </div>
            )}
            {confirmedOrder.paymentDetails?.transactionRef && !confirmedOrder.upiReference && (
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-[#8D8980]">Transaction Ref</span>
                <span className="font-mono text-[#E5C56B]">{confirmedOrder.paymentDetails.transactionRef}</span>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-1.5">
              <span className="text-[#8D8980]">Total Paid / Payable</span>
              <span className="font-mono font-semibold text-[#E5C56B]">
                ₹{confirmedOrder.total.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-1.5">
              <span className="text-[#8D8980]">Delivery Destination</span>
              <span className="text-[#F5F3EE]">
                {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state} -{' '}
                {confirmedOrder.shippingAddress.pincode}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => navigate('track', { orderId: confirmedOrder.id })}
              className="w-full rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#0A0A0B] hover:bg-[#E5C56B] sm:w-auto"
            >
              Track Order {confirmedOrder.id}
            </button>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="w-full rounded-lg border border-white/15 px-5 py-2.5 text-xs font-medium text-[#F5F3EE] sm:w-auto"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const submitOrderRequest = async (extraPayload: Record<string, unknown> = {}) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: { line1, city, state: stateName, pincode },
        items: cart.map((c) => ({
          productId: c.productId,
          quantity: c.quantity,
          selectedColor: c.selectedColor,
          customization: c.customization,
        })),
        discountCode: appliedCoupon?.code ?? null,
        paymentMethod,
        ...extraPayload,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not place order.');
      return false;
    }
    clearCart();
    await refreshProducts();
    setConfirmedOrder(data.order);
    showToast(`Order ${data.order.id} placed!`);
    return true;
  };

  const launchRazorpayCheckout = async () => {
    setError(null);
    if (!customerName || !customerEmail || !customerPhone || !line1) {
      setError('Please complete your shipping address before launching Razorpay.');
      return;
    }
    setSubmitting(true);
    try {
      if (!(window as unknown as { Razorpay?: unknown }).Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Could not load Razorpay SDK'));
          document.body.appendChild(script);
        });
      }
      const orderRes = await fetch('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((c) => ({
            productId: c.productId,
            quantity: c.quantity,
            customization: c.customization,
          })),
          discountCode: appliedCoupon?.code ?? null,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || 'Unable to start Razorpay checkout.');
        setSubmitting(false);
        return;
      }
      const RazorpayCtor = (window as unknown as {
        Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
      }).Razorpay;
      const rzp = new RazorpayCtor({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'SHREEJI ACCESSORIES',
        description: 'Bespoke Keychain Order',
        order_id: orderData.orderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#D4AF37' },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          await submitOrderRequest({
            razorpayOrderId: resp.razorpay_order_id,
            razorpayPaymentId: resp.razorpay_payment_id,
            razorpaySignature: resp.razorpay_signature,
          });
          setSubmitting(false);
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.open();
    } catch {
      setError('Unable to initialize Razorpay checkout.');
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let extraPayload: Record<string, unknown> = {};

    if (paymentMethod === 'Online UPI / QR') {
      const cleanedRef = upiReference.trim();
      const cleanedVpa = upiVpa.trim().toLowerCase();
      if (upiMode === 'qr') {
        if (!/^[a-zA-Z0-9_-]{6,36}$/.test(cleanedRef)) {
          setError(
            'Please scan & pay via UPI QR first, then enter your 6–36 character UPI Transaction ID / UTR number.'
          );
          return;
        }
        extraPayload = { upiReference: cleanedRef };
      } else {
        if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9.-]{2,32}$/.test(cleanedVpa)) {
          setError('Please enter a valid UPI ID (e.g. name@okaxis, 98xxxx@ybl, user@paytm).');
          return;
        }
        extraPayload = { upiVpa: cleanedVpa, upiReference: cleanedRef || undefined };
      }
    } else if (paymentMethod === 'Credit / Debit Card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (!luhnValid(digits)) {
        setError('Please enter a valid 13–16 digit Visa, Mastercard, RuPay, or Amex card number.');
        return;
      }
      if (!cardHolder.trim()) {
        setError('Please enter the cardholder name.');
        return;
      }
      const expMatch = /^(\d{2})\/(\d{2})$/.exec(cardExpiry.trim());
      if (!expMatch) {
        setError('Please enter card expiry in MM/YY format.');
        return;
      }
      const month = Number(expMatch[1]);
      const year = 2000 + Number(expMatch[2]);
      const now = new Date();
      if (month < 1 || month > 12 || year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
        setError('Card expiry date is invalid or expired.');
        return;
      }
      const cvvDigits = cardCvv.replace(/\D/g, '');
      if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        setError('Please enter a valid 3 or 4 digit CVV.');
        return;
      }
      const cardBrand = detectCardBrand(digits);
      extraPayload = {
        paymentDetails: {
          cardBrand,
          cardLast4: digits.slice(-4),
        },
      };
    } else if (paymentMethod === 'Net Banking') {
      if (!selectedBank) {
        setError('Please choose your Net Banking bank.');
        return;
      }
      extraPayload = {
        paymentDetails: {
          bankName: selectedBank,
        },
      };
    } else if (paymentMethod === 'Digital Wallet') {
      const cleanPhone = walletPhone.replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        setError('Please enter a valid 10-digit Indian mobile number linked to your wallet.');
        return;
      }
      extraPayload = {
        paymentDetails: {
          walletProvider,
          walletPhone: cleanPhone,
        },
      };
    }

    setSubmitting(true);
    try {
      await submitOrderRequest(extraPayload);
    } catch {
      setError('Network error while submitting order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <p className="font-display text-3xl text-[#F5F3EE]">No items to check out</p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="mt-4 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#0A0A0B]"
        >
          Shop Keychains
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-3xl font-semibold text-[#F5F3EE] sm:text-4xl">Checkout</h1>
      <p className="mt-1 text-sm text-[#9E9A90]">
        Secure shipping & gateway-ready order processing.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {user && user.addresses.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#141416] p-4 sm:p-5">
              <p className="mb-3 text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
                Fill from Saved Addresses
              </p>
              <div className="flex flex-wrap gap-2">
                {user.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      setCustomerName(addr.fullName);
                      setCustomerPhone(addr.phone);
                      setLine1(addr.line1);
                      setCity(addr.city);
                      setStateName(addr.state);
                      setPincode(addr.pincode);
                    }}
                    className="rounded-lg border border-white/15 bg-[#0A0A0B] px-3 py-2 text-left text-xs text-[#F5F3EE] hover:border-[#D4AF37]"
                  >
                    <span className="font-semibold text-[#E5C56B]">{addr.label}</span> — {addr.city}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-[#141416] p-4 sm:p-6">
            <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">
              Customer & Shipping Address
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs text-[#C7C2B8]">Full Name *</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-[#C7C2B8]">Email Address *</label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-[#C7C2B8]">Mobile Number *</label>
                <input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-[#C7C2B8]">Street / Flat / Building *</label>
                <input
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-[#C7C2B8]">City *</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-[#C7C2B8]">State *</label>
                <input
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-[#C7C2B8]">PIN Code *</label>
                <input
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141416] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">
                  All Online Payment &amp; Delivery Options
                </h2>
                <p className="mt-1 text-xs text-[#9E9A90]">
                  Choose UPI / QR Scanner, Credit/Debit Cards, Net Banking, Digital Wallets, or Cash on Delivery.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                <Lock className="h-3.5 w-3.5" />
                256-Bit Encrypted Checkout
              </span>
            </div>

            {razorpayEnabled && (
              <div className="mt-4 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3.5">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold text-[#E5C56B]">
                      Express Razorpay All-in-One Gateway Ready
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#C7C2B8]">
                      Pay instantaneously via Card, UPI, Net Banking, or Wallet inside Razorpay.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={launchRazorpayCheckout}
                    disabled={submitting}
                    className="w-full shrink-0 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0A0A0B] hover:bg-[#E5C56B] sm:w-auto"
                  >
                    Pay ₹{total.toLocaleString('en-IN')} with Razorpay
                  </button>
                </div>
              </div>
            )}

            {/* 5 Payment Options Grid */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('Online UPI / QR');
                  setError(null);
                }}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  paymentMethod === 'Online UPI / QR'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                    : 'border-white/10 bg-[#0A0A0B] hover:border-white/25'
                }`}
              >
                <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="text-xs font-semibold text-[#F5F3EE]">UPI / QR Scanner</p>
                  <p className="mt-0.5 text-[11px] text-[#9E9A90]">
                    Paytm, GPay, PhonePe, BHIM · {MERCHANT_UPI_NUMBER}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('Credit / Debit Card');
                  setError(null);
                }}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  paymentMethod === 'Credit / Debit Card'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                    : 'border-white/10 bg-[#0A0A0B] hover:border-white/25'
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="text-xs font-semibold text-[#F5F3EE]">Credit / Debit Card</p>
                  <p className="mt-0.5 text-[11px] text-[#9E9A90]">
                    Visa, Mastercard, RuPay, American Express
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('Net Banking');
                  setError(null);
                }}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  paymentMethod === 'Net Banking'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                    : 'border-white/10 bg-[#0A0A0B] hover:border-white/25'
                }`}
              >
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="text-xs font-semibold text-[#F5F3EE]">Net Banking</p>
                  <p className="mt-0.5 text-[11px] text-[#9E9A90]">
                    HDFC, ICICI, SBI, Axis, Kotak &amp; 12+ Banks
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('Digital Wallet');
                  setError(null);
                }}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  paymentMethod === 'Digital Wallet'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                    : 'border-white/10 bg-[#0A0A0B] hover:border-white/25'
                }`}
              >
                <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="text-xs font-semibold text-[#F5F3EE]">Digital Wallets</p>
                  <p className="mt-0.5 text-[11px] text-[#9E9A90]">
                    Paytm, PhonePe, Amazon Pay, Mobikwik
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('Cash on Delivery');
                  setError(null);
                }}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors sm:col-span-2 ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                    : 'border-white/10 bg-[#0A0A0B] hover:border-white/25'
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="text-xs font-semibold text-[#F5F3EE]">Cash on Delivery (COD)</p>
                  <p className="mt-0.5 text-[11px] text-[#9E9A90]">
                    Pay via cash or UPI at your doorstep. Complimentary shipping above ₹999.
                  </p>
                </div>
              </button>
            </div>

            {/* 1. UPI / QR Scanner Panel */}
            {paymentMethod === 'Online UPI / QR' && (
              <div className="mt-5 rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0B] p-4 sm:p-5">
                <div className="mb-4 grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#141416] p-1">
                  <button
                    type="button"
                    onClick={() => setUpiMode('qr')}
                    className={`rounded-md py-2 text-xs font-medium transition-colors ${
                      upiMode === 'qr' ? 'bg-[#D4AF37] text-[#0A0A0B]' : 'text-[#B5B0A6] hover:text-white'
                    }`}
                  >
                    Scan QR / App Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpiMode('vpa')}
                    className={`rounded-md py-2 text-xs font-medium transition-colors ${
                      upiMode === 'vpa' ? 'bg-[#D4AF37] text-[#0A0A0B]' : 'text-[#B5B0A6] hover:text-white'
                    }`}
                  >
                    Enter Your UPI ID
                  </button>
                </div>

                {upiMode === 'qr' ? (
                  <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12 sm:gap-6">
                    {/* QR Scanner Card */}
                    <div className="flex flex-col items-center sm:col-span-5">
                      <div className="overflow-hidden rounded-2xl border border-white/15 bg-white p-2 shadow-lg">
                        <img
                          src={MERCHANT_QR_IMAGE}
                          alt="Paytm UPI QR Scanner for Gajjar Ayush Dharmendrabhai"
                          className="h-48 w-auto rounded-xl object-contain sm:h-56"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setQrZoomOpen(true)}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E5C56B] hover:underline"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        Enlarge QR Scanner
                      </button>
                    </div>

                    {/* UPI Number, UPI ID & UTR Verification */}
                    <div className="space-y-3.5 sm:col-span-7">
                      <div>
                        <p className="text-[11px] font-medium tracking-wider text-[#D4AF37] uppercase">
                          Verified Merchant UPI
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#F5F3EE]">
                          {MERCHANT_PAYEE_NAME}
                        </p>
                        <p className="mt-1 text-xs text-[#9E9A90]">
                          Payable Amount:{' '}
                          <span className="font-mono text-sm font-semibold text-[#E5C56B]">
                            ₹{total.toLocaleString('en-IN')}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#141416] px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                          <div className="min-w-0">
                            <p className="text-[10px] text-[#8D8980] uppercase">UPI / Paytm Number</p>
                            <p className="font-mono text-xs font-semibold text-[#F5F3EE]">
                              {MERCHANT_UPI_NUMBER}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(MERCHANT_UPI_NUMBER, 'number')}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-[#E5C56B] hover:border-[#D4AF37]"
                        >
                          {copiedField === 'number' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedField === 'number' ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#141416] px-3 py-2">
                        <div className="min-w-0">
                          <p className="text-[10px] text-[#8D8980] uppercase">UPI ID</p>
                          <p className="truncate font-mono text-xs font-semibold text-[#F5F3EE]">
                            {MERCHANT_UPI_ID}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyValue(MERCHANT_UPI_ID, 'upi')}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-[#E5C56B] hover:border-[#D4AF37]"
                        >
                          {copiedField === 'upi' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          {copiedField === 'upi' ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      <a
                        href={upiDeepLink}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3 py-2.5 text-center text-xs font-semibold text-[#E5C56B] transition-colors hover:bg-[#D4AF37] hover:text-[#0A0A0B]"
                      >
                        <Smartphone className="h-4 w-4 shrink-0" />
                        Pay ₹{total.toLocaleString('en-IN')} via UPI App
                      </a>

                      <div>
                        <label className="text-xs font-medium text-[#C7C2B8]">
                          UPI Transaction ID / 12-Digit UTR Number *
                        </label>
                        <input
                          value={upiReference}
                          onChange={(e) => setUpiReference(e.target.value)}
                          placeholder="e.g. 433412894510"
                          maxLength={36}
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 font-mono text-xs text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                        />
                        <p className="mt-1 text-[11px] text-[#8D8980]">
                          After scanning &amp; paying, enter your UTR / Reference ID to confirm.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-[#C7C2B8]">
                        Your UPI ID (VPA) *
                      </label>
                      <input
                        value={upiVpa}
                        onChange={(e) => setUpiVpa(e.target.value)}
                        placeholder="e.g. name@okaxis, 98xxxxxxxx@ybl, user@paytm"
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 font-mono text-xs text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['@okaxis', '@ybl', '@paytm', '@okicici', '@ibl'].map((handle) => (
                        <button
                          key={handle}
                          type="button"
                          onClick={() => {
                            const prefix = (upiVpa.split('@')[0] || customerPhone.replace(/\D/g, '').slice(-10) || 'user');
                            setUpiVpa(`${prefix}${handle}`);
                          }}
                          className="rounded-md border border-white/10 bg-[#141416] px-2.5 py-1 font-mono text-[11px] text-[#C7C2B8] hover:border-[#D4AF37] hover:text-[#E5C56B]"
                        >
                          {handle}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#8D8980]">
                      A payment request for ₹{total.toLocaleString('en-IN')} from{' '}
                      <span className="font-mono text-[#E5C56B]">{MERCHANT_UPI_ID}</span> will be linked to your order.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 2. Credit / Debit Card Panel */}
            {paymentMethod === 'Credit / Debit Card' && (
              <div className="mt-5 space-y-4 rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0B] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#E5C56B]">
                    Credit / Debit Card Details
                  </p>
                  <span className="font-mono text-[11px] text-[#9E9A90]">
                    {cardNumber.replace(/\D/g, '').length >= 2
                      ? `Detected: ${detectCardBrand(cardNumber.replace(/\D/g, ''))}`
                      : 'Visa · Mastercard · RuPay · Amex'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="text-xs text-[#C7C2B8]">Card Number *</label>
                    <input
                      inputMode="numeric"
                      autoComplete="cc-number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4532 •••• •••• 4242"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 font-mono text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-[#C7C2B8]">Cardholder Name *</label>
                    <input
                      autoComplete="cc-name"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Name printed on card"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#C7C2B8]">Expiry (MM/YY) *</label>
                    <input
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 font-mono text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#C7C2B8]">CVV *</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="•••"
                      maxLength={4}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 font-mono text-sm text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-[#8D8980]">
                  Only your card network and masked last 4 digits are recorded on your order receipt; full card numbers and CVV are never stored.
                </p>
              </div>
            )}

            {/* 3. Net Banking Panel */}
            {paymentMethod === 'Net Banking' && (
              <div className="mt-5 space-y-4 rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0B] p-4 sm:p-5">
                <p className="text-xs font-semibold text-[#E5C56B]">Select Your Bank</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {POPULAR_BANKS.slice(0, 6).map((bank) => (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        selectedBank === bank
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#E5C56B]'
                          : 'border-white/10 bg-[#141416] text-[#C7C2B8] hover:border-white/25'
                      }`}
                    >
                      <span className="block truncate">{bank}</span>
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-xs text-[#C7C2B8]">Or Choose From All Supported Banks</label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 text-xs text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                  >
                    {POPULAR_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* 4. Digital Wallet Panel */}
            {paymentMethod === 'Digital Wallet' && (
              <div className="mt-5 space-y-4 rounded-xl border border-[#D4AF37]/35 bg-[#0A0A0B] p-4 sm:p-5">
                <p className="text-xs font-semibold text-[#E5C56B]">Choose Digital Wallet</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {WALLET_PROVIDERS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWalletProvider(w)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        walletProvider === w
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#E5C56B]'
                          : 'border-white/10 bg-[#141416] text-[#C7C2B8] hover:border-white/25'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-xs text-[#C7C2B8]">
                    Mobile Number Registered with {walletProvider} *
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={walletPhone}
                    onChange={(e) => setWalletPhone(e.target.value)}
                    placeholder="10-digit mobile number (e.g. 98XXXXXXXX)"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#141416] px-3.5 py-2.5 font-mono text-xs text-[#F5F3EE] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-[#141416] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">Items ({cart.length})</h2>
            <div className="mt-4 space-y-3 border-b border-white/10 pb-4">
              {cart.map((item) => (
                <div key={item.cartItemId} className="flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#F5F3EE]">
                      {item.name} × {item.quantity}
                    </p>
                    <p className="text-[#8D8980]">{item.selectedColor.name}</p>
                  </div>
                  <span className="font-mono tabular-nums text-[#F5F3EE]">
                    ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 text-xs text-[#A39E93]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#F5F3EE]">
                  ₹{cartSubtotal.toLocaleString('en-IN')}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-mono tabular-nums text-[#F5F3EE]">
                  {shippingFee === 0 ? 'Complimentary' : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-base font-semibold text-[#F5F3EE]">
                <span>Payable Total</span>
                <span className="font-mono tabular-nums text-[#E5C56B]">
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {error && <p className="mt-4 text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF37] py-3 text-sm font-semibold text-[#0A0A0B] hover:bg-[#E5C56B] disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Confirming Order...' : `Confirm Order · ₹${total.toLocaleString('en-IN')}`}
            </button>
          </div>
        </div>
      </form>

      {qrZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setQrZoomOpen(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border border-[#D4AF37]/50 bg-[#141416] p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrZoomOpen(false)}
              aria-label="Close QR scanner preview"
              className="absolute top-3 right-3 rounded-lg p-1.5 text-[#A39E93] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
              Scan &amp; Pay · ₹{total.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-xs text-[#C7C2B8]">{MERCHANT_PAYEE_NAME}</p>
            <div className="mt-3 overflow-hidden rounded-2xl bg-white p-2">
              <img
                src={MERCHANT_QR_IMAGE}
                alt="Enlarged UPI QR Scanner"
                className="mx-auto max-h-[65vh] w-auto rounded-xl object-contain"
              />
            </div>
            <p className="mt-3 font-mono text-xs text-[#E5C56B]">
              {MERCHANT_UPI_NUMBER} · {MERCHANT_UPI_ID}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
