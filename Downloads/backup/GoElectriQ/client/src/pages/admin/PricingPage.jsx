import { useState, useEffect } from 'react';
import { Edit2, Check, X, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import AdminLayout from './AdminLayout';
import { useTheme } from '../../context/ThemeContext';
import { getCarRates, updateCarRate, updateAllCarRates } from '../../services/adminService';

const PricingPage = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Car rates
  const [carRates, setCarRates] = useState([
    { id: 'mini', name: 'Mini Car', baseRate: 10, maxPassengers: 4, description: 'Compact and economical' },
    { id: 'sedan', name: 'Sedan', baseRate: 14, maxPassengers: 4, description: 'Comfortable and spacious' },
    { id: 'suv', name: 'SUV', baseRate: 18, maxPassengers: 6, description: 'Premium and luxurious' },
  ]);

  const [editingId, setEditingId] = useState(null);
  const [editingData, setEditingData] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch rates on component mount
  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    try {
      setLoading(true);
      const response = await getCarRates();
      if (response.success && response.data) {
        setCarRates(response.data);
      }
    } catch (error) {
      console.error('Error fetching rates:', error);
      setErrorMessage('Failed to fetch rates');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rate) => {
    setEditingId(rate.id);
    setEditingData({ ...rate });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditingData({});
  };

  const handleSave = async (id) => {
    if (!editingData.baseRate || editingData.baseRate <= 0) {
      setErrorMessage('Please enter a valid rate');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    if (!editingData.maxPassengers || editingData.maxPassengers <= 0) {
      setErrorMessage('Please enter valid passengers count');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    const updatedRates = carRates.map((rate) =>
      rate.id === id ? { ...editingData } : rate
    );
    setCarRates(updatedRates);
    
    try {
      const response = await updateCarRate(id, editingData);
      if (response.success) {
        setSuccessMessage('Rate updated successfully!');
      } else {
        setErrorMessage('Failed to update rate');
      }
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrorMessage('Error updating rate');
      setTimeout(() => setErrorMessage(''), 3000);
      console.error(error);
    }
    
    setEditingId(null);
    setEditingData({});
  };

  const handleInputChange = (field, value) => {
    const isNumericField = field === 'baseRate' || field === 'maxPassengers';
    const parsedValue = isNumericField
      ? (value === '' ? '' : Number(value))
      : value;

    setEditingData((prev) => ({
      ...prev,
      [field]: parsedValue,
    }));
  };

  const handleRateAdjustment = async (percentage, direction, id = null) => {
    const updatedRates = carRates.map((rate) => {
      if (id && rate.id !== id) return rate;

      const multiplier = direction === 'increase' ? 1 + percentage / 100 : 1 - percentage / 100;
      const nextRate = Math.round(rate.baseRate * multiplier * 100) / 100;
      return { ...rate, baseRate: Math.max(nextRate, 0.01) };
    });

    setCarRates(updatedRates);

    const response = await updateAllCarRates(updatedRates);
    if (response.success) {
      setSuccessMessage(
        id
          ? `Rate ${direction === 'increase' ? 'increased' : 'decreased'} by ${percentage}%!`
          : `All rates ${direction === 'increase' ? 'increased' : 'decreased'} by ${percentage}%!`
      );
      setTimeout(() => setSuccessMessage(''), 3000);
      return;
    }

    setErrorMessage('Failed to update rates');
    setTimeout(() => setErrorMessage(''), 3000);
    fetchRates();
  };

  const getTotalRevenue = () => {
    return carRates.reduce((sum, rate) => sum + rate.baseRate, 0);
  };

  const getAverageRate = () => {
    if (!carRates.length) return 0;
    return getTotalRevenue() / carRates.length;
  };

  return (
    <AdminLayout>
      <div className={`min-h-screen p-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Pricing Management
            </h1>
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Manage and update car rates for different vehicle types
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
            </div>
          )}

          {!loading && (
            <>
              {/* Success/Error Messages */}
              {successMessage && (
                <div className="mb-6 p-4 rounded-lg bg-green-500/20 border border-green-500 text-green-600">
                  <p className="font-medium">{successMessage}</p>
                </div>
              )}
              {errorMessage && (
                <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500 text-red-600">
                  <p className="font-medium">{errorMessage}</p>
                </div>
              )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className={`p-6 rounded-lg shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Total Car Types
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {carRates.length}
                  </p>
                </div>
                <div className="bg-emerald-500/20 p-4 rounded-lg">
                  <DollarSign className="text-emerald-500 h-8 w-8" />
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-lg shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Average Rate
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    ₹{getAverageRate().toFixed(2)}/km
                  </p>
                </div>
                <div className="bg-blue-500/20 p-4 rounded-lg">
                  <TrendingUp className="text-blue-500 h-8 w-8" />
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-lg shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Total Rate Value
                  </p>
                  <p className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    ₹{getTotalRevenue().toFixed(2)}
                  </p>
                </div>
                <div className="bg-purple-500/20 p-4 rounded-lg">
                  <DollarSign className="text-purple-500 h-8 w-8" />
                </div>
              </div>
            </div>
          </div>

          {/* Rates Table/Cards */}
          <div className={`rounded-lg shadow-lg overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Vehicle Rates
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={isDark ? 'bg-gray-700' : 'bg-gray-50'}>
                  <tr>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                      Vehicle Type
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                      Base Rate
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                      Passengers
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                      Description
                    </th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {carRates.map((rate) => (
                    <tr
                      key={rate.id}
                      className={`border-t ${isDark ? 'border-gray-700 hover:bg-gray-700/50' : 'border-gray-200 hover:bg-gray-50'} transition-colors`}
                    >
                      <td className={`px-6 py-4 font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {editingId === rate.id ? (
                          <input
                            type="text"
                            value={editingData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            className={`px-3 py-2 rounded border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                          />
                        ) : (
                          rate.name
                        )}
                      </td>
                      <td className={`px-6 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {editingId === rate.id ? (
                          <input
                            type="number"
                            step="0.1"
                            value={Number.isFinite(editingData.baseRate) ? editingData.baseRate : ''}
                            onChange={(e) => handleInputChange('baseRate', e.target.value)}
                            className={`px-3 py-2 rounded border w-24 ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                          />
                        ) : (
                          <span className="font-semibold text-emerald-500">₹{rate.baseRate.toFixed(2)}/km</span>
                        )}
                      </td>
                      <td className={`px-6 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {editingId === rate.id ? (
                          <input
                            type="number"
                            value={Number.isFinite(editingData.maxPassengers) ? editingData.maxPassengers : ''}
                            onChange={(e) => handleInputChange('maxPassengers', e.target.value)}
                            className={`px-3 py-2 rounded border w-16 ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                          />
                        ) : (
                          `${rate.maxPassengers} seats`
                        )}
                      </td>
                      <td className={`px-6 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {editingId === rate.id ? (
                          <input
                            type="text"
                            value={editingData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            className={`px-3 py-2 rounded border w-48 ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'} focus:outline-none focus:ring-2 focus:ring-emerald-500`}
                          />
                        ) : (
                          rate.description
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {editingId === rate.id ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSave(rate.id)}
                              className="p-2 rounded bg-green-500 hover:bg-green-600 text-white transition-colors"
                              title="Save"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={handleCancel}
                              className={`p-2 rounded ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-300 hover:bg-gray-400'} text-white transition-colors`}
                              title="Cancel"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(rate)}
                              className="p-2 rounded bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRateAdjustment(10, 'increase', rate.id)}
                              className="p-2 rounded bg-emerald-500 hover:bg-emerald-600 text-white transition-colors"
                              title="Increase 10%"
                            >
                              <TrendingUp className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRateAdjustment(10, 'decrease', rate.id)}
                              className="p-2 rounded bg-orange-500 hover:bg-orange-600 text-white transition-colors"
                              title="Decrease 10%"
                            >
                              <TrendingDown className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`p-6 rounded-lg shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Mass Increase Rate
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => handleRateAdjustment(5, 'increase')}
                  className="w-full px-4 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium transition-colors"
                >
                  Increase All by 5%
                </button>
                <button
                  onClick={() => handleRateAdjustment(10, 'increase')}
                  className="w-full px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
                >
                  Increase All by 10%
                </button>
              </div>
            </div>

            <div className={`p-6 rounded-lg shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Mass Decrease Rate
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => handleRateAdjustment(5, 'decrease')}
                  className="w-full px-4 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium transition-colors"
                >
                  Decrease All by 5%
                </button>
                <button
                  onClick={() => handleRateAdjustment(10, 'decrease')}
                  className="w-full px-4 py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium transition-colors"
                >
                  Decrease All by 10%
                </button>
              </div>
            </div>
          </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default PricingPage;
