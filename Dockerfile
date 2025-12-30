# 第一阶段：构建前端
FROM node:18-alpine AS frontend-builder
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# 第二阶段：后端 + 静态文件
FROM python:3.11-slim
WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple -r requirements.txt

COPY backend/ .
COPY --from=frontend-builder /frontend/dist /app/static

EXPOSE 8028

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8028"]

