# 学七馍 · Seven Bites Learning

![卡通白吉馍图标](assets/icon.svg)

一个面向讲义、教材、论文与算法自学的教学 Skill。先抓住核心问题和知识路线，再用贯穿实例把概念、推导与方法细节讲透。它尽可能覆盖原材料，同时允许调整讲解顺序和详略，并明确区分材料原意、补充解释和评价。

**Seven Bites Learning** is a systematic tutoring skill for working through lectures, textbooks, papers, and algorithms. It connects the central question, derivations, examples, and practical details in one continuous explanation.

## 它会怎样讲

- 先梳理材料范围及核心问题，再按清晰的路线连续讲述；遇到逻辑跳跃，补足中间步骤。
- 尽可能覆盖原讲义的重要内容，并说明讲解顺序、重点与取舍；可引用核实过的页码、图号和公式。
- 在必要时使用准确的示意图、曲线、流程图等，配合文字与公式解释。
- 每个较完整的教学单元末尾给出几道选择题，并在同一次回答中附答案和理由，便于直接核对。
- 动手实践不是默认项目。可以在结尾询问是否需要；用户明确需要时，一次给出任务、提示及参考解法。
- 对局部疑点从卡住的那一步继续讲，随后接回主线。

完整的教学规则见 [SKILL.md](SKILL.md)。

## 安装

下载本仓库的 ZIP，解压后将整个仓库文件夹作为一个 Skill 导入支持 Skill 的客户端；也可以将包含 `SKILL.md`、`agents/` 和 `assets/` 的文件夹放入本地 Skill 目录。文件夹名称可使用 `seven-bites-learning`，其内部声明的 Skill 名称是 `seven-bites-learning`。

在 ChatGPT 的技能编辑器中，可以通过上传文件夹或 ZIP 的方式导入；实际入口以当前客户端界面为准。

## 使用示例

> 用学七馍讲解这份单纯形法讲义。先说它解决什么问题，尽量覆盖原讲义，补足推导的跳步。每讲完一个单元给我几道选择题，直接附答案和解析。暂时不安排动手实践。

也可以只指定一个卡点，例如：“从讲义第 12 页的换基步骤接着讲，解释为什么要做比值检验。”引用页码时，应先核实材料中的实际位置。

## 文件

| 路径 | 用途 |
| --- | --- |
| `SKILL.md` | 教学工作流与触发条件 |
| `agents/openai.yaml` | 展示名称、描述与图标配置 |
| `assets/icon.svg` | 可缩放的卡通白吉馍图标 |
| `assets/baijimo-generated.png` | 生成的图标原稿 |

## 许可证

MIT，见 [LICENSE](LICENSE)。
