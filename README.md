天气仪表盘 - 知识点总结与学习步骤

 项目概述
  本项目基于 Axios 和 ECharts 构建的天气数据可视化单页应用，默认显示德阳天气，支持城市搜索、7天温度趋势、降雨量统计和风向频率分布图表。

一、使用方法
     搜索城市 在输入框输入城市名（如 Beijing、Shanghai、德阳），点击搜索或按回车 
     图表联动 鼠标悬停在任一图表上，其他图表同步高亮


二、项目结构
 1. index.html：项目的主页面，包含搜索框、刷新按钮、主题切换按钮和三个图表容器。
 2. app.js：项目的核心脚本，负责处理用户交互、数据请求和图表渲染。
 3. style.css：项目的样式文件，定义了页面的布局和样式。
 4. README.md：项目的说明文档，包含了项目的概述、使用方法和知识点。

三、功能说明
 1. 默认显示德阳天气数据
 2. 支持城市搜索（通过地理编码 API 获取经纬度）
 3. 使用 ECharts 绘制三种图表：温度折线图、降雨量柱状图、风向玫瑰图
 4. 支持图表联动（hover 高亮同步）

四、知识点总结

1. JavaScript 核心知识 (8项)

 1. sync/await:异步编程语法糖，让异步代码更像同步写法 
  `async function fetchData() { const res = await axios.get(url); }`
 2. Promise 链:处理多个异步操作的依赖关系 
  `axios.get().then().then().catch()` 
 3. try/catch 错误处理机制，捕获异步操作中的异常
  `try { ... } catch (error) { ... }`
 4. 箭头函数 简化函数定义，`this`  词法绑定 
  `const add = (a, b) => a + b;`
 5. map/filter:数组方法，用于数据转换和过滤 
  `arr.map(x => x * 2)`  `arr.filter(x => x > 0)` 
 6. 时间戳解析 处理 API 返回的 ISO 时间格式 
  `time.split('T')[0]` 
 7. 数据格式化 数值精度控制、百分比转换 
  `value.toFixed(1)`
 8. DOM 事件 监听用户交互（click, keypress, input）  
  `element.addEventListener('click', handler)` 

2. ECharts 可视化 (9项)

 1. 折线图:展示数据随时间变化的趋势 
  `series: [{ type: 'line' }]` 
 2. 柱状图:展示分类数据的对比 
  `series: [{ type: 'bar' }]` 
 3. 玫瑰图 (pie + rose):展示数据占比分布 
  `roseType: 'area'` 
 4. echarts.connect():多图表联动，共享交互 
  `echarts.connect('groupName')` 
 5. dataZoom:区域缩放组件 
  `type: 'inside'` 
 6. tooltip:悬浮提示框 
  `trigger: 'axis'` 
 7. legend:图例组件 
  `legend: { data: [...] }` 
 8. grid:绘图网格布局 
  `grid: { left: '3%' }` 
 9. resize():响应式适配  `chart.resize()` 

3. API 与网络 (7项)

 1. Open-Meteo:免费天气 API，无需 Key 
  `https://api.open-meteo.com/v1/forecast` 
 2. 地理编码 API:城市名 → 经纬度 
  `/v1/search?name=北京` 
 3. Forecast API:获取天气预报数据 
  `/v1/forecast?latitude=...&longitude=...` 
 4. 链式请求:先获取地理编码，再获取天气数据 
  `await getGeo(); await getWeather();` 
 5. Query String:URL 参数传递
  `params: { name: '北京' }` 
 6. JSON 解析:处理 API 返回的 JSON 数据 
  `response.data.results` 
 7. API 文档阅读:学会查阅官方文档 
  Open-Meteo / Axios / ECharts 

4. CSS 与响应式 (6项)

 1. Flexbox:一维布局模型 
  `display: flex; justify-content: center;` 
 2. Grid:二维网格布局 
  `display: grid; grid-template-columns: 1fr 1fr;` 
 3. 媒体查询:响应式断点适配  
  `@media (max-width: 768px) { ... }` 
 4. Loading 动画:加载状态视觉反馈 
  `@keyframes spin { to { transform: rotate(360deg); } }`
 5. transition:过渡动画效果 
  `transition: all 0.3s ease;` 
 6. CSS 变量:主题切换（暗色/亮色） 
  `--primary-color: #2b6af0;` 

5. 工程化与最佳实践 (6项)

 1. 模块化:代码按功能拆分（HTML/CSS/JS 分离） 
 2. 代码注释:关键函数添加中文注释说明 
 3. 命名规范:变量/函数命名清晰可读 
 4. 加载状态管理:显示 loading 动画提升用户体验 
 5. Git/GitHub:版本控制与代码托管 
 6. 部署:GitHub Pages / Vercel / Netlify                     
                                                             

五、常见问题与解决

 Q1: 城市搜索不到结果？
 解决：检查城市名是否正确，尝试使用拼音（如 "beijing" 而非 "北京"）

 Q2: 图表不显示？
 解决：
  检查 DOM 元素是否存在
  确保 ECharts 实例已初始化
  检查图表容器是否有明确的高度

 Q3: 图表联动不生效？
 解决：
  确保使用 `echarts.connect('groupName')` 连接所有图表
  所有图表实例需要正确初始化

 Q4: 请求失败如何处理？
 解决：
  使用 try/catch 捕获错误
  检查网络连接
  查看浏览器控制台错误信息

 Q5: 数据更新频率是多少？
 说明 ：
  Open-Meteo API 提供的是预测数据
  每次搜索都会获取最新的预测数据
  建议每小时刷新一次以获取最新数据


六、参考资源

 Axios 文档 : https://axios-http.com/docs/intro 
 ECharts 配置手册 : https://echarts.apache.org/zh/option.html 
 Open-Meteo API : https://open-meteo.com/en/docs 
 地理编码 API : https://geocoding-api.open-meteo.com/v1/docs 


七、项目文件结构

weather-dashboard/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   └── app.js          # JavaScript 主逻辑
└── README.md           # 知识点总结（本文档）

