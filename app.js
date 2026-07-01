/**
 * 天气仪表盘 - JavaScript 核心逻辑
 * 技术栈：Axios + ECharts
 */

// 地理编码 API 地址 - 用于将城市名转换为经纬度
const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';

// 天气 API 地址 - 用于获取指定经纬度的天气数据
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';

// 页面元素引用
const cityInput = document.getElementById('cityInput');      
const searchBtn = document.getElementById('searchBtn');     
const loadingOverlay = document.getElementById('loadingOverlay');  
const errorMessage = document.getElementById('errorMessage');      
const errorText = document.getElementById('errorText');            
const chartsContainer = document.getElementById('chartsContainer');

// ECharts 图表实例（全局变量，便于后续操作）
let tempChart, rainChart, windChart;

/**
 * 页面初始化函数
 * 执行顺序：绑定事件 → 加载主题 → 获取默认城市天气
 */
function init() {
    initEventListeners();  
    fetchWeatherByCityName('德阳');  
}

/**
 * 初始化事件监听函数
 * 为页面上的交互元素绑定事件处理函数
 */
function initEventListeners() {
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }

    if (cityInput) {
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch();
        });
    }

    // 窗口大小改变时重新调整图表尺寸
    window.addEventListener('resize', () => {
        tempChart && tempChart.resize();
        rainChart && rainChart.resize();
        windChart && windChart.resize();
    });
}

// 页面加载完成后执行初始化
init();

/**
 * 搜索处理函数
 * 获取输入框中的城市名，调用天气获取函数
 */
async function handleSearch() {
    if (!cityInput) return;  
    const city = cityInput.value.trim();  
    
    if (!city) {
        showError('请输入城市名称');  
        return;
    }
    
    await fetchWeatherByCityName(city);  
}

/**
 * Axios 链式请求核心函数
 * 步骤1：调用地理编码 API 获取城市经纬度
 * 步骤2：使用经纬度调用天气 API 获取天气数据
 * 步骤3：处理数据并渲染图表
 * 
 * @param {string} cityName - 城市名称（如：德阳、Beijing）
 */
async function fetchWeatherByCityName(cityName) {
    showLoading(true);   
    hideError();         

    try {
        // 步骤1：地理编码 - 城市名 → 经纬度 
        const geoResponse = await axios.get(GEOCODING_API, {
            params: { 
                name: cityName,  
                count: 1,        
                language: 'zh',  
                format: 'json'               }
        });

        const results = geoResponse.data.results;
        if (!results || results.length === 0) {
            throw new Error(`未找到城市 "${cityName}"，请尝试输入拼音（如：deyang）`);
        }

        const { latitude, longitude, name, country } = results[0];

        //步骤2：获取天气数据 - 经纬度 → 天气 
        const weatherResponse = await axios.get(WEATHER_API, {
            params: {
                latitude,  
                longitude, 
                hourly: 'temperature_2m,precipitation,wind_speed_10m,wind_direction_10m,relative_humidity_2m',
                timezone: 'auto', 
                forecast_days: 7    
            }
        });

        // 步骤3：处理数据并渲染图表 
        processAndRenderData(weatherResponse.data, name, country);

    } catch (error) {
        // 捕获错误并显示
        showError(error.message || '获取天气数据失败，请稍后重试');
    } finally {
        // 无论成功或失败，都隐藏加载状态
        showLoading(false);
    }
}

/**
 * 数据处理与图表渲染函数
 * 1. 从 API 返回数据中提取所需字段
 * 2. 更新城市信息展示
 * 3. 调用三个图表渲染函数
 * 
 * @param {object} data - API 返回的天气数据对象
 * @param {string} cityName - 城市名称
 * @param {string} country - 国家名称
 */
function processAndRenderData(data, cityName, country) {
    // 提取逐小时天气数据
    const hourly = data.hourly;
    const times = hourly.time;                          
    const temps = hourly.temperature_2m;                
    const precipitation = hourly.precipitation;         
    const windSpeed = hourly.wind_speed_10m;            
    const windDirection = hourly.wind_direction_10m;    
    const humidity = hourly.relative_humidity_2m;       

    // 获取当前时刻的数据索引（取第24小时作为当前值）
    const currentIndex = Math.min(24, times.length - 1);

    // 更新城市信息展示（安全检查）
    const cityNameEl = document.getElementById('cityName');
    const currentTempEl = document.getElementById('currentTemp');
    const currentHumidityEl = document.getElementById('currentHumidity');
    const currentWindEl = document.getElementById('currentWind');

    if (cityNameEl) cityNameEl.textContent = country ? `${cityName}, ${country}` : cityName;
    if (currentTempEl) currentTempEl.textContent = `${temps[currentIndex].toFixed(1)}°C`;
    if (currentHumidityEl) currentHumidityEl.textContent = `${humidity[currentIndex]}%`;
    if (currentWindEl) currentWindEl.textContent = `${windSpeed[currentIndex]} km/h`;

    // 使用 setTimeout 确保 DOM 渲染完成后再初始化图表
    setTimeout(() => {
        renderTempChart(times, temps);       
        renderRainChart(times, precipitation); 
        renderWindChart(windDirection);      
        
        // 图表联动：三个图表共享 hover 高亮状态
        echarts.connect([tempChart, rainChart, windChart]);
    }, 100);
}

