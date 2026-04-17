import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Search, Plus, Trash2, Edit } from 'lucide-react';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', quantity: '', category_id: '', description: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const user = supabase.auth.getUser();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: cats } = await supabase.from('categories').select('*').eq('user_id', user.id);
    setCategories(cats || []);

    const { data: prods } = await supabase
      .from('products')
      .select('*, categories(name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setProducts(prods || []);
    setLoading(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    const payload = { ...form, user_id: user.id, quantity: parseInt(form.quantity) };
    
    if (form.id) {
      await supabase.from('products').update(payload).eq('id', form.id);
    } else {
      await supabase.from('products').insert(payload);
    }
    setIsModalOpen(false);
    setForm({ name: '', quantity: '', category_id: '', description: '' });
    fetchData();
  };

  const handleDelete = async (id) => {
    if (confirm('Tem certeza?')) {
      await supabase.from('products').delete().eq('id', id);
      fetchData();
    }
  };

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.categories?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Gerenciamento de Estoque</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
          <Plus size={18} /> Novo Produto
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Buscar por nome ou categoria..." 
          className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 font-semibold text-slate-600">Produto</th>
              <th className="p-4 font-semibold text-slate-600">Categoria</th>
              <th className="p-4 font-semibold text-slate-600">Qtd</th>
              <th className="p-4 font-semibold text-slate-600 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(p => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="p-4">
                  <div className="font-medium text-slate-800">{p.name}</div>
                  {p.description && <div className="text-xs text-slate-500">{p.description}</div>}
                </td>
                <td className="p-4 text-slate-600">{p.categories?.name || '-'}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${p.quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.quantity}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button onClick={() => { setForm(p); setIsModalOpen(true); }} className="text-slate-400 hover:text-primary"><Edit size={18}/></button>
                  <button onClick={() => handleDelete(p.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={18}/></button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="4" className="p-8 text-center text-slate-500">Nenhum produto encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Simples */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">{form.id ? 'Editar' : 'Novo'} Produto</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <input required placeholder="Nome" className="w-full border p-2 rounded" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              <textarea placeholder="Descrição (opcional)" className="w-full border p-2 rounded" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" placeholder="Quantidade" className="w-full border p-2 rounded" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} />
                <select className="w-full border p-2 rounded" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                  <option value="">Sem Categoria</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-600">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}