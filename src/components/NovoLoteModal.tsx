'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE_URL } from '@/lib/api';
import { Loader2, X, Upload, Plus } from 'lucide-react';

interface NovoLoteModalProps {
  onSuccess?: () => void;
}

interface Cliente {
  id: number;
  nome: string;
}

interface Perfil {
  id: number;
  nome: string;
}

export default function NovoLoteModal({ onSuccess }: NovoLoteModalProps) {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  
  const [clienteId, setClienteId] = useState<string>('');
  const [perfilId, setPerfilId] = useState<string>('');
  const [nomeArquivo, setNomeArquivo] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [error, setError] = useState('');

  // Buscar clientes e perfis quando o modal abre
  useEffect(() => {
    if (isOpen && token) {
      fetchData();
    }
  }, [isOpen, token]);

  const fetchData = async () => {
    try {
      const [clientesRes, perfisRes] = await Promise.all([
        fetch(`${API_BASE_URL}/clientes`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/processamento/perfis`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (clientesRes.ok) {
        const data = await clientesRes.json();
        setClientes(data.clientes || data || []);
      }

      if (perfisRes.ok) {
        const data = await perfisRes.json();
        setPerfis(data.perfis || data || []);
      }
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    }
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

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remover o prefixo data:...;base64,
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!clienteId || !perfilId || !nomeArquivo) {
      setError('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setIsLoading(true);

    try {
      let arquivoBase64 = '';
      
      if (arquivo) {
        arquivoBase64 = await fileToBase64(arquivo);
      }

      const payload = {
        clienteId: parseInt(clienteId),
        perfilProcessamentoId: parseInt(perfilId),
        arquivoBase64: arquivoBase64 || null,
        nomeArquivo: nomeArquivo
      };

      console.log('Enviando payload:', payload);

      const response = await fetch(`${API_BASE_URL}/lotes/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ${response.status}: ${errorText}`);
      }

      // Sucesso
      console.log('Lote enviado com sucesso!');
      closeModal();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error('Erro ao enviar lote:', err);
      setError(err.message || 'Erro ao enviar lote');
    } finally {
      setIsLoading(false);
    }
  };

  const openModal = () => {
    console.log('Abrindo modal...');
    setIsOpen(true);
  };

  const closeModal = () => {
    console.log('Fechando modal...');
    setIsOpen(false);
    setClienteId('');
    setPerfilId('');
    setNomeArquivo('');
    setArquivo(null);
    setError('');
  };

  return (
    <>
      {/* Botão para abrir o modal */}
      <button
        onClick={openModal}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
      >
        <Plus className="h-4 w-4" />
        Novo Lote
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
          {/* Overlay */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          />
          
          {/* Conteúdo do Modal */}
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Novo Lote</h2>
                <p className="text-sm text-gray-500 mt-1">Preencha as informações e envie o arquivo</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Erro */}
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* Cliente */}
              <div>
                <label htmlFor="cliente" className="block text-sm font-medium text-gray-700 mb-2">
                  Cliente *
                </label>
                <select
                  id="cliente"
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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

              {/* Perfil */}
              <div>
                <label htmlFor="perfil" className="block text-sm font-medium text-gray-700 mb-2">
                  Perfil de Processamento *
                </label>
                <select
                  id="perfil"
                  value={perfilId}
                  onChange={(e) => setPerfilId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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

              {/* Nome do Arquivo */}
              <div>
                <label htmlFor="nomeArquivo" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Arquivo *
                </label>
                <input
                  type="text"
                  id="nomeArquivo"
                  value={nomeArquivo}
                  onChange={(e) => setNomeArquivo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="exemplo.csv"
                  required
                />
              </div>

              {/* Upload de Arquivo */}
              <div>
                <label htmlFor="arquivo" className="block text-sm font-medium text-gray-700 mb-2">
                  Arquivo (opcional)
                </label>
                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-colors">
                    <Upload className="h-5 w-5 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">
                      {arquivo ? arquivo.name : 'Escolher arquivo'}
                    </span>
                    <input
                      type="file"
                      id="arquivo"
                      onChange={handleFileChange}
                      className="hidden"
                      accept=".csv,.txt,.pcl"
                    />
                  </label>
                </div>
              </div>

              {/* Botões */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Enviando...
                    </>
                  ) : (
                    'Enviar Lote'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
