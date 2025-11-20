'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Plus, FileText, Eye } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import Link from 'next/link';
import UploadLoteModal from '@/components/UploadLoteModal';

interface Lote {
  id: number;
  cliente: string;
  nomeArquivo: string;
  status: string;
  registrosTotal: number;
  registrosProcessados: number;
  dataCriacao: string;
}

export default function LotesPage() {
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchLotes = async () => {
      try {
        // Para simplificar, buscar todos os lotes. Em produção, pode precisar de paginação
        const response = await fetch(`${API_BASE_URL}/lotes`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const result = await response.json();
          console.log('Resposta da API /lotes:', result);
          // Verificar se tem a propriedade lotes ou se é array direto
          const lotesArray = result.lotes || (Array.isArray(result) ? result : []);
          setLotes(lotesArray);
        } else {
          console.error('Erro na resposta da API:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erro ao buscar lotes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchLotes();
    }
  }, [token, refreshKey]);

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'concluido':
      case 'sucesso':
        return 'bg-green-100 text-green-800';
      case 'processando':
        return 'bg-blue-100 text-blue-800';
      case 'erro':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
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

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-8">
          <div className="flex items-center justify-between">
                <div className="relative">
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full opacity-30 animate-pulse"></div>
              <div className="relative">
                <h1 className="text-3xl font-bold text-white">Lotes</h1>
                <p className="text-blue-200">Gerencie os lotes de processamento PCL</p>
              </div>
            </div>
            <UploadLoteModal onSuccess={() => setRefreshKey(k => k + 1)} />
          </div>

          <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-gray-200/50">
              <CardTitle className="flex items-center text-purple-800">
                <FileText className="mr-3 h-6 w-6" />
                Lista de Lotes
                <div className="ml-auto flex items-center space-x-2">
                  <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-purple-600 font-medium">{lotes.length} registros</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {(!lotes || lotes.length === 0) ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">Nenhum lote encontrado</p>
                  <p className="text-gray-400 text-sm">Comece fazendo upload do seu primeiro lote</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-gray-50/50">
                      <TableRow>
                        <TableHead className="font-semibold text-gray-700">ID</TableHead>
                        <TableHead className="font-semibold text-gray-700">Cliente</TableHead>
                        <TableHead className="font-semibold text-gray-700">Arquivo</TableHead>
                        <TableHead className="font-semibold text-gray-700">Status</TableHead>
                        <TableHead className="font-semibold text-gray-700">Registros</TableHead>
                        <TableHead className="font-semibold text-gray-700">Data de Criação</TableHead>
                        <TableHead className="font-semibold text-gray-700">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lotes.map((lote) => (
                        <TableRow key={lote.id} className="hover:bg-purple-50/30 transition-colors duration-200">
                          <TableCell className="font-medium text-gray-900">#{lote.id}</TableCell>
                          <TableCell className="text-gray-700">{lote.cliente}</TableCell>
                          <TableCell className="text-gray-700 font-medium">{lote.nomeArquivo}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(lote.status)}`}
                            >
                              <div className={`w-2 h-2 rounded-full mr-2 ${
                                lote.status?.toLowerCase() === 'concluido' || lote.status?.toLowerCase() === 'sucesso'
                                  ? 'bg-green-500'
                                  : lote.status?.toLowerCase() === 'processando'
                                  ? 'bg-blue-500'
                                  : lote.status?.toLowerCase() === 'erro'
                                  ? 'bg-red-500'
                                  : 'bg-gray-500'
                              }`}></div>
                              {lote.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-gray-700">
                            <div className="flex items-center space-x-1">
                              <span className="font-medium">{lote.registrosProcessados}</span>
                              <span className="text-gray-400">/</span>
                              <span>{lote.registrosTotal}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {new Date(lote.dataCriacao).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
                          </TableCell>
                          <TableCell>
                            <Link href={`/lotes/${lote.id}`}>
                              <Button variant="ghost" size="sm" className="hover:bg-purple-100 hover:text-purple-700">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}