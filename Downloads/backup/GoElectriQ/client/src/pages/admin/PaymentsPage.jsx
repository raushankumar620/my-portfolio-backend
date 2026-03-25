import { useState, useEffect } from 'react';
import { Search, Download, Eye, AlertCircle, CheckCircle } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { getAllPayments } from '../../services/adminService';

const PaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('success'); // Changed to show only successful payments
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchPayments = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getAllPayments({ 
        page, 
        limit: 10, 
        status: statusFilter === 'all' ? undefined : statusFilter 
      });
      console.log('🔄 Fetching payments - Status:', statusFilter);
      console.log('✅ Payments response:', response);
      setPayments(response.data.payments || []);
      setPagination(response.data.pagination || {});
      setLastUpdated(new Date());
    } catch (error) {
      console.error('❌ Error fetching payments:', error);
      alert('Error loading payments: ' + error.message);
    }
    setLoading(false);
  };

  // Initial fetch and auto-refresh
  useEffect(() => {
    fetchPayments(pagination.page);
    
    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(() => {
        console.log('🔄 Auto-refreshing successful payments...');
        fetchPayments(pagination.page);
      }, 5000); // Refresh every 5 seconds for real-time updates
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [statusFilter, autoRefresh]);

  useEffect(() => {
    const filtered = payments.filter(
      (payment) =>
        (statusFilter === 'all' || payment.status === statusFilter) &&
        (payment.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.transactionId?.includes(searchTerm) ||
        payment.razorpayPaymentId?.includes(searchTerm))
    );
    setFilteredPayments(filtered);
  }, [searchTerm, payments, statusFilter]);

  const getStatusColor = (status) => {
    const colorMap = {
      pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
      success: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      failed: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      refunded: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
    };
    return colorMap[status] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle size={16} className="text-green-600 dark:text-green-400" />;
      case 'failed':
        return <AlertCircle size={16} className="text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const downloadCSV = () => {
    const headers = ['Transaction ID', 'User', 'Amount', 'Method', 'Status', 'Payment Type', 'Date'];
    const rows = payments.map((payment) => [
      payment.transactionId || payment.razorpayPaymentId || 'N/A',
      typeof payment.user === 'object' ? payment.user?.name : payment.user,
      payment.amount,
      payment.paymentMethod,
      payment.status,
      payment.paymentType,
      new Date(payment.createdAt).toLocaleDateString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payments.csv';
    a.click();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">✓ Successful Payments</h1>
              <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full text-sm font-bold">REAL-TIME</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-2">
              Total Successful Transactions: <span className="font-bold text-green-600">{pagination.total}</span>
              {lastUpdated && (
                <span className="ml-2 sm:ml-3 text-xs text-gray-500">
                  (Last updated: {lastUpdated.toLocaleTimeString()})
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition text-sm font-medium ${
                autoRefresh
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-gray-500 hover:bg-gray-600 text-white'
              }`}
              title={autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            >
              <span>{autoRefresh ? '● Live' : '○ Off'}</span>
            </button>
            <button
              onClick={downloadCSV}
              className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-lg transition text-sm font-medium"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sm:hidden">Export</span>
            </button>
          </div>
        </div>

        {/* Stats Cards - Success Focused */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/40 dark:to-green-900/20 rounded-lg p-4 sm:p-6 border-2 border-green-300 dark:border-green-700 shadow-lg">
            <p className="text-sm sm:text-base font-bold text-green-700 dark:text-green-300">✓ Successful Payments</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-700 dark:text-green-400 mt-2 sm:mt-3">
              {filteredPayments.filter(p => p.status === 'success').length}
            </p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 sm:p-6 border border-blue-200 dark:border-blue-700">
            <p className="text-sm sm:text-base text-blue-700 dark:text-blue-300 font-semibold">Total Revenue</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-700 dark:text-blue-400 mt-2 sm:mt-3">
              ₹{filteredPayments.filter(p => p.status === 'success').reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 sm:p-6 border border-purple-200 dark:border-purple-700">
            <p className="text-sm sm:text-base text-purple-700 dark:text-purple-300 font-semibold">Avg Transaction</p>
            <p className="text-2xl sm:text-3xl font-bold text-purple-700 dark:text-purple-400 mt-2 sm:mt-3">
              ₹{(filteredPayments.filter(p => p.status === 'success').length > 0 ? Math.round(filteredPayments.filter(p => p.status === 'success').reduce((sum, p) => sum + (p.amount || 0), 0) / filteredPayments.filter(p => p.status === 'success').length) : 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 space-y-4">
          <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-3 rounded">
            <p className="text-sm text-green-800 dark:text-green-200">
              <strong>✓ Viewing Real-Time Successful Payments Only</strong> - Showing {filteredPayments.filter(p => p.status === 'success').length} successful transaction(s) out of {filteredPayments.length} total displayed
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by name, email, transaction ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
            >
              <option value="success">✓ Successful Payments Only</option>
              <option value="all">All Payment Status</option>
              <option value="pending">⏳ Pending Payments</option>
              <option value="failed">❌ Failed Payments</option>
              <option value="refunded">↩️ Refunded Payments</option>
            </select>
          </div>
        </div>

        {/* Payments Table - Responsive */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 text-sm">Loading payments...</div>
          ) : filteredPayments.filter(p => statusFilter === 'all' || p.status === statusFilter).length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-gray-500 text-sm">No {statusFilter === 'all' ? '' : statusFilter} payments found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                  <tr>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Transaction ID
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      User
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Amount
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Method
                    </th>
                    <th className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Type
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Status
                    </th>
                    <th className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold text-gray-900 dark:text-white">
                      Date
                    </th>
                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-center font-semibold text-gray-900 dark:text-white">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                  {filteredPayments.filter(p => statusFilter === 'all' || p.status === statusFilter).map((payment) => {
                    const userName = typeof payment.user === 'object' ? payment.user?.name : payment.user;
                    const userEmail = typeof payment.user === 'object' ? payment.user?.email : 'N/A';
                    const transId = payment.transactionId || payment.razorpayPaymentId || 'N/A';
                    
                    return (
                    <tr
                      key={payment._id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                    >
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-900 dark:text-white font-medium text-xs">
                        <div className="truncate" title={transId}>{transId.substring(0, 10)}...</div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-600 dark:text-gray-400">
                        <div className="text-xs sm:text-sm">
                          <p className="font-medium text-gray-900 dark:text-white truncate">{userName || 'Unknown'}</p>
                          <p className="text-xs text-gray-500 truncate hidden sm:block">{userEmail}</p>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-900 dark:text-white font-semibold text-xs sm:text-sm">
                        ₹{payment.amount || 0}
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-gray-600 dark:text-gray-400">
                        <span className="inline-block px-1.5 sm:px-2 py-0.5 sm:py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-medium">
                          {payment.paymentMethod || 'N/A'}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-gray-600 dark:text-gray-400 text-xs">
                        {payment.paymentType || 'N/A'}
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3">
                        <div className="flex items-center gap-1">
                          {getStatusIcon(payment.status)}
                          <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-semibold ${getStatusColor(payment.status)}`}>
                            {payment.status}
                          </span>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell px-2 sm:px-4 py-2 sm:py-3 text-gray-600 dark:text-gray-400 text-xs">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-2 sm:px-4 py-2 sm:py-3 text-center">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          className="text-blue-500 hover:text-blue-700 transition"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Payment Detail Modal */}
        {selectedPayment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex-1">
                  Payment Details
                </h2>
                <div className="flex items-center gap-2">
                  {getStatusIcon(selectedPayment.status)}
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedPayment.status)}`}>
                    {selectedPayment.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-gray-700 dark:text-gray-300 text-sm">
                <p className="break-words">
                  <strong>Transaction ID:</strong>
                  <br className="sm:hidden" />
                  <span className="text-xs sm:text-sm">{selectedPayment.transactionId || selectedPayment.razorpayPaymentId || 'N/A'}</span>
                </p>
                <p>
                  <strong>Amount:</strong> ₹{selectedPayment.amount || 0}
                </p>
                <p>
                  <strong>Currency:</strong> {selectedPayment.currency || 'INR'}
                </p>
                <p>
                  <strong>Method:</strong> {selectedPayment.paymentMethod || 'N/A'}
                </p>
                <p>
                  <strong>Type:</strong> {selectedPayment.paymentType || 'N/A'}
                </p>
                <p>
                  <strong>User:</strong> {typeof selectedPayment.user === 'object' ? selectedPayment.user?.name : selectedPayment.user}
                </p>
                <p className="sm:col-span-2">
                  <strong>Email:</strong> {typeof selectedPayment.user === 'object' ? selectedPayment.user?.email : 'N/A'}
                </p>
                <p className="sm:col-span-2">
                  <strong>Phone:</strong> {typeof selectedPayment.user === 'object' ? selectedPayment.user?.phone : 'N/A'}
                </p>
                {selectedPayment.razorpayOrderId && (
                  <p className="sm:col-span-2 break-words">
                    <strong>Razorpay Order ID:</strong>
                    <br className="sm:hidden" />
                    <span className="text-xs sm:text-sm">{selectedPayment.razorpayOrderId}</span>
                  </p>
                )}
                {selectedPayment.razorpayPaymentId && (
                  <p className="sm:col-span-2 break-words">
                    <strong>Razorpay Payment ID:</strong>
                    <br className="sm:hidden" />
                    <span className="text-xs sm:text-sm">{selectedPayment.razorpayPaymentId}</span>
                  </p>
                )}
                <p className="sm:col-span-2">
                  <strong>Date & Time:</strong>
                  <br className="sm:hidden" />
                  {selectedPayment.createdAt ? new Date(selectedPayment.createdAt).toLocaleString() : 'N/A'}
                </p>
              </div>

              {selectedPayment.status === 'failed' && (
                <div className="p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg">
                  <p className="text-xs sm:text-sm text-red-700 dark:text-red-300">
                    <strong>⚠️ Payment Failed:</strong> This payment could not be processed. Please contact the user to retry or use a different payment method.
                  </p>
                </div>
              )}

              {selectedPayment.status === 'success' && (
                <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg">
                  <p className="text-xs sm:text-sm text-green-700 dark:text-green-300">
                    <strong>✓ Payment Successful:</strong> This payment has been completed successfully.
                  </p>
                </div>
              )}

              <button
                onClick={() => setSelectedPayment(null)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition text-sm"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Total: {filteredPayments.filter(p => statusFilter === 'all' || p.status === statusFilter).length} {statusFilter === 'all' ? 'payments' : `${statusFilter} payments`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              disabled={pagination.page === 1}
              onClick={() => fetchPayments(pagination.page - 1)}
              className="px-3 sm:px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Previous
            </button>
            <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              disabled={pagination.page === pagination.pages}
              onClick={() => fetchPayments(pagination.page + 1)}
              className="px-3 sm:px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 rounded-lg disabled:opacity-50 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default PaymentsPage;
