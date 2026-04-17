import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, CheckCircle, Clock, Trash2 } from 'lucide-react';

export default function ServiceOrders() {
  const [tab, setTab] = useState('pending'); // pending | completed
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form OS
  const [osForm, setOsForm] = useState({ street: '', number: '', neighborhood: '', items: [{ product_id: '', quantity: 1 }] });

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, [tab]);

  const fetchOrders = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase
      .from('service_orders')
      .select(`*, service_order_items(product_name, quantity)`)
      .eq('user_id', user.id)
      .eq('status', tab)
      .order('created_at', { ascending: false });
    setOrders(data || []);
  };

  const fetchProducts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data } = await supabase.from('products').select('id, name, quantity').eq('user_id', user.id);
    setProducts(data || []);
  };

  const addOsItem = () => {
    setOsForm(prev => ({ ...prev, items: [...prev.items, { product_id: '', quantity: 1 }] }));
  };

  const updateOsItem = (index, field, value) => {
    const newItems = [...osForm.items];
    newItems[index][field] = value;
    setOsForm(prev => ({ ...prev, items: newItems }));
  };

  const removeOsItem = (index) => {
    if (osForm.items.length === 1) return;
    const newItems = osForm.items.filter((_, i) => i !== index);
    setOsForm(prev => ({ ...prev, items: newItems }));
  };

  const handleCreateOS = async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    
    // 1. Criar Ordem
    const { data: order, error } = await supabase.from('service_orders').insert({
      user_id: user.id,
      street: osForm.street,
      number: osForm.number,
      neighborhood: osForm.neighborhood,
      status: 'pending'
    }).select().single();

    if (error) return alert('Erro ao criar OS');

    // 2. Criar Itens
    const itemsToInsert = osForm.items.map(item => {
      const prod = products.find(p => p.id === item.product_id);
      return {
        order_id: order.id,
        product_id: item.product_id,
        quantity: parseInt(item.quantity),
        product_name: prod?.name || 'Produto desconhecido'
      };
    });

    await supabase.from('service_order_items').insert(itemsToInsert);
    
    setIsModalOpen(false);
    setOsForm({ street: '', number: '', neighborhood: '', items: [{ product_id: '', quantity: 1 }] });
    fetchOrders();
  };

  const completeOrder = async (id) => {
    if(!confirm('Confirmar conclusão da ordem?')) return;
    await supabase.from('service_orders').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', id);
    fetchOrders();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Ordens de Serviço</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
          <Plus size={18} /> Nova OS
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button onClick={() => setTab('pending')} className={`pb-2 px-4 font-medium transition-colors ${tab === 'pending' ? 'border-b-2 border-primary text-primary' : 'text-slate-500 hover:text-slate-700'}`}>
          Pendentes
        </button>
        <button onClick={() => setTab('completed')} className={`pb-2 px-4 font-medium transition-colors ${tab === 'completed' ? 'border-b-2 border-accent text-accent' : 'text-slate-500 hover:text-slate-700'}`}>
          Concluídas
        </button>
      </div>

      <div className="grid gap-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-bold text-lg text-slate-800">{order.street}, {order.number} - {order.neighborhood}</div>
                <div className="text-sm text-slate-500">Criada em: {new Date(order.created_at).toLocaleString('pt-BR')}</div>
              </div>
              {tab === 'pending' && (
                <button onClick={() => completeOrder(order.id)} className="bg-accent hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 transition-colors">
                  <CheckCircle size={16} /> Concluir
                </button>
              )}
              {tab === 'completed' && (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                  <CheckCircle size={12} /> Concluída
                </span>
              )}
            </div>
            
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Materiais Utilizados</div>
              <ul className="space-y-1">
                {order.service_order_items.map((item, idx) => (
                  <li key={idx} className="text-sm text-slate-700 flex justify-between">
                    <span>{item.product_name}</span>
                    <span className="font-medium">Qtd: {item.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="text-center py-10 text-slate-500">Nenhuma ordem {tab === 'pending' ? 'pendente' : 'concluída'}.</div>
        )}
      </div>

      {/* Modal Nova OS */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 my-8">
            <h3 className="text-lg font-bold mb-4">Nova Ordem de Serviço</h3>
            <form onSubmit={handleCreateOS} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <input required placeholder="Rua" className="col-span-2 border p-2 rounded" value={osForm.street} onChange={e => setOsForm({...osForm, street: e.target.value})} />
                <input required placeholder="Nº" className="border p-2 rounded" value={osForm.number} onChange={e => setOsForm({...osForm, number: e.target.value})} />
              </div>
              <input required placeholder="Bairro" className="w-full border p-2 rounded" value={osForm.neighborhood} onChange={e => setOsForm({...osForm, neighborhood: e.target.value})} />
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-2">
                  <label className="font-semibold text-sm">Materiais</label>
                  <button type="button" onClick={addOsItem} className="text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded">+ Adicionar</button>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {osForm.items.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <select required className="flex-1 border p-2 rounded" value={item.product_id} onChange={e => updateOsItem(idx, 'product_id', e.target.value)}>
                        <option value="">Selecione...</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name} (Estoque: {p.quantity})</option>)}
                      </select>
                      <input required type="number" min="1" className="w-20 border p-2 rounded" value={item.quantity} onChange={e => updateOsItem(idx, 'quantity', e.target.value)} />
                      {osForm.items.length > 1 && (
                        <button type="button" onClick={() => removeOsItem(idx)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={16}/></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-600">Gerar OS</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}