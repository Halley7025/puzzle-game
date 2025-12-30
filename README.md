# 🧩 创意拼图游戏

一个可以在手机上直接使用的 PWA 拼图小游戏，支持上传图片并自由拼接创作。

## 🌐 在线体验

**游戏地址：** https://halley7025.github.io/puzzle-game/

## ✨ 功能特点

- 📷 **上传图片**：支持点击或拖拽上传任意图片
- 🧩 **自定义难度**：可选择 3×3 到 7×7 不同拼图块数量
- 🎨 **自由拼接**：拼图块可以自由拖拽到画布任意位置
- 📱 **完美适配手机**：触摸拖拽流畅
- 📲 **可安装到主屏幕**：像原生 App 一样使用
- 🔌 **支持离线使用**：安装后无需网络

## 📱 手机安装方法

1. 在手机浏览器打开游戏地址
2. **iOS Safari**：点击分享按钮 → "添加到主屏幕"
3. **Android Chrome**：点击菜单 → "安装应用" 或 "添加到主屏幕"

## 🎮 玩法说明

1. 上传一张你喜欢的图片
2. 选择拼图块数量（难度）
3. 从底部托盘拖拽拼图块到画布
4. 自由摆放，创作任意形状
5. 使用缩放按钮调整大小

**创意玩法**：不需要还原原图，可以把拼图摆成心形、星形等任意形状！

## 💻 本地运行

```bash
# 克隆项目
git clone https://github.com/Halley7025/puzzle-game.git
cd puzzle-game

# 使用任意本地服务器运行
python -m http.server 8080
# 或
npx serve .
```

然后访问 http://localhost:8080

## 📁 项目结构

```
puzzle-game/
├── index.html      # 主页面
├── style.css       # 样式
├── app.js          # 游戏逻辑
├── manifest.json   # PWA 配置
├── sw.js           # Service Worker
└── icon-*.svg      # 应用图标
```

## 📝 License

MIT License

---

玩得开心！🎉
