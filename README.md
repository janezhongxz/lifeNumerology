# Life Numerology Calculator

专业的毕达哥拉斯生命数字计算器 | Pythagorean Numerology Calculator

## 功能特性

- ✅ 完整的生命数字计算（生命路径、生日数、态度数等）
- ✅ 姓名拼音自动转换（支持 ü → V）
- ✅ 中英双语界面
- ✅ 响应式设计，完美适配手机端
- ✅ 天赋九宫格可视化
- ✅ 黑洞数/业力缺失数分析
- ✅ 流年运势计算

## 技术栈

- **前端**: 原生 HTML + CSS + JavaScript
- **样式**: TailwindCSS (CDN)
- **拼音转换**: pinyin-pro
- **部署**: GitHub Pages / Vercel / Cloudflare Pages

## 本地开发

```bash
# 直接用浏览器打开
open index.html

# 或用任意静态服务器
npx serve .
python -m http.server 8080
```

## 部署到 GitHub Pages

1. Fork 或上传到 GitHub 仓库
2. 进入 Settings → Pages
3. Source 选择 `main` branch 和 `/ (root)`
4. 保存后访问 `https://yourusername.github.io/repo-name`

## 域名配置（Cloudflare）

1. 在 Cloudflare DNS 中添加 CNAME 记录指向 `yourusername.github.io`
2. 配置 Pages 绑定自定义域名
3. 启用 HTTPS（自动）

## 计算规则

基于 [毕达哥拉斯生命数字](https://en.wikipedia.org/wiki/Numerology) 体系：

- **方案B**: 保留 11/22/33 卓越数
- **元音处理**: Y 按辅音计算
- **拼音标准化**: ü → V

详细规范见 [SPEC.md](./SPEC.md)

## License

MIT
