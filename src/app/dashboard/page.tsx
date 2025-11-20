'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Users, FileText, CheckCircle, XCircle, TrendingUp, Activity, Cpu, Zap } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface DashboardResumo {
  totalClientes: number;
  clientesAtivos: number;
  totalLotes: number;
  lotesProcessando: number;
  lotesConcluidos: number;
  lotesComErro: number;
  totalProcessamentos: number;
  processamentosHoje: number;
  processamentosSucesso: number;
  processamentosErro: number;
  estatisticasUltimos30Dias: any;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResumo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/dashboards/resumo`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const result = await response.json();
          console.log('Resposta da API /dashboards/resumo:', result);
          setData(result);
        } else {
          console.error('Erro na resposta da API:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erro ao buscar dados do dashboard:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchDashboard();
    }
  }, [token]);

  if (isLoading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              </div>
              <p className="text-blue-200">Carregando dados...</p>
            </div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-8">
          {/* Header */}
          <div className="relative">
            <div className="absolute -top-4 -left-4 w-20 h-20 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full opacity-20 animate-pulse"></div>
            <div className="relative">
              <h1 className="text-4xl font-bold text-white mb-2">Dashboard</h1>
              <p className="text-blue-200 text-lg">Visão geral da plataforma PCL</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-blue-800">Total de Clientes</CardTitle>
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-900 mb-1">{data?.totalClientes || 0}</div>
                <p className="text-sm text-blue-600 font-medium">
                  {data?.clientesAtivos || 0} ativos
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-purple-800">Total de Lotes</CardTitle>
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-900 mb-1">{data?.totalLotes || 0}</div>
                <p className="text-sm text-purple-600 font-medium">
                  {data?.lotesProcessando || 0} processando
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-green-800">Lotes Concluídos</CardTitle>
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-900 mb-1">{data?.lotesConcluidos || 0}</div>
                <p className="text-sm text-green-600 font-medium">
                  Sucesso total
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-red-800">Lotes com Erro</CardTitle>
                <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-red-600 rounded-lg flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-900 mb-1">{data?.lotesComErro || 0}</div>
                <p className="text-sm text-red-600 font-medium">
                  Necessitam atenção
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Processamento Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-cyan-800">Processamentos Hoje</CardTitle>
                  <p className="text-sm text-cyan-600">Atividade diária</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-cyan-900 mb-2">{data?.processamentosHoje || 0}</div>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-green-700 font-medium">{data?.processamentosSucesso || 0}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-red-700 font-medium">{data?.processamentosErro || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-indigo-800">Total de Processamentos</CardTitle>
                  <p className="text-sm text-indigo-600">Histórico completo</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-indigo-900 mb-2">{data?.totalProcessamentos || 0}</div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-gradient-to-r from-green-400 to-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-indigo-600 font-medium">Crescimento mensal ativo</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tech Elements */}
          <div className="flex justify-center space-x-6 mt-8">
            <div className="flex items-center space-x-2 text-blue-200">
              <Cpu className="h-5 w-5 animate-pulse" />
              <span className="text-sm font-medium">Sistema Online</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-200">
              <Zap className="h-5 w-5 animate-bounce" />
              <span className="text-sm font-medium">Processamento Ativo</span>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}