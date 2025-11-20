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
  logs: Log[];
}

interface Log {
  mensagem: string;
  tipoLog: string;
  dataHora: string;
}

export default function LoteDetalhesPage() {
  const [lote, setLote] = useState<LoteDetalhes | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();
  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    const fetchLote = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/lotes/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const result = await response.json();
          setLote(result);
        }
      } catch (error) {
        console.error('Erro ao buscar detalhes do lote:', error);
      }
    };

    const fetchLogs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/lotes/${id}/logs`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const result = await response.json();
          console.log('Resposta da API /lotes/${id}/logs:', result);
          // Verificar se tem a propriedade logs ou se é array direto
          const logsArray = result.logs || (Array.isArray(result) ? result : []);
          setLogs(logsArray);
        } else {
          console.error('Erro na resposta da API:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erro ao buscar logs do lote:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token && id) {
      fetchLote();
      fetchLogs();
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              {(!logs || logs.length === 0) ? (
                <p className="text-center text-gray-500 py-8">
                  Nenhum log encontrado.
                </p>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {logs.map((log, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      {getLogIcon(log.tipoLog)}
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{log.mensagem}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(log.dataHora).toLocaleString('pt-BR')}
                        </p>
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