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
            const res = await axios.get('http://localhost:5000/api/scans', {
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
            await axios.post('http://localhost:5000/api/scans', { target }, {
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
        <div className="min-h-screen bg-[#0a0a0c] text-white selection:bg-cyan-500/30">
            <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/20 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-7xl mx-auto p-4 md:p-8 relative z-10">
                {/* Header */}
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div className="flex items-center gap-4">
                        <div className="bg-cyan-500/10 p-3 rounded-2xl ring-1 ring-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
                            <Shield className="text-cyan-400 w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">SecOps Dashboard</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <p className="text-gray-500 text-sm font-medium">Active Session: {user.name}</p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-6 py-2.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-all text-sm font-bold backdrop-blur-md"
                    >
                        Terminal Logout
                    </button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Scan Trigger & Stats */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Start Scan Card */}
                        <div className="bg-[#121215]/80 backdrop-blur-xl border border-white/5 p-6 rounded-3xl shadow-2xl">
                            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Search className="w-5 h-5 text-cyan-400" />
                                Initiate Vulnerability Scan
                            </h2>
                            <form onSubmit={handleStartScan} className="space-y-4">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Enter IP or Domain (e.g. 1.1.1.1)"
                                        value={target}
                                        onChange={(e) => setTarget(e.target.value)}
                                        className="w-full bg-[#0a0a0c] border border-white/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500/40 transition-all placeholder:text-gray-600"
                                    />
                                </div>
                                <button
                                    disabled={loading || !target}
                                    className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
                                >
                                    {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
                                    Execute Automated Scan
                                </button>
                            </form>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-[#121215]/80 border border-white/5 p-4 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden group">
                                <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2 relative z-10">Posture Score</p>
                                <div className="relative w-16 h-16 flex items-center justify-center z-10">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/5" />
                                        <motion.circle
                                            initial={{ strokeDasharray: "0, 100" }}
                                            animate={{ strokeDasharray: `${scans.length > 0 ? calculateSecurityScore(scans[0]) : 100}, 100` }}
                                            cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray="0, 100" className="text-cyan-500"
                                        />
                                    </svg>
                                    <span className="absolute text-sm font-black">{scans.length > 0 ? calculateSecurityScore(scans[0]) : '--'}</span>
                                </div>
                            </div>
                            <div className="bg-[#121215]/80 border border-white/5 p-4 rounded-2xl flex flex-col justify-center">
                                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Assets</p>
                                <p className="text-2xl font-bold">{[...new Set(scans.map(s => s.target))].length}</p>
                            </div>
                        </div>

                        {/* Recent Alerts */}
                        <div className="bg-[#121215]/80 border border-white/5 p-6 rounded-3xl">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">Risk Distribution</h3>
                            <div className="space-y-3">
                                {['Critical', 'High', 'Medium', 'Low'].map(level => {
                                    const count = scans.filter(s => s.overallRisk === level).length;
                                    const total = scans.length || 1;
                                    const percent = (count / total) * 100;
                                    return (
                                        <div key={level}>
                                            <div className="flex justify-between text-xs font-bold mb-1.5">
                                                <span className="text-gray-500">{level}</span>
                                                <span>{count}</span>
                                            </div>
                                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${percent}%` }}
                                                    className={`h-full ${level === 'Critical' ? 'bg-purple-500' : level === 'High' ? 'bg-red-500' : level === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Scan History & Detailed Results */}
                    <div className="lg:col-span-8 space-y-6">
                        {activeScan ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-[#121215] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
                            >
                                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => setActiveScan(null)} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                                            <ChevronRight className="w-5 h-5 rotate-180" />
                                        </button>
                                        <div>
                                            <h2 className="text-xl font-bold">Report: {activeScan.target}</h2>
                                            <p className="text-xs text-gray-500 font-mono uppercase">{activeScan._id}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => downloadReport(activeScan)}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-lg hover:bg-cyan-500/20 transition-all text-xs font-bold mr-2"
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            Export PDF
                                        </button>
                                        <div className={`px-4 py-1.5 rounded-full border text-sm font-bold ${getRiskColor(activeScan.overallRisk)}`}>
                                            {activeScan.overallRisk} Risk
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6">
                                    {/* AI Intelligence Header */}
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 bg-cyan-500/10 rounded-2xl border border-cyan-500/20 flex items-center justify-center relative group overflow-hidden">
                                                <div className="absolute inset-0 bg-cyan-500/10 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
                                                <Cpu className="w-8 h-8 text-cyan-400" />
                                            </div>
                                            <div>
                                                <h2 className="text-xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent">AI Threat Intelligence Engine</h2>
                                                <p className="text-xs text-gray-500">Autonomous logic processing for host {activeScan.target}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 px-4 py-2 bg-black/40 border border-red-500/20 rounded-xl">
                                            <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                            <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Breach Probability: {breachProb}%</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                        <div className="bg-[#1a1a1e] p-5 rounded-2xl border border-white/5 relative group overflow-hidden">
                                            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-30 transition-opacity">
                                                <Zap className="w-8 h-8 text-cyan-400" />
                                            </div>
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Breach Score</p>
                                            <p className={`text-2xl font-black ${breachProb > 50 ? 'text-red-500' : 'text-cyan-400'}`}>{breachProb}%</p>
                                            <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${breachProb}%` }}
                                                    className={`h-full ${breachProb > 50 ? 'bg-red-500' : 'bg-cyan-400'}`}
                                                />
                                            </div>
                                        </div>
                                        <div className="bg-[#1a1a1e] p-5 rounded-2xl border border-white/5">
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Threat Surface</p>
                                            <p className="text-2xl font-black text-white">{activeScan.results?.length} Vectors</p>
                                            <p className="text-[10px] text-gray-500 mt-2 font-mono uppercase">Ports: {activeScan.results?.map(r => r.port).join(', ')}</p>
                                        </div>
                                        <div className="bg-cyan-500/5 p-5 rounded-2xl border border-cyan-500/10 flex flex-col justify-between">
                                            <p className="text-[10px] font-black text-cyan-500/50 uppercase tracking-widest mb-1">AI Recommendation</p>
                                            <p className="text-xs text-cyan-100 font-medium italic">"{breachProb > 40 ? 'Implement immediate network isolation for legacy services.' : 'Maintain standard patching cycle. System posture is resilient.'}"</p>
                                            <button
                                                onClick={() => generateBotAdvice(activeScan)}
                                                className="mt-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-500/20 rounded-lg text-[10px] font-black text-cyan-400 transition-all uppercase tracking-widest"
                                            >
                                                Deep Analysis
                                            </button>
                                        </div>
                                    </div>

                                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                        Detected Vector Exploits (CVE Mapping)
                                    </h3>
                                    <div className="space-y-3">
                                        {activeScan.results?.map((res, idx) => {
                                            const exploit = exploitDb[res.service.toLowerCase()] || { kit: 'Manual-Exploitation-Possible', severity: res.riskLevel, cve: 'N/A' };
                                            return (
                                                <div key={idx} className="flex items-center gap-4 bg-[#1a1a1e] p-4 rounded-2xl border border-white/5 group hover:border-cyan-500/20 transition-all">
                                                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center font-mono font-bold text-cyan-400 text-sm group-hover:bg-cyan-500/10 transition-all">
                                                        {res.port}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="font-bold text-white uppercase text-sm">{res.service}</h4>
                                                            <span className="text-[9px] px-1.5 bg-white/5 text-gray-400 rounded-sm font-mono border border-white/5 uppercase">Vector ID: {exploit.cve}</span>
                                                        </div>
                                                        <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">Potential Exploit Kit: <span className="text-cyan-500/70">{exploit.kit}</span></p>
                                                    </div>
                                                    <div className={`px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-tighter ${getRiskColor(res.riskLevel)}`}>
                                                        {res.riskLevel}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Intelligence Section: Recommendations based on findings */}
                                    <div className="mt-8">
                                        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">SOC Action Recommendations</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {activeScan.results?.some(r => r.riskLevel === 'Critical' || r.riskLevel === 'High') ? (
                                                <>
                                                    <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-2xl">
                                                        <p className="text-xs font-bold text-red-400 uppercase mb-1">Immediate Action</p>
                                                        <p className="text-sm text-gray-400 italic">"Detected legacy unencrypted services (FTP/Telnet). Recommendation: Disable these services immediately and use SFTP or SSH."</p>
                                                    </div>
                                                    <div className="bg-orange-500/5 border border-orange-500/10 p-4 rounded-2xl">
                                                        <p className="text-xs font-bold text-orange-400 uppercase mb-1">Network Policy</p>
                                                        <p className="text-sm text-gray-400 italic">"Internal ports (Database/RPC) are exposed to public. Recommendation: Implement firewall rules to restrict access to trusted IPs only."</p>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="col-span-2 bg-green-500/5 border border-green-500/10 p-4 rounded-2xl text-center">
                                                    <p className="text-sm text-green-400 font-medium tracking-wide">Surface area analysis looks clean. Maintain regular monitoring and patching cycles.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Uniqure Feature: Proactive Remediation */}
                                    <div className="mt-8">
                                        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Proactive Mitigation Commands</h3>
                                        <div className="space-y-3">
                                            {activeScan.results?.filter(r => r.riskLevel !== 'Low').map((res, idx) => (
                                                <div key={idx} className="bg-black/60 border border-white/5 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                                    <div>
                                                        <p className="text-xs font-bold text-cyan-500 uppercase">{res.service} Vulnerability</p>
                                                        <p className="text-xs text-gray-500 font-mono mt-1">Suggested Fix:</p>
                                                    </div>
                                                    <div className="flex-1 w-full md:w-auto">
                                                        <div className="bg-[#0a0a0c] px-4 py-2 rounded-lg border border-white/10 font-mono text-[10px] text-green-400 flex justify-between items-center group/code">
                                                            <code>{getFixCommand(res.service, res.port)}</code>
                                                            <button
                                                                onClick={() => navigator.clipboard.writeText(getFixCommand(res.service, res.port))}
                                                                className="opacity-0 group-hover/code:opacity-100 transition-opacity bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-[8px] text-white"
                                                            >
                                                                COPY
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {(!activeScan.results || activeScan.results.filter(r => r.riskLevel !== 'Low').length === 0) && (
                                                <div className="text-center py-6 bg-green-500/5 border border-green-500/10 rounded-2xl">
                                                    <p className="text-xs text-green-400 font-medium">No proactive blocks needed. System surface is minimized.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* UNIQUE: Dark Web Intelligence and Compliance */}
                                    <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Dark Web Monitor */}
                                        <div className="bg-[#1a1a1e] p-6 rounded-3xl border border-white/5 border-l-orange-500/50 border-l-4">
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest flex items-center gap-2">
                                                    <Globe className="w-4 h-4 text-orange-500" />
                                                    Dark Web Leak Monitor
                                                </h3>
                                                <span className="px-2 py-0.5 bg-orange-500/10 text-orange-500 text-[8px] font-black rounded uppercase">DEEP SCAN ACTIVE</span>
                                            </div>
                                            <div className="space-y-3">
                                                {leaks.length > 0 ? leaks.map((leak, idx) => (
                                                    <div key={idx} className="flex justify-between items-center bg-black/40 p-3 rounded-xl border border-white/5">
                                                        <div>
                                                            <p className="text-xs font-bold text-gray-300">{leak.type}</p>
                                                            <p className="text-[10px] text-gray-600 font-mono">{leak.source}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className={`text-[10px] font-black uppercase ${leak.severity === 'High' ? 'text-red-500' : 'text-yellow-500'}`}>{leak.severity}</p>
                                                            <p className="text-[8px] text-gray-700 uppercase mt-0.5">{leak.date}</p>
                                                        </div>
                                                    </div>
                                                )) : (
                                                    <div className="text-center py-4">
                                                        <Shield className="w-8 h-8 text-green-500/20 mx-auto mb-2" />
                                                        <p className="text-[10px] text-gray-600 italic">No credentials found on Dark Web forums for this host.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Compliance Audit */}
                                        <div className="bg-[#1a1a1e] p-6 rounded-3xl border border-white/5 border-l-cyan-500/50 border-l-4">
                                            <h3 className="text-sm font-bold text-gray-200 uppercase tracking-widest mb-6 flex items-center gap-2">
                                                <Activity className="w-4 h-4 text-cyan-500" />
                                                Compliance Readiness
                                            </h3>
                                            <div className="space-y-6">
                                                {[
                                                    { label: 'PCI-DSS (Payment Cards)', score: complianceScore.pci },
                                                    { label: 'ISO 27001 (Security Management)', score: complianceScore.iso },
                                                    { label: 'HIPAA (Healthcare Data)', score: complianceScore.hipaa }
                                                ].map((comp, idx) => (
                                                    <div key={idx}>
                                                        <div className="flex justify-between text-[10px] font-black mb-2 uppercase">
                                                            <span className="text-gray-500">{comp.label}</span>
                                                            <span className={comp.score > 70 ? 'text-green-500' : comp.score > 40 ? 'text-yellow-500' : 'text-red-500'}>
                                                                {Math.round(comp.score)}% Pass
                                                            </span>
                                                        </div>
                                                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${comp.score}%` }}
                                                                className={`h-full ${comp.score > 70 ? 'bg-green-500' : comp.score > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 bg-black/40 rounded-2xl p-6 border border-white/5">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Terminal className="w-4 h-4 text-cyan-500" />
                                            <span className="text-xs font-bold text-gray-500 uppercase">Raw Output Log</span>
                                        </div>
                                        <pre className="text-[10px] text-gray-400 font-mono leading-relaxed overflow-x-auto">
                                            {activeScan.rawOutput}
                                        </pre>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="space-y-6">
                                {/* Global Threat Ticker */}
                                <div className="bg-[#121215]/50 border border-white/5 rounded-2xl p-4 overflow-hidden relative">
                                    <div className="flex items-center gap-3 absolute left-4 z-10 bg-[#121215] pr-4">
                                        <Globe className="w-4 h-4 text-cyan-400 animate-pulse" />
                                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Global Threat Feed</span>
                                    </div>
                                    <div className="flex gap-12 animate-marquee whitespace-nowrap pl-[150px]">
                                        {newsFeed.map((news, i) => (
                                            <span key={i} className="text-xs text-gray-400 font-medium">{news}</span>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-[#121215]/80 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                                    <div className="p-6 border-b border-white/5 flex justify-between items-center">
                                        <h2 className="text-lg font-bold">Historical Assessments</h2>
                                        <div className="flex gap-2">
                                            <span className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/40" />
                                            <span className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/40" />
                                            <span className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/40" />
                                        </div>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead className="text-[10px] font-black text-gray-500 uppercase tracking-widest border-b border-white/5">
                                                <tr>
                                                    <th className="px-6 py-4">Target Asset</th>
                                                    <th className="px-6 py-4">Risk Level</th>
                                                    <th className="px-6 py-4">Status</th>
                                                    <th className="px-6 py-4 text-right">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/[0.02]">
                                                {scans.map((scan) => (
                                                    <tr key={scan._id} className="group hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => setActiveScan(scan)}>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 bg-cyan-500/10 rounded-lg flex items-center justify-center">
                                                                    <Search className="w-4 h-4 text-cyan-500" />
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-bold text-gray-200">{scan.target}</p>
                                                                    <p className="text-[10px] text-gray-600 font-mono">{new Date(scan.createdAt).toLocaleDateString()}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold border ${getRiskColor(scan.overallRisk)}`}>
                                                                {scan.overallRisk}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            {scan.status === 'in-progress' ? (
                                                                <span className="flex items-center gap-2 text-xs text-cyan-400 font-medium">
                                                                    <RefreshCw className="w-3 h-3 animate-spin" />
                                                                    Scanning...
                                                                </span>
                                                            ) : scan.status === 'completed' ? (
                                                                <span className="flex items-center gap-2 text-xs text-green-500 font-medium">
                                                                    <CheckCircle className="w-3 h-3" />
                                                                    Ready
                                                                </span>
                                                            ) : (
                                                                <span className="flex items-center gap-2 text-xs text-red-500 font-medium">
                                                                    <AlertTriangle className="w-3 h-3" />
                                                                    Failed
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <button className="p-2 hover:bg-cyan-500/10 rounded-lg transition-colors group-hover:text-cyan-400">
                                                                <ExternalLink className="w-4 h-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {scans.length === 0 && (
                                                    <tr>
                                                        <td colSpan="4" className="px-6 py-12 text-center text-gray-600">
                                                            No scan history found. Initiate a scan to see data here.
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

            {/* AI SecBot Floating Window */}
            <AnimatePresence>
                {showSecBot && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 50 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 50 }}
                        className="fixed bottom-8 right-8 w-80 bg-[#121215] border border-cyan-500/30 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.15)] overflow-hidden z-[100]"
                    >
                        <div className="bg-cyan-500/10 p-4 border-b border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <MessageSquare className="w-4 h-4 text-cyan-400" />
                                <span className="text-xs font-black uppercase tracking-tight">SecBot AI Assistant</span>
                            </div>
                            <button onClick={() => setShowSecBot(false)} className="text-gray-500 hover:text-white">×</button>
                        </div>
                        <div className="p-6">
                            <div className="flex gap-3 items-start mb-4">
                                <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0">
                                    <Cpu className="w-4 h-4 text-cyan-400" />
                                </div>
                                <div className="bg-white/5 p-3 rounded-2xl rounded-tl-none">
                                    <p className="text-xs text-gray-300 leading-relaxed">{botMessage}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleExplainCVE}
                                    className="flex-1 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-xl text-[10px] font-bold text-cyan-400 transition-all"
                                >
                                    Explain CVE
                                </button>
                                <button
                                    onClick={handlePatchGuide}
                                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-bold text-gray-400 transition-all"
                                >
                                    Patch Guide
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Bot Trigger Button (Hidden if bot is open) */}
            {!showSecBot && (
                <button
                    onClick={() => setShowSecBot(true)}
                    className="fixed bottom-8 right-8 w-14 h-14 bg-cyan-500 rounded-full shadow-[0_0_30px_rgba(6,182,212,0.5)] flex items-center justify-center hover:scale-110 transition-transform z-50 animate-bounce"
                >
                    <MessageSquare className="text-black w-6 h-6" />
                </button>
            )}
        </div>
    );
};

export default Dashboard;
