# PDF OCR 批量信息提取应用 - 技术方案

## 一、项目概述

### 1.1 需求描述
从多个"算力设备集成业务验收单"PDF文件中**批量**自动提取以下信息：
- **数量**：产品数量
- **备注**：产品备注信息（如PO号）
- **交付地址**：包含地址、联系人、电话

### 1.2 核心功能
- ✅ 支持多文件同时上传
- ✅ 批量OCR识别处理
- ✅ 实时显示处理进度
- ✅ 结果表格展示
- ✅ 导出Excel文件

### 1.3 示例输出
| 文件名 | 数量 | 备注 | 交付地址 |
|--------|------|------|----------|
| 验收单1.pdf | 15 | P025032700213 | 杭州市滨江区滨和路598号星耀中心 刘佳杰 +8618957166656 |
| 验收单2.pdf | 20 | P025032700214 | 北京市海淀区中关村大街1号 张三 +8613800138000 |

---

## 二、技术选型

| 模块 | 技术方案 | 说明 |
|------|----------|------|
| 后端框架 | FastAPI | 高性能异步框架，自带Swagger文档 |
| OCR服务 | 外部接口 | 调用 `http://192.168.132.104:8776/file_parse` |
| 前端框架 | React + Vite | 现代化前端构建工具，开发体验好 |
| UI组件 | Ant Design | 企业级UI组件库 |
| HTTP请求 | Axios | 前端HTTP客户端 |

---

## 三、系统架构

```
┌─────────────────┐     HTTP      ┌─────────────────┐     HTTP      ┌─────────────────┐
│                 │   (上传PDF)   │                 │   (转发PDF)   │                 │
│   React 前端    │ ────────────► │  FastAPI 后端   │ ────────────► │   OCR 服务      │
│   (端口:5173)   │ ◄──────────── │   (端口:8000)   │ ◄──────────── │ (192.168.132.104│
│                 │   (JSON结果)  │                 │  (md_content) │     :8776)      │
└─────────────────┘               └─────────────────┘               └─────────────────┘
                                           │
                                           ▼
                                  ┌─────────────────┐
                                  │  提取关键信息   │
                                  │  数量/备注/地址 │
                                  └─────────────────┘
```

---

## 四、目录结构

```
ocr/
├── backend/
│   ├── main.py              # FastAPI 主程序
│   ├── ocr_service.py       # OCR处理服务
│   ├── excel_service.py     # Excel导出服务
│   ├── requirements.txt     # Python依赖
│   └── uploads/             # 临时上传目录
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUploader.jsx   # 批量上传组件
│   │   │   └── ResultTable.jsx    # 结果表格组件
│   │   ├── App.jsx          # 主组件
│   │   ├── App.css          # 样式
│   │   └── main.jsx         # 入口
│   ├── package.json
│   └── vite.config.js
│
└── solution.md              # 本文档
```

---

## 五、后端 API 设计

### 5.1 批量上传并解析PDF

**接口**: `POST /api/batch-extract`

**请求**: `multipart/form-data`
| 参数 | 类型 | 说明 |
|------|------|------|
| files | File[] | 多个PDF文件 |

**响应**: `application/json`
```json
{
  "success": true,
  "total": 3,
  "results": [
    {
      "filename": "验收单1.pdf",
      "success": true,
      "data": {
        "quantity": "15",
        "remark": "P025032700213",
        "delivery_address": "杭州市滨江区滨和路598号星耀中心 刘佳杰 +8618957166656"
      }
    },
    {
      "filename": "验收单2.pdf",
      "success": true,
      "data": {
        "quantity": "20",
        "remark": "P025032700214",
        "delivery_address": "北京市海淀区中关村大街1号 张三 +8613800138000"
      }
    },
    {
      "filename": "验收单3.pdf",
      "success": false,
      "error": "无法识别文件内容"
    }
  ]
}
```

### 5.2 导出Excel

**接口**: `POST /api/export-excel`

**请求**: `application/json`
```json
{
  "results": [
    {"filename": "xxx.pdf", "quantity": "15", "remark": "P0xxx", "delivery_address": "xxx"}
  ]
}
```

**响应**: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` (Excel文件流)

---

## 六、外部OCR接口

### 6.1 接口信息

**URL**: `POST http://192.168.132.104:8776/file_parse`

**请求参数** (`multipart/form-data`):
| 参数 | 值 | 说明 |
|------|-----|------|
| backend | vlm-vllm-async-engine | 后端引擎 |
| lang_list | ["ch"] | 语言列表 |
| return_md | true | 返回Markdown格式 |
| table_enable | true | 启用表格识别 |
| files | File | PDF文件 |

**响应示例**:
```json
{
  "backend": "vlm-vllm-async-engine",
  "version": "2.6.2",
  "results": {
    "文件名": {
      "md_content": "# 算力设备集成业务验收单\n...<table>...</table>..."
    }
  }
}
```

---

## 七、核心提取逻辑

### 7.1 从md_content提取字段

```python
from bs4 import BeautifulSoup
import re

def extract_fields(md_content: str) -> dict:
    result = {"quantity": "", "remark": "", "delivery_address": ""}

    # 解析产品详情表格 (第一个表格)
    soup = BeautifulSoup(md_content, 'html.parser')
    tables = soup.find_all('table')

    if len(tables) >= 1:
        # 第一个表格：产品详情 - 提取数量和备注
        rows = tables[0].find_all('tr')
        if len(rows) >= 2:
            cols = rows[1].find_all('td')
            if len(cols) >= 4:
                result["quantity"] = cols[2].get_text(strip=True)  # 数量
                result["remark"] = cols[3].get_text(strip=True)    # 备注

    if len(tables) >= 2:
        # 第二个表格：交付情况 - 提取交付地址
        first_cell = tables[1].find('td')
        if first_cell:
            addr_text = first_cell.get_text(strip=True)
            # 去掉"交付地址："前缀
            addr_text = re.sub(r'^交付地址[：:]', '', addr_text)
            result["delivery_address"] = addr_text

    return result
```

---

## 八、依赖安装

### 8.1 后端依赖 (requirements.txt)
```
fastapi==0.104.1
uvicorn==0.24.0
python-multipart==0.0.6
httpx==0.25.2            # 异步HTTP客户端，调用OCR接口
beautifulsoup4==4.12.2   # HTML解析，提取表格数据
openpyxl==3.1.2          # Excel导出
aiofiles==23.2.1         # 异步文件处理
```

### 8.2 前端依赖
```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install antd axios file-saver    # file-saver用于下载Excel
```

---

## 九、启动方式

### 9.1 启动后端
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 9.2 启动前端
```bash
cd frontend
npm install
npm run dev
```

---

## 十、前端界面设计

### 10.1 主界面布局
```
┌──────────────────────────────────────────────────────────┐
│                   PDF批量信息提取工具                      │
├──────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────┐  │
│  │                                                    │  │
│  │     📁 点击或拖拽上传PDF文件（支持多选）            │  │
│  │                                                    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  已选择: 3个文件    [开始处理]    [清空]                  │
│                                                          │
│  处理进度: ████████████░░░░░░░░ 60% (3/5)                │
├──────────────────────────────────────────────────────────┤
│  [导出Excel]                                             │
│  ┌────────┬────────┬──────────────┬────────────────────┐ │
│  │ 文件名  │  数量  │     备注     │     交付地址       │ │
│  ├────────┼────────┼──────────────┼────────────────────┤ │
│  │ 1.pdf  │   15   │ P0250327... │ 杭州市滨江区...     │ │
│  │ 2.pdf  │   20   │ P0250327... │ 北京市海淀区...     │ │
│  │ 3.pdf  │   ❌   │    识别失败   │        -          │ │
│  └────────┴────────┴──────────────┴────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## 十一、注意事项

1. **OCR服务**: 确保 `http://192.168.132.104:8776` 服务可访问
2. **CORS配置**: 后端需配置跨域允许前端访问
3. **文件大小**: 建议单个文件不超过10MB，批量上传不超过20个文件
4. **并发处理**: 后端使用异步处理，避免大量文件时阻塞
5. **错误处理**: 单个文件识别失败不影响其他文件处理
6. **网络超时**: 调用OCR接口时设置合理的超时时间（建议60秒/文件）

