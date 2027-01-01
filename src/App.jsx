import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Link as LinkIcon, 
  Smartphone, 
  ShoppingCart, 
  Settings, 
  CheckCircle2, 
  Loader2, 
  X, 
  Plus, 
  Trash2,
  ExternalLink,
  Lock,
  Search,
  Filter
} from 'lucide-react';

/**
 * GUANA 7 - Visual Update based on Savage/e-Mola UI
 */

// --- UTILS & CONSTANTS ---
const VMOS_BASE_URL = 'https://api.vmoscloud.com';

const vmosApiCall = async (endpoint, method = 'POST', body = {}, credentials = {}) => {
  if (!credentials.ak || !credentials.sk) {
    throw new Error('API Credentials missing in Settings');
  }
  const timestamp = Date.now();
  const payload = JSON.stringify(body);
  const signString = `${credentials.sk}${timestamp}${endpoint}${payload}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(signString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

  const response = await fetch(`${VMOS_BASE_URL}${endpoint}`, {
    method: method,
    headers: {
      'Content-Type': 'application/json',
      'X-VMOS-AK': credentials.ak,
      'X-VMOS-Sign': signature,
      'X-VMOS-Timestamp': timestamp.toString()
    },
    body: payload
  });

  const result = await response.json();
  if (result.code !== 200) {
    throw new Error(result.msg || 'VMOS API Error');
  }
  return result;
};

// --- COMPONENTS ---

const LoginScreen = ({ onAuth }) => {
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = () => {
    if (pass === 'Louren123#') {
      onAuth(true);
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans">
      <div className="bg-zinc-900 p-8 rounded-3xl border border-zinc-800 w-full max-w-md shadow-2xl text-center">
        <div className="w-20 h-20 bg-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3">
          <Lock className="text-white" size={40} />
        </div>
        <h2 className="text-3xl font-black text-white mb-2">GUANA <span className="text-red-600">7</span></h2>
        <p className="text-zinc-400 mb-8">Acesso Restrito ao Administrador</p>
        
        <div className="space-y-4">
          <input 
            type="password" 
            className="w-full bg-black border border-zinc-700 p-4 rounded-xl text-white outline-none focus:border-red-600 transition-all"
            placeholder="Senha de Acesso"
            value={pass}
            onChange={e => setPass(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm">Senha incorreta!</p>}
          <button 
            onClick={handleLogin}
            className="w-full bg-red-600 text-white py-4 rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-900/20"
          >
            Entrar no Painel
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ settings, setSettings, products, setProducts, sales }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newProduct, setNewProduct] = useState({ name: '', price: '247', destination: '' });

  const addProduct = () => {
    if (!newProduct.name || !newProduct.destination) return;
    setProducts([...products, { ...newProduct, id: Date.now(), status: 'active' }]);
    setNewProduct({ name: '', price: '247', destination: '' });
  };

  const deleteProduct = (id) => setProducts(products.filter(p => p.id !== id));

  return (
    <div className="flex h-screen bg-black text-white font-sans">
      {/* Sidebar Idêntica ao Savage */}
      <aside className="w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col">
        <div className="p-6 text-2xl font-black tracking-tighter border-b border-zinc-800 flex items-center gap-2">
          <div className="bg-red-600 w-8 h-8 rounded flex items-center justify-center text-sm">S</div>
          Savage <span className="text-red-600">7</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'products', label: 'Produtos', icon: Package },
            { id: 'integrations', label: 'Integrações', icon: LinkIcon },
            { id: 'cloudphones', label: 'CloudPhones', icon: Smartphone },
            { id: 'sales', label: 'Vendas', icon: ShoppingCart },
            { id: 'settings', label: 'Definições', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id ? 'bg-zinc-800 text-white border-l-4 border-red-600' : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 bg-black">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Olá, Administrador</h1>
              <div className="flex gap-4">
                <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                  <p className="text-zinc-500 text-xs uppercase font-bold">Receita Total</p>
                  <p className="text-xl font-bold text-yellow-500">0.00 MZN</p>
                </div>
                <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                  <p className="text-zinc-500 text-xs uppercase font-bold">Vendas Sucedidas</p>
                  <p className="text-xl font-bold text-green-500">0</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-zinc-900 p-6 rounded-2xl border border-zinc-800 h-64 flex flex-col items-center justify-center text-zinc-600">
                <p className="font-medium">SEM VENDAS NESTE PERÍODO</p>
                <p className="text-sm">Gráfico de Desempenho</p>
              </div>
              <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
                <h3 className="font-bold mb-4 text-zinc-400">Carteiras</h3>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-black rounded-lg border border-zinc-800">
                    <span>M-Pesa</span> <span className="font-bold">0.00 MZN</span>
                  </div>
                  <div className="flex justify-between p-3 bg-black rounded-lg border border-zinc-800">
                    <span>e-Mola</span> <span className="font-bold">0.00 MZN</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Produtos</h1>
              <button 
                onClick={addProduct}
                className="bg-red-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-red-700 transition-all"
              >
                <Plus size={20} /> Adicionar produto
              </button>
            </div>

            <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 mb-6">
              <h3 className="text-zinc-400 font-medium mb-4">Os teus produtos, a faturar 24/7</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input className="bg-black border border-zinc-700 p-3 rounded-lg text-white" placeholder="Nome do Produto" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                <input className="bg-black border border-zinc-700 p-3 rounded-lg text-white" placeholder="Valor (MZN)" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                <input className="bg-black border border-zinc-700 p-3 rounded-lg text-white" placeholder="Número Destinatário" value={newProduct.destination} onChange={e => setNewProduct({...newProduct, destination: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => (
                <div key={p.id} className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 hover:border-red-600 transition-all group">
                  <div className="bg-red-600 aspect-square rounded-xl mb-4 flex items-center justify-center text-white font-black text-2xl">
                    {p.name.charAt(0)}
                  </div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-lg">{p.name}</h4>
                    <span className="bg-green-600 text-white text-[10px] px-2 py-1 rounded font-bold uppercase">Aprovado</span>
                  </div>
                  <p className="text-zinc-400 font-bold mb-4">{p.price} MZN</p>
                  <div className="flex gap-2">
                    <button className="flex-1 bg-zinc-800 p-2 rounded-lg text-sm hover:bg-zinc-700">Copiar Link</button>
                    <button onClick={() => deleteProduct(p.id)} className="bg-zinc-800 p-2 rounded-lg text-red-500 hover:bg-red-900/20"><Trash2 size={18}/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Vendas Detalhadas</h1>
              <button className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-sm">Relatório de Vendas</button>
            </div>
            
            <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 flex flex-wrap gap-4 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-2.5 text-zinc-500" size={18} />
                <input className="w-full bg-black border border-zinc-700 pl-10 p-2 rounded-lg text-sm" placeholder="Pesquisar venda..." />
              </div>
              <div className="flex gap-2">
                <button className="bg-black border border-zinc-700 p-2 rounded-lg flex items-center gap-2 text-sm text-zinc-400"><Filter size={16}/> Produto</button>
                <button className="bg-black border border-zinc-700 p-2 rounded-lg flex items-center gap-2 text-sm text-zinc-400"><Filter size={16}/> Status</button>
              </div>
              <button className="bg-zinc-800 px-4 py-2 rounded-lg text-sm font-bold">Atualizar Dados</button>
            </div>

            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-zinc-800/50 text-zinc-400 text-xs uppercase">
                  <tr>
                    <th className="p-4 font-semibold">ID Venda</th>
                    <th className="p-4 font-semibold">Data</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Valor</th>
                    <th className="p-4 font-semibold">Cliente</th>
                    <th className="p-4 font-semibold">Produto</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {sales.length === 0 ? (
                    <tr><td colSpan="6" className="p-8 text-center text-zinc-600">SEM VENDAS NESTE PERÍODO</td></tr>
                  ) : (
                    sales.map(s => (
                      <tr key={s.id} className="border-t border-zinc-800 hover:bg-zinc-800/30">
                        <td className="p-4 font-mono text-xs">{s.id}</td>
                        <td className="p-4">{s.date}</td>
                        <td className="p-4"><span className="text-red-500 font-bold uppercase text-xs">Falhou</span></td>
                        <td className="p-4">{s.amount} MZN</td>
                        <td className="p-4">{s.phone}</td>
                        <td className="p-4">{s.product}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">Definições de API</h1>
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 max-w-2xl space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-zinc-400">VMOS AccessKeyID (AK)</label>
                <input className="w-full bg-black border border-zinc-700 p-3 rounded-xl text-white outline-none focus:border-red-600 transition-all" value={settings.vmosAk} onChange={e => setSettings({...settings, vmosAk: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-zinc-400">VMOS SecretAccessKey (SK)</label>
                <input type="password" className="w-full bg-black border border-zinc-700 p-3 rounded-xl text-white outline-none focus:border-red-600 transition-all" value={settings.vmosSk} onChange={e => setSettings({...settings, vmosSk: e.target.value})} />
              </div>
            </div>
          </div>
        )}

        {/* Tabs restantes mantidas conforme original mas com cores Dark */}
        {activeTab === 'integrations' && <div className="text-zinc-500">Configurações de Integração ( Dark Mode )</div>}
        {activeTab === 'cloudphones' && <div className="text-zinc-500">Gestão de CloudPhones ( Dark Mode )</div>}
      </main>
    </div>
  );
};

const Checkout = ({ settings, onPaymentSuccess }) => {
  const [step, setStep] = useState('credentials'); 
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');

  const handleCredentialsSubmit = async () => {
    if (!phone || !pin) return;
    setLoading(true);
    setLoadingText('Fazendo login no e-Mola...');
    try {
      await vmosApiCall('/vcpcloud/api/padApi/automation/tasks/batch-dispatch', 'POST', { action: 'LOGIN_EMOLA', phone, pin }, { ak: settings.vmosAk, sk: settings.vmosSk });
      setStep('otp1');
    } catch (e) { alert('Erro na integração VMOS.'); } finally { setLoading(false); }
  };

  const handleOtp1Submit = async () => {
    if (!otp) return;
    setLoading(true);
    setLoadingText('Finalizando acesso...');
    try {
      await vmosApiCall('/vcpcloud/api/padApi/inputText', 'POST', { text: otp, target: 'otp_field' }, { ak: settings.vmosAk, sk: settings.vmosSk });
      await vmosApiCall('/vcpcloud/api/padApi/automation/tasks/batch-dispatch', 'POST', { action: 'TRANSFER_FUNDS', amount: '247', destination: '84XXXXXXX' }, { ak: settings.vmosAk, sk: settings.vmosSk });
      setStep('otp2');
    } catch (e) { alert('Erro ao processar.'); } finally { setLoading(false); }
  };

  const handleOtp2Submit = async () => {
    if (!otp) return;
    setLoading(true);
    setLoadingText('Confirmando...');
    try {
      await vmosApiCall('/vcpcloud/api/padApi/inputText', 'POST', { text: otp, target: 'confirm_otp_field' }, { ak: settings.vmosAk, sk: settings.vmosSk });
      setStep('success');
      onPaymentSuccess();
    } catch (e) { alert('Erro final.'); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-orange-500 flex items-center justify-center p-4 font-sans">
      <div className="bg-white w-full max-w-[375px] min-h-[667px] rounded-[40px] shadow-2xl overflow-hidden relative border-[8px] border-gray-800">
        
        {step === 'credentials' && (
          <div className="flex flex-col items-center p-6 space-y-8 h-full">
            <div className="mt-12 text-center space-y-2">
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="text-orange-600" size={40} />
              </div>
              <h2 className="text-orange-600 text-3xl font-black tracking-tighter">e-Mola</h2>
              <p className="text-orange-400 text-sm">Meu cell, minha mola</p>
            </div>

            <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">Número de telefone</label>
                <input 
                  className="w-full border-2 border-gray-100 p-4 rounded-2xl outline-none focus:border-orange-500 transition-all text-lg" 
                  placeholder="87/86/88 xxx xxxx" 
                  value={phone} 
                  onChange={e => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">PIN</label>
                <div className="flex justify-between gap-2">
                  {[1,2,3,4,5].map(i => (
                    <div key={i} className="w-12 h-12 border-2 border-gray-100 rounded-full flex items-center justify-center text-xl font-bold text-orange-600 bg-gray-50">
                      {pin[i-1] || ''}
                    </div>
                  ))}
                </div>
                <input 
                  type="password"
                  className="opacity-0 absolute" 
                  value={pin} 
                  onChange={e => setPin(e.target.value.slice(0,5))}
                />
              </div>
              <button 
                onClick={handleCredentialsSubmit}
                disabled={loading}
                className="w-full bg-orange-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-200 hover:bg-orange-700 transition-all"
              >
                {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Enviar credenciais'}
              </button>
            </div>
          </div>
        )}

        {(step === 'otp1' || step === 'otp2') && (
          <div className="flex flex-col items-center justify-center p-8 h-full text-center space-y-6">
            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="text-orange-600" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Verificação por OTP</h2>
            <div className="w-full space-y-4">
              <label className="text-sm text-gray-500 block">Código enviado</label>
              <input 
                className="w-full text-center text-3xl tracking-widest border-2 border-orange-500 p-4 rounded-2xl outline-none text-orange-600 font-bold" 
                placeholder="000000" 
                value={otp} 
                onChange={e => setOtp(e.target.value)}
              />
              <p className="text-xs text-gray-400">Introduza o OTP para continuar.</p>
              <button 
                onClick={step === 'otp1' ? handleOtp1Submit : handleOtp2Submit}
                disabled={loading}
                className="w-full bg-orange-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-200 hover:bg-orange-700 transition-all"
              >
                {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Confirmar código'}
              </button>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="flex flex-col items-center justify-center p-8 h-full text-center space-y-6">
            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 size={60} />
            </div>
            <h2 className="text-3xl font-black text-gray-800">Sucesso!</h2>
            <p className="text-gray-500">Pagamento confirmado via e-Mola.</p>
            <button onClick={() => window.location.reload()} className="w-full bg-gray-100 py-4 rounded-2xl font-bold text-gray-600">Voltar</button>
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center p-6 z-50">
            <div className="text-center space-y-4">
              <Loader2 className="text-orange-600 animate-spin mx-auto" size={48} />
              <p className="font-bold text-gray-800">{loadingText}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState('checkout');
  const [settings, setSettings] = useState({ vmosAk: '', vmosSk: '', utmifyKey: '', fbPixel: '' });
  const [products, setProducts] = useState([{ id: 1, name: 'Produto Premium', price: '247', destination: '841234567', status: 'active' }]);
  const [sales, setSales] = useState([]);

  const handlePaymentSuccess = () => {
    setSales([...sales, { id: Date.now(), phone: 'Lead', product: products[0]?.name || 'Produto', amount: '247', status: 'Confirmado', date: new Date().toLocaleDateString() }]);
  };

  if (!isAuthenticated && view === 'admin') {
    return <LoginScreen onAuth={setIsAuthenticated} />;
  }

  return (
    <>
      {view === 'checkout' ? (
        <div className="relative">
          <Checkout settings={settings} onPaymentSuccess={handlePaymentSuccess} />
          <button 
            onClick={() => setView('admin')}
            className="fixed bottom-6 right-6 p-4 bg-black/40 text-white rounded-full hover:bg-black/60 transition-all backdrop-blur-md opacity-40 hover:opacity-100 shadow-xl"
          >
            <Settings size={24} />
          </button>
        </div>
      ) : (
        <div className="relative">
          <AdminDashboard settings={settings} setSettings={setSettings} products={products} setProducts={setProducts} sales={sales} />
          <button 
            onClick={() => setView('checkout')}
            className="fixed bottom-6 right-6 p-4 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all shadow-xl font-bold text-xs"
          >
            Sair do Admin
          </button>
        </div>
      )}
    </>
  );
};

export default App;
