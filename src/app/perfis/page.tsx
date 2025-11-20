'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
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
import { Loader2, Settings } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface PerfilProcessamento {
  id: number;
  nome: string;
  descricao: string;
  clienteId: number;
  tipoArquivo: string;
  delimitador: string;
  templatePcl: string;
}

export default function PerfisPage() {
  const [perfis, setPerfis] = useState<PerfilProcessamento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    const fetchPerfis = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/processamento/perfis`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const result = await response.json();
          console.log('Resposta da API /processamento/perfis:', result);
          // Verificar se tem a propriedade perfis ou se é array direto
          const perfisArray = result.perfis || (Array.isArray(result) ? result : []);
          setPerfis(perfisArray);
        } else {
          console.error('Erro na resposta da API:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Erro ao buscar perfis:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchPerfis();
    }
  }, [token]);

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
          <div>
            <h1 className="text-3xl font-bold text-white">Perfis de Processamento</h1>
            <p className="text-blue-200">Gerencie os perfis de processamento PCL</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                Lista de Perfis
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(!perfis || perfis.length === 0) ? (
                <p className="text-center text-gray-500 py-8">
                  Nenhum perfil encontrado.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Tipo de Arquivo</TableHead>
                      <TableHead>Delimitador</TableHead>
                      <TableHead>Cliente ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {perfis.map((perfil) => (
                      <TableRow key={perfil.id}>
                        <TableCell className="font-medium">{perfil.nome}</TableCell>
                        <TableCell>{perfil.descricao}</TableCell>
                        <TableCell>{perfil.tipoArquivo}</TableCell>
                        <TableCell>{perfil.delimitador}</TableCell>
                        <TableCell>{perfil.clienteId}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}