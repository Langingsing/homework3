# Lynx 混合聊天应用

## 项目概述
本作业实现了一个基于 Lynx 框架的混合聊天应用（Hybrid Chat App），支持多用户实时通信、消息历史记录存储和连接状态管理。应用采用前后端分离架构，前端使用 Lynx React 框架构建用户界面，后端通过 Node.js WebSocket 服务器实现实时通信功能。

## 应用操作步骤

### 1. 登录进入聊天室
1. 确保前端开发服务器和后端服务器都已启动
2. 在浏览器或 Lynx 应用中打开应用
3. 看到登录界面，在输入框中输入您的用户 ID（任意字符串即可）
4. 点击「Join Chat」按钮或按 Enter 键进入聊天室

![登录界面](./img/login.jpg)

### 2. 聊天操作
1. **发送消息**：
   - 在底部输入框中输入要发送的消息
   - 点击右侧的「Send」按钮或按 Enter 键发送
   - 消息发送后，输入框会自动清空

2. **查看消息**：
   - 聊天消息会显示在消息列表中
   - 自己发送的消息显示在右侧，背景色为紫色
   - 其他用户发送的消息显示在左侧，背景色为青色
   - 每条消息都显示发送者 ID 和发送时间

3. **查看连接状态**：
   - 顶部状态栏显示当前连接状态
   - 🟢 Connected：表示已成功连接到服务器
   - 🔴 Disconnected：表示与服务器断开连接

实测环境：一台安卓手机，和一个安卓模拟器

实机截图：
![实机](./img/mobile.jpg)

模拟器截图：
![模拟器](./img/emulator.png)
成功实现相互聊天

### 3. 退出和重新进入
1. **退出聊天**：直接关闭应用或刷新页面即可退出
2. **重新进入**：再次打开应用，使用相同或不同的用户 ID 登录
3. **消息历史**：重新进入后会自动加载之前的聊天记录

## 技术栈

### 前端
- **框架**: Lynx React (@lynx-js/react)
- **语言**: TypeScript
- **构建工具**: rspeedy (@lynx-js/rspeedy)
- **状态管理**: React Hooks (useState, useEffect, useRef)
- **存储**: 浏览器 localStorage

### 后端
- **运行环境**: Node.js (>=18)
- **通信协议**: WebSocket (ws 库)
- **存储**: 文件系统 (JSON 文件)
- **开发工具**: nodemon

## 项目结构

```
3-lynx/
├── src/                    # 前端代码目录
│   ├── App.tsx            # 主应用组件
│   ├── App.css            # 应用样式
│   ├── index.tsx          # 应用入口
│   ├── __tests__/         # 测试文件目录
│   ├── assets/            # 静态资源目录
│   └── rspeedy-env.d.ts   # 环境类型定义
├── server/                # 后端代码目录
│   ├── index.js           # WebSocket 服务器实现
│   └── package.json       # 后端依赖配置
├── lynx.config.ts         # Lynx 框架配置
├── package.json           # 前端依赖配置
├── tsconfig.json          # TypeScript 配置
└── README.md              # 项目说明文档
```

## 核心功能实现

### 1. 用户登录系统
- 用户通过输入 ID 加入聊天室
- 登录界面包含应用标题、说明文字和输入表单
- 验证用户 ID 非空后建立 WebSocket 连接

### 2. 实时消息通信
- 基于 WebSocket 协议实现双向实时通信
- 消息格式：包含 ID、用户 ID、内容和时间戳
- 消息发送后立即清空输入框
- 支持按 Enter 键发送消息

### 3. 消息历史记录
- 前端使用 localStorage 存储历史消息
- 后端使用 JSON 文件持久化保存所有消息
- 新用户加入时自动获取完整消息历史

### 4. 连接状态管理
- 显示当前连接状态（🟢 已连接 / 🔴 已断开）
- 自动处理连接异常和重连
- 实时更新用户界面状态

### 5. 用户界面设计
- 响应式布局，适配不同设备尺寸
- 区分发送和接收的消息样式
- 显示消息发送时间和用户 ID
- 现代化深色主题设计

## 关键代码分析

### 前端核心代码 (`src/App.tsx`)

```typescript
// WebSocket 连接建立
const connectWebSocket = () => {
  if (!userId.trim()) return;
  try {
    const ws = new WebSocket('ws://localhost:3001');
    wsRef.current = ws;
    // 事件处理...
  } catch (error) {
    console.error('Failed to connect WebSocket:', error);
  }
};

// 消息发送函数
const sendMessage = () => {
  if (!message.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
  const newMessage = {
    id: Date.now().toString(),
    userId,
    content: message,
    timestamp: Date.now()
  };
  wsRef.current.send(JSON.stringify(newMessage));
  setMessage('');
};
```

### 后端核心代码 (`server/index.js`)

```javascript
// WebSocket 服务器初始化
const wss = new WebSocketServer({
  port: 3001,
  host: '0.0.0.0'
});

// 客户端连接处理
wss.on('connection', (ws) => {
  console.log('New client connected');
  clients.add(ws);
  // 发送历史消息
  messages.forEach((msg) => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  });
  // 消息处理和广播...
});
```

## 应用运行与测试

### 前端开发服务器
```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

### 后端服务器
```bash
# 进入服务器目录
cd server

# 安装依赖
npm install

# 启动服务器
npm start

# 开发模式（自动重启）
npm run dev
```

### 构建与预览
```bash
# 构建生产版本
pnpm build

# 预览生产版本
pnpm preview
```

### 测试
```bash
pnpm test
```

## 功能特性总结

1. ✅ 多用户实时聊天功能
2. ✅ 用户身份验证系统
3. ✅ 消息历史记录持久化
4. ✅ 连接状态实时显示
5. ✅ 区分发送/接收消息样式
6. ✅ 响应式界面设计
7. ✅ 深色主题 UI
8. ✅ 支持 Enter 键发送消息

## 注意事项

- 确保 Node.js 版本 >= 18
- 前端和后端服务器需要同时运行
- 首次运行时需要分别安装前后端依赖
- 消息历史存储在服务器的 `messages.json` 文件中
- 前端本地存储在浏览器的 localStorage 中
