import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import axios from 'axios';
import StatusBadge from '../components/StatusBadge';
import { Search, Filter, RefreshCw, Eye } from 'lucide-react';

const Violations = () => {
    const [violations, setViolations] = useState([]);
    const [filteredViolations, setFilteredViolations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const fetchViolations = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/violations');
            // Sort by timestamp descending (newest first)
            const sorted = res.data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            setViolations(sorted);
            setFilteredViolations(sorted);
        } catch (error) {
            console.error("Failed to fetch violations", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchViolations();
    }, []);

    useEffect(() => {
        let result = violations;

        // Filter by status
        if (statusFilter !== 'ALL') {
            result = result.filter(v => v.status === statusFilter);
        }

        // Filter by search term (Vehicle Number)
        if (searchTerm) {
            result = result.filter(v =>
                v.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredViolations(result);
    }, [violations, statusFilter, searchTerm]);

    return (
        <Layout>
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Traffic Violations</h1>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage and review detected traffic violations</p>
                    </div>
                    <button
                        onClick={fetchViolations}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors self-start md:self-auto"
                    >
                        <RefreshCw size={18} />
                        <span>Refresh</span>
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search vehicle number..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center space-x-2">
                        <Filter className="text-gray-400" size={20} />
                        <select
                            className="bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-gray-900 dark:text-white px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                            <option value="CHALLAN_GENERATED">Challan Generated</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
                                <tr>
                                    <th className="px-6 py-3 font-medium text-sm">Vehicle No.</th>
                                    <th className="px-6 py-3 font-medium text-sm">Violation Type</th>
                                    <th className="px-6 py-3 font-medium text-sm">Date & Time</th>
                                    <th className="px-6 py-3 font-medium text-sm">Confidence</th>
                                    <th className="px-6 py-3 font-medium text-sm">Status</th>
                                    <th className="px-6 py-3 font-medium text-sm text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                            Loading data...
                                        </td>
                                    </tr>
                                ) : filteredViolations.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                            No violations found matching filters.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredViolations.map((v) => (
                                        <tr key={v.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                {v.vehicleNumber}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                                {v.type}
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                                                {new Date(v.timestamp).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600 dark:text-gray-300 text-sm">
                                                {(v.confidenceScore * 100).toFixed(1)}%
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={v.status} />
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="text-blue-500 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors">
                                                    <Eye size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination (Placeholder) */}
                    <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                        <span>Showing {filteredViolations.length} records</span>
                        <div className="flex space-x-2">
                            <button className="px-3 py-1 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-50" disabled>Previous</button>
                            <button className="px-3 py-1 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-50" disabled>Next</button>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Violations;
