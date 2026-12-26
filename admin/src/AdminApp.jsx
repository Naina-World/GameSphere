import { useEffect, useState } from "react";
import { Gamepad2, ShieldCheck } from "lucide-react";
import AdminDashboard from "./AdminDashboard";
import * as api from "./adminService";

function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try { const result = await api.login({ email: email.trim(), password }); onSuccess(result.user); }
    catch (err) { setError(api.errorText(err)); }
    finally { setBusy(false); }
  };
  return <main className="grid min-h-screen place-items-center bg-[#0A0C11] px-4 py-10 text-white"><section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111621] p-7 shadow-2xl sm:p-9">
    <div className="mb-8 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#8B7CFF] text-[#0A0C11]"><Gamepad2/></span><div><p className="text-lg font-bold">Game Sphere</p><p className="text-xs text-slate-400">Administration portal</p></div></div>
    <ShieldCheck className="mb-3 text-[#A99CFF]" size={28}/><h1 className="text-2xl font-bold">Admin sign in</h1><p className="mb-6 mt-1 text-sm text-slate-400">Sign in with an account assigned the admin role.</p>
    <form onSubmit={submit} className="space-y-4"><label className="block text-sm">Email<input type="email" required autoComplete="username" value={email} onChange={(e)=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0A0C11] px-4 py-3 outline-none focus:border-[#8B7CFF]" placeholder="admin@example.com"/></label><label className="block text-sm">Password<input type="password" required autoComplete="current-password" value={password} onChange={(e)=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0A0C11] px-4 py-3 outline-none focus:border-[#8B7CFF]" placeholder="Enter password"/></label>
    {error&&<p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-[#8B7CFF] px-4 py-3 font-semibold text-[#0A0C11] hover:bg-[#A99CFF] disabled:opacity-60">{busy?"Signing in…":"Sign in to admin"}</button></form>
    <p className="mt-6 text-center text-xs text-slate-500">Administrator access is restricted and monitored.</p>
  </section></main>;
}

export default function AdminApp() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => { let active = true; api.getSession().then(({user: current})=>{ if(active && current?.role === "admin") setUser(current); }).catch(()=>{}).finally(()=>{if(active)setChecking(false);}); return ()=>{active=false;}; }, []);
  const signOut = async () => { try { await api.logout(); } finally { setUser(null); } };
  if (checking) return <div className="grid min-h-screen place-items-center bg-[#0A0C11] text-sm text-slate-400">Checking admin session…</div>;
  return user?.role === "admin" ? <AdminDashboard user={user} onLogout={signOut}/> : <AdminLogin onSuccess={setUser}/>;
}
