# 雨晴横丁 · Amebare Alley

雨後の夕暮れ、日本の住宅街の細い生活道路を歩く —— Three.js でつくるリアルタイム 3D 散歩。

一条刚下过雨的日本住宅区窄巷，在黄金时刻与蓝色时刻之间。纯静态页面，双击 `index.html` 即可离线运行。

## 运行

直接打开 `index.html`（无需服务器、无需联网、无需构建）。首次进入会花 2–4 秒生成纹理、天空与街区。

| 操作 | 桌面 | 触屏 |
| --- | --- | --- |
| 行走 | `W` `A` `S` `D` / 方向键 | 左下虚拟摇杆 |
| 快走 | 按住 `Shift`（或摇杆推到底） | 摇杆推到底 |
| 环视 | 按住鼠标拖动 / 双击进入指针锁定 | 在画面上拖动 |
| 自动漫步 | `Space` 或右上角按钮 | 右上角按钮 |
| 拍照（下载 PNG） | `F` 或按钮 | 按钮 |
| 画质 高/中/低 | 右上角按钮 | 右上角按钮 |
| 回到巷口 | `R` | 按钮 |
| 隐藏/恢复界面 | `H` / `Esc` | 右上角按钮 |

## 文件结构

```
amebare-alley/
  index.html        页面结构与无障碍标签
  style.css         界面、加载页、响应式与 reduced-motion
  app.js            构建产物（IIFE，已内联 Three.js r170），页面只加载它
  meta.json         WebCoding 模板元数据与 AI 复刻提示词
  src/
    layout.js       共享世界契约：中心线、横断面、房屋/庭院/电线杆布局
    textures.js     10 套运行时生成的 PBR 纹理（反照率 + 法线 + 粗糙度）
    sky.js          程序化入道云天空 + PMREM 环境光
    post.js         HDR 后期：GPU 自动曝光、Bloom、ACES、镜头畸变与胶片颗粒
    wetroad.js      湿沥青与积水：镜像相机、平面反射、干湿混合着色器
    world.js        24 栋民居、瓦屋顶、围墙、U 形排水沟与格栅
    props.js        电线杆/电线、路灯、空调外机、门牌、花盆、庭院树、汽车等
    player.js       第一人称控制、头部晃动、自动漫步与触屏摇杆
    main.js         装配、HDR 后期、太阳与阴影、界面逻辑、渲染循环
```

`src/` 保留为可读源码，便于二次修改。修改后重新打包：

```bash
npx esbuild src/main.js --bundle --format=iife --minify --target=es2020 \
  --alias:three=three --outfile=app.js
```

（需在本地安装 `three@0.170.0` 与 `esbuild`；线上版本已把 Three.js 打进 `app.js`，模板本身不依赖 node_modules。）

## 技术要点

- **线性 HDR 管线**：`WebGLRenderer` 不做色调映射，场景渲染到 HalfFloat RT（MSAA），自研 `post.js` 负责曝光、Bloom、ACES、镜头畸变/色散、暗角、胶片颗粒与 sRGB 输出。
- **自动曝光**：GPU 对数平均亮度 → 适应曲线 → 曝光钳制；抬头看天与低头看路时平滑过渡。
- **全局光照**：天空经 `PMREMGenerator` 成为 IBL 环境光；低角度暖色平行光 + PCFSoft 阴影；半球光模拟冷天光/暖地面反弹；路灯与车灯为真实点光/聚光，窗内暖光为 HDR 自发光。
- **湿路面反射**：`wetroad.js` 每帧以镜像相机渲染半分辨率反射 RT，路面着色器按水洼/半湿/较干区域分别做镜面、条状模糊与哑光处理。
- **全程序化**：无任何图片、字体或网络请求；所有纹理、门牌、车牌与标线都在浏览器内生成。
- **性能**：重复元素用 `InstancedMesh` / 合并几何；画质档位联动 DPR 上限、阴影分辨率、MSAA、反射分辨率与云层 octave。

## 兼容性

需要支持 WebGL 2 与浮点渲染目标的浏览器（近年的 Chrome / Edge / Firefox / Safari）。不可用时显示降级说明。`prefers-reduced-motion` 下会关闭界面动画并大幅减弱头部晃动。

## 第三方

- [Three.js](https://threejs.org/) r170 — MIT License，已内联打包进 `app.js`。
