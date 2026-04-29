# FocusLand v0.1

FocusLand 是一个面向专注学习和自我管理的 MVP 应用，包含 React 前端与 Spring Boot 后端。产品核心是番茄钟、目标计划、每日待办、便签记录、AI 伙伴和可成长的小岛。

## 项目结构

```text
focusland-server/   Spring Boot 后端 API
focusland-web/      React + Vite 前端 App
```

## 主要功能

- 首页：每日进度、待办、写给自己的话、多条便签记录本。
- 计划：长期目标、本周目标、今日目标、日历完成记录、目标左滑操作。
- 番茄钟：开始、暂停、重置、完成，并与待办和目标联动。
- 小岛：外层预览图，点击进入 Three.js 低多边形 3D 岛屿编辑器。
- 3D 装扮系统：Orbit/Zoom 相机、prefab 放置、删除选中对象、昼夜切换、JSON 保存/加载。
- AI 伙伴：基础聊天陪伴与专注提醒演示。
- 我的：用户数据、偏好设置入口。

## 本地启动

先启动后端：

```powershell
cd "F:\focusland code\focusland-server"
mvn spring-boot:run
```

后端地址：

```text
http://localhost:8080/api
```

再启动前端：

```powershell
cd "F:\focusland code\focusland-web"
npm install
npm run dev
```

前端地址：

```text
http://127.0.0.1:5173/
```

Vite 已配置 `/api` 代理到 Spring Boot 后端。

## 验证命令

前端构建：

```powershell
cd "F:\focusland code\focusland-web"
npm run build
```

后端测试：

```powershell
cd "F:\focusland code\focusland-server"
mvn test
```

## 技术栈

- Frontend: React, TypeScript, Vite, lucide-react
- 3D Engine: Three.js, OrbitControls, low-poly mesh factory
- Backend: Spring Boot 3.2, Spring Data JPA, H2
- Design: Apple-like glass UI, rounded controls, mobile-first app shell

## 当前说明

这是 MVP 版本，重点覆盖完整用户路径和可交互原型。部分数据仍为本地演示状态，后续可继续接入登录态、持久化用户装扮、AI 模型服务和正式数据库。
