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
import { Loader2, Users } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import NovoClienteModal from '@/components/NovoClienteModal';

interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  empresa: string;
  dataCriacao: string;
  ativo: boolean;
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const { token } = useAuth();

  useEffect(() => {
    const fetchClientes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/clientes`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const result = await response.json();
          console.log('Resposta da API /clientes:', result);
          // A resposta tem a estrutura { clientes: [...], total: number }
          const clientesArray = result.clientes || [];
          setClientes(clientesArray);
        } else {
          console.error('Erro na resposta da API:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erro ao buscar clientes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchClientes();
    }
  }, [token, refreshKey]);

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
        <div className="space-y-6">
          <div className="flex items-center justify-between">
                <div className="relative">
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full opacity-30 animate-pulse"></div>
              <div className="relative">
                <h1 className="text-3xl font-bold text-white">Clientes</h1>
                <p className="text-blue-200">Gerencie os clientes da plataforma</p>
              </div>
            </div>
            <NovoClienteModal onSuccess={() => setRefreshKey(prev => prev + 1)} />
          </div>

          <Card className="bg-white/80 backdrop-blur-sm border-gray-200/50 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200/50">
              <CardTitle className="flex items-center text-blue-800">
                <Users className="mr-3 h-6 w-6" />
                Lista de Clientes
                <div className="ml-auto flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-blue-600 font-medium">{clientes.length} registros</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {(!clientes || clientes.length === 0) ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">Nenhum cliente encontrado</p>
                  <p className="text-gray-400 text-sm">Comece criando seu primeiro cliente</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-gray-50/50">
                      <TableRow>
                        <TableHead className="font-semibold text-gray-700">Nome</TableHead>
                        <TableHead className="font-semibold text-gray-700">Email</TableHead>
                        <TableHead className="font-semibold text-gray-700">Empresa</TableHead>
                        <TableHead className="font-semibold text-gray-700">Telefone</TableHead>
                        <TableHead className="font-semibold text-gray-700">Status</TableHead>
                        <TableHead className="font-semibold text-gray-700">Data de Criação</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clientes.map((cliente) => (
                        <TableRow key={cliente.id} className="hover:bg-blue-50/30 transition-colors duration-200">
                          <TableCell className="font-medium text-gray-900">{cliente.nome}</TableCell>
                          <TableCell className="text-gray-700">{cliente.email}</TableCell>
                          <TableCell className="text-gray-700">{cliente.empresa}</TableCell>
                          <TableCell className="text-gray-700">{cliente.telefone}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                cliente.ativo
                                  ? 'bg-green-100 text-green-800 border border-green-200'
                                  : 'bg-red-100 text-red-800 border border-red-200'
                              }`}
                            >
                              <div className={`w-2 h-2 rounded-full mr-2 ${
                                cliente.ativo ? 'bg-green-500' : 'bg-red-500'
                              }`}></div>
                              {cliente.ativo ? 'Ativo' : 'Inativo'}
                            </span>
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {new Date(cliente.dataCriacao).toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                            })}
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