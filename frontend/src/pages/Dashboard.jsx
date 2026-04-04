import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Shield, Activity, RefreshCw, Search,
    AlertTriangle, CheckCircle, Clock, ExternalLink,
    ChevronRight, Terminal, Server, Download, MessageSquare, Globe, Cpu, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Dashboard = () => {
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(false);
    const [target, setTarget] = useState('');
    const [activeScan, setActiveScan] = useState(null);
    const [showSecBot, setShowSecBot] = useState(false);
    const [botMessage, setBotMessage] = useState("Hello Admin! I am SecBot. Analyze any asset to get security advice.");
    const [breachProb, setBreachProb] = useState(0);
    const [mobileTab, setMobileTab] = useState('scan'); // 'scan', 'intel', 'logs'
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [complianceScore, setComplianceScore] = useState({ pci: 0, iso: 0, hipaa: 0 });
    const [leaks, setLeaks] = useState([]);

    const darkWebData = [
        { type: 'Credential Leak', source: 'Pastebin/Dumps', date: '2 days ago', severity: 'High' },
        { type: 'Port Exposure', source: 'Shodan API', date: 'Today', severity: 'Medium' },
        { type: 'Brand Mention', source: 'Tor Forum', date: '1 week ago', severity: 'Low' }
    ];

    const exploitDb = {
        'ftp': { kit: 'Metasploit/VSFTPD-v2.3.4', severity: 'Critical', cve: 'CVE-2011-2523' },
        'telnet': { kit: 'Mirai-Botnet/Standard', severity: 'Critical', cve: 'CVE-2017-17215' },
        'http': { kit: 'Apache-Killer/Slowloris', severity: 'Medium', cve: 'CVE-2011-3192' },
        'mysql': { kit: 'Hydra/BruteForce-Engine', severity: 'High', cve: 'CVE-2012-2122' },
        'ssh': { kit: 'LibSSH-Authentication-Bypass', severity: 'High', cve: 'CVE-2018-10933' }
    };

    const newsFeed = [
        "🚨 MASSIVE DATA LEAK: 400M records exposed in new cloud misconfiguration.",
        "🔥 ZERO-DAY ALERT: New vulnerability found in Apache HTTP server versions 2.4.",
        "⚠️ RANSOMWARE STRIKE: Major healthcare provider hit by LockBit group.",
        "🛡️ SECURITY UPDATE: Microsoft patches 14 critical kernel vulnerabilities."
    ];

    const generateBotAdvice = (scan) => {
        if (!scan) return;
        setLoading(true);
        setTimeout(() => {
            if (scan.overallRisk === 'Critical' || scan.overallRisk === 'High') {
                setBotMessage(`AI THREAT DETECTION: Analysis complete for ${scan.target}. Breach Probability is ${breachProb}%. Detected signature matches ${scan.results[0]?.service} exploits. Recommended action: Firewall segmentation immediately.`);
            } else {
                setBotMessage(`AI AUDIT COMPLETE: ${scan.target} posture is optimal. No active exploitable vectors found outside baseline. Continuous monitoring active.`);
            }
            setLoading(false);
            setShowSecBot(true);
        }, 1500);
    };

    useEffect(() => {
        if (activeScan) {
            let prob = 0;
            activeScan.results.forEach(r => {
                if (r.riskLevel === 'Critical') prob += 35;
                else if (r.riskLevel === 'High') prob += 20;
                else if (r.riskLevel === 'Medium') prob += 10;
            });
            setBreachProb(Math.min(99, prob));

            // Calculate Compliance (Simulated based on risk)
            const base = prob > 50 ? 30 : 70;
            setComplianceScore({
                pci: Math.max(0, base - (prob * 0.5)),
                iso: Math.max(0, base + 10 - (prob * 0.4)),
                hipaa: Math.max(0, base - 5 - (prob * 0.6))
            });

            // Simulate Leak detection
            setLeaks(prob > 20 ? darkWebData.slice(0, Math.floor(prob / 20)) : []);

            // Auto-trigger bot logic when viewing a report
            generateBotAdvice(activeScan);
            // Switch to intel tab on mobile when clicking a scan
            setMobileTab('intel');
        }
    }, [activeScan]);

    const handleExplainCVE = () => {
        if (!activeScan) return;
        setBotMessage("SEARCHING NVD... Vulnerabilities found in this version include potential buffer overflows and clear-text interceptions. CVE-2023 specifics suggest a patch is available in the latest release.");
    };

    const handlePatchGuide = () => {
        if (!activeScan) return;
        setBotMessage("PATCH STRATEGY: 1. Isolate the asset. 2. Use 'sudo apt-get upgrade' for the specific service package. 3. Regenerate SSH keys if Telnet was used. 4. Verify with a re-scan.");
    };

    useEffect(() => {
        fetchScans();
        const interval = setInterval(fetchScans, 10000); // Polling for updates
        return () => clearInterval(interval);
    }, []);

    const fetchScans = async () => {
        try {
            // Using local port 5000 as configured in backend .env
            const apiUrl = window.location.hostname === 'localhost' 
                ? 'http://localhost:5000/api/scans' 
                : 'https://final-year-21zo.onrender.com/api/scans';

            const res = await axios.get(apiUrl, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setScans(res.data.data);
        } catch (err) {
            console.error('Failed to fetch scans');
        }
    };

    const handleStartScan = async (e) => {
        e.preventDefault();
        if (!target) return;
        setLoading(true);
        try {
            // Using local port 5000 as configured in backend .env
            const apiUrl = window.location.hostname === 'localhost' 
                ? 'http://localhost:5000/api/scans' 
                : 'https://final-year-21zo.onrender.com/api/scans';

            await axios.post(apiUrl, { target }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTarget('');
            fetchScans();
        } catch (err) {
            alert('Failed to start scan');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    const getRiskColor = (risk) => {
        switch (risk) {
            case 'Critical': return 'text-purple-500 bg-purple-500/10 border-purple-500/20';
            case 'High': return 'text-red-500 bg-red-500/10 border-red-500/20';
            case 'Medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
            default: return 'text-green-500 bg-green-500/10 border-green-500/20';
        }
    };

    const downloadReport = (scan) => {
        try {
            console.log('Generating Security Report PDF for:', scan.target);
            const doc = new jsPDF();

            // Header
            doc.setFontSize(22);
            doc.setTextColor(6, 182, 212); // Cyan color
            doc.text("CyberVigil - Vulnerability Report", 14, 22);

            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text(`Report ID: ${scan._id}`, 14, 30);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);
            doc.text(`Target Asset: ${scan.target}`, 14, 40);
            doc.text(`Security Posture: ${scan.overallRisk}`, 14, 45);

            // Scan Details Table
            const tableData = scan.results.map(r => [
                r.port,
                r.service,
                r.protocol,
                r.riskLevel,
                r.version || 'N/A'
            ]);

            autoTable(doc, {
                startY: 55,
                head: [['Port', 'Service', 'Protocol', 'Risk Level', 'Version']],
                body: tableData,
                theme: 'grid',
                headStyles: { fillColor: [6, 182, 212] },
                alternateRowStyles: { fillColor: [240, 240, 240] }
            });

            // Recommendations
            const finalY = (doc).lastAutoTable.finalY || 80;
            doc.setFontSize(14);
            doc.setTextColor(0);
            doc.text("Intelligence Recommendations:", 14, finalY + 15);

            doc.setFontSize(10);
            doc.setTextColor(80);
            const recText = scan.overallRisk === 'Low'
                ? "The asset display a resilient security posture. Continue regular monitoring."
                : "URGENT: Exposed services detected. Close unencrypted ports (FTP/Telnet/HTTP) and restrict access to internal infrastructure.";

            const splitText = doc.splitTextToSize(recText, 180);
            doc.text(splitText, 14, finalY + 25);

            // Footer
            doc.setFontSize(8);
            doc.text("CyberVigil Enterprises - Confidential Security Audit", 14, 285);

            // SAFE FILENAME: Only alphanumeric characters to prevent browser download issues
            const safeName = scan.target.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const fileName = `Security_Report_${safeName}.pdf`;

            doc.save(fileName);
            console.log('PDF saved successfully as:', fileName);
        } catch (error) {
            console.error('PDF Generation Error:', error);
            alert('Error generating PDF. Please check the console for details.');
        }
    };

    const calculateSecurityScore = (scan) => {
        if (!scan || !scan.results || scan.results.length === 0) return 100;
        let penalty = 0;
        scan.results.forEach(r => {
            if (r.riskLevel === 'Critical') penalty += 30;
            else if (r.riskLevel === 'High') penalty += 15;
            else if (r.riskLevel === 'Medium') penalty += 5;
        });
        return Math.max(0, 100 - penalty);
    };

    const getFixCommand = (service, port) => {
        const s = service ? service.toLowerCase() : '';
        if (s.includes('ftp') || port === '21') return `sudo ufw deny 21/tcp # Block FTP`;
        if (s.includes('telnet') || port === '23') return `sudo systemctl stop telnet # Stop Telnet`;
        if (s.includes('http') || port === '80') return `sudo ufw allow 443/tcp && sudo ufw deny 80/tcp # Force HTTPS`;
        if (s.includes('mysql') || port === '3306') return `mysql -u root -e "UPDATE mysql.user SET Host='localhost' WHERE User='root';" # Restrict SQL`;
        return `sudo iptables -A INPUT -p tcp --dport ${port} -j DROP # Filter Port`;
    };

    return (
        <div className="min-h-screen text-white selection:bg-cyan-500/30 overflow-x-hidden">
            {/* Dynamic Background Mesh */}
            <div className="bg-mesh" />

            <div className="max-w-[1500px] mx-auto p-4 md:p-10 relative z-10">
                {/* Header Section */}
                <header className="flex flex-col md:flex-row justify-between items-center mb-6 md:mb-12 gap-4 md:gap-6 bg-white/[0.02] backdrop-blur-md border border-white/[0.05] p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-2xl">
                    <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 text-center sm:text-left">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl md:rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                            <div className="relative bg-[#030303] p-2 md:p-4 rounded-xl md:rounded-2xl border border-white/10 ring-1 ring-white/10 shadow-2xl">
                                <Shield className="text-cyan-400 w-6 h-6 md:w-10 md:h-10 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-4xl font-black tracking-tight bg-gradient-to-r from-white via-white to-gray-500 bg-clip-text text-transparent">
                                CYBER<span className="text-cyan-400">VIGIL</span>
                            </h1>
                            <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                                <span className="flex h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                                <p className="text-gray-400 text-xs md:text-sm font-medium tracking-wide uppercase">
                                    Operator: <span className="text-gray-200 font-bold">{user.name}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto mt-2 md:mt-0">
                        <div className="hidden xl:flex flex-col items-end mr-4">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">System Status</p>
                            <p className="text-xs font-bold text-cyan-400">All Nodes Secure</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full md:w-auto group relative px-4 md:px-8 py-2.5 md:py-3 bg-red-500/5 hover:bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl md:rounded-2xl transition-all duration-300 font-black text-[10px] md:text-xs uppercase tracking-widest overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2">
                                Terminate Session
                                <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                            </span>
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-24 md:pb-0">
                    {/* Left Panel: Controls & Metrics */}
                    <div className={`lg:col-span-4 space-y-8 ${mobileTab === 'scan' ? 'block' : 'hidden lg:block'}`}>
                        {/* Scan Control Card */}
                        <div className="glass-card p-4 md:p-8 rounded-2xl md:rounded-[2.5rem] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-cyan-500/5 blur-[50px] -mr-10 -mt-10" />

                            <h2 className="text-base md:text-xl font-black mb-4 md:mb-6 flex items-center gap-2 md:gap-3 text-white uppercase tracking-tight">
                                <div className="p-2 bg-cyan-500/10 rounded-lg shrink-0">
                                    <Search className="w-4 h-4 md:w-5 md:h-5 text-cyan-400" />
                                </div>
                                Initial Assessment
                            </h2>

                            <form onSubmit={handleStartScan} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-2">Target Identifier</label>
                                    <input
                                        type="text"
                                        placeholder="IP Address or Domain..."
                                        value={target}
                                        onChange={(e) => setTarget(e.target.value)}
                                        className="w-full bg-black/40 border border-white/5 rounded-xl md:rounded-2xl px-4 md:px-5 py-3 md:py-4 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/40 transition-all placeholder:text-gray-700 font-medium"
                                    />
                                </div>

                                <button
                                    disabled={loading || !target}
                                    className="w-full group relative overflow-hidden bg-white text-black font-black py-3 md:py-4 rounded-xl md:rounded-2xl transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] active:scale-[0.98] disabled:opacity-30 disabled:grayscale"
                                >
                                    <div className="relative z-10 flex items-center justify-center gap-3">
                                        {loading ? (
                                            <RefreshCw className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                <Activity className="w-5 h-5" />
                                                <span>Execute Deep Scan</span>
                                            </>
                                        )}
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
                                </button>
                            </form>
                        </div>

                        {/* Visual Metrics */}
                        <div className="grid grid-cols-2 gap-3 md:gap-6">
                            <div className="glass-card p-3 md:p-6 rounded-2xl md:rounded-[2rem] flex flex-col items-center justify-center relative overflow-hidden group/metric">
                                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover/metric:opacity-100 transition-opacity duration-500" />
                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4 relative z-10">Posture Index</p>
                                <div className="relative w-24 h-24 flex items-center justify-center z-10">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="48" cy="48" r="42" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/[0.03]" />
                                        <motion.circle
                                            initial={{ strokeDasharray: "0, 264" }}
                                            animate={{ strokeDasharray: `${(scans.length > 0 ? calculateSecurityScore(scans[0]) : 100) * 2.64}, 264` }}
                                            cx="48" cy="48" r="42" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray="0, 264"
                                            className="text-cyan-500 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                                            transition={{ duration: 1.5, ease: "easeOut" }}
                                        />
                                    </svg>
                                    <span className="absolute text-2xl font-black tracking-tighter">
                                        {scans.length > 0 ? calculateSecurityScore(scans[0]) : '100'}
                                    </span>
                                </div>
                            </div>

                            <div className="glass-card p-3 md:p-6 rounded-2xl md:rounded-[2rem] flex flex-col justify-between relative overflow-hidden group/metric">
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover/metric:opacity-100 transition-opacity duration-500" />
                                <div>
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Monitored Assets</p>
                                    <div className="flex items-baseline gap-2">
                                        <p className="text-4xl font-black">{[...new Set(scans.map(s => s.target))].length}</p>
                                        <div className="bg-green-500/10 text-green-500 text-[8px] px-1.5 py-0.5 rounded-full font-black">+2</div>
                                    </div>
                                </div>
                                <div className="flex -space-x-2 mt-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="w-6 h-6 rounded-full border-2 border-[#030303] bg-gray-800 flex items-center justify-center">
                                            <Server className="w-3 h-3 text-gray-400" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Risk Terrain View */}
                        <div className="glass-card p-5 md:p-8 rounded-3xl md:rounded-[2.5rem] relative overflow-hidden">
                            <h3 className="text-[10px] md:text-xs font-black text-gray-400 uppercase tracking-[0.25em] mb-6 md:mb-8 flex items-center gap-2">
                                <Zap className="w-4 h-4 text-purple-400" />
                                Threat Landscape
                            </h3>
                            <div className="space-y-6">
                                {['Critical', 'High', 'Medium', 'Low'].map(level => {
                                    const count = scans.filter(s => s.overallRisk === level).length;
                                    const total = scans.length || 1;
                                    const percent = (count / total) * 100;
                                    const colors = {
                                        Critical: 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]',
                                        High: 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]',
                                        Medium: 'bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]',
                                        Low: 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]'
                                    };
                                    return (
                                        <div key={level} className="group/bar">
                                            <div className="flex justify-between items-end mb-2.5">
                                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest group-hover/bar:text-gray-300 transition-colors">{level}</span>
                                                <span className="text-xs font-black text-white">{count}</span>
                                            </div>
                                            <div className="h-1.5 bg-white/[0.03] rounded-full overflow-hidden border border-white/[0.02]">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${percent}%` }}
                                                    transition={{ duration: 1, delay: 0.2 }}
                                                    className={`h-full ${colors[level]} rounded-full transition-all duration-500`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Data Analysis & Repository */}
                    <div className={`lg:col-span-8 space-y-8 ${mobileTab !== 'scan' ? 'block' : 'hidden lg:block'}`}>
                        {activeScan ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                className="glass-card rounded-[3rem] overflow-hidden"
                            >
                                <div className="p-8 border-b border-white/[0.05] flex justify-between items-center bg-white/[0.01]">
                                    <div className="flex items-center gap-5">
                                        <button
                                            onClick={() => { setActiveScan(null); setMobileTab('logs'); }}
                                            className="p-3 hover:bg-white/5 rounded-2xl transition-all border border-transparent hover:border-white/10 active:scale-95"
                                        >
                                            <ChevronRight className="w-5 h-5 rotate-180 text-gray-400" />
                                        </button>
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h2 className="text-2xl font-black tracking-tight">{activeScan.target}</h2>
                                                <span className="bg-cyan-500/10 text-cyan-400 text-[10px] px-2 py-0.5 rounded-full font-black border border-cyan-500/20 uppercase tracking-widest">Live Node</span>
                                            </div>
                                            <p className="text-[10px] text-gray-500 font-mono mt-1 opacity-70">DATA_REF: {activeScan._id}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => downloadReport(activeScan)}
                                            className="flex items-center gap-3 px-6 py-3 bg-white/[0.03] hover:bg-white/[0.08] text-white border border-white/10 rounded-2xl transition-all text-xs font-black uppercase tracking-widest active:scale-95"
                                        >
                                            <Download className="w-4 h-4 text-cyan-400" />
                                            Export Dossier
                                        </button>
                                        <div className={`px-6 py-3 rounded-2xl border-2 text-xs font-black uppercase tracking-widest shadow-xl ${getRiskColor(activeScan.overallRisk)}`}>
                                            {activeScan.overallRisk} Priority
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 space-y-10">
                                    {/* Intelligence Overview */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="p-6 rounded-3xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/[0.03] relative group overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                                                <Cpu className="w-12 h-12 text-cyan-400" />
                                            </div>
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Breach Analysis</p>
                                            <div className="flex items-baseline gap-1">
                                                <span className={`text-4xl font-black ${breachProb > 60 ? 'text-red-500 text-glow-red' : 'text-cyan-400 text-glow-cyan'}`}>{breachProb}</span>
                                                <span className="text-sm font-bold text-gray-600">%</span>
                                            </div>
                                            <div className="mt-4 h-1.5 w-full bg-white/[0.03] rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${breachProb}%` }}
                                                    className={`h-full ${breachProb > 60 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.5)]'}`}
                                                />
                                            </div>
                                        </div>

                                        <div className="p-6 rounded-3xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/[0.03]">
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">Attack Surface</p>
                                            <p className="text-4xl font-black text-white">{activeScan.results?.length} <span className="text-xs text-gray-500 font-bold">Vectors</span></p>
                                            <div className="flex flex-wrap gap-2 mt-4">
                                                {activeScan.results?.slice(0, 4).map((r, i) => (
                                                    <span key={i} className="text-[9px] font-bold bg-white/5 px-2 py-0.5 rounded border border-white/5 font-mono">{r.port}</span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-6 rounded-3xl bg-cyan-500/[0.02] border border-cyan-500/10 flex flex-col justify-between group">
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                                                    <p className="text-[10px] font-black text-cyan-400/70 uppercase tracking-widest font-mono">AI_REC_ENGINE</p>
                                                </div>
                                                <p className="text-xs text-gray-400 font-medium leading-relaxed italic">
                                                    "{breachProb > 40 ? 'Critical threat detected. Isolation required.' : 'No major exploits identified in current baseline.'}"
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => generateBotAdvice(activeScan)}
                                                className="mt-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/10 rounded-xl text-[10px] font-black text-cyan-400 transition-all uppercase tracking-widest group-hover:scale-105 active:scale-95"
                                            >
                                                Neural Analysis
                                            </button>
                                        </div>
                                    </div>

                                    {/* Vector Details */}
                                    <div>
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                                <div className="p-1.5 bg-red-500/10 rounded-lg">
                                                    <AlertTriangle className="w-4 h-4 text-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                                                </div>
                                                Identified Security Flaws
                                            </h3>
                                            <p className="text-[10px] text-gray-600 font-mono">TOTAL_ITEMS: {activeScan.results?.length}</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {activeScan.results?.map((res, idx) => {
                                                const exploit = exploitDb[res.service.toLowerCase()] || { kit: 'Manual-Exploit', severity: res.riskLevel, cve: 'N/A' };
                                                return (
                                                    <motion.div
                                                        key={idx}
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: idx * 0.1 }}
                                                        className="flex items-center gap-5 bg-white/[0.02] p-5 rounded-[2rem] border border-white/[0.05] group/item hover:border-cyan-500/30 transition-all duration-300"
                                                    >
                                                        <div className="w-14 h-14 bg-black/40 rounded-2xl flex items-center justify-center font-mono font-black text-cyan-400 text-lg border border-white/5 shadow-inner group-hover/item:scale-110 transition-transform">
                                                            {res.port}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-3">
                                                                <h4 className="font-black text-white uppercase text-xs truncate tracking-wider">{res.service}</h4>
                                                                <span className="text-[8px] px-2 py-0.5 bg-black/40 text-gray-500 rounded-full font-black border border-white/5 uppercase tracking-tighter shrink-0">{exploit.cve}</span>
                                                            </div>
                                                            <p className="text-[9px] text-gray-600 mt-1.5 uppercase font-bold tracking-widest truncate">Kit: <span className="text-gray-400">{exploit.kit}</span></p>
                                                        </div>
                                                        <div className={`px-4 py-2 rounded-xl border-2 text-[10px] font-black uppercase tracking-tighter shrink-0 shadow-lg ${getRiskColor(res.riskLevel)}`}>
                                                            {res.riskLevel}
                                                        </div>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Mitigation Commands */}
                                    <div className="space-y-6">
                                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
                                            <div className="p-1.5 bg-purple-500/10 rounded-lg">
                                                <Terminal className="w-4 h-4 text-purple-400" />
                                            </div>
                                            Proactive Remediation
                                        </h3>
                                        <div className="space-y-4">
                                            {activeScan.results?.filter(r => r.riskLevel !== 'Low').map((res, idx) => (
                                                <div key={idx} className="bg-black/60 p-5 rounded-[1.5rem] border border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 group/code">
                                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                                                        <p className="text-xs font-black text-gray-300 uppercase tracking-widest">{res.service}</p>
                                                    </div>
                                                    <div className="flex-1 w-full bg-[#030303] px-5 py-4 rounded-xl border border-white/5 font-mono text-xs text-green-400 flex justify-between items-center group-hover/code:border-cyan-500/30 transition-all overflow-x-auto whitespace-nowrap">
                                                        <code>{getFixCommand(res.service, res.port)}</code>
                                                        <button
                                                            onClick={() => navigator.clipboard.writeText(getFixCommand(res.service, res.port))}
                                                            className="ml-4 flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-[9px] font-black text-white uppercase tracking-widest transition-all"
                                                        >
                                                            Copy
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Raw Telemetry */}
                                    <div className="bg-black/80 rounded-[2rem] p-8 border border-white/[0.05] relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[80px] -mr-32 -mt-32" />
                                        <div className="flex items-center gap-3 mb-6 relative z-10">
                                            <Activity className="w-4 h-4 text-cyan-400" />
                                            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Raw System Telemetry</span>
                                        </div>
                                        <pre className="text-[11px] text-gray-500 font-mono leading-relaxed overflow-x-auto relative z-10 scrollbar-hide">
                                            {activeScan.rawOutput}
                                        </pre>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="space-y-6">
                                {/* Global Threat Ticker */}
                                <div className={`glass-card rounded-2xl p-5 overflow-hidden relative border-l-4 border-l-cyan-500 ${mobileTab === 'intel' ? 'block' : 'hidden lg:block'}`}>
                                    <div className="flex items-center gap-4 absolute left-0 z-10 bg-[#030303]/80 backdrop-blur-md px-6 h-full border-r border-white/5">
                                        <Globe className="w-4 h-4 text-cyan-400 animate-spin-slow" />
                                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap">Global Intel Feed</span>
                                    </div>
                                    <div className="flex gap-16 animate-marquee whitespace-nowrap pl-[200px] items-center">
                                        {newsFeed.map((news, i) => (
                                            <div key={i} className="flex items-center gap-3">
                                                <div className="w-1 h-1 rounded-full bg-cyan-500/50" />
                                                <span className="text-xs text-gray-400 font-medium tracking-wide">{news}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {mobileTab === 'intel' && !activeScan && (
                                    <div className="lg:hidden flex flex-col items-center justify-center p-12 glass-card rounded-[2.5rem] border border-white/5 border-dashed">
                                        <Activity className="w-12 h-12 text-gray-600 mb-4 opacity-50" />
                                        <h3 className="text-lg font-black text-white mb-2 uppercase tracking-wide">Select a Target</h3>
                                        <p className="text-xs text-center text-gray-500">Go to Logs and select a registered system scan to view deep intelligence telemetry here.</p>
                                        <button onClick={() => setMobileTab('logs')} className="mt-6 px-6 py-3 bg-white/[0.05] hover:bg-white/[0.1] rounded-2xl border border-white/10 text-xs font-black uppercase tracking-widest transition-all">
                                            Open Assessment Logs
                                        </button>
                                    </div>
                                )}

                                {/* Historical Data Repository */}
                                <div className={`glass-card rounded-[2.5rem] overflow-hidden ${mobileTab === 'logs' ? 'block' : 'hidden lg:block'}`}>
                                    <div className="p-8 border-b border-white/[0.05] flex justify-between items-center bg-white/[0.01]">
                                        <div>
                                            <h2 className="text-xl font-black uppercase tracking-tight">System Assessment Logs</h2>
                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Archived Security Audits</p>
                                        </div>
                                        <div className="flex gap-3">
                                            {['Critical', 'High', 'Medium', 'Low'].map(l => (
                                                <div key={l} className={`w-3 h-3 rounded-full border ${l === 'Critical' ? 'bg-purple-500/20 border-purple-500/40' : l === 'High' ? 'bg-red-500/20 border-red-500/40' : l === 'Medium' ? 'bg-orange-500/20 border-orange-500/40' : 'bg-green-500/20 border-green-500/40'}`} />
                                            ))}
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="text-[10px] font-black text-gray-500 uppercase tracking-widest bg-white/[0.01]">
                                                    <th className="px-8 py-5">Target Identifier</th>
                                                    <th className="px-8 py-5">Posture Level</th>
                                                    <th className="px-8 py-5">Process Status</th>
                                                    <th className="px-8 py-5 text-right">Access</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/[0.03]">
                                                {scans.map((scan) => (
                                                    <tr
                                                        key={scan._id}
                                                        className="group hover:bg-white/[0.03] transition-all cursor-pointer"
                                                        onClick={() => setActiveScan(scan)}
                                                    >
                                                        <td className="px-8 py-6">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-10 h-10 bg-black/40 rounded-xl flex items-center justify-center border border-white/5 group-hover:border-cyan-500/30 transition-all">
                                                                    <Server className="w-5 h-5 text-cyan-400/70" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-black text-gray-200 group-hover:text-white transition-colors">{scan.target}</p>
                                                                    <p className="text-[10px] text-gray-600 font-mono mt-0.5">{new Date(scan.createdAt).toLocaleDateString()} // {new Date(scan.createdAt).toLocaleTimeString()}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <div className={`inline-flex px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest shadow-lg ${getRiskColor(scan.overallRisk)}`}>
                                                                {scan.overallRisk}
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            {scan.status === 'in-progress' ? (
                                                                <span className="flex items-center gap-3 text-xs text-cyan-400 font-black uppercase tracking-widest">
                                                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                                                    Processing
                                                                </span>
                                                            ) : scan.status === 'completed' ? (
                                                                <span className="flex items-center gap-3 text-xs text-green-500 font-black uppercase tracking-widest">
                                                                    <CheckCircle className="w-4 h-4" />
                                                                    Successful
                                                                </span>
                                                            ) : (
                                                                <span className="flex items-center gap-3 text-xs text-red-500 font-black uppercase tracking-widest">
                                                                    <AlertTriangle className="w-4 h-4" />
                                                                    Interrupted
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-8 py-6 text-right">
                                                            <div className="inline-flex p-2.5 bg-white/[0.03] rounded-xl group-hover:bg-cyan-500/20 group-hover:text-cyan-400 transition-all">
                                                                <ChevronRight className="w-5 h-5" />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {scans.length === 0 && (
                                                    <tr>
                                                        <td colSpan="4" className="px-8 py-20 text-center">
                                                            <div className="flex flex-col items-center gap-4 opacity-20">
                                                                <Search className="w-12 h-12" />
                                                                <p className="text-xs font-black uppercase tracking-widest">No Encrypted Records Found</p>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* AI SecBot Intelligence Interface */}
            <AnimatePresence>
                {showSecBot && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 50, x: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 50, x: 20 }}
                        className="fixed bottom-0 md:bottom-10 right-0 md:right-10 w-full md:w-96 glass-card rounded-t-3xl md:rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden z-[100] border border-cyan-500/30"
                    >
                        <div className="bg-cyan-500/10 p-5 md:p-6 border-b border-white/5 flex justify-between items-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse" />
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-cyan-500/20 rounded-lg">
                                    <MessageSquare className="w-4 h-4 text-cyan-400" />
                                </div>
                                <span className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">Neural Intelligence</span>
                            </div>
                            <button
                                onClick={() => setShowSecBot(false)}
                                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-gray-500 hover:text-white"
                            >
                                ×
                            </button>
                        </div>
                        <div className="p-8">
                            <div className="flex gap-4 items-start mb-8">
                                <div className="relative shrink-0">
                                    <div className="absolute -inset-1 bg-cyan-400 rounded-full blur opacity-20 animate-pulse"></div>
                                    <div className="relative w-10 h-10 rounded-full bg-black border border-cyan-500/30 flex items-center justify-center">
                                        <Cpu className="w-5 h-5 text-cyan-400" />
                                    </div>
                                </div>
                                <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none border border-white/5">
                                    <p className="text-xs text-gray-300 leading-relaxed font-medium">{botMessage}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={handleExplainCVE}
                                    className="py-3 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/10 rounded-2xl text-[10px] font-black text-cyan-400 transition-all uppercase tracking-widest active:scale-95"
                                >
                                    Query NVD
                                </button>
                                <button
                                    onClick={handlePatchGuide}
                                    className="py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-[10px] font-black text-gray-400 transition-all uppercase tracking-widest active:scale-95"
                                >
                                    Ops Protocol
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tactical Switch for Intelligence */}
            {!showSecBot && (
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowSecBot(true)}
                    className="fixed bottom-24 right-5 md:bottom-10 md:right-10 w-14 h-14 md:w-16 md:h-16 bg-cyan-500 rounded-full shadow-[0_0_40px_rgba(6,182,212,0.4)] flex items-center justify-center z-50 group border-4 border-[#030303]"
                >
                    <div className="absolute -inset-2 bg-cyan-400 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <Cpu className="text-black w-5 h-5 md:w-6 md:h-6 relative z-10" />
                </motion.button>
            )}

            {/* Mobile Native App Navigation */}
            <div className="lg:hidden fixed bottom-0 left-0 w-full bg-[#030303]/95 backdrop-blur-2xl border-t border-white/5 flex justify-around items-center p-2 pb-3 md:pb-6 z-50">
                <button
                    onClick={() => { setMobileTab('scan'); setActiveScan(null); }}
                    className={`flex flex-col items-center gap-1 transition-colors p-1.5 ${mobileTab === 'scan' ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-400'}`}
                >
                    <Search className={`w-5 h-5 ${mobileTab === 'scan' ? 'drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]' : ''}`} />
                    <span className="text-[9px] font-black uppercase tracking-widest mt-1">Scan Target</span>
                </button>
                <button
                    onClick={() => setMobileTab('intel')}
                    className={`flex flex-col items-center gap-1 transition-colors p-1.5 ${mobileTab === 'intel' ? 'text-purple-400' : 'text-gray-500 hover:text-gray-400'}`}
                >
                    <Activity className={`w-5 h-5 ${mobileTab === 'intel' ? 'drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]' : ''}`} />
                    <span className="text-[9px] font-black uppercase tracking-widest mt-1">Intel Ticker</span>
                </button>
                <button
                    onClick={() => setMobileTab('logs')}
                    className={`flex flex-col items-center gap-1 transition-colors p-1.5 ${mobileTab === 'logs' ? 'text-green-500' : 'text-gray-500 hover:text-gray-400'}`}
                >
                    <Clock className={`w-5 h-5 ${mobileTab === 'logs' ? 'drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]' : ''}`} />
                    <span className="text-[9px] font-black uppercase tracking-widest mt-1">Audit Logs</span>
                </button>
            </div>
        </div>
    );
};

export default Dashboard;
