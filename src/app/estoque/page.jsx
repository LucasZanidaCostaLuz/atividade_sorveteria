'use client';
import { useEffect, useState } from 'react';
import { Table, Button, Form, Select, InputNumber, DatePicker, Alert } from 'antd';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function Estoque() {
  const router = useRouter();
  const [sorvetes, setSorvetes] = useState([]);
  const [alerta, setAlerta] = useState(null);
  const [form] = Form.useForm();

  const carregarDados = async () => {
    const { data } = await axios.get('/api/estoque');
    setSorvetes(data.sorvetes.sort((a, b) => a.sabor.localeCompare(b.sabor)));
  };

  const registrarMovimentacao = async (values) => {
    const usuario = JSON.parse(sessionStorage.getItem('usuario'));
    const { data } = await axios.post('/api/estoque', {
      ...values,
      usuario_id: usuario.id,
    });
    if (data.alerta) setAlerta(`Atenção! Estoque abaixo do mínimo: ${data.estoqueAtual} unidades`);
    form.resetFields();
    carregarDados();
  };

  useEffect(() => {
    if (!sessionStorage.getItem('usuario')) return router.replace('/');
    carregarDados();
  }, [router]);

  const colunas = [
    { title: 'sorvete', dataIndex: 'sabor' },
    { title: 'Estoque Atual', dataIndex: 'estoque_atual' },
    { title: 'Estoque Mínimo', dataIndex: 'estoque_minimo' },
  ];

  return (
    <div>
      <Button onClick={() => router.replace('/home')}>Voltar</Button>
      <h1>Gestão de Estoque</h1>
      {alerta && <Alert message={alerta} type="warning" closable onClose={() => setAlerta(null)} />}
      <Form form={form} layout="inline" onFinish={registrarMovimentacao}>
        <Form.Item name="sabor" rules={[{ required: true }]}>
          <Select placeholder="sorvete">
            {sorvetes.map((l) => (
              <Select.Option key={l.id} value={l.id}>
                {l.sabor}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="tipo" rules={[{ required: true }]}>
          <Select placeholder="Tipo">
            <Select.Option value="entrada">Entrada</Select.Option>
            <Select.Option value="saida">Saída</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item name="quantidade" rules={[{ required: true }]}>
          <InputNumber placeholder="Quantidade" min={1} />
        </Form.Item>
        <Form.Item name="data_movimentacao">
          <DatePicker placeholder="Data" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            Registrar
          </Button>
        </Form.Item>
      </Form>
      <h2>Estoque Atual</h2>
      <Table columns={colunas} dataSource={sorvetes} rowKey="id" />
    </div>
  );
}