# 网页版学习面板

这里是普通 ChatGPT 聊天所需的远程 MCP App 源码。与 `study-panel/` 的本地 stdio 插件不同，远程版通过站点的 `/mcp` 端点提供工具，并用 `thread` 入口申请在会话右侧显示。

面板包括讲义目录、概念关系图和独立的提问框。主聊天可以继续讲解。面板中的回答由站点后端单独调用模型，需在部署环境中配置 `OPENAI_API_KEY`。浏览器的目录和概念内容目前保存在本地存储中。

使用 ChatGPT Sites 部署时，先把 `.openai/hosting.example.json` 复制为 `.openai/hosting.json`，填写你自己的 Site `project_id`。该示例已经声明了 MCP 能力。构建与检查：

```sh
node scripts/build.mjs
node scripts/validate-artifact.mjs
```

构建脚本把 `worker/panel.html` 嵌入 `dist/server/index.js`。不要把密钥写进源码。ChatGPT 是否展示右侧入口还需要在部署并连接插件后实测。
