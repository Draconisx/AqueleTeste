import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Trash2 } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase.from('categories').select('*').eq('user_id', user.id).order('name');
    setCategories(data || []);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('categories').insert({ name, user_id: user.id });
    setName('');
    fetchCategories();
  };

  const handleDelete = async (id) => {
    if(confirm('Remover categoria?')) {
      await supabase.from('categories').delete().eq('id', id);
      fetchCategories();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Categorias</h2>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nova categoria" className="flex-1 border p-2.5 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
        <button className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600"><Plus /></button>
      </form>
      <div className="grid gap-3">
        {categories.map(cat => (
          <div key={cat.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex justify-between items-center">
            <span className="font-medium text-slate-700">{cat.name}</span>
            <button onClick={() => handleDelete(cat.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={18}/></button>
          </div>
        ))}
      </div>
    </div>
  );
}