import React, { useState } from 'react';
import axios from 'axios';
import { Shield, Lock, Mail, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Using local port 5000 as configured in backend .env
            const apiUrl = window.location.hostname === 'localhost' 
                ? 'http://localhost:5000/api/auth/login' 
                : 'https://final-year-21zo.onrender.com/api/auth/login';

            const res = await axios.post(apiUrl, {
                email,
                password,
            });

            if (res.data.success) {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                window.location.href = '/dashboard';
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[100dvh] sm:min-h-screen flex items-center justify-center p-0 sm:p-6 selection:bg-cyan-500/30 overflow-hidden relative bg-[#030303] sm:bg-transparent">
            {/* Dynamic Background Mesh */}
            <div className="bg-mesh hidden sm:block" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full h-full sm:h-auto max-w-lg relative z-10 flex flex-col justify-center"
            >
                {/* Decorative Elements */}
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-purple-500/10 rounded-full blur-[100px] animate-pulse delay-700" />

                <div className="glass-card flex-1 sm:flex-none flex flex-col justify-center p-8 sm:p-12 rounded-none sm:rounded-[3rem] relative overflow-hidden group border-none sm:border-solid border-white/10 shadow-none sm:shadow-[0_32px_64px_-12px_rgba(0,0,0,0.6)] bg-transparent sm:bg-white/[0.02] backdrop-blur-none sm:backdrop-blur-md">
                    {/* Top Accent Line */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />

                    <div className="flex flex-col items-center mb-10 text-center">
                        <div className="relative mb-6">
                            <div className="absolute -inset-4 bg-cyan-500/20 rounded-full blur-xl animate-pulse" />
                            <div className="relative w-20 h-20 bg-[#030303] rounded-3xl flex items-center justify-center border border-white/10 ring-1 ring-white/10 shadow-2xl transition-transform duration-500 group-hover:rotate-6">
                                <Shield className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
                            </div>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase">
                            Access <span className="text-cyan-400">Terminal</span>
                        </h2>
                        <p className="text-gray-500 mt-3 text-[10px] md:text-xs font-black uppercase tracking-[0.2em] md:tracking-[0.3em] font-mono leading-relaxed">
                            // SecOps System Authorization
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-red-500/5 border border-red-500/20 text-red-400 p-4 rounded-2xl text-xs font-bold flex items-center gap-3"
                            >
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                {error}
                            </motion.div>
                        )}

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2 font-mono">Identity_Link</label>
                            <div className="relative group/input">
                                <div className="absolute inset-y-0 left-0 pl-4 md:pl-5 flex items-center pointer-events-none">
                                    <Mail className="h-4 w-4 text-gray-600 group-focus-within/input:text-cyan-400 transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 md:pl-12 pr-4 md:pr-6 py-3.5 md:py-4 bg-black/40 border border-white/5 rounded-xl md:rounded-2xl text-white placeholder:text-gray-700 focus:outline-none focus:border-cyan-500/40 focus:ring-4 focus:ring-cyan-500/5 transition-all font-medium text-sm"
                                    placeholder="admin@cybervigil.sys"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2 font-mono">Authentication_Key</label>
                            <div className="relative group/input">
                                <div className="absolute inset-y-0 left-0 pl-4 md:pl-5 flex items-center pointer-events-none">
                                    <Lock className="h-4 w-4 text-gray-600 group-focus-within/input:text-cyan-400 transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 md:pl-12 pr-4 md:pr-6 py-3.5 md:py-4 bg-black/40 border border-white/5 rounded-xl md:rounded-2xl text-white placeholder:text-gray-700 focus:outline-none focus:border-cyan-500/40 focus:ring-4 focus:ring-cyan-500/5 transition-all font-medium text-sm"
                                    placeholder="••••••••••••"
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full relative group/btn overflow-hidden rounded-xl md:rounded-[1.5rem] bg-white text-black font-black py-3.5 md:py-4 uppercase tracking-[0.2em] transition-all hover:shadow-[0_0_40px_rgba(255,255,255,0.2)] active:scale-[0.98] disabled:opacity-50"
                            >
                                <div className="relative z-10 flex items-center justify-center gap-3 text-xs">
                                    {loading ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            Initiate Protocol
                                            <Shield className="w-3.5 h-3.5" />
                                        </>
                                    )}
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover/btn:opacity-10 transition-opacity duration-500" />
                            </button>
                        </div>
                    </form>

                    <div className="mt-auto sm:mt-10 pt-8 border-t border-white/[0.03] text-center flex flex-col items-center">
                        <p className="text-[9px] text-gray-600 uppercase font-black tracking-[0.4em] animate-pulse sm:mb-0 mb-8">
                            Secure Handshake Required
                        </p>

                        {/* System Feedback (Mobile only - stacks at bottom of card) */}
                        <div className="sm:hidden flex flex-col items-center gap-3 opacity-60 pb-4">
                            <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                <span className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em] font-mono">Node_Status: Online</span>
                            </div>
                            <span className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em] font-mono">Build_ID: CV-7700-X</span>
                        </div>
                    </div>
                </div>

                {/* System Feedback (Desktop only - absolute position isn't needed here if it flows) */}
                <div className="hidden sm:flex mt-8 justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest font-mono">Node_Status: Online</span>
                    </div>
                    <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest font-mono">Build_ID: CV-7700-X</span>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
