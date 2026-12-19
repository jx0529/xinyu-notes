# 3+证书 · 择校雷达（项目文件总目录）

整理时间：2026-12-18

## 目录结构

```
3+证书/
├─ 01-安装包/        APK 安装包（择校雷达 v1.2.18、广东3+证书分数线定位、latest）
├─ 02-图片素材/      预览截图、推广图、二维码
├─ 03-文档/          说明文档、数据清单、配置 json（version.json / pay.json）
├─ 04-压缩包/        历史打包 zip（小程序、卡密工具、授权服务、项目归档）
├─ 05-源码工程/      可直接改的源代码
│   ├─ app/          App 端（assets 内 index.html 主逻辑 + Java 壳）
│   ├─ paygate/      收款平台 worker（gdzk-pay，含 admin.html / build.py / deploy.sh）
│   ├─ keygen/       卡密后台（被打包进 paygate 的 worker）
│   ├─ kfs/          客服工作台
│   ├─ web/          网页版构建素材
│   ├─ data/         院校与分数数据（217MB，最大）
│   ├─ patch/        热更新补丁脚本与产物
│   ├─ pay/          云端账号服务（gdzk-cloud）
│   ├─ miniprogram/  小程序
│   ├─ campus/       校区相关
│   ├─ 卡密/ 卡密工具/ alipay-keys/  tools/
├─ 06-历史归档/      3+报考-项目归档（13 类历史整理）
└─ 07-脚本/          build.sh（打包 APK）
```

## 常用操作

- **打包 APK**：`bash 07-脚本/build.sh`（产物落在项目根）
- **收款平台发布**：`cd 05-源码工程/paygate && python3 build.py && bash deploy.sh`
- **热更新补丁**：`bash 05-源码工程/patch/build_patch.sh <版本号> "<说明>" 136`

注意：`paygate/build.py` 通过 `../keygen/assets/index.html` 读取卡密后台，两者必须保持同级，不要单独移动其中一个。
