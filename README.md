# 抖音工作台（Douyin Desk）

自用抖音账号管理 + 数据看板。支持账号 CRUD、漏斗汇总、CSV/Excel 导入与导入历史。半自动：导入后自动汇总，不做非官方抓取 / 自动私信评论。

## 本地运行

```bash
npm install
env -u DATABASE_URL npm run dev
```

打开 [http://127.0.0.1:3000](http://127.0.0.1:3000)。未设置 `DATABASE_URL` 时使用内存 PGlite，并自动写入样例数据。

## 脚本

- `npm run build` — 构建；若存在 `DATABASE_URL` 会执行迁移
- `npm run start` — 生产模式启动

## 范围

- 约 10 个账号：分组、备注、状态
- 看板：播放 / 曝光 → 意向客户 → 来源分布
- 导入：CSV/Excel 字段映射 + 简易表单 + 历史
