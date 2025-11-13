'use client';
import { useEffect, useState } from 'react';
import { Table, Button, Form, Input, InputNumber, Modal } from 'antd';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function sorvetes() {
  const router = useRouter();
  const [sorvetes, setSorvetes] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [filtroSabor, setFiltroSabor] = useState('');
  const [form] = Form.useForm();
  const [modal, contextHolder] = Modal.useModal();

  const carregarsorvetes = async () => {
    const { data } = await axios.get('/api/sorvete');
    setSorvetes(data);
  };

  useEffect(() => {
    if (!sessionStorage.getItem('usuario')) return router.replace('/');
    carregarsorvetes();
  }, [router]);

  const editar = (sorvete) => {
    setEditandoId(sorvete.id);
    form.setFieldsValue(sorvete);
  };

  const salvarsorvete = async (values) => {
    editandoId
      ? await axios.put(`/api/sorvete/${editandoId}`, values)
      : await axios.post('/api/sorvete', values);
    form.resetFields();
    setEditandoId(null);
    carregarsorvetes();
  };

  const removersorvete = (id) => {
    modal.confirm({
      title: 'Confirmar exclusão?',
      content: 'Esta ação não pode ser desfeita.',
      okText: 'Sim',
      cancelText: 'Não',
      onOk: async () => {
        await axios.delete(`/api/sorvete/${id}`);
        carregarsorvetes();
      },
    });
  };

  const colunas = [
    { title: 'Sabor', dataIndex: 'sabor', key: 'sabor' },
    { title: 'Estoque Mínimo', dataIndex: 'estoque_minimo', key: 'estoque_minimo' },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_, l) => (
        <>
          <Button onClick={() => editar(l)}>Editar</Button>
          <Button danger onClick={() => removersorvete(l.id)}>
            Apagar
          </Button>
        </>
      ),
    },
  ];

  const sorvetesFiltrados = sorvetes.filter((l) =>
    l.sabor.toLowerCase().includes(filtroSabor.toLowerCase()),
  );

  return (
    <div>
      {contextHolder}
      <Button onClick={() => router.replace('/home')}>Voltar Home</Button>
      <h1>sorvetes</h1>
      <Form form={form} layout="inline" onFinish={salvarsorvete}>
        <Form.Item name="sabor" rules={[{ required: true }]}>
          <Input placeholder="Sabor" />
        </Form.Item>
        <Form.Item name="estoque_minimo" rules={[{ required: true }]}>
          <InputNumber placeholder="Estoque Mínimo" min={0} style={{ width: 150 }} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">
            {editandoId ? 'Salvar' : 'Adicionar'}
          </Button>
        </Form.Item>
      </Form>
      <Input
        placeholder="Buscar sorvete"
        value={filtroSabor}
        onChange={(e) => setFiltroSabor(e.target.value)}
        allowClear
      />
      <Table columns={colunas} dataSource={sorvetesFiltrados} rowKey="id" />
    </div>
  );
}