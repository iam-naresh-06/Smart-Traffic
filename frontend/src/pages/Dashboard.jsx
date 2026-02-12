import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import ViolationMap from '../components/ViolationMap';
import socketService from '../services/websocket';
import { ShieldAlert, Car, TrendingUp, Activity } from 'lucide-react';
import axios from 'axios';

const StatsCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center space-x-4 transition-colors duration-200 shadow-sm">
        <div className={`p-3 rounded-lg ${color} bg-opacity-10 dark:bg-opacity-20`}>
            <Icon className={`${color} text-opacity-100`} size={24} />
        </div>
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
        </div>
    </div>
);

const recentViolationsDummy = [
    // In case DB is empty initially
];

const Dashboard = () => {
    const [violations, setViolations] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        today: 0
    });

    useEffect(() => {
        // 1. Load initial data
        const fetchViolations = async () => {
            try {
                const res = await axios.get('/api/violations');
                setViolations(res.data);
                updateStats(res.data);
            } catch (error) {
                console.error("Failed to fetch violations", error);
            }
        };

        fetchViolations();

        // 2. Connect WebSocket
        socketService.connect(() => {
            console.log("Listening for violations...");
            socketService.subscribe('/topic/violations', (newViolation) => {
                setViolations(prev => {
                    const updated = [newViolation, ...prev];
                    updateStats(updated);
                    return updated;
                });
            });
        });

        return () => socketService.disconnect();
    }, []);

    const updateStats = (data) => {
        setStats({
            total: data.length,
            active: data.filter(v => v.status === 'PENDING').length,
            today: data.filter(v => {
                const vDate = new Date(v.timestamp);
                const today = new Date();
                return vDate.getDate() === today.getDate() &&
                    vDate.getMonth() === today.getMonth() &&
                    vDate.getFullYear() === today.getFullYear();
            }).length
        });
    };

    return (
        <Layout>
            <div className="space-y-6">
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatsCard
                        title="Total Violations"
                        value={stats.total}
                        icon={ShieldAlert}
                        color="text-red-500 bg-red-500"
                    />
                    <StatsCard
                        title="Active Cases"
                        value={stats.active}
                        icon={Activity}
                        color="text-yellow-500 bg-yellow-500"
                    />
                    <StatsCard
                        title="Today's Violations"
                        value={stats.today}
                        icon={TrendingUp}
                        color="text-blue-500 bg-blue-500"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
                    {/* Left: Map */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-xl font-bold flex items-center space-x-2">
                            <Car className="text-blue-400" />
                            <span>Live Traffic Map</span>
                        </h2>
                        <ViolationMap violations={violations} />
                    </div>

                    {/* Right: Live Feed */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col h-full overflow-hidden transition-colors duration-200 shadow-sm">
                        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 backdrop-blur">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
                                <span className="relative flex h-3 w-3 mr-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                                Live Feed
                            </h2>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            {violations.length === 0 ? (
                                <p className="text-center text-gray-500 py-10">No violations detected yet.</p>
                            ) : (
                                violations.map((v) => (
                                    <div key={v.id} className="bg-gray-50 dark:bg-gray-950 p-4 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 transition-colors flex space-x-4">
                                        <div className="h-16 w-16 bg-gray-200 dark:bg-gray-900 rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                                            {v.imageUrl ? (
                                                <img src={v.imageUrl} alt="Evidence" className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-gray-400 dark:text-gray-700">
                                                    <Car size={24} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h4 className="font-bold text-gray-900 dark:text-white truncate">{v.vehicleNumber}</h4>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    {new Date(v.timestamp).toLocaleTimeString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-red-500 dark:text-red-400 font-medium">{v.type}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
                                                Confidence: {(v.confidenceScore * 100).toFixed(1)}%
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