/**
 * 渲染温度折线图
 * 展示7天逐小时的温度变化趋势
 * 
 * @param {array} times - 时间数组
 * @param {array} temps - 温度数组
 */
function renderTempChart(times, temps) {
    // 如果图表实例不存在，创建新实例
    if (!tempChart) {
        tempChart = echarts.init(document.getElementById('tempChart'));
    }

    // 格式化时间：将 ISO 时间格式转换为 MM/DD 格式
    const dates = times.map(t => {
        const d = new Date(t);
        return `${d.getMonth() + 1}/${d.getDate()}`;
    });

    // 设置图表配置项
    tempChart.setOption({
        tooltip: { trigger: 'axis' },  
        grid: { left: 40, right: 20, top: 30, bottom: 40 },  
                xAxis: { 
            type: 'category', 
            data: dates, 
            axisLabel: { rotate: 45 }  
        },
        yAxis: { type: 'value', name: '温度(°C)' },  
        series: [{
            type: 'line',           
            data: temps,            
            smooth: true,           
            areaStyle: { opacity: 0.3 },  
            itemStyle: { color: '#4a90d9' }  
        }]
    });
}

/**
 * 渲染降雨量柱状图
 * 展示每日累计降雨量统计
 * 
 * @param {array} times - 时间数组
 * @param {array} precipitation - 降雨量数组（逐小时）
 */
function renderRainChart(times, precipitation) {
    // 如果图表实例不存在，创建新实例
    if (!rainChart) {
        rainChart = echarts.init(document.getElementById('rainChart'));
    }

    // 将逐小时降雨量按天聚合
    const dailyRain = {};
    times.forEach((t, i) => {
        const date = t.split('T')[0]; 
        dailyRain[date] = (dailyRain[date] || 0) + precipitation[i]; 
    });

    // 提取日期和对应降雨量
    const dates = Object.keys(dailyRain);
    const values = Object.values(dailyRain);

    // 格式化日期：YYYY-MM-DD → MM/DD
    const formattedDates = dates.map(d => {
        const parts = d.split('-');
        return `${parts[1]}/${parts[2]}`;
    });

    // 设置图表配置项
    rainChart.setOption({
        tooltip: { trigger: 'axis' }, 
        grid: { left: 40, right: 20, top: 30, bottom: 40 },  
        xAxis: { type: 'category', data: formattedDates },  
        yAxis: { type: 'value', name: '雨量(mm)' },          
        series: [{
            type: 'bar',       
            data: values,          
            itemStyle: { 
                color: '#67c23a',  
                borderRadius: [4, 4, 0, 0] 
            }
        }]
    });
}

/**
 * 渲染风向玫瑰图
 * 展示7天内风向频率分布（16个方位）
 * 
 * @param {array} directions - 风向角度数组（0-360度）
 */
function renderWindChart(directions) {
    // 如果图表实例不存在，创建新实例
    if (!windChart) {
        windChart = echarts.init(document.getElementById('windChart'));
    }

    // 16个风向方位定义（从北开始，顺时针排列）
    const bins = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 
                  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    
    // 初始化16个方位的计数数组
    const counts = new Array(16).fill(0);

    // 统计每个风向出现的次数
    directions.forEach(dir => {
        // 将角度转换为方位索引（每个方位22.5度）
        const index = Math.round(dir / 22.5) % 16;
        counts[index]++;  // 对应方位计数+1
    });

    // 设置图表配置项
    windChart.setOption({
        tooltip: { 
            trigger: 'item', 
            formatter: '{b}: {c}次 ({d}%)'  
        },
        series: [{
            type: 'pie',        
            radius: ['40%', '70%'],  
            center: ['50%', '50%'],  
            roseType: 'radius',       
            itemStyle: { borderRadius: 4 },  
            data: bins.map((name, i) => ({ name, value: counts[i] }))  // 转换为 ECharts 数据格式
        }]
    });
}

/**
 * 显示/隐藏加载状态函数
 * 
 * @param {boolean} show - 是否显示加载状态
 */
function showLoading(show) {
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

/**
 * 显示错误信息函数
 * 
 * @param {string} message - 错误提示文本
 */
function showError(message) {
    if (errorText) errorText.textContent = message;
    if (errorMessage) errorMessage.style.display = 'flex';
}

/**
 * 隐藏错误信息函数
 */
function hideError() {
    if (errorMessage) errorMessage.style.display = 'none';
}
