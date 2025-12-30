import { useState } from 'react';
import { Card, Button, Progress, Space, message, ConfigProvider } from 'antd';
import { CloudUploadOutlined, DownloadOutlined } from '@ant-design/icons';
import axios from 'axios';
import { saveAs } from 'file-saver';
import FileUploader from './components/FileUploader';
import ResultTable from './components/ResultTable';
import zhCN from 'antd/locale/zh_CN';
import './App.css';

const API_BASE = import.meta.env.PROD ? '' : 'http://localhost:8000';

function App() {
  const [fileList, setFileList] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleProcess = async () => {
    if (fileList.length === 0) {
      message.warning('请先选择PDF文件');
      return;
    }

    setLoading(true);
    setProgress(0);
    setResults([]);

    const formData = new FormData();
    fileList.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const response = await axios.post(`${API_BASE}/api/batch-extract`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const percent = Math.round((e.loaded / e.total) * 50);
          setProgress(percent);
        },
      });

      setProgress(100);
      setResults(response.data.results);

      const successCount = response.data.results.filter(r => r.success).length;
      message.success(`处理完成！成功: ${successCount}/${response.data.total}`);
    } catch (error) {
      message.error('处理失败: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    const successResults = results.filter(r => r.success).map(r => ({
      filename: r.filename,
      quantity: r.data.quantity,
      remark: r.data.remark,
      delivery_address: r.data.delivery_address,
    }));

    if (successResults.length === 0) {
      message.warning('没有可导出的数据');
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE}/api/export-excel`,
        { results: successResults },
        { responseType: 'blob' }
      );
      saveAs(response.data, '提取结果.xlsx');
      message.success('导出成功');
    } catch (error) {
      message.error('导出失败');
    }
  };

  return (
    <ConfigProvider locale={zhCN}>
      <div className="app-container">
        <Card title="PDF 批量信息提取工具" className="main-card">
          <FileUploader
            fileList={fileList}
            setFileList={setFileList}
            disabled={loading}
          />

          <Space style={{ marginBottom: 20 }}>
            <Button
              type="primary"
              icon={<CloudUploadOutlined />}
              onClick={handleProcess}
              loading={loading}
              disabled={fileList.length === 0}
            >
              开始处理
            </Button>

            {results.length > 0 && (
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExport}
              >
                导出Excel
              </Button>
            )}
          </Space>

          {loading && (
            <Progress percent={progress} status="active" style={{ marginBottom: 20 }} />
          )}

          {results.length > 0 && <ResultTable results={results} />}
        </Card>
      </div>
    </ConfigProvider>
  );
}

export default App;
