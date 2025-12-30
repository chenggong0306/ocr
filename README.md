# PDF OCR 批量信息提取工具

从验收单 PDF 中批量提取数量、备注、交付地址等信息，支持导出 Excel。

## Docker 部署

```bash
# 构建并启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

访问地址：`http://IP:8028`

## 配置

修改 `backend/ocr_service.py` 中的 VLM API 地址：

```python
VLM_API_URL = "http://192.168.132.104:30000/v1/chat/completions"
```

## 目录结构

```
├── Dockerfile          # 统一构建文件
├── docker-compose.yml  # 容器编排
├── backend/            # 后端 FastAPI
│   ├── main.py         # 主程序
│   ├── ocr_service.py  # OCR 服务
│   └── excel_service.py# Excel 导出
└── frontend/           # 前端 React
    └── src/
```

## 本地开发

### 后端
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8028
```

### 前端
```bash
cd frontend
npm install
npm run dev
```

## 使用

1. 打开页面
2. 点击或拖拽上传 PDF 文件（支持多选）
3. 点击"开始处理"
4. 查看提取结果
5. 点击"导出 Excel"下载结果

## API

- `POST /api/batch-extract` - 批量上传 PDF 并提取信息
- `POST /api/export-excel` - 导出 Excel 文件

