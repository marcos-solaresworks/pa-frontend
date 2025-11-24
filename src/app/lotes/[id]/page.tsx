'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, FileText, Calendar, User, CheckCircle, XCircle } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface LoteDetalhes {
  id: number;
  cliente: string;
  nomeArquivo: string;
  status: string;
  registrosTotal: number;
  registrosProcessados: number;
  dataCriacao: string;
  urlArquivoProcessado?: string;
  logs: Log[];
}

interface Log {
  mensagem: string;
  tipoLog: string;
  dataHora: string;
}

export default function LoteDetalhesPage() {
  const [lote, setLote] = useState<LoteDetalhes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();
  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    const fetchLote = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`https://api.solaresworks.com.br/lotes/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'text/plain'
          },
        });
        if (response.ok) {
          const result = await response.json();
          setLote(result);
        } else {
          console.error('Erro na resposta da API:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erro ao buscar detalhes do lote:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token && id) {
      fetchLote();
    }
  }, [token, id]);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'concluido':
      case 'sucesso':
        return 'text-green-600';
      case 'processando':
        return 'text-blue-600';
      case 'erro':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getLogIcon = (tipo: string) => {
    switch (tipo?.toLowerCase()) {
      case 'erro':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'sucesso':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return <FileText className="h-4 w-4 text-blue-500" />;
    }
  };

  const handleDownload = async (loteId: number, filename: string) => {
    try {
      const response = await fetch(`https://api.solaresworks.com.br/lotes/${loteId}/download`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao fazer download:', error);
      alert('Erro ao fazer download do arquivo');
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (!lote) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="text-center py-8">
            <p className="text-blue-200">Lote não encontrado.</p>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const progresso = lote.registrosTotal > 0 ? (lote.registrosProcessados / lote.registrosTotal) * 100 : 0;

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Detalhes do Lote #{lote.id}</h1>
            <p className="text-blue-200">Informações completas sobre o processamento</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Informações Gerais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">Arquivo:</span>
                  <span>{lote.nomeArquivo}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">Cliente:</span>
                  <span>{lote.cliente}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">Data de Criação:</span>
                  <span>{new Date(lote.dataCriacao).toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">Status:</span>
                  <span className={`font-semibold ${getStatusColor(lote.status)}`}>
                    {lote.status}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Arquivo Processado</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">Status:</span>
                  <span className={`font-semibold ${
                    lote.urlArquivoProcessado ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {lote.urlArquivoProcessado ? 'Disponível' : 'Indisponível'}
                  </span>
                </div>
                {lote.urlArquivoProcessado ? (
                  <button
                    onClick={() => handleDownload(lote.id, `${lote.nomeArquivo.split('.')[0]}.pcl`)}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>Download PCL</span>
                  </button>
                ) : (
                  <div className="w-full bg-gray-100 text-gray-500 py-2 px-4 rounded-lg text-center">
                    Arquivo não disponível
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Progresso do Processamento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Registros Processados</span>
                    <span>{lote.registrosProcessados} / {lote.registrosTotal}</span>
                  </div>
                  <Progress value={progresso} className="w-full" />
                </div>
                <p className="text-sm text-gray-500">
                  {Math.round(progresso)}% concluído
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Logs do Processamento</CardTitle>
            </CardHeader>
            <CardContent>
              {(!lote.logs || lote.logs.length === 0) ? (
                <p className="text-center text-gray-500 py-8">
                  Nenhum log encontrado.
                </p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {lote.logs.map((log, index) => (
                    <div key={index} className="flex items-start space-x-3 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200">
                      {getLogIcon(log.tipoLog)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            log.tipoLog.toLowerCase() === 'info' ? 'bg-blue-100 text-blue-800' :
                            log.tipoLog.toLowerCase() === 'erro' ? 'bg-red-100 text-red-800' :
                            log.tipoLog.toLowerCase() === 'sucesso' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {log.tipoLog}
                          </span>
                          <p className="text-xs text-gray-500">
                            {new Date(log.dataHora).toLocaleString('pt-BR')}
                          </p>
                        </div>
                        <p className="text-sm text-gray-900">{log.mensagem}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}