import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../utils/api';
import { formatUGX } from '../utils/marketplace';
import GoogleSignInButton from '../components/GoogleSignInButton';
import {
  LayoutDashboard,
  ShoppingBag,
  Wallet,
  Users as UsersIcon,
  Bell,
  Package,
  Plus,
  Edit2,
  Trash2,
  X,
  RefreshCw,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Search,
  ShieldCheck,
  TrendingUp,
  LogOut,
  ArrowLeft,
} from 'lucide-react';

interface AdminProduct {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  description?: string;
}

interface OrderItem {
  productId?: string;
  name: string;
  quantity: number;
  price: number;
}

interface AdminOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  region: string;
  deliveryMethod: 'pickup' | 'door';
  deliverySummary: string;
  paymentMethod: string;
  paymentStatus: 'paid' | 'unpaid';
  momoPhone?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  region: string;
  role: 'admin' | 'user';
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

interface OverviewStats {
  totalOrders: number;
  pendingOrders: number;
  workedOnOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  paidOrdersCount: number;
  unpaidOrdersCount: number;
  totalPaidRevenue: number;
  pendingRevenue: number;
  grossRevenue: number;
  totalDeliveryFees: number;
  totalUsers: number;
  totalProducts: number;
  unreadNotifications: number;
  revenueByPaymentMethod: {
    method: string;
    label: string;
    count: number;
    total: number;
    paidTotal: number;
  }[];
  ordersByRegion: {
    region: string;
    count: number;
    total: number;
  }[];
}

type AdminTab = 'overview' | 'orders' | 'financials' | 'users' | 'alerts' | 'products';

const ADMIN_WHATSAPP_NUMBER = '256765458906';

