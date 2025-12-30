import { Table, Tag, Tooltip } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

export default function ResultTable({ results }) {
  const columns = [
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
      width: 250,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'success',
      key: 'success',
      width: 80,
      render: (success, record) => (
        success ? (
          <Tag icon={<CheckCircleOutlined />} color="success">成功</Tag>
        ) : (
          <Tooltip title={record.error}>
            <Tag icon={<CloseCircleOutlined />} color="error">失败</Tag>
          </Tooltip>
        )
      ),
    },
    {
      title: '数量',
      dataIndex: ['data', 'quantity'],
      key: 'quantity',
      width: 80,
      render: (text, record) => record.success ? text : '-',
    },
    {
      title: '备注',
      dataIndex: ['data', 'remark'],
      key: 'remark',
      width: 150,
      ellipsis: true,
      render: (text, record) => record.success ? text : '-',
    },
    {
      title: '交付地址',
      dataIndex: ['data', 'delivery_address'],
      key: 'delivery_address',
      ellipsis: true,
      render: (text, record) => record.success ? (
        <Tooltip title={text}>{text}</Tooltip>
      ) : '-',
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={results.map((item, index) => ({ ...item, key: index }))}
      pagination={false}
      size="middle"
      scroll={{ y: 400 }}
    />
  );
}

