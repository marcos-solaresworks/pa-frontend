
'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Layout from '../../components/Layout';
import ProtectedRoute from '../../components/ProtectedRoute';

interface Lote {
  id: number;
  cliente: string;
  nomeArquivo: string;
  status: string;
  registrosProcessados: number;
  registrosTotal: number;
  dataCriacao: string;
}

export default function LotesPage() {
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const { token } = useAuth();

  // Estados do formulário
  const [clientes, setClientes] = useState<any[]>([]);
  const [perfis, setPerfis] = useState<any[]>([]);
  const [clienteId, setClienteId] = useState('');
  const [perfilId, setPerfilId] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [nomeArquivo, setNomeArquivo] = useState('');
  const [uploading, setUploading] = useState(false);

  // Carregar lotes
  const carregarLotes = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://api.solaresworks.com.br/lotes', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setLotes(Array.isArray(data) ? data : data.lotes || []);
      } else {
        console.error('Erro ao carregar lotes:', response.status);
        setLotes([]);
      }
    } catch (err) {
      console.error('Erro na requisição:', err);
      setLotes([]);
    } finally {
      setLoading(false);
    }
  };

  // Carregar dados para o modal
  const carregarDadosModal = async () => {
    try {
      const [clientesRes, perfisRes] = await Promise.all([
        fetch('https://api.solaresworks.com.br/clientes', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('https://api.solaresworks.com.br/processamento/perfis', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (clientesRes.ok) {
        const clientesData = await clientesRes.json();
        setClientes(Array.isArray(clientesData) ? clientesData : clientesData.clientes || []);
      }

      if (perfisRes.ok) {
        const perfisData = await perfisRes.json();
        setPerfis(Array.isArray(perfisData) ? perfisData : perfisData.perfis || []);
      }
    } catch (err) {
      console.error('Erro ao carregar dados do modal:', err);
    }
  };

  // Converter arquivo para base64
  const arquivoParaBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // Remove o prefixo data:...;base64,
      };
      reader.onerror = reject;
    });
  };

  // Submeter novo lote
  const submeterLote = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!clienteId || !perfilId || !arquivo || !nomeArquivo) {
      setError('Todos os campos são obrigatórios');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const arquivoBase64 = await arquivoParaBase64(arquivo);
      
      const payload = {
        clienteId: parseInt(clienteId),
        perfilProcessamentoId: parseInt(perfilId),
        arquivoBase64,
        nomeArquivo
      };

      const response = await fetch('https://api.solaresworks.com.br/lotes/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'text/plain'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert('Lote enviado com sucesso!');
        fecharModal();
        carregarLotes(); // Recarregar a lista
      } else {
        const errorText = await response.text();
        setError(`Erro: ${errorText}`);
      }
    } catch (err: any) {
      setError(`Erro ao enviar: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const abrirModal = () => {
    setShowModal(true);
    carregarDadosModal();
    // Previne scroll do body quando modal está aberto
    document.body.classList.add('modal-open');
  };

  const fecharModal = () => {
    setShowModal(false);
    setClienteId('');
    setPerfilId('');
    setArquivo(null);
    setNomeArquivo('');
    setError('');
    // Remove prevenção de scroll
    document.body.classList.remove('modal-open');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setArquivo(file);
      if (!nomeArquivo) {
        setNomeArquivo(file.name);
      }
    }
  };

  useEffect(() => {
    if (token) {
      carregarLotes();
    }
    
    // Cleanup: remove modal-open class when component unmounts
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [token]);

  return (
    <ProtectedRoute>
      <Layout>
        <div className="p-6">
          {/* Cabeçalho */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white">Lotes</h1>
              <p className="text-blue-200">Gerencie os lotes de processamento</p>
            </div>
            <button
              onClick={abrirModal}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              Novo Lote
            </button>
          </div>

          {/* Lista de Lotes */}
          <div className="bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <svg className="w-6 h-6 mr-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Lista de Lotes
                </h2>
                <span className="bg-purple-100 text-purple-800 text-sm font-medium px-3 py-1 rounded-full">
                  {lotes.length} lotes
                </span>
              </div>
            </div>
            
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Carregando...</p>
              </div>
            ) : lotes.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <p>Nenhum lote encontrado</p>
                <p className="text-sm">Clique em "Novo Lote" para começar</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">ID</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">Cliente</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">Arquivo</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">Progresso</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">Data</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wide border-b border-gray-200">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {lotes.map((lote, index) => (
                      <tr key={lote.id} className={`hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 transition-all duration-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                        <td className="px-6 py-5 text-sm font-bold text-purple-700">
                          <span className="bg-purple-100 px-2 py-1 rounded-lg">#{lote.id}</span>
                        </td>
                        <td className="px-6 py-5 text-sm font-semibold text-gray-900">{lote.cliente}</td>
                        <td className="px-6 py-5 text-sm text-gray-700">
                          <div className="flex items-center">
                            <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="truncate max-w-xs" title={lote.nomeArquivo}>{lote.nomeArquivo}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm">
                          <span className={`inline-flex items-center px-3 py-1 text-xs font-bold rounded-full shadow-sm ${
                            lote.status === 'Concluído' ? 'bg-green-100 text-green-800 border border-green-200' :
                            lote.status === 'Processando' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            lote.status === 'Erro' ? 'bg-red-100 text-red-800 border border-red-200' :
                            'bg-gray-100 text-gray-800 border border-gray-200'
                          }`}>
                            <div className={`w-2 h-2 rounded-full mr-2 ${
                              lote.status === 'Concluído' ? 'bg-green-500' :
                              lote.status === 'Processando' ? 'bg-blue-500 animate-pulse' :
                              lote.status === 'Erro' ? 'bg-red-500' :
                              'bg-gray-500'
                            }`}></div>
                            {lote.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-sm">
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-300"
                                style={{ width: `${lote.registrosTotal > 0 ? (lote.registrosProcessados / lote.registrosTotal) * 100 : 0}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-medium text-gray-600 min-w-max">
                              {lote.registrosProcessados}/{lote.registrosTotal}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm text-gray-600">
                          <div className="flex items-center">
                            <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(lote.dataCriacao).toLocaleDateString('pt-BR')}
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <button
                            onClick={() => window.location.href = `/lotes/${lote.id}`}
                            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-sm font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Detalhes
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Modal */}
          {showModal && (
            <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && fecharModal()}>
              <div className="modal-content">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Novo Lote</h3>
                  <button
                    onClick={fecharModal}
                    className="text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100"
                    type="button"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={submeterLote} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cliente *
                    </label>
                    <select
                      value={clienteId}
                      onChange={(e) => setClienteId(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      required
                    >
                      <option value="">Selecione um cliente</option>
                      {clientes.map((cliente) => (
                        <option key={cliente.id} value={cliente.id}>
                          {cliente.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Perfil de Processamento *
                    </label>
                    <select
                      value={perfilId}
                      onChange={(e) => setPerfilId(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      required
                    >
                      <option value="">Selecione um perfil</option>
                      {perfis.map((perfil) => (
                        <option key={perfil.id} value={perfil.id}>
                          {perfil.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Arquivo *
                    </label>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome do Arquivo *
                    </label>
                    <input
                      type="text"
                      value={nomeArquivo}
                      onChange={(e) => setNomeArquivo(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      placeholder="Digite o nome do arquivo"
                      required
                    />
                  </div>

                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
                      {error}
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-4">
                    <button
                      type="button"
                      onClick={fecharModal}
                      className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                      disabled={uploading}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
                      disabled={uploading}
                    >
                      {uploading ? 'Enviando...' : 'Enviar Lote'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}