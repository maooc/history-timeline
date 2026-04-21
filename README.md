# 历史时间轴

## 项目介绍

历史时间轴展示系统，以时间为线索展示事件发展历程。

## 功能特点

- 螺旋时间轴展示
- 事件节点分布
- 时间线导航
- 事件详情展示
- 支持多种时间尺度

## 技术栈

- [Three.js](https://threejs.org/) - 图形库
- [Vite](https://vitejs.dev/) - 构建工具
- HTML5 + CSS3 + ES6+

## 安装与运行

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

## 项目结构

```
├── index.html      # HTML 入口
├── main.js         # 主逻辑
├── style.css       # 样式文件
├── package.json    # 项目配置
├── Dockerfile      # Docker 部署配置
└── README.md       # 项目说明
```

## Docker 部署

```bash
# 构建镜像
docker build -t history-timeline .

# 运行容器
docker run -d -p 8080:80 history-timeline
```

## 交互操作

- 鼠标悬停：显示事件概要
- 点击事件：查看详情
- 拖拽：旋转时间轴
- 滚轮：缩放视图

## 许可证

MIT
