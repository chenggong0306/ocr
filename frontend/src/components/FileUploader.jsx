import { Upload, Button, message } from 'antd';
import { InboxOutlined, DeleteOutlined } from '@ant-design/icons';

const { Dragger } = Upload;

export default function FileUploader({ fileList, setFileList, disabled }) {
  const uploadProps = {
    name: 'files',
    multiple: true,
    accept: '.pdf',
    fileList,
    beforeUpload: (file) => {
      const isPdf = file.type === 'application/pdf';
      if (!isPdf) {
        message.error('只能上传PDF文件！');
        return Upload.LIST_IGNORE;
      }
      setFileList((prev) => [...prev, file]);
      return false; // 阻止自动上传
    },
    onRemove: (file) => {
      setFileList((prev) => prev.filter((f) => f.uid !== file.uid));
    },
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <Dragger {...uploadProps} disabled={disabled}>
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">点击或拖拽PDF文件到此区域</p>
        <p className="ant-upload-hint">支持批量上传多个验收单PDF文件</p>
      </Dragger>
      
      {fileList.length > 0 && (
        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>已选择 {fileList.length} 个文件</span>
          <Button 
            icon={<DeleteOutlined />} 
            onClick={() => setFileList([])}
            disabled={disabled}
          >
            清空
          </Button>
        </div>
      )}
    </div>
  );
}

