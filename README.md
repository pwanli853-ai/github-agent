# GitHub Weekly Agent

一个面向中文用户的开源项目周报智能体。

它会自动抓取 GitHub 热门开源仓库，使用 DeepSeek 生成中文结构化总结，将结果归档为 `JSON` 和 `Markdown`，并通过网页展示历史周报；同时支持 GitHub Actions 定时执行，以及可选的微信消息推送。

## 项目亮点

- 自动抓取近 7 天内创建、按 `stars` 排序的热门 GitHub 仓库
- 使用 DeepSeek 生成中文结构化总结，而不是自由文本
- 支持每周报告归档，保存为 `JSON` 和 `Markdown`
- 提供首页预览、历史列表页、历史详情页
- 支持 GitHub Actions 每周自动生成
- 支持通过 PushPlus 将周报摘要推送到微信
- 针对大模型返回的非严格 JSON 增加自动修复兜底，提高自动化稳定性

## 适用场景

- 跟踪每周值得关注的开源项目
- 做中文技术周报或内容选题
- 学习如何构建一个完整的 AI Agent 应用
- 作为 AI 应用 / AI Agent / 全栈 AI 产品工程岗位的项目作品

## 技术栈

- `Next.js 16`
- `TypeScript`
- `React 19`
- `GitHub REST API`
- `DeepSeek Chat API`
- `Zod`
- `GitHub Actions`
- `PushPlus`

## 项目结构

```text
src/
  app/
    api/
    reports/
  lib/
    github.ts
    weekly-report-agent.ts
    report-storage.ts
    archive-weekly-report.ts
    push-notification.ts
scripts/
  archive-weekly-report.ts
data/
  reports/
.github/
  workflows/
```

## 工作流程

1. 从 GitHub Search API 抓取候选仓库
2. 清洗仓库元数据，统一成项目内部结构
3. 将仓库信息发送给 DeepSeek，生成中文结构化总结
4. 校验 AI 输出；如果 JSON 不合法，则自动触发一次修复
5. 将结果保存到 `data/reports/*.json` 和 `data/reports/*.md`
6. 在网页中展示最新预览、历史列表和详情页
7. 可选地通过 PushPlus 推送微信摘要消息

## 本地运行

先安装依赖：

```bash
npm install
```

创建 `.env.local`：

```env
GITHUB_TOKEN=your_github_token
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
PUSHPLUS_TOKEN=your_pushplus_token
```

启动开发环境：

```bash
npm run dev
```

打开：

- `http://localhost:3000/`
- `http://localhost:3000/reports`

## 常用命令

开发：

```bash
npm run dev
```

代码检查：

```bash
npm run lint
```

手动生成并归档本周周报：

```bash
npm run archive:weekly
```

## 报告输出

报告会保存到：

- `data/reports/*.json`
- `data/reports/*.md`

网页中可浏览：

- `/reports`
- `/reports/[id]`

## GitHub Actions 自动化

项目内置工作流：

- `.github/workflows/weekly-report.yml`

支持：

- 手动触发 `workflow_dispatch`
- 每周定时执行

当前定时表达式：

- `0 1 * * 1`

对应时间：

- `UTC 周一 01:00`
- `中国标准时间 周一 09:00`

### 需要配置的 GitHub Actions Secrets

在仓库 `Settings -> Secrets and variables -> Actions` 中添加：

- `GITHUB_TOKEN_FOR_AGENT`
- `DEEPSEEK_API_KEY`
- `DEEPSEEK_MODEL`
- `DEEPSEEK_BASE_URL`
- `PUSHPLUS_TOKEN`

推荐值：

- `DEEPSEEK_MODEL=deepseek-v4-flash`
- `DEEPSEEK_BASE_URL=https://api.deepseek.com`

## 微信推送

项目支持通过 PushPlus 将周报摘要推送到微信。

启用方式：

1. 注册并登录 PushPlus
2. 获取 PushPlus token
3. 在 `.env.local` 中配置 `PUSHPLUS_TOKEN`
4. 如果要让 GitHub Actions 自动推送，也要在仓库 secrets 中添加 `PUSHPLUS_TOKEN`

配置完成后，每次成功执行：

```bash
npm run archive:weekly
```

或每周 GitHub Actions 自动运行时，都会把本周周报摘要发送到微信。

## 当前实现说明

- 当前热门项目规则属于 MVP 版本：
  - 抓取近 7 天内创建的仓库
  - 按 `stars` 排序
- 后续可以升级成真正的“周增星榜”：
  - 记录每日 star 快照
  - 按 7 天 star 增量排序
- AI 输出已经加入 JSON 修复兜底，减少自动化任务失败概率

## License

MIT