const PAYMENT_LABELS: Record<string, string> = {
  mtn_momo: 'MTN Mobile Money',
  airtel_money: 'Airtel Money',
  pay_on_delivery: 'Pay on Delivery',
  card: 'Visa / Mastercard',
};

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-[#150089]',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-[#158029]',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [usersList, setUsersList] = useState<AdminUser[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters & search
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'worked' | 'paid' | 'unpaid'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Live incoming order alert banner
  const [liveAlertOrder, setLiveAlertOrder] = useState<AdminOrder | null>(null);
  const previousOrderCountRef = useRef<number | null>(null);

  // Product modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);

  const authHeaders = useCallback(() => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const fetchAllData = useCallback(
    async (silent = false) => {
      if (!user || user.role !== 'admin') {
        setLoading(false);
        return;
      }
      if (!silent) setRefreshing(true);
      setErrorMsg(null);
      try {
        const headers = authHeaders();
        const [ovRes, ordRes, usrRes, notifRes, prodRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/admin/overview`, { headers }),
          fetch(`${API_BASE_URL}/api/orders`, { headers }),
          fetch(`${API_BASE_URL}/api/admin/users`, { headers }),
          fetch(`${API_BASE_URL}/api/notifications`, { headers }),
          fetch(`${API_BASE_URL}/api/products`),
        ]);

        if (!ovRes.ok) {
          throw new Error('Could not reach Admin API. Make sure your Coolify backend is running and you are logged in as Admin.');
        }

        const [ovData, ordData, usrData, notifData, prodData] = await Promise.all([
          ovRes.json(),
          ordRes.ok ? ordRes.json() : [],
          usrRes.ok ? usrRes.json() : [],
          notifRes.ok ? notifRes.json() : [],
          prodRes.ok ? prodRes.json() : [],
        ]);

        // Trigger live alert banner if a new order arrived since last poll
        if (
          previousOrderCountRef.current !== null &&
          Array.isArray(ordData) &&
          ordData.length > previousOrderCountRef.current
        ) {
          setLiveAlertOrder(ordData[0]);
        }
        if (Array.isArray(ordData)) {
          previousOrderCountRef.current = ordData.length;
        }

        setOverview(ovData);
        setOrders(Array.isArray(ordData) ? ordData : []);
        setUsersList(Array.isArray(usrData) ? usrData : []);
        setNotifications(Array.isArray(notifData) ? notifData : []);
        setProducts(Array.isArray(prodData) ? prodData : []);
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authHeaders, user]
  );

  useEffect(() => {
    fetchAllData();
    // Poll every 15 seconds for real-time incoming order alerts
    const interval = setInterval(() => fetchAllData(true), 15000);
    return () => clearInterval(interval);
  }, [fetchAllData]);

  const handleUpdateOrderStatus = async (orderId: string, status: AdminOrder['status']) => {
    await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    fetchAllData(true);
  };

  const handleTogglePaymentStatus = async (order: AdminOrder) => {
    const nextStatus = order.paymentStatus === 'paid' ? 'unpaid' : 'paid';
    await fetch(`${API_BASE_URL}/api/orders/${order._id}/payment`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ paymentStatus: nextStatus }),
    });
    fetchAllData(true);
  };

  const handleMarkNotificationRead = async (id: string) => {
    await fetch(`${API_BASE_URL}/api/notifications/${id}/read`, {
      method: 'PUT',
      headers: authHeaders(),
    });
    fetchAllData(true);
  };

  const handleMarkAllRead = async () => {
    await fetch(`${API_BASE_URL}/api/notifications/read-all`, {
      method: 'PUT',
      headers: authHeaders(),
    });
    fetchAllData(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    await fetch(`${API_BASE_URL}/api/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    fetchAllData(true);
  };

  const buildOrderWhatsAppUrl = (order: AdminOrder) => {
    const text = [
      `🔔 HAPA ORDER ALERT (${order.orderNumber})`,
      `Customer: ${order.customerName} (${order.phone})`,
      `Delivery Point: ${order.deliverySummary}`,
      `Payment: ${PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod} (${order.paymentStatus.toUpperCase()})`,
      `Order Status: ${order.status.toUpperCase()}`,
      `Total: ${formatUGX(order.total)}`,
    ].join('\n');
    return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  // Dedicated full-screen Admin Login Form (no storefront header) — locked to Google account faridzimula602@gmail.com
  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.role === 'admin' &&
    (user?.email || '').toLowerCase() === 'faridzimula602@gmail.com';

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#150089] via-[#1c04a8] to-[#0d0054] flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border border-white/10">
          <div className="text-center mb-7">
            <img
              src="/images/HAPA LOGO.png"
              alt="HAPA"
              className="brand-logo h-14 w-auto mx-auto mb-4 object-contain"
            />
            <span className="inline-flex items-center gap-1.5 bg-[#150089]/10 text-[#150089] text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#20ce41]" />
              Admin Operations Portal
            </span>
            <h1 className="text-2xl font-extrabold text-gray-900 mt-3">Admin Sign In</h1>
            <p className="text-xs text-gray-500 mt-1">
              Sign in with the authorized Google Admin account (
              <strong className="text-gray-700">faridzimula602@gmail.com</strong>) to manage
              orders, financials, users, and alerts.
            </p>
          </div>

          {user && !isAuthorizedAdmin && (
            <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
              <p className="font-bold">Signed in as {user.email}</p>
              <p className="mt-0.5">
                This account does not have Admin privileges. Sign out and continue with{' '}
                <strong>faridzimula602@gmail.com</strong> via Google.
              </p>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setAdminAuthError(null);
                }}
                className="mt-2.5 inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-md text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out &amp; Switch Account
              </button>
            </div>
          )}

          {adminAuthError && (
            <div className="mb-5 p-3.5 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs rounded-r-md">
              {adminAuthError}
            </div>
          )}

          <div className="py-2">
            <GoogleSignInButton
              text="signin_with"
              onSuccess={() => setAdminAuthError(null)}
              onError={(msg) => setAdminAuthError(msg)}
            />
          </div>

          <div className="mt-7 pt-5 border-t border-gray-100 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#150089] hover:text-[#20ce41] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to HAPA Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'pending' && o.status !== 'pending') return false;
    if (orderFilter === 'worked' && !['confirmed', 'shipped', 'delivered'].includes(o.status))
      return false;
    if (orderFilter === 'paid' && o.paymentStatus !== 'paid') return false;
    if (orderFilter === 'unpaid' && o.paymentStatus !== 'unpaid') return false;
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.deliverySummary.toLowerCase().includes(q) ||
        o.region.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredUsers = usersList.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q) ||
      (u.region || '').toLowerCase().includes(q)
    );
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: { id: AdminTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: overview?.pendingOrders || 0 },
    { id: 'financials', label: 'Financials', icon: Wallet },
    { id: 'users', label: 'Users', icon: UsersIcon, badge: overview?.totalUsers || 0 },
    { id: 'alerts', label: 'Order Alerts', icon: Bell, badge: unreadCount },
    { id: 'products', label: 'Products', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-[#f1f1f2]">
      {/* Live New-Order Alert Toast Banner */}
      {liveAlertOrder && (
        <div className="bg-[#20ce41] text-white px-4 py-3 shadow-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 animate-bounce shrink-0" />
              <span>
                NEW ORDER ALERT: <strong>{liveAlertOrder.orderNumber}</strong> from{' '}
                <strong>{liveAlertOrder.customerName}</strong> ({formatUGX(liveAlertOrder.total)}) —{' '}
                {liveAlertOrder.deliverySummary}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={buildOrderWhatsAppUrl(liveAlertOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#150089] hover:bg-[#0f0066] text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp +256 765 458 906
              </a>
              <button
                onClick={() => {
                  setActiveTab('orders');
                  setLiveAlertOrder(null);
                }}
                className="bg-white text-[#150089] text-xs font-bold px-3 py-1.5 rounded"
              >
                View Order
              </button>
              <button
                onClick={() => setLiveAlertOrder(null)}
                className="p-1 hover:bg-white/20 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 flex flex-col lg:flex-row gap-5">
        {/* Left Operations Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sticky top-28">
            <div className="pb-4 mb-4 border-b border-gray-100">
              <h1 className="text-lg font-extrabold text-[#150089]">HAPA OPERATIONS</h1>
              <p className="text-xs text-gray-500 mt-0.5">Business Monitoring &amp; Control</p>
              <p className="text-[11px] text-[#158029] font-semibold mt-2 flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5" />
                Alerts: +256 765 458 906
              </p>
            </div>

            <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                      active
                        ? 'bg-[#150089] text-white shadow-sm'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${active ? 'text-[#20ce41]' : 'text-gray-400'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          active ? 'bg-[#20ce41] text-white' : 'bg-[#150089]/10 text-[#150089]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => fetchAllData(false)}
              disabled={refreshing}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:border-[#20ce41] hover:text-[#150089] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh Live Data'}</span>
            </button>

            <div className="mt-3 pt-3 border-t border-gray-100 flex flex-col gap-1.5">
              <Link
                to="/"
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-xs font-bold text-[#150089]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>View Storefront</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Operations Content */}
        <div className="flex-1 min-w-0 space-y-5">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {errorMsg}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-sm text-gray-500">
              Loading Hapa Business Operations...
            </div>
          ) : (
            <>
              {/* ===================== TAB 1: OVERVIEW ===================== */}
              {activeTab === 'overview' && (
                <div className="space-y-5">
                  {/* Top 4 Executive KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 border-l-4 border-l-[#20ce41]">
                      <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                        <span>Total Paid So Far</span>
                        <Wallet className="w-4 h-4 text-[#20ce41]" />
                      </div>
                      <p className="text-2xl font-extrabold text-gray-900 mt-2">
                        {formatUGX(overview?.totalPaidRevenue || 0)}
                      </p>
                      <p className="text-xs text-[#158029] font-semibold mt-1">
                        {overview?.paidOrdersCount || 0} paid orders collected
                      </p>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 border-l-4 border-l-[#150089]">
                      <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                        <span>Orders Worked On</span>
                        <CheckCircle2 className="w-4 h-4 text-[#150089]" />
                      </div>
                      <p className="text-2xl font-extrabold text-gray-900 mt-2">
                        {overview?.workedOnOrders || 0}{' '}
                        <span className="text-sm font-semibold text-gray-400">
                          / {overview?.totalOrders || 0}
                        </span>
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        <strong className="text-amber-600">{overview?.pendingOrders || 0}</strong>{' '}
                        pending · <strong>{overview?.deliveredOrders || 0}</strong> delivered
                      </p>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 border-l-4 border-l-[#20ce41]">
                      <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                        <span>Registered Users</span>
                        <UsersIcon className="w-4 h-4 text-[#20ce41]" />
                      </div>
                      <p className="text-2xl font-extrabold text-gray-900 mt-2">
                        {overview?.totalUsers || 0}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Active accounts on Hapa</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 border-l-4 border-l-amber-500">
                      <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase">
                        <span>Unpaid / COD Pending</span>
                        <Clock className="w-4 h-4 text-amber-500" />
                      </div>
                      <p className="text-2xl font-extrabold text-gray-900 mt-2">
                        {formatUGX(overview?.pendingRevenue || 0)}
                      </p>
                      <p className="text-xs text-amber-700 font-semibold mt-1">
                        {overview?.unpaidOrdersCount || 0} orders awaiting payment
                      </p>
                    </div>
                  </div>

                  {/* Recent Orders + Delivery Points Breakdown */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    <div className="xl:col-span-8 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-sm font-extrabold uppercase text-[#150089]">
                          Latest Incoming Orders
                        </h2>
                        <button
                          onClick={() => setActiveTab('orders')}
                          className="text-xs font-bold text-[#20ce41] hover:underline uppercase"
                        >
                          Manage All →
                        </button>
                      </div>
                      {orders.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-500">
                          No orders placed yet. Orders from Checkout will appear here instantly.
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-100">
                          {orders.slice(0, 6).map((o) => (
                            <div
                              key={o._id}
                              className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-extrabold text-[#150089]">
                                    {o.orderNumber}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                                      o.paymentStatus === 'paid'
                                        ? 'bg-green-100 text-[#158029]'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {o.paymentStatus}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                                      STATUS_BADGE[o.status] || 'bg-gray-100 text-gray-700'
                                    }`}
                                  >
                                    {o.status}
                                  </span>
                                </div>
                                <p className="font-semibold text-gray-800 mt-1">
                                  {o.customerName} · {o.phone}
                                </p>
                                <p className="text-gray-500 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3.5 h-3.5 text-[#20ce41] shrink-0" />
                                  <span className="truncate">{o.deliverySummary}</span>
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-sm font-extrabold text-gray-900">
                                  {formatUGX(o.total)}
                                </p>
                                <p className="text-[11px] text-gray-400">
                                  {new Date(o.createdAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="xl:col-span-4 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-gray-100">
                        <h2 className="text-sm font-extrabold uppercase text-[#150089]">
                          Delivery Regions
                        </h2>
                      </div>
                      <div className="p-4 space-y-3">
                        {overview?.ordersByRegion && overview.ordersByRegion.length > 0 ? (
                          overview.ordersByRegion.map((r) => (
                            <div
                              key={r.region}
                              className="flex items-center justify-between text-xs border-b border-gray-50 pb-2 last:border-0"
                            >
                              <div>
                                <p className="font-bold text-gray-800">{r.region}</p>
                                <p className="text-gray-400">{r.count} orders</p>
                              </div>
                              <span className="font-extrabold text-[#150089]">
                                {formatUGX(r.total)}
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-gray-500 text-center py-6">
                            Delivery region stats will appear once orders arrive.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ===================== TAB 2: ORDERS ===================== */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#150089]">
                        Orders &amp; Delivery Operations
                      </h2>
                      <p className="text-xs text-gray-500">
                        {overview?.workedOnOrders || 0} worked on · {overview?.pendingOrders || 0}{' '}
                        pending · {overview?.paidOrdersCount || 0} paid
                      </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search order #, name, delivery..."
                        className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:border-[#150089]"
                      />
                    </div>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'all', label: `All (${orders.length})` },
                      { id: 'pending', label: `Pending (${overview?.pendingOrders || 0})` },
                      { id: 'worked', label: `Worked On (${overview?.workedOnOrders || 0})` },
                      { id: 'paid', label: `Paid (${overview?.paidOrdersCount || 0})` },
                      { id: 'unpaid', label: `Unpaid (${overview?.unpaidOrdersCount || 0})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setOrderFilter(f.id as any)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                          orderFilter === f.id
                            ? 'bg-[#150089] text-white'
                            : 'bg-white border border-gray-200 text-gray-700 hover:border-[#20ce41]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Orders List */}
                  {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-sm text-gray-500">
                      No matching orders found.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredOrders.map((order) => (
                        <div
                          key={order._id}
                          className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-gray-100">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-base font-extrabold text-[#150089]">
                                  {order.orderNumber}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                                    order.paymentStatus === 'paid'
                                      ? 'bg-green-100 text-[#158029]'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {order.paymentStatus === 'paid' ? 'PAID' : 'UNPAID'}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                                    STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-700'
                                  }`}
                                >
                                  {order.status}
                                </span>
                              </div>
                              <p className="text-xs text-gray-400 mt-1">
                                Placed on {new Date(order.createdAt).toLocaleString()}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-lg font-extrabold text-gray-900">
                                {formatUGX(order.total)}
                              </p>
                              <p className="text-xs text-gray-500">
                                {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
                              </p>
                            </div>
                          </div>

                          {/* Customer & Delivery Point Info */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-gray-50 p-3 rounded-md">
                            <div className="space-y-1">
                              <p className="font-bold uppercase text-gray-400 text-[10px]">
                                Customer Details
                              </p>
                              <p className="font-bold text-gray-900">{order.customerName}</p>
                              <p className="text-gray-600 flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-[#20ce41]" /> {order.phone}
                              </p>
                              <p className="text-gray-600 flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-[#150089]" /> {order.email}
                              </p>
                            </div>

                            <div className="space-y-1">
                              <p className="font-bold uppercase text-gray-400 text-[10px]">
                                Delivery Point ({order.region})
                              </p>
                              <p className="font-semibold text-gray-800 flex items-start gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#20ce41] shrink-0 mt-0.5" />
                                <span>{order.deliverySummary}</span>
                              </p>
                              <p className="text-gray-500">
                                Delivery Fee:{' '}
                                <strong>
                                  {order.deliveryFee === 0 ? 'FREE' : formatUGX(order.deliveryFee)}
                                </strong>
                              </p>
                            </div>
                          </div>

                          {/* Ordered Items */}
                          <div className="text-xs">
                            <p className="font-bold text-gray-500 uppercase text-[10px] mb-1.5">
                              Items ({order.items.length})
                            </p>
                            <div className="space-y-1">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-gray-700">
                                  <span>
                                    {item.name} <strong>× {item.quantity}</strong>
                                  </span>
                                  <span className="font-semibold">
                                    {formatUGX(item.price * item.quantity)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Action Controls */}
                          <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="text-xs font-bold text-gray-600">Status:</label>
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleUpdateOrderStatus(
                                    order._id,
                                    e.target.value as AdminOrder['status']
                                  )
                                }
                                className="border border-gray-300 rounded-md px-2.5 py-1.5 text-xs font-bold text-gray-800 bg-white focus:outline-none focus:border-[#150089]"
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed (Worked On)</option>
                                <option value="shipped">Shipped (Worked On)</option>
                                <option value="delivered">Delivered (Worked On)</option>
                                <option value="cancelled">Cancelled</option>
                              </select>

                              <button
                                type="button"
                                onClick={() => handleTogglePaymentStatus(order)}
                                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                                  order.paymentStatus === 'paid'
                                    ? 'bg-gray-100 text-gray-700 hover:bg-amber-100'
                                    : 'bg-[#20ce41] text-white hover:bg-[#1ab338]'
                                }`}
                              >
                                {order.paymentStatus === 'paid'
                                  ? 'Mark Unpaid'
                                  : 'Mark as Paid'}
                              </button>
                            </div>

                            <a
                              href={buildOrderWhatsAppUrl(order)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 bg-[#150089] hover:bg-[#20ce41] text-white text-xs font-bold px-3 py-1.5 rounded-md transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp Alert
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ===================== TAB 3: FINANCIALS ===================== */}
              {activeTab === 'financials' && (
                <div className="space-y-5">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="w-5 h-5 text-[#20ce41]" />
                      <h2 className="text-lg font-extrabold text-[#150089]">
                        Financial Overview (UGX)
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-green-50/70 border border-green-200 rounded-lg p-4">
                        <p className="text-xs font-bold text-gray-600 uppercase">
                          Total Paid So Far
                        </p>
                        <p className="text-2xl font-extrabold text-[#158029] mt-1">
                          {formatUGX(overview?.totalPaidRevenue || 0)}
                        </p>
                        <p className="text-[11px] text-gray-600 mt-1">
                          From {overview?.paidOrdersCount || 0} paid orders
                        </p>
                      </div>

                      <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4">
                        <p className="text-xs font-bold text-gray-600 uppercase">
                          Pending / COD Collection
                        </p>
                        <p className="text-2xl font-extrabold text-amber-700 mt-1">
                          {formatUGX(overview?.pendingRevenue || 0)}
                        </p>
                        <p className="text-[11px] text-gray-600 mt-1">
                          From {overview?.unpaidOrdersCount || 0} unpaid orders
                        </p>
                      </div>

                      <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-4">
                        <p className="text-xs font-bold text-gray-600 uppercase">
                          Gross Order Volume
                        </p>
                        <p className="text-2xl font-extrabold text-[#150089] mt-1">
                          {formatUGX(overview?.grossRevenue || 0)}
                        </p>
                        <p className="text-[11px] text-gray-600 mt-1">Excludes cancelled orders</p>
                      </div>

                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <p className="text-xs font-bold text-gray-600 uppercase">
                          Delivery Fees Total
                        </p>
                        <p className="text-2xl font-extrabold text-gray-900 mt-1">
                          {formatUGX(overview?.totalDeliveryFees || 0)}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-1">Nationwide door delivery</p>
                      </div>
                    </div>
                  </div>

                  {/* Breakdown by Payment Method */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
                    <h3 className="text-sm font-extrabold uppercase text-[#150089] mb-4">
                      Payments Breakdown by Method
                    </h3>
                    <div className="space-y-4">
                      {(overview?.revenueByPaymentMethod || []).map((pm) => {
                        const pct =
                          overview && overview.grossRevenue > 0
                            ? Math.round((pm.total / overview.grossRevenue) * 100)
                            : 0;
                        return (
                          <div key={pm.method}>
                            <div className="flex justify-between text-xs font-semibold mb-1">
                              <span className="text-gray-800">
                                {pm.label}{' '}
                                <span className="text-gray-400">({pm.count} orders)</span>
                              </span>
                              <span className="text-gray-900 font-extrabold">
                                Paid: {formatUGX(pm.paidTotal)} / Total: {formatUGX(pm.total)}
                              </span>
                            </div>
                            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#20ce41] rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Paid Transactions Table */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-gray-100">
                      <h3 className="text-sm font-extrabold uppercase text-[#150089]">
                        Paid Transactions Ledger
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 text-gray-500 uppercase">
                          <tr>
                            <th className="px-4 py-3">Order #</th>
                            <th className="px-4 py-3">Customer</th>
                            <th className="px-4 py-3">Method</th>
                            <th className="px-4 py-3">Delivery Point</th>
                            <th className="px-4 py-3 text-right">Amount Paid</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {orders.filter((o) => o.paymentStatus === 'paid').length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                                No paid transactions recorded yet.
                              </td>
                            </tr>
                          ) : (
                            orders
                              .filter((o) => o.paymentStatus === 'paid')
                              .map((o) => (
                                <tr key={o._id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 font-bold text-[#150089]">
                                    {o.orderNumber}
                                  </td>
                                  <td className="px-4 py-3">
                                    <p className="font-semibold text-gray-800">{o.customerName}</p>
                                    <p className="text-gray-400">{o.phone}</p>
                                  </td>
                                  <td className="px-4 py-3">
                                    {PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}
                                  </td>
                                  <td className="px-4 py-3 text-gray-600">{o.region}</td>
                                  <td className="px-4 py-3 text-right font-extrabold text-[#158029]">
                                    {formatUGX(o.total)}
                                  </td>
                                </tr>
                              ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ===================== TAB 4: USERS ===================== */}
              {activeTab === 'users' && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#150089]">
                        Registered Users ({usersList.length})
                      </h2>
                      <p className="text-xs text-gray-500">
                        Sign-up details and order history for all site users
                      </p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search name, email, phone..."
                        className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:border-[#150089]"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase">
                        <tr>
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Phone</th>
                          <th className="px-4 py-3">Region</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3 text-center">Orders</th>
                          <th className="px-4 py-3 text-right">Total Spent</th>
                          <th className="px-4 py-3">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                              No users found.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u) => (
                            <tr key={u._id} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <p className="font-bold text-gray-900">{u.name || '—'}</p>
                                <p className="text-gray-500">{u.email}</p>
                              </td>
                              <td className="px-4 py-3 text-gray-700">{u.phone || '—'}</td>
                              <td className="px-4 py-3 text-gray-700">{u.region || '—'}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                                    u.role === 'admin'
                                      ? 'bg-[#150089] text-white'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center font-bold">{u.orderCount}</td>
                              <td className="px-4 py-3 text-right font-bold text-[#158029]">
                                {formatUGX(u.totalSpent)}
                              </td>
                              <td className="px-4 py-3 text-gray-400">
                                {new Date(u.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ===================== TAB 5: ORDER ALERTS ===================== */}
              {activeTab === 'alerts' && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#150089]">
                        Order Alerts &amp; Notifications
                      </h2>
                      <p className="text-xs text-gray-500">
                        Auto-refreshes every 15s · WhatsApp alerts go to +256 765 458 906
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="bg-[#20ce41] hover:bg-[#1ab338] text-white text-xs font-bold px-3.5 py-2 rounded-md uppercase"
                      >
                        Mark All Read ({unreadCount})
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                      <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">No order alerts yet</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {notifications.map((notif) => (
                        <div
                          key={notif._id}
                          className={`p-4 sm:p-5 flex items-start justify-between gap-4 ${
                            !notif.read ? 'bg-green-50/60' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`p-2 rounded-lg shrink-0 ${
                                !notif.read
                                  ? 'bg-[#20ce41] text-white'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              <Bell className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="font-bold text-sm text-gray-900">{notif.title}</h4>
                              <p className="text-xs text-gray-600 mt-0.5">{notif.message}</p>
                              <p className="text-[11px] text-gray-400 mt-1">
                                {new Date(notif.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          {!notif.read && (
                            <button
                              onClick={() => handleMarkNotificationRead(notif._id)}
                              className="text-xs font-bold text-[#150089] hover:text-[#20ce41] shrink-0"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ===================== TAB 6: PRODUCTS ===================== */}
              {activeTab === 'products' && (
                <div className="space-y-4">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#150089]">
                        Inventory Products ({products.length})
                      </h2>
                      <p className="text-xs text-gray-500">
                        Add or manage database products across Electronics, Fashion &amp; Computing
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingProduct(null);
                        setIsModalOpen(true);
                      }}
                      className="bg-[#20ce41] hover:bg-[#1ab338] text-white px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 uppercase"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Product</span>
                    </button>
                  </div>

                  {products.length === 0 ? (
                    <div className="bg-white rounded-lg border border-gray-200 p-10 text-center text-sm text-gray-500">
                      No custom products saved in SQLite yet. Click &ldquo;Add New Product&rdquo; to
                      create one.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {products.map((product) => (
                        <div
                          key={product._id}
                          className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-col"
                        >
                          <div className="h-40 rounded-md overflow-hidden mb-3 bg-gray-50 flex items-center justify-center">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-contain p-2"
                            />
                          </div>
                          <span className="text-[10px] font-bold uppercase text-[#150089]">
                            {product.category}
                          </span>
                          <h3 className="font-bold text-sm text-gray-900 line-clamp-2 mt-0.5">
                            {product.name}
                          </h3>
                          <div className="flex justify-between items-center my-3">
                            <span className="text-[#158029] font-extrabold text-base">
                              {formatUGX(product.price)}
                            </span>
                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                              {product.stock} in stock
                            </span>
                          </div>
                          <div className="mt-auto flex gap-2">
                            <button
                              onClick={() => {
                                setEditingProduct(product);
                                setIsModalOpen(true);
                              }}
                              className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-gray-100 text-gray-700 rounded-md text-xs font-bold hover:bg-gray-200"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              className="flex-1 flex justify-center items-center gap-1.5 py-2 bg-red-50 text-red-600 rounded-md text-xs font-bold hover:bg-red-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-extrabold text-[#150089]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const data = Object.fromEntries(formData.entries());
                const url = editingProduct
                  ? `${API_BASE_URL}/api/products/${editingProduct._id}`
                  : `${API_BASE_URL}/api/products`;

                await fetch(url, {
                  method: editingProduct ? 'PUT' : 'POST',
                  headers: authHeaders(),
                  body: JSON.stringify({
                    ...data,
                    price: parseFloat(data.price as string),
                    stock: parseInt(data.stock as string, 10),
                  }),
                });

                setIsModalOpen(false);
                fetchAllData(true);
              }}
            >
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Product Name</label>
                <input
                  name="name"
                  defaultValue={editingProduct?.name}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:border-[#150089] outline-none"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Price (UGX)</label>
                  <input
                    name="price"
                    type="number"
                    step="500"
                    defaultValue={editingProduct?.price}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:border-[#150089] outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Stock</label>
                  <input
                    name="stock"
                    type="number"
                    defaultValue={editingProduct?.stock ?? 10}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:border-[#150089] outline-none"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Image URL</label>
                <input
                  name="image"
                  defaultValue={editingProduct?.image}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:border-[#150089] outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                <select
                  name="category"
                  defaultValue={editingProduct?.category || 'Electronics'}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:border-[#150089] outline-none bg-white"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Computing">Computing</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-[#20ce41] hover:bg-[#1ab338] text-white py-3 rounded-lg font-bold text-sm uppercase transition-colors"
              >
                {editingProduct ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
