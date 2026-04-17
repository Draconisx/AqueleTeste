import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function Auth({ type = 'login' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = type === 'login' 
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    
    setLoading(false);
    if (error) alert(error.message);
    else navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-slate-800">
          {type === 'login' ? 'Bem-vindo de volta' : 'Criar conta'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" placeholder="Email" required className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Senha" required className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={password} onChange={e => setPassword(e.target.value)} />
          <button disabled={loading} className="w-full bg-primary text-white p-3 rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 transition-colors">
            {loading ? 'Processando...' : (type === 'login' ? 'Entrar' : 'Cadastrar')}
          </button>
        </form>
        <div className="mt-4 text-center text-sm text-slate-600">
          {type === 'login' ? 'Não tem conta? ' : 'Já tem conta? '}
          <button onClick={() => navigate(type === 'login' ? '/register' : '/login')} className="text-primary font-medium hover:underline">
            {type === 'login' ? 'Cadastre-se' : 'Faça login'}
          </button>
        </div>
      </div>
    </div>
  );
}