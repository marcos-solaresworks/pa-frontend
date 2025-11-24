'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE_URL } from '@/lib/api';
import { Loader2 } from 'lucide-react';

const schema = z.object({
  clienteId: z.number().int().positive(),
  perfilProcessamentoId: z.number().int().positive(),
  nomeArquivo: z.string().min(1, 'Nome do arquivo é obrigatório'),
  arquivo: z.any().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function UploadLoteModal({ onSuccess }: { onSuccess?: () => void }) {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clientes, setClientes] = useState<Array<any>>([]);
  const [perfis, setPerfis] = useState<Array<any>>([]);

  // Debug: log quando o estado open mudar
  useEffect(() => {
    console.log('Modal open state:', open);
  }, [open]);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      clienteId: undefined as unknown as number,
      perfilProcessamentoId: undefined as unknown as number,
      nomeArquivo: '',
    }
  });

  useEffect(() => {
    const fetchClientsAndPerfis = async () => {
      try {
        const [cRes, pRes] = await Promise.all([
          fetch(`${API_BASE_URL}/clientes`, { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/processamento/perfis`, { headers: { 'Authorization': `Bearer ${token}` } }),
        ]);

        if (cRes.ok) {
          const cJson = await cRes.json();
          setClientes(cJson.clientes || []);
        }

        if (pRes.ok) {
          const pJson = await pRes.json();
          setPerfis(pJson.perfis || pJson || []);
        }
      } catch (e) {
        console.error('Erro ao buscar clientes/perfis', e);
      }
    };

    if (open) fetchClientsAndPerfis();
  }, [open, token]);

  const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remover o prefixo data:...;base64,
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });

  const onSubmit = async (data: FormValues & { arquivo?: FileList }) => {
    setIsSubmitting(true);
    try {
      const fileList = (data as any).arquivo as FileList | undefined;
      let arquivoBase64: string | undefined = undefined;
      if (fileList && fileList.length > 0) {
        arquivoBase64 = await toBase64(fileList[0]);
      }

      const payload = {
        clienteId: Number(data.clienteId),
        perfilProcessamentoId: Number(data.perfilProcessamentoId),
        arquivoBase64: arquivoBase64 || null,
        nomeArquivo: data.nomeArquivo,
      };

      const res = await fetch(`${API_BASE_URL}/lotes/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Erro: ${res.status} ${text}`);
      }

      // sucesso
      setOpen(false);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Erro ao enviar lote:', err);
      alert('Falha ao enviar lote. Verifique o console para detalhes.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
        Novo Lote
      </Button>
      
      <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="z-[100]">
        <DialogHeader>
          <DialogTitle>Novo Lote</DialogTitle>
          <DialogDescription>Preencha as informações do lote e envie o arquivo PCL (opcional).</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="cliente">Cliente</Label>
            <Select onValueChange={(v) => setValue('clienteId', Number(v))}>
              <SelectTrigger aria-label="Selecione o cliente">
                <SelectValue placeholder="Selecione o cliente" />
              </SelectTrigger>
              <SelectContent>
                {clientes.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="perfil">Perfil de Processamento</Label>
            <Select onValueChange={(v) => setValue('perfilProcessamentoId', Number(v))}>
              <SelectTrigger aria-label="Selecione o perfil">
                <SelectValue placeholder="Selecione o perfil" />
              </SelectTrigger>
              <SelectContent>
                {perfis.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="nomeArquivo">Nome do Arquivo</Label>
            <Input id="nomeArquivo" {...register('nomeArquivo')} />
            {errors.nomeArquivo && <p className="text-sm text-red-600">{(errors.nomeArquivo as any)?.message}</p>}
          </div>

          <div>
            <Label htmlFor="arquivo">Arquivo (opcional)</Label>
            <Input id="arquivo" type="file" accept="*/*" {...register('arquivo')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Fechar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Enviar Lote
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
