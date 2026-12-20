# 学七馍

<img src="assets/icon.svg" alt="白吉馍图标" width="120">

**Seven Bites Learning** 是按照作者学习习惯整理出的一套学习 Skill 。学一份讲义时，知道每个定义和公式之外，更希望弄清楚它在解决什么问题，前一步怎么走到后一步，以及真正做题或使用这个方法时该怎样操作。讲义有时写得很简略，照着目录逐页复述并不能把这些地方讲清楚。

这个 Skill 会先看材料的范围和主线，再选一个具体例子或讲义立体贯穿讲解。它尽量照顾讲义原有的知识点，但可以调整顺序和详略。遇到推导跳步，会补出中间过程。必要时画图，也可以引用核实过的页码。讲完一个相对完整的单元后，会给几道选择题，并直接附上答案和理由，保证学习的一致性体验。

也可以将这个 skill 用于论文阅读和代码复现。它会像掰馍一样一步一步帮你拆解论文逻辑、训练流程和代码结构设计，并给出合适的代码撰写指引，帮助你快速掌握一门编程语言的实践。

具体规则写在 [SKILL.md](SKILL.md)。

## 安装

如果使用 Codex，并且已经安装 Node.js 22.20 或更高版本，可以运行下面这条命令，将它装到当前用户的 Codex Skill 目录：

```powershell
npx skills add weyw-seven/xueqimo -g -a codex --copy -y
```

也可以在 GitHub 页面下载仓库 ZIP，解压后保留 `SKILL.md`、`agents/`、`assets/` 的相对位置，再放入所用客户端的 Skill 目录。技能内部名称是 `seven-bites-learning`，显示名是“学七馍”。

### Claude Code

Claude Code 也能读取根目录 `SKILL.md` 的 YAML frontmatter 和教学正文。安装到 Claude Code 的个人技能目录可运行：

```powershell
npx skills add weyw-seven/xueqimo -g -a claude-code --copy -y
```

仓库同时提供 `.claude-plugin/plugin.json`，可以在仓库上一级目录运行 `claude --plugin-dir ./xueqimo` 试用 Claude Code 插件。Claude Code 使用 `SKILL.md` 内的 YAML 配置，不需要另造一个 `claude.yaml`；OpenAI 专用的 `agents/openai.yaml` 不影响 Claude Code 的教学规则。

## 怎么用

上传讲义后，可以直接说：

> 用学七馍讲这份单纯形法讲义。

如果只卡在一处，也可以指出页码和具体步骤，让它从那里接着讲。

## 文件与许可

本项目按 [MIT License](LICENSE) 开源。
