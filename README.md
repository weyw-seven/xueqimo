# 学七馍

<img src="assets/icon.svg" alt="白吉馍图标" width="120">

**Seven Bites Learning** 是我整理的一套讲解方式。学一份讲义时，知道每个定义和公式的意思还不够，我更希望弄清楚它在解决什么问题，前一步怎么走到后一步，以及真正做题或使用这个方法时该怎样操作。讲义有时写得很简略，照着目录逐页复述并不能把这些地方讲清楚。

这个 Skill 会先看材料的范围和主线，再选一个具体例子贯穿讲解。它尽量照顾讲义原有的知识点，但可以调整顺序和详略；遇到推导跳步，会补出中间过程。必要时画图，也可以引用核实过的页码。讲完一个相对完整的单元后，会给几道选择题，并直接附上答案和理由，不让学习过程停在“你先想一想”。动手实践可以另外提出，但不是每次讲解的必选项。

具体规则写在 [SKILL.md](SKILL.md)。

## 安装

如果使用 Codex，并且已经安装 Node.js 22.20 或更高版本，可以运行下面这条命令，将它装到当前用户的 Codex Skill 目录：

```powershell
npx skills add weyw-seven/xueqimo -g -a codex --copy -y
```

这里使用的是 [skills CLI](https://github.com/vercel-labs/skills)。`-g` 表示对当前用户生效，`-a codex` 指定 Codex，`--copy` 将文件复制到技能目录，`-y` 跳过交互确认。若想只在当前项目使用，去掉 `-g`。这条命令不会自动把技能装进 ChatGPT 网页中的个人技能列表；在 ChatGPT 中可通过技能编辑器导入本仓库的技能文件。

也可以在 GitHub 页面下载仓库 ZIP，解压后保留 `SKILL.md`、`agents/`、`assets/` 的相对位置，再放入所用客户端的 Skill 目录。技能内部名称是 `seven-bites-learning`，显示名是“学七馍”。

### Claude Code

Claude Code 也能读取根目录 `SKILL.md` 的 YAML frontmatter 和教学正文。安装到 Claude Code 的个人技能目录可运行：

```powershell
npx skills add weyw-seven/xueqimo -g -a claude-code --copy -y
```

仓库同时提供 `.claude-plugin/plugin.json`，可以在仓库上一级目录运行 `claude --plugin-dir ./xueqimo` 试用 Claude Code 插件。Claude Code 使用 `SKILL.md` 内的 YAML 配置，不需要另造一个 `claude.yaml`；OpenAI 专用的 `agents/openai.yaml` 不影响 Claude Code 的教学规则。

## 怎么用

上传讲义后，可以直接说：

> 用学七馍讲这份单纯形法讲义。先从它要解决的问题讲起，尽量覆盖讲义内容，把换基和比值检验之间的思路补清楚。每讲完一个单元给我几道选择题，附答案和解析。暂时不用安排动手实践。

如果只卡在一处，也可以指出页码和具体步骤，让它从那里接着讲。

## 学习面板原型

[`study-panel/`](study-panel/) 是另一个可选组件，面向 ChatGPT 桌面端的本地会话。它提供可手动打开的讲义目录、概念关系图和侧栏提问框。侧栏问答使用独立的 OpenAI API 请求，不占用主聊天的讲解。安装步骤、密钥配置和目前的限制见 [面板说明](study-panel/README.md)。

## 普通聊天的侧栏

普通 ChatGPT 聊天需要远程 MCP App，源码见 [`web-panel/`](web-panel/)。它申请会话右侧的面板入口，界面采用浅色简约样式。部署并连接插件之后才能验证入口；本地 stdio 插件无法直接在普通聊天中打开。侧栏独立问答还需要在托管环境配置 `OPENAI_API_KEY`。

## 文件与许可

`SKILL.md` 是教学规则，`agents/openai.yaml` 是名称及图标配置，`assets/icon.svg` 是卡通白吉馍图标，`assets/baijimo-generated.png` 是生成的图标原稿。本项目按 [MIT License](LICENSE) 开源。
