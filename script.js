// ===== 全局变量 =====
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const menuToggle = document.getElementById('menuToggle');
const searchInput = document.getElementById('searchInput');
const navItems = document.querySelectorAll('.nav-item');
const contentSections = document.querySelectorAll('.content-section');
const breadcrumb = document.getElementById('breadcrumb');

// 章节标题映射
const sectionTitles = {
    'intro': '简介',
    'quickstart': '快速开始',
    'concepts': '核心概念',
    'config': '配置指南',
    'tools': '工具使用',
    'skills': 'Skills 系统',
    'faq': '常见问题'
};

// ===== 侧边栏切换 =====
function toggleSidebar() {
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}

function closeSidebar() {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
}

menuToggle.addEventListener('click', toggleSidebar);
overlay.addEventListener('click', closeSidebar);

// ===== 导航功能 =====
function switchSection(sectionId) {
    // 移除所有活动状态
    navItems.forEach(item => item.classList.remove('active'));
    contentSections.forEach(section => section.classList.remove('active'));

    // 添加当前活动状态
    const activeNav = document.querySelector(`[data-section="${sectionId}"]`);
    const activeSection = document.getElementById(sectionId);

    if (activeNav && activeSection) {
        activeNav.classList.add('active');
        activeSection.classList.add('active');

        // 更新面包屑
        const title = sectionTitles[sectionId] || sectionId;
        breadcrumb.innerHTML = `<span>${title}</span>`;

        // 移动端关闭侧边栏
        if (window.innerWidth <= 768) {
            closeSidebar();
        }

        // 滚动到顶部
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// 为所有导航项添加点击事件
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = item.getAttribute('data-section');
        switchSection(sectionId);
    });
});

// 处理 URL 哈希变化
function handleHashChange() {
    const hash = window.location.hash.slice(1) || 'intro';
    switchSection(hash);
}

window.addEventListener('hashchange', handleHashChange);

// 初始化：检查 URL 哈希
handleHashChange();

// ===== 搜索功能 =====
function performSearch(query) {
    const results = [];
    const lowerQuery = query.toLowerCase();

    // 清除之前的搜索结果
    clearSearchResults();

    if (!query.trim()) {
        return;
    }

    // 搜索所有内容区域
    contentSections.forEach(section => {
        const sectionId = section.id;
        const sectionTitle = sectionTitles[sectionId] || sectionId;

        // 搜索标题
        const headings = section.querySelectorAll('h2, h3');
        headings.forEach(heading => {
            const text = heading.textContent;
            if (text.toLowerCase().includes(lowerQuery)) {
                results.push({
                    section: sectionId,
                    title: text,
                    context: sectionTitle,
                    element: heading
                });
            }
        });

        // 搜索段落
        const paragraphs = section.querySelectorAll('p');
        paragraphs.forEach(p => {
            const text = p.textContent;
            if (text.toLowerCase().includes(lowerQuery)) {
                results.push({
                    section: sectionId,
                    title: text.substring(0, 100) + '...',
                    context: sectionTitle,
                    element: p
                });
            }
        });
    });

    displaySearchResults(results, query);
}

function displaySearchResults(results, query) {
    // 创建搜索结果容器
    let resultsContainer = document.querySelector('.search-results');
    if (!resultsContainer) {
        resultsContainer = document.createElement('div');
        resultsContainer.className = 'search-results';
        document.querySelector('.content-wrapper').insertBefore(
            resultsContainer,
            document.querySelector('.content-wrapper').firstChild
        );
    }

    if (results.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search" style="font-size: 48px; margin-bottom: 16px;"></i>
                <p>没有找到与 "<strong>${escapeHtml(query)}</strong>" 相关的内容</p>
            </div>
        `;
        return;
    }

    let html = `
        <div style="padding: 16px 20px; border-bottom: 1px solid var(--border-color);">
            <h3 style="margin: 0; font-size: 16px;">
                找到 ${results.length} 个结果
            </h3>
        </div>
    `;

    // 限制显示前 10 个结果
    results.slice(0, 10).forEach(result => {
        html += `
            <div class="search-result-item" data-section="${result.section}">
                <h4>${escapeHtml(result.title)}</h4>
                <p style="color: var(--text-muted);">${escapeHtml(result.context)}</p>
            </div>
        `;
    });

    resultsContainer.innerHTML = html;

    // 为搜索结果项添加点击事件
    resultsContainer.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
            const sectionId = item.getAttribute('data-section');
            switchSection(sectionId);
            clearSearchResults();
            searchInput.value = '';
        });
    });
}

function clearSearchResults() {
    const resultsContainer = document.querySelector('.search-results');
    if (resultsContainer) {
        resultsContainer.remove();
    }
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 绑定搜索输入事件
const debouncedSearch = debounce((e) => {
    performSearch(e.target.value);
}, 300);

searchInput.addEventListener('input', debouncedSearch);

// ESC 键清除搜索
searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        searchInput.value = '';
        clearSearchResults();
        searchInput.blur();
    }
});

// ===== FAQ 手风琴 =====
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
        // 关闭其他打开的项
        faqItems.forEach(otherItem => {
            if (otherItem !== item) {
                otherItem.classList.remove('active');
            }
        });
        // 切换当前项
        item.classList.toggle('active');
    });
});

// ===== 代码复制功能 =====
const copyButtons = document.querySelectorAll('.copy-btn');

copyButtons.forEach(button => {
    button.addEventListener('click', async () => {
        const codeBlock = button.closest('.code-block');
        const code = codeBlock.querySelector('code').textContent;

        try {
            await navigator.clipboard.writeText(code);
            // 显示复制成功状态
            const icon = button.querySelector('i');
            icon.className = 'fas fa-check';
            button.style.color = 'var(--success-color)';

            setTimeout(() => {
                icon.className = 'fas fa-copy';
                button.style.color = '';
            }, 2000);
        } catch (err) {
            console.error('复制失败:', err);
        }
    });
});

// ===== 工具函数 =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== 键盘快捷键 =====
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K 聚焦搜索框
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
    }

    // ESC 关闭侧边栏（移动端）
    if (e.key === 'Escape' && sidebar.classList.contains('active')) {
        closeSidebar();
    }
});

// ===== 平滑滚动增强 =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.length > 1) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// ===== 页面加载动画 =====
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.3s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// ===== 响应式处理 =====
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // 窗口变大时关闭移动端菜单
        if (window.innerWidth > 768) {
            closeSidebar();
        }
    }, 250);
});

// ===== 初始化 =====
console.log('OpenClaw 文档手册已加载');

// 如果有搜索参数，执行搜索
const urlParams = new URLSearchParams(window.location.search);
const searchQuery = urlParams.get('search');
if (searchQuery) {
    searchInput.value = searchQuery;
    performSearch(searchQuery);
}
