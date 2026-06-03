# 草地牛桌宠

一款用 HTML + CSS + JS + Electron 实现的 Windows 草地牛桌面宠物。应用使用 `assets/grass_cow_pet` 下的 36 张透明 PNG 素材，支持桌面移动、边缘反弹、拖拽、右键菜单、表情气泡、彩蛋、大小/透明度/速度设置和表情包保存。

## 运行

```powershell
npm install
npm run start
```

如果当前机器的 `node` 或 `npm` 被 Volta 权限问题卡住，可以在本项目根目录运行：

```powershell
.\scripts\start-electron.ps1
```

## 打包

```powershell
npm run dist
```

打包产物会输出到 `release/`。安装包配置在 `package.json` 的 `build` 字段中，目标为 Windows NSIS 安装包。

## 交互

- 悬停：wink、摇尾巴、害羞气泡
- 单击：开心、比耶、撒娇，并弹出可保存的表情包
- 双击：蹦跳转圈和开心特效
- 拖拽：委屈挣扎，松手恢复
- 闲置 30 秒：进入睡觉或躺平
- 定时彩蛋：吃青草、晒太阳、放屁小动画
- 频繁点击：生气鼓脸
- 长时间不理：委屈反馈

## 替换素材

把新的 AI 版 PNG 按同名文件覆盖到 `assets/grass_cow_pet/`，应用会自动使用新素材，无需改代码。
