// 同步主查询条件到高级查询弹框
function syncMainFiltersToAdvancedQuery(retailDetailPage) {
    console.log('Syncing main filters to advanced query');
    
    // 获取主查询条件的值
    const businessOrgValues = [];
    const filterItems = retailDetailPage.querySelectorAll('.filter-item');
    let businessOrgMultiSelect = null;
    filterItems.forEach(item => {
        const label = item.querySelector('label');
        if (label && label.textContent.includes('业务机构')) {
            businessOrgMultiSelect = item.querySelector('.multi-select');
        }
    });
    if (businessOrgMultiSelect) {
        const selectedOptions = businessOrgMultiSelect.querySelectorAll('.select-option.selected:not(.select-all)');
        selectedOptions.forEach(option => {
            businessOrgValues.push(option.dataset.value);
        });
    }
    const saleOrderNo = retailDetailPage.querySelector('input[placeholder="请输入销售单号"]').value;
    const productCode = retailDetailPage.querySelector('input[placeholder="请输入商品编码"]').value;
    const productName = retailDetailPage.querySelector('input[placeholder="请输入商品名称"]').value;
    const memberCardNo = retailDetailPage.querySelector('input[placeholder="请输入会员卡号"]').value;
    const dateRange = retailDetailPage.querySelector('.date-range-value').value;
    
    console.log('Main filter values:', {
        businessOrgValues,
        saleOrderNo,
        productCode,
        productName,
        memberCardNo,
        dateRange
    });
    
    // 获取高级查询弹框中的条件字段
    const conditionFields = document.querySelectorAll('.condition-field');
    const conditionValues = document.querySelectorAll('.condition-value, .condition-input, .condition-range input');
    
    // 同步业务机构条件
    conditionFields.forEach((field, index) => {
        if (field.value === '业务机构编码' && conditionValues[index]) {
            if (conditionValues[index].tagName === 'SELECT') {
                // 如果是下拉选择框，设置选中值
                if (businessOrgValues.length > 0) {
                    conditionValues[index].value = businessOrgValues[0]; // 只设置第一个选中值
                }
            }
        } else if (field.value === '商品编码' && conditionValues[index]) {
            if (conditionValues[index].tagName === 'INPUT') {
                conditionValues[index].value = productCode;
            }
        } else if (field.value === '商品名称' && conditionValues[index]) {
            if (conditionValues[index].tagName === 'INPUT') {
                conditionValues[index].value = productName;
            }
        }
    });
    
    console.log('Main filters synced to advanced query');
}

// 应用高级查询条件
function applyAdvancedQuery(retailDetailPage) {
    console.log('Applying advanced query conditions');
    
    // 获取高级查询弹框中的所有条件行
    const conditionRows = document.querySelectorAll('.condition-row');
    const advancedConditions = [];
    
    // 收集所有高级查询条件
    conditionRows.forEach(row => {
        const field = row.querySelector('.condition-field').value;
        const operator = row.querySelector('.condition-operator').value;
        let value;
        
        // 根据条件类型获取值
        const selectValue = row.querySelector('.condition-value');
        const inputValue = row.querySelector('.condition-input');
        const rangeValues = row.querySelectorAll('.condition-range input');
        
        if (selectValue) {
            value = selectValue.value;
        } else if (inputValue) {
            value = inputValue.value;
        } else if (rangeValues.length === 2) {
            value = {
                min: rangeValues[0].value,
                max: rangeValues[1].value
            };
        }
        
        // 只添加有值的条件
        if (value) {
            advancedConditions.push({
                field,
                operator,
                value
            });
        }
    });
    
    console.log('Advanced query conditions:', advancedConditions);
    
    // 获取表格数据行
    const tableBody = retailDetailPage.querySelector('tbody');
    const rows = tableBody.querySelectorAll('tr');
    
    // 应用高级查询条件过滤数据
    rows.forEach(row => {
        let isMatch = true;
        
        // 检查每一个高级查询条件
        for (const condition of advancedConditions) {
            const field = condition.field;
            const operator = condition.operator;
            const value = condition.value;
            
            // 获取当前行对应字段的值
            let cellValue;
            switch (field) {
                case '业务机构编码':
                    cellValue = row.querySelector('td:nth-child(2)').textContent;
                    break;
                case '商品编码':
                    cellValue = row.querySelector('td:nth-child(8)').textContent;
                    break;
                case '商品名称':
                    cellValue = row.querySelector('td:nth-child(9)').textContent;
                    break;
                // 可以根据需要添加其他字段的映射
                default:
                    cellValue = '';
            }
            
            // 根据操作符进行比较
            switch (operator) {
                case '等于':
                    if (cellValue !== value) isMatch = false;
                    break;
                case '不等于':
                    if (cellValue === value) isMatch = false;
                    break;
                case '包含':
                    if (!cellValue.includes(value)) isMatch = false;
                    break;
                case '不包含':
                    if (cellValue.includes(value)) isMatch = false;
                    break;
                case '大于':
                    if (parseFloat(cellValue) <= parseFloat(value)) isMatch = false;
                    break;
                case '小于':
                    if (parseFloat(cellValue) >= parseFloat(value)) isMatch = false;
                    break;
                case '大于等于':
                    if (parseFloat(cellValue) < parseFloat(value)) isMatch = false;
                    break;
                case '小于等于':
                    if (parseFloat(cellValue) > parseFloat(value)) isMatch = false;
                    break;
            }
            
            // 如果不满足任何一个条件，就停止检查
            if (!isMatch) break;
        }
        
        // 根据是否匹配显示或隐藏行
        row.style.display = isMatch ? '' : 'none';
    });
    
    console.log('Advanced query applied');
}

// 显示高级查询弹窗
function showAdvancedQueryModal() {
    console.log('showAdvancedQueryModal function called');
    const retailDetailPage = document.getElementById('retail-detail');
    if (!retailDetailPage) {
        console.log('Retail detail page not found');
        return;
    }
    const modal = document.getElementById('advanced-query-modal');
    console.log('Advanced query modal:', modal);
    if (modal) {
        // 同步主查询条件到高级查询弹框
        syncMainFiltersToAdvancedQuery(retailDetailPage);
        modal.style.display = 'flex';
        console.log('Advanced query modal display set to flex');
    } else {
        console.log('Advanced query modal not found');
    }
}

// 导航菜单交互
function initNavigation() {
    // 侧边栏菜单项点击事件
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    sidebarItems.forEach(item => {
        const link = item.querySelector('a');
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 移除所有菜单项的活动状态
            sidebarItems.forEach(si => si.classList.remove('active'));
            
            // 添加当前菜单项的活动状态
            item.classList.add('active');
        });
    });
    
    // 主菜单项点击事件
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        const link = item.querySelector('a');
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 移除所有主菜单项的活动状态
            menuItems.forEach(mi => mi.classList.remove('active'));
            
            // 添加当前主菜单项的活动状态
            item.classList.add('active');
            
            // 根据点击的主菜单项更新子菜单内容
            const menuText = item.querySelector('.menu-text').textContent;
            updateSubMenu(menuText);
            
            // 初始化子菜单事件委托
            initSubMenuEvents();
            
            // 主菜单点击时默认显示对应页面
            // 点击首页时显示主页页面
            // 点击报表中心时不默认显示页面，等待选择三级菜单
            // 其他菜单点击时显示测试页面
            if (menuText === '首页') {
                switchPage('home-page');
            } else if (menuText !== '报表中心') {
                switchPage('test-page');
            }
        });
    });
    
    // 初始化默认子菜单
    // 找到当前活动的主菜单项
    const activeMenuItem = document.querySelector('.menu-item.active');
    if (activeMenuItem) {
        const menuText = activeMenuItem.querySelector('.menu-text').textContent;
        updateSubMenu(menuText);
        // 初始化子菜单事件委托
        initSubMenuEvents();
    }
    
    // 顶部导航栏切换
    const topNavItems = document.querySelectorAll('.top-nav li');
    topNavItems.forEach(item => {
        item.addEventListener('click', function() {
            topNavItems.forEach(ti => ti.classList.remove('active'));
            this.classList.add('active');
            
            // 处理零售明细点击事件
            const menuText = this.textContent.trim();
            if (menuText === '零售明细') {
                switchPage('retail-detail');
            }
        });
    });
    
    // 初始化子菜单事件委托
    initSubMenuEvents();
}

// 页面切换函数
function switchPage(pageId) {
    // 隐藏所有页面
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    // 显示目标页面
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        // 为新页面初始化交互元素
        initPage(pageId);
    } else {
        // 如果目标页面不存在，显示测试页面
        const testPage = document.getElementById('test-page');
        if (testPage) {
            testPage.classList.add('active');
            // 初始化测试页面
            initPage('test-page');
        }
    }
}

// 页面初始化函数
function initPage(pageId) {
    // 延迟执行初始化
    setTimeout(() => {
        // 确保页面显示
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
        }
        
        switch(pageId) {
            case 'store-receipt-report':
                initFilters();
                break;
            case 'retail-detail':
                initRetailDetail();
                break;
            case 'store-sales-task':
                initStoreSalesTask();
                break;
            case 'member-sales-detail':
                initMemberSalesDetail();
                break;
            case 'member-sales-comparison':
                initMemberSalesComparison();
                break;
            case 'home-page':
                initHomePage();
                break;
            case 'test-page':
                initSalesComparisonQuery();
                break;
            default:
                // 其他页面的初始化
                break;
        }
    }, 0);
}

// 初始化销售同比环比查询页面
function initSalesComparisonQuery() {
    const page = document.getElementById('test-page');
    if (!page) return;
    
    // 初始化多选下拉组件
    const multiSelects = page.querySelectorAll('.multi-select');
    multiSelects.forEach(select => {
        const input = select.querySelector('.multi-select-input');
        const dropdown = select.querySelector('.multi-select-dropdown');
        const placeholder = input.querySelector('.placeholder');
        const clearBtn = input.querySelector('.clear-btn');
        const options = select.querySelectorAll('.select-option');
        let selectedOptions = [];
        
        // 点击输入框显示/隐藏下拉菜单
        input.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        // 点击选项
        options.forEach(option => {
            option.addEventListener('click', () => {
                if (option.classList.contains('select-all')) {
                    // 全选/取消全选
                    const isSelected = option.classList.contains('selected');
                    options.forEach(opt => {
                        if (opt !== option) {
                            opt.classList.toggle('selected', !isSelected);
                        }
                    });
                    option.classList.toggle('selected', !isSelected);
                    selectedOptions = isSelected ? [] : Array.from(options).filter(opt => opt !== option).map(opt => opt.dataset.value);
                } else {
                    const value = option.dataset.value;
                    if (option.classList.contains('selected')) {
                        option.classList.remove('selected');
                        selectedOptions = selectedOptions.filter(v => v !== value);
                        // 取消全选状态
                        const selectAllOption = select.querySelector('.select-option.select-all');
                        selectAllOption.classList.remove('selected');
                    } else {
                        option.classList.add('selected');
                        selectedOptions.push(value);
                        // 检查是否全选
                        const allOptions = select.querySelectorAll('.select-option:not(.select-all)');
                        const allSelected = Array.from(allOptions).every(opt => opt.classList.contains('selected'));
                        if (allSelected) {
                            const selectAllOption = select.querySelector('.select-option.select-all');
                            selectAllOption.classList.add('selected');
                        }
                    }
                }
                updateMultiSelectInput();
            });
        });
        
        // 点击清除按钮
        clearBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedOptions = [];
            options.forEach(option => option.classList.remove('selected'));
            updateMultiSelectInput();
        });
        
        // 更新输入框显示
        function updateMultiSelectInput() {
            if (selectedOptions.length > 0) {
                placeholder.textContent = selectedOptions.join(', ');
                clearBtn.style.display = 'inline';
            } else {
                placeholder.textContent = '请选择';
                clearBtn.style.display = 'none';
            }
        }
        
        // 点击页面其他地方关闭下拉菜单
        document.addEventListener('click', () => {
            dropdown.style.display = 'none';
        });
        
        // 阻止事件冒泡
        dropdown.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });
    
    // 初始化查询按钮
    const queryBtn = page.querySelector('.btn-primary');
    if (queryBtn) {
        queryBtn.addEventListener('click', () => {
            // 获取查询条件
            const startDate = page.querySelector('input[type="date"]:nth-child(1)').value;
            const endDate = page.querySelector('input[type="date"]:nth-child(2)').value;
            const momStartDate = page.querySelector('input[type="date"]:nth-child(3)').value;
            const momEndDate = page.querySelector('input[type="date"]:nth-child(4)').value;
            const selectedOrgs = Array.from(page.querySelectorAll('.select-option.selected:not(.select-all)')).map(opt => opt.dataset.value);
            
            // 模拟数据筛选和更新
            console.log('查询条件:', {
                startDate,
                endDate,
                momStartDate,
                momEndDate,
                businessOrgs: selectedOrgs
            });
            
            // 模拟数据更新，实际项目中这里会根据查询条件从服务器获取数据
            // 这里只是简单地显示一个提示
            alert('查询条件已应用，数据已更新');
            
            // 模拟更新卡片数据（实际项目中会根据查询结果更新）
            updateSalesComparisonCards();
            
            // 筛选详细数据列表
            filterSalesComparisonTable(selectedOrgs, startDate, endDate);
        });
    }
    
    // 初始化重置按钮
    const resetBtn = page.querySelector('.btn:not(.btn-primary)');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            // 重置日期
            const dateInputs = page.querySelectorAll('input[type="date"]');
            dateInputs.forEach(input => input.value = '');
            
            // 重置业务机构选择
            const options = page.querySelectorAll('.select-option');
            options.forEach(option => option.classList.remove('selected'));
            
            // 更新输入框显示
            const input = page.querySelector('.multi-select-input');
            const placeholder = input.querySelector('.placeholder');
            const clearBtn = input.querySelector('.clear-btn');
            placeholder.textContent = '请选择';
            clearBtn.style.display = 'none';
            
            // 模拟重置数据
            alert('查询条件已重置');
            
            // 模拟更新卡片数据（实际项目中会显示默认数据）
            updateSalesComparisonCards();
            
            // 重置详细数据列表
            filterSalesComparisonTable([], '', '');
        });
    }
    
    // 初始化表格行点击事件
    const tableRows = page.querySelectorAll('.data-table tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('click', () => {
            // 移除其他行的选中状态
            tableRows.forEach(r => r.classList.remove('selected'));
            // 添加当前行的选中状态
            row.classList.add('selected');
            // 更新卡片数据
            updateSalesCardsFromSelectedRow(row);
        });
    });
    
    // 绑定导出按钮点击事件
    const exportBtn = page.querySelector('#export-btn');
    if (exportBtn) {
        exportBtn.onclick = function(e) {
            e.preventDefault();
            const dropdown = page.querySelector('#export-dropdown');
            if (dropdown) {
                dropdown.classList.toggle('show');
            }
        };
    }
    
    // 绑定导出下拉菜单事件
    const exportDataBtn = page.querySelector('#export-data');
    if (exportDataBtn) {
        exportDataBtn.onclick = function(e) {
            e.preventDefault();
            // 模拟导出数据操作
            alert('导出数据成功！');
            // 关闭下拉菜单
            const dropdown = page.querySelector('#export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }
    
    const viewExportRecordsBtn = page.querySelector('#view-export-records');
    if (viewExportRecordsBtn) {
        viewExportRecordsBtn.onclick = function(e) {
            e.preventDefault();
            // 模拟查看导出记录操作
            alert('暂无导出记录');
            // 关闭下拉菜单
            const dropdown = page.querySelector('#export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }
    
    const exportFieldSettingsBtn = page.querySelector('#export-field-settings');
    if (exportFieldSettingsBtn) {
        exportFieldSettingsBtn.onclick = function(e) {
            e.preventDefault();
            const modal = document.getElementById('export-modal');
            if (modal) {
                modal.style.display = 'flex';
            }
            // 关闭下拉菜单
            const dropdown = page.querySelector('#export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }
}

// 更新销售同比环比查询卡片数据
function updateSalesComparisonCards() {
    // 模拟数据更新，实际项目中会根据查询结果更新
    console.log('更新销售同比环比查询卡片数据');
}

// 筛选销售同比环比查询表格数据
function filterSalesComparisonTable(selectedOrgs, startDate, endDate) {
    // 模拟数据筛选，实际项目中会根据查询条件筛选数据
    console.log('筛选销售同比环比查询表格数据', { selectedOrgs, startDate, endDate });
}

// 根据选中的表格行更新销售同比环比查询卡片数据
function updateSalesCardsFromSelectedRow(row) {
    // 获取表格单元格数据
    const cells = row.querySelectorAll('td');
    
    // 提取数据
    const businessOrgCode = cells[1].textContent.trim();
    const businessOrgName = cells[2].textContent.trim();
    const currentAmount = cells[3].textContent.trim();
    const monthOnMonthAmount = cells[4].textContent.trim();
    const monthOnMonthIncreaseAmount = cells[5].textContent.trim();
    const monthOnMonthAmountGrowthRate = cells[6].textContent.trim();
    const yearOnYearAmount = cells[7].textContent.trim();
    const yearOnYearIncreaseAmount = cells[8].textContent.trim();
    const yearOnYearAmountGrowthRate = cells[9].textContent.trim();
    const currentGrossProfit = cells[10].textContent.trim();
    const monthOnMonthGrossProfit = cells[11].textContent.trim();
    const monthOnMonthGrossProfitIncreaseAmount = cells[12].textContent.trim();
    const monthOnMonthGrossProfitIncreaseRate = cells[13].textContent.trim();
    const yearOnYearGrossProfit = cells[14].textContent.trim();
    const yearOnYearGrossProfitIncreaseAmount = cells[15].textContent.trim();
    const currentCost = cells[16].textContent.trim();
    const monthOnMonthCost = cells[17].textContent.trim();
    const yearOnYearCost = cells[18].textContent.trim();
    const monthOnMonthIncreaseCost = cells[19].textContent.trim();
    const monthOnMonthCostIncreaseRate = cells[20].textContent.trim();
    const yearOnYearIncreaseCost = cells[21].textContent.trim();
    const yearOnYearCostIncreaseRate = cells[22].textContent.trim();
    const currentSalesCount = cells[23].textContent.trim();
    const monthOnMonthSalesCount = cells[24].textContent.trim();
    const yearOnYearSalesCount = cells[25].textContent.trim();
    const monthOnMonthIncreaseSalesCount = cells[26].textContent.trim();
    const monthOnMonthSalesCountGrowthRate = cells[27].textContent.trim();
    const yearOnYearIncreaseSalesCount = cells[28].textContent.trim();
    const yearOnYearSalesCountGrowthRate = cells[29].textContent.trim();
    const currentCustomerItems = cells[30].textContent.trim();
    const monthOnMonthCustomerItems = cells[31].textContent.trim();
    const monthOnMonthIncreaseCustomerItems = cells[32].textContent.trim();
    const monthOnMonthCustomerItemsIncreaseRate = cells[33].textContent.trim();
    const yearOnYearCustomerItems = cells[34].textContent.trim();
    const yearOnYearIncreaseCustomerItems = cells[35].textContent.trim();
    const yearOnYearCustomerItemsIncreaseRate = cells[36].textContent.trim();
    const currentCustomerPrice = cells[37].textContent.trim();
    const monthOnMonthCustomerPrice = cells[38].textContent.trim();
    const monthOnMonthIncreaseCustomerPrice = cells[39].textContent.trim();
    const monthOnMonthCustomerPriceIncreaseRate = cells[40].textContent.trim();
    const yearOnYearCustomerPrice = cells[41].textContent.trim();
    const yearOnYearIncreaseCustomerPrice = cells[42].textContent.trim();
    const yearOnYearCustomerPriceIncreaseRate = cells[43].textContent.trim();
    
    // 更新卡片数据
    const page = document.getElementById('test-page');
    
    // 销售金额卡片
    const salesAmountCard = page.querySelector('.cards-container .card:nth-child(1)');
    if (salesAmountCard) {
        salesAmountCard.querySelector('.metric-value').textContent = currentAmount;
        const comparisonItems = salesAmountCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthAmount;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearAmount;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthAmountGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearAmountGrowthRate;
        }
    }
    
    // 成本卡片
    const costCard = page.querySelector('.cards-container .card:nth-child(2)');
    if (costCard) {
        costCard.querySelector('.metric-value').textContent = currentCost;
        const comparisonItems = costCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 2) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthCost;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearCost;
        }
    }
    
    // 销售次数卡片
    const salesCountCard = page.querySelector('.cards-container .card:nth-child(3)');
    if (salesCountCard) {
        salesCountCard.querySelector('.metric-value').textContent = currentSalesCount;
        const comparisonItems = salesCountCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthSalesCount;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearSalesCount;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthSalesCountGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearSalesCountGrowthRate;
        }
    }
    
    // 客品次卡片
    const customerItemsCard = page.querySelector('.cards-container .card:nth-child(4)');
    if (customerItemsCard) {
        customerItemsCard.querySelector('.metric-value').textContent = currentCustomerItems;
        const comparisonItems = customerItemsCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthCustomerItems;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearCustomerItems;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthCustomerItemsIncreaseRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearCustomerItemsIncreaseRate;
        }
    }
    
    // 客单价卡片
    const customerPriceCard = page.querySelector('.cards-container .card:nth-child(5)');
    if (customerPriceCard) {
        customerPriceCard.querySelector('.metric-value').textContent = currentCustomerPrice;
        const comparisonItems = customerPriceCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthCustomerPrice;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearCustomerPrice;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthCustomerPriceIncreaseRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearCustomerPriceIncreaseRate;
        }
    }
    
    // 毛利率卡片
    const grossProfitRateCard = page.querySelector('.cards-container .card:nth-child(6)');
    if (grossProfitRateCard) {
        // 计算毛利率
        const currentAmountValue = parseFloat(currentAmount.replace(/[¥,]/g, ''));
        const currentGrossProfitValue = parseFloat(currentGrossProfit.replace(/[¥,]/g, ''));
        const currentGrossProfitRate = currentAmountValue > 0 ? ((currentGrossProfitValue / currentAmountValue) * 100).toFixed(2) + '%' : '0.00%';
        
        // 计算环比毛利率
        const monthOnMonthAmountValue = parseFloat(monthOnMonthAmount.replace(/[¥,]/g, ''));
        const monthOnMonthGrossProfitValue = parseFloat(monthOnMonthGrossProfit.replace(/[¥,]/g, ''));
        const monthOnMonthGrossProfitRate = monthOnMonthAmountValue > 0 ? ((monthOnMonthGrossProfitValue / monthOnMonthAmountValue) * 100).toFixed(2) + '%' : '0.00%';
        
        // 计算同比毛利率
        const yearOnYearAmountValue = parseFloat(yearOnYearAmount.replace(/[¥,]/g, ''));
        const yearOnYearGrossProfitValue = parseFloat(yearOnYearGrossProfit.replace(/[¥,]/g, ''));
        const yearOnYearGrossProfitRate = yearOnYearAmountValue > 0 ? ((yearOnYearGrossProfitValue / yearOnYearAmountValue) * 100).toFixed(2) + '%' : '0.00%';
        
        // 计算毛利率增长率
        const monthOnMonthGrossProfitRateValue = parseFloat(monthOnMonthGrossProfitRate);
        const grossProfitRateValue = parseFloat(currentGrossProfitRate);
        const monthOnMonthGrossProfitRateGrowth = monthOnMonthGrossProfitRateValue > 0 ? ((grossProfitRateValue - monthOnMonthGrossProfitRateValue) / monthOnMonthGrossProfitRateValue * 100).toFixed(2) + '%' : '0.00%';
        
        const yearOnYearGrossProfitRateValue = parseFloat(yearOnYearGrossProfitRate);
        const yearOnYearGrossProfitRateGrowth = yearOnYearGrossProfitRateValue > 0 ? ((grossProfitRateValue - yearOnYearGrossProfitRateValue) / yearOnYearGrossProfitRateValue * 100).toFixed(2) + '%' : '0.00%';
        
        grossProfitRateCard.querySelector('.metric-value').textContent = currentGrossProfitRate;
        const comparisonItems = grossProfitRateCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthGrossProfitRate;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearGrossProfitRate;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthGrossProfitRateGrowth;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearGrossProfitRateGrowth;
        }
    }
}

// 初始化门店销售任务情况报表页面
function initStoreSalesTask() {
    console.log('Initializing store sales task page');
    
    // 生成年度下拉选项
    generateYearOptions();
    
    // 生成业务机构下拉选项
    generateOrgOptions();
    
    // 初始化多选下拉组件
    const storeSalesTaskPage = document.getElementById('store-sales-task');
    if (storeSalesTaskPage) {
        initMultiSelect(storeSalesTaskPage);
    }
    
    // 绑定表格行点击事件
    bindTableRowClickEvents();
    
    // 初始化默认选中第一行
    initDefaultSelection();
    
    // 绑定查询和重置按钮事件
    bindStoreSalesTaskEvents();
}

// 生成年度下拉选项
function generateYearOptions() {
    const yearSelect = document.getElementById('year-select');
    if (!yearSelect) return;
    
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 3;
    const endYear = currentYear + 3;
    
    // 清空现有选项
    yearSelect.innerHTML = '';
    
    // 生成年度选项
    for (let year = startYear; year <= endYear; year++) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year + '年';
        if (year === currentYear) {
            option.selected = true;
        }
        yearSelect.appendChild(option);
    }
}



// 生成业务机构下拉选项
function generateOrgOptions() {
    const storeSalesTaskPage = document.getElementById('store-sales-task');
    if (!storeSalesTaskPage) return;
    
    const orgMultiSelect = storeSalesTaskPage.querySelector('.multi-select');
    if (!orgMultiSelect) return;
    
    const dropdown = orgMultiSelect.querySelector('.multi-select-dropdown');
    if (!dropdown) return;
    
    // 从左侧明细列表中提取业务机构数据
    const leftTableRows = document.querySelectorAll('#left-table tbody tr');
    const orgs = new Set();
    
    leftTableRows.forEach(row => {
        const orgCell = row.querySelector('td:nth-child(2)');
        if (orgCell) {
            orgs.add(orgCell.textContent.trim());
        }
    });
    
    // 清空现有选项（保留"选择全部"选项）
    const options = dropdown.querySelectorAll('.select-option:not(.select-all)');
    options.forEach(option => option.remove());
    
    // 生成业务机构选项
    const orgData = {
        '北京分公司': '1001',
        '上海分公司': '1002',
        '广州分公司': '1003',
        '华北区域中心': 'HBQYZ',
        '华东区域中心': 'HDQYZ',
        '华南区域中心': 'HQYQZ',
        '西南区域中心': 'XNQYZ'
    };
    
    orgs.forEach(org => {
        const option = document.createElement('div');
        option.className = 'select-option';
        option.setAttribute('data-value', org);
        option.innerHTML = `
            <span class="option-code">${orgData[org] || ''}</span>
            <span class="option-name">${org}</span>
        `;
        dropdown.appendChild(option);
    });
}

// 绑定表格行点击事件
function bindTableRowClickEvents() {
    // 左侧表格行点击事件
    const leftTableRows = document.querySelectorAll('#left-table tbody tr');
    leftTableRows.forEach(row => {
        row.addEventListener('click', function() {
            // 移除所有左侧表格行的选中状态
            leftTableRows.forEach(r => r.classList.remove('selected'));
            // 添加当前行的选中状态
            this.classList.add('selected');
            // 更新右上表格数据
            updateTopRightTable(this);
        });
    });
    
    // 右上表格行点击事件
    const topRightTableRows = document.querySelectorAll('#top-right-table tbody tr');
    topRightTableRows.forEach(row => {
        row.addEventListener('click', function() {
            // 移除所有右上表格行的选中状态
            topRightTableRows.forEach(r => r.classList.remove('selected'));
            // 添加当前行的选中状态
            this.classList.add('selected');
            // 更新右下表格数据
            updateBottomRightTable(this);
        });
    });
}

// 初始化默认选中第一行
function initDefaultSelection() {
    // 默认选中左侧表格第一行
    const leftFirstRow = document.querySelector('#left-table tbody tr:first-child');
    if (leftFirstRow) {
        leftFirstRow.classList.add('selected');
        // 更新右上表格数据
        updateTopRightTable(leftFirstRow);
    }
    
    // 默认选中右上表格第一行
    const topRightFirstRow = document.querySelector('#top-right-table tbody tr:first-child');
    if (topRightFirstRow) {
        topRightFirstRow.classList.add('selected');
        // 更新右下表格数据
        updateBottomRightTable(topRightFirstRow);
    }
}

// 更新右上表格数据
function updateTopRightTable(selectedRow) {
    // 这里可以根据选中的左侧表格行数据更新右上表格
    // 目前使用模拟数据
    console.log('Updating top right table based on selected row');
    
    // 示例：根据选中的月份更新日期数据
    const monthCell = selectedRow.querySelector('td:nth-child(3)');
    if (monthCell) {
        const monthText = monthCell.textContent;
        console.log('Selected month:', monthText);
        // 这里可以根据月份生成对应的日期数据
    }
}

// 更新右下表格数据
function updateBottomRightTable(selectedRow) {
    // 这里可以根据选中的右上表格行数据更新右下表格
    // 目前使用模拟数据
    console.log('Updating bottom right table based on selected row');
    
    // 示例：根据选中的日期更新营业员数据
    const dateCell = selectedRow.querySelector('td:nth-child(2)');
    if (dateCell) {
        const dateText = dateCell.textContent;
        console.log('Selected date:', dateText);
        // 这里可以根据日期生成对应的营业员数据
    }
}

// 绑定门店销售任务情况报表页面的事件
function bindStoreSalesTaskEvents() {
    const storeSalesTaskPage = document.getElementById('store-sales-task');
    if (!storeSalesTaskPage) return;
    
    // 绑定查询按钮事件
    const queryBtn = storeSalesTaskPage.querySelector('.filter-actions .btn-primary');
    if (queryBtn) {
        queryBtn.addEventListener('click', function() {
            console.log('Query button clicked');
            // 执行查询筛选
            filterTableData();
        });
    }
    
    // 绑定重置按钮事件
    const resetBtn = storeSalesTaskPage.querySelector('.filter-actions .btn-secondary');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            console.log('Reset button clicked');
            // 重置年度选择
            const yearSelect = document.getElementById('year-select');
            if (yearSelect) {
                const currentYear = new Date().getFullYear();
                yearSelect.value = currentYear;
            }
            
            // 重置业务机构选择
            const orgMultiSelect = storeSalesTaskPage.querySelector('.multi-select');
            if (orgMultiSelect) {
                const input = orgMultiSelect.querySelector('.multi-select-input');
                if (input) {
                    input.innerHTML = '<span class="placeholder">请选择</span><span class="clear-btn">×</span>';
                }
                // 重置所有选项为未选中状态
                const options = orgMultiSelect.querySelectorAll('.select-option');
                options.forEach(option => {
                    option.classList.remove('selected');
                });
            }
            
            // 重置表格数据
            resetTableData();
        });
    }
}

// 筛选表格数据
function filterTableData() {
    const storeSalesTaskPage = document.getElementById('store-sales-task');
    if (!storeSalesTaskPage) return;
    
    // 获取选中的业务机构
    const orgMultiSelect = storeSalesTaskPage.querySelector('.multi-select');
    const selectedOrgs = [];
    
    if (orgMultiSelect) {
        const selectedOptions = orgMultiSelect.querySelectorAll('.select-option.selected:not(.select-all)');
        selectedOptions.forEach(option => {
            selectedOrgs.push(option.getAttribute('data-value'));
        });
    }
    
    // 获取选中的年度
    const yearSelect = document.getElementById('year-select');
    const selectedYear = yearSelect ? yearSelect.value : '';
    
    console.log('Selected year:', selectedYear);
    console.log('Selected orgs:', selectedOrgs);
    
    // 筛选左侧表格数据
    const leftTableRows = document.querySelectorAll('#left-table tbody tr');
    leftTableRows.forEach(row => {
        const orgCell = row.querySelector('td:nth-child(2)');
        const monthCell = row.querySelector('td:nth-child(3)');
        
        let showRow = true;
        
        // 检查业务机构筛选
        if (selectedOrgs.length > 0 && orgCell) {
            const org = orgCell.textContent.trim();
            if (!selectedOrgs.includes(org)) {
                showRow = false;
            }
        }
        
        // 检查年度筛选
        if (selectedYear && monthCell) {
            const monthText = monthCell.textContent.trim();
            if (!monthText.includes(selectedYear)) {
                showRow = false;
            }
        }
        
        // 显示或隐藏行
        if (showRow) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
    
    // 重新初始化默认选中第一行
    initDefaultSelection();
}

// 重置表格数据
function resetTableData() {
    const leftTableRows = document.querySelectorAll('#left-table tbody tr');
    leftTableRows.forEach(row => {
        row.style.display = '';
    });
    
    // 重新初始化默认选中第一行
    initDefaultSelection();
}



// 零售明细页面初始化
function initRetailDetail() {
    console.log('initRetailDetail function called');
    const retailDetailPage = document.getElementById('retail-detail');
    console.log('Retail detail page:', retailDetailPage);
    if (!retailDetailPage) {
        console.log('Retail detail page not found');
        return;
    }
    
    // 确保表格容器和表格正确显示
    const tableSection = retailDetailPage.querySelector('.table-section');
    const tableContainer = retailDetailPage.querySelector('.table-container');
    const dataTable = retailDetailPage.querySelector('.data-table');
    const tableHead = retailDetailPage.querySelector('thead');
    const tableBody = retailDetailPage.querySelector('tbody');
    const totalCount = retailDetailPage.querySelector('#total-count');
    
    console.log('Table section:', tableSection);
    console.log('Table container:', tableContainer);
    console.log('Data table:', dataTable);
    console.log('Table head:', tableHead);
    console.log('Table body:', tableBody);
    console.log('Total count:', totalCount);
    
    // 强制显示表格相关元素
    if (tableSection) {
        tableSection.style.display = 'block';
        tableSection.style.overflow = 'auto';
        tableSection.style.height = '400px';
        tableSection.style.backgroundColor = '#fff';
        tableSection.style.border = '1px solid #e0e0e0';
        tableSection.style.borderRadius = '4px';
        tableSection.style.padding = '15px';
        tableSection.style.visibility = 'visible';
        tableSection.style.opacity = '1';
        console.log('Set table section display to block and height to 400px');
    }
    
    if (tableContainer) {
        tableContainer.style.display = 'block';
        tableContainer.style.overflow = 'auto';
        tableContainer.style.height = '350px';
        tableContainer.style.visibility = 'visible';
        tableContainer.style.opacity = '1';
        console.log('Set table container display to block and height to 350px');
    }
    
    if (dataTable) {
        dataTable.style.display = 'table';
        dataTable.style.width = '100%';
        dataTable.style.borderCollapse = 'collapse';
        dataTable.style.visibility = 'visible';
        dataTable.style.opacity = '1';
        console.log('Set data table display to table');
    }
    
    if (tableHead) {
        tableHead.style.display = 'table-header-group';
        tableHead.style.visibility = 'visible';
        tableHead.style.opacity = '1';
        console.log('Set table head display to table-header-group');
    }
    
    if (tableBody) {
        tableBody.style.display = 'table-row-group';
        tableBody.style.visibility = 'visible';
        tableBody.style.opacity = '1';
        // 计算实际记录数并更新
        const rows = tableBody.querySelectorAll('tr');
        const count = rows.length;
        if (totalCount) {
            totalCount.textContent = count;
        }
        console.log('Set table body display to table-row-group, found', count, 'rows');
    }
    
    // 初始化多选下拉组件
    initMultiSelect(retailDetailPage);
    
    // 初始化日期范围选择器
    initDateRangePicker(retailDetailPage);
    
    // 添加更多测试数据
    addMoreTestData(tableBody);
    
    // 绑定查询按钮事件
    const queryBtn = retailDetailPage.querySelector('.filter-actions .btn-primary');
    if (queryBtn) {
        // 移除所有旧的事件监听器
        const clonedQueryBtn = queryBtn.cloneNode(true);
        queryBtn.parentNode.replaceChild(clonedQueryBtn, queryBtn);
        // 重新获取查询按钮引用
        const newQueryBtn = retailDetailPage.querySelector('.filter-actions .btn-primary');
        // 添加新的事件监听器
        newQueryBtn.addEventListener('click', function(e) {
            e.preventDefault();
            filterRetailDetailData(retailDetailPage);
        });
    }
    
    // 绑定重置按钮事件
    const resetBtn = retailDetailPage.querySelector('.filter-actions .btn:not(.btn-primary)');
    if (resetBtn) {
        // 移除所有旧的事件监听器
        const clonedResetBtn = resetBtn.cloneNode(true);
        resetBtn.parentNode.replaceChild(clonedResetBtn, resetBtn);
        // 重新获取重置按钮引用
        const newResetBtn = retailDetailPage.querySelector('.filter-actions .btn:not(.btn-primary)');
        // 添加新的事件监听器
        newResetBtn.addEventListener('click', function(e) {
            e.preventDefault();
            resetRetailDetailFilters(retailDetailPage);
        });
    }
    
    // 强制重排，确保样式生效
    if (retailDetailPage) {
        // 只触发重排，不改变display属性
        const display = retailDetailPage.style.display;
        retailDetailPage.style.display = 'none';
        retailDetailPage.offsetHeight; // 触发重排
        retailDetailPage.style.display = display;
        console.log('Forced reflow for retail detail page');
    }

    // 绑定高级查询按钮点击事件
    const advancedQueryBtn = retailDetailPage.querySelector('#advanced-query-btn');
    console.log('Advanced query button:', advancedQueryBtn);
    if (advancedQueryBtn) {
        // 直接添加事件监听器，不使用cloneNode和replaceChild
        advancedQueryBtn.onclick = function(e) {
            e.preventDefault();
            console.log('Advanced query button clicked');
            const modal = document.getElementById('advanced-query-modal');
            if (modal) {
                modal.style.display = 'flex';
                console.log('Advanced query modal display set to flex');
            } else {
                console.log('Advanced query modal not found');
            }
        };
        console.log('Advanced query button event listener added');
    } else {
        console.log('Advanced query button not found in retail detail page');
    }

    // 绑定导出按钮点击事件
    const exportBtn = retailDetailPage.querySelector('#export-btn');
    console.log('Export button:', exportBtn);
    if (exportBtn) {
        exportBtn.onclick = function(e) {
            e.preventDefault();
            console.log('Export button clicked');
            const dropdown = document.getElementById('export-dropdown');
            if (dropdown) {
                dropdown.classList.toggle('show');
                console.log('Export dropdown toggled');
            } else {
                console.log('Export dropdown not found');
            }
        };
        console.log('Export button event listener added');
    } else {
        console.log('Export button not found in retail detail page');
    }

    // 绑定导出下拉菜单事件
    const exportDataBtn = retailDetailPage.querySelector('#export-data');
    if (exportDataBtn) {
        exportDataBtn.onclick = function(e) {
            e.preventDefault();
            console.log('Export data clicked');
            // 模拟导出数据操作
            alert('导出数据成功！');
            // 关闭下拉菜单
            const dropdown = document.getElementById('export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }

    const viewExportRecordsBtn = retailDetailPage.querySelector('#view-export-records');
    if (viewExportRecordsBtn) {
        viewExportRecordsBtn.onclick = function(e) {
            e.preventDefault();
            console.log('View export records clicked');
            // 模拟查看导出记录操作
            alert('暂无导出记录');
            // 关闭下拉菜单
            const dropdown = document.getElementById('export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }

    const exportFieldSettingsBtn = retailDetailPage.querySelector('#export-field-settings');
    if (exportFieldSettingsBtn) {
        exportFieldSettingsBtn.onclick = function(e) {
            e.preventDefault();
            console.log('Export field settings clicked');
            const modal = document.getElementById('export-modal');
            if (modal) {
                modal.style.display = 'flex';
                console.log('Export modal display set to flex');
            } else {
                console.log('Export modal not found');
            }
            // 关闭下拉菜单
            const dropdown = document.getElementById('export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }

    // 绑定字段设置弹窗事件
    const columnSettingsModal = document.getElementById('column-settings-modal');
    if (columnSettingsModal) {
        // 绑定设置图标点击事件
        const columnSettingsBtn = document.getElementById('column-settings-btn');
        if (columnSettingsBtn) {
            columnSettingsBtn.onclick = function(e) {
                e.preventDefault();
                console.log('Column settings button clicked');
                columnSettingsModal.style.display = 'flex';
            };
        }

        // 绑定关闭按钮点击事件
        const closeColumnSettingsBtn = document.getElementById('close-column-settings');
        if (closeColumnSettingsBtn) {
            closeColumnSettingsBtn.onclick = function() {
                columnSettingsModal.style.display = 'none';
            };
        }

        // 绑定取消按钮点击事件
        const cancelColumnSettingsBtn = document.getElementById('cancel-column-settings');
        if (cancelColumnSettingsBtn) {
            cancelColumnSettingsBtn.onclick = function() {
                columnSettingsModal.style.display = 'none';
            };
        }

        // 绑定确定按钮点击事件
        const confirmColumnSettingsBtn = document.getElementById('confirm-column-settings');
        if (confirmColumnSettingsBtn) {
            confirmColumnSettingsBtn.onclick = function() {
                // 获取表格的所有列
                const table = retailDetailPage.querySelector('table.data-table');
                if (table) {
                    const headers = table.querySelectorAll('thead th');
                    
                    // 遍历所有字段复选框
                    const columnCheckboxes = document.querySelectorAll('.column-checkbox');
                    columnCheckboxes.forEach((checkbox, index) => {
                        const columnName = checkbox.nextSibling.textContent.trim();
                        console.log('Column:', columnName, 'Checked:', checkbox.checked);
                        
                        // 找到对应的表头列
                        headers.forEach(header => {
                            if (header.textContent.trim() === columnName) {
                                const columnIndex = Array.from(headers).indexOf(header);
                                console.log('Column index:', columnIndex);
                                
                                // 显示或隐藏对应的列
                                const rows = table.querySelectorAll('tbody tr');
                                rows.forEach(row => {
                                    const cells = row.querySelectorAll('td');
                                    if (cells[columnIndex]) {
                                        cells[columnIndex].style.display = checkbox.checked ? '' : 'none';
                                    }
                                });
                                
                                // 显示或隐藏表头
                                header.style.display = checkbox.checked ? '' : 'none';
                            }
                        });
                    });
                }
                
                // 关闭弹窗
                columnSettingsModal.style.display = 'none';
            };
        }

        // 绑定全选按钮点击事件
        const selectAllColumnsBtn = document.getElementById('select-all-columns');
        if (selectAllColumnsBtn) {
            selectAllColumnsBtn.onclick = function() {
                const columnCheckboxes = document.querySelectorAll('.column-checkbox');
                columnCheckboxes.forEach(checkbox => {
                    checkbox.checked = selectAllColumnsBtn.checked;
                });
            };
        }

        // 绑定全不选按钮点击事件
        const selectNoneColumnsBtn = document.getElementById('select-none-columns');
        if (selectNoneColumnsBtn) {
            selectNoneColumnsBtn.onclick = function() {
                const columnCheckboxes = document.querySelectorAll('.column-checkbox');
                columnCheckboxes.forEach(checkbox => {
                    checkbox.checked = false;
                });
                document.getElementById('select-all-columns').checked = false;
            };
        }

        // 绑定字段复选框点击事件
        const columnCheckboxes = document.querySelectorAll('.column-checkbox');
        columnCheckboxes.forEach(checkbox => {
            checkbox.onclick = function() {
                // 检查是否所有字段都被选中
                const allChecked = Array.from(columnCheckboxes).every(cb => cb.checked);
                document.getElementById('select-all-columns').checked = allChecked;
            };
        });
    }

    // 绑定导出设置弹窗事件
    const exportModal = document.getElementById('export-modal');
    if (exportModal) {
        // 绑定关闭按钮点击事件
        const closeExportBtn = document.getElementById('close-export');
        if (closeExportBtn) {
            closeExportBtn.onclick = function() {
                exportModal.style.display = 'none';
            };
        }

        // 绑定取消按钮点击事件
        const cancelExportBtn = document.getElementById('cancel-export');
        if (cancelExportBtn) {
            cancelExportBtn.onclick = function() {
                exportModal.style.display = 'none';
            };
        }

        // 绑定确认导出按钮点击事件
        const confirmExportBtn = document.getElementById('confirm-export');
        if (confirmExportBtn) {
            confirmExportBtn.onclick = function() {
                // 获取选中的字段
                const selectedFields = [];
                const fieldCheckboxes = document.querySelectorAll('.field-checkbox:checked');
                fieldCheckboxes.forEach(checkbox => {
                    selectedFields.push(checkbox.nextSibling.textContent.trim());
                });
                console.log('Selected fields for export:', selectedFields);
                
                // 模拟导出操作
                alert('导出成功！');
                
                // 关闭弹窗
                exportModal.style.display = 'none';
            };
        }

        // 绑定全选按钮点击事件
        const selectAllFieldsBtn = document.getElementById('select-all-fields');
        if (selectAllFieldsBtn) {
            selectAllFieldsBtn.onclick = function() {
                const fieldCheckboxes = document.querySelectorAll('.field-checkbox');
                fieldCheckboxes.forEach(checkbox => {
                    checkbox.checked = selectAllFieldsBtn.checked;
                });
                updateSelectedFieldsCount();
            };
        }

        // 绑定全不选按钮点击事件
        const selectNoneFieldsBtn = document.getElementById('select-none-fields');
        if (selectNoneFieldsBtn) {
            selectNoneFieldsBtn.onclick = function() {
                const fieldCheckboxes = document.querySelectorAll('.field-checkbox');
                fieldCheckboxes.forEach(checkbox => {
                    checkbox.checked = false;
                });
                document.getElementById('select-all-fields').checked = false;
                updateSelectedFieldsCount();
            };
        }

        // 绑定字段复选框点击事件
        const fieldCheckboxes = document.querySelectorAll('.field-checkbox');
        fieldCheckboxes.forEach(checkbox => {
            checkbox.onclick = function() {
                updateSelectedFieldsCount();
                
                // 检查是否所有字段都被选中
                const allChecked = Array.from(fieldCheckboxes).every(cb => cb.checked);
                document.getElementById('select-all-fields').checked = allChecked;
            };
        });

        // 更新已选择字段计数的函数
        function updateSelectedFieldsCount() {
            const selectedCount = document.querySelectorAll('.field-checkbox:checked').length;
            document.getElementById('selected-fields-count').textContent = selectedCount;
        }
    }

    // 绑定高级查询弹窗关闭按钮点击事件
    const closeAdvancedQueryBtn = document.getElementById('close-advanced-query');
    if (closeAdvancedQueryBtn) {
        closeAdvancedQueryBtn.addEventListener('click', function() {
            document.getElementById('advanced-query-modal').style.display = 'none';
        });
    }

    // 绑定高级查询弹窗取消按钮点击事件
    const cancelAdvancedQueryBtn = document.getElementById('cancel-advanced-query');
    if (cancelAdvancedQueryBtn) {
        cancelAdvancedQueryBtn.addEventListener('click', function() {
            document.getElementById('advanced-query-modal').style.display = 'none';
        });
    }

    // 绑定高级查询弹窗查询按钮点击事件
    const applyAdvancedQueryBtn = document.getElementById('apply-advanced-query');
    if (applyAdvancedQueryBtn) {
        applyAdvancedQueryBtn.addEventListener('click', function() {
            // 应用高级查询条件
            applyAdvancedQuery(retailDetailPage);
            // 关闭弹窗
            document.getElementById('advanced-query-modal').style.display = 'none';
        });
    }

    // 绑定条件列表项点击事件，实现添加条件到设置框
    const conditionsList = document.querySelectorAll('.conditions-list li');
    conditionsList.forEach(item => {
        item.addEventListener('click', function() {
            // 检查是否已经被选中
            if (this.classList.contains('selected')) {
                // 如果已经被选中，不执行任何操作
                return;
            }
            
            // 添加选中状态
            this.classList.add('selected');
            
            // 获取条件名称
            const conditionName = this.textContent.trim();
            console.log('Condition clicked:', conditionName);
            
            // 获取条件设置框
            const conditionGroup = document.querySelector('.condition-group');
            if (conditionGroup) {
                // 创建新的条件行
                const newConditionRow = document.createElement('div');
                newConditionRow.className = 'condition-row';
                
                // 构建条件行内容
                newConditionRow.innerHTML = `
                    <select class="condition-field">
                        <option ${conditionName === '业务机构编码' ? 'selected' : ''}>业务机构编码</option>
                        <option ${conditionName === '会计日' ? 'selected' : ''}>会计日</option>
                        <option ${conditionName === '商品编码' ? 'selected' : ''}>商品编码</option>
                        <option ${conditionName === '营业员' ? 'selected' : ''}>营业员</option>
                        <option ${conditionName === '销售单号' ? 'selected' : ''}>销售单号</option>
                        <option ${conditionName === '商品名称' ? 'selected' : ''}>商品名称</option>
                    </select>
                    <select class="condition-operator">
                        <option>等于</option>
                        <option>不等于</option>
                        <option>包含</option>
                        <option>不包含</option>
                        <option>大于</option>
                        <option>小于</option>
                        <option>大于等于</option>
                        <option>小于等于</option>
                    </select>
                    <input type="text" class="condition-input" placeholder="请输入">
                    <div class="condition-actions">
                        <button class="action-btn and">且</button>
                        <button class="action-btn add">+</button>
                        <button class="action-btn remove">-</button>
                        <button class="action-btn delete">×</button>
                    </div>
                `;
                
                // 添加到条件组
                conditionGroup.appendChild(newConditionRow);
                console.log('New condition row added:', conditionName);
            }
        });
    });

    // 绑定点击页面其他地方关闭弹窗
    const advancedQueryModal = document.getElementById('advanced-query-modal');
    if (advancedQueryModal) {
        advancedQueryModal.addEventListener('click', function(e) {
            if (e.target === advancedQueryModal) {
                advancedQueryModal.style.display = 'none';
            }
        });
    }

    // 绑定添加条件按钮点击事件
    const addConditionBtn = document.querySelector('.actions .btn-sm:first-child');
    if (addConditionBtn) {
        addConditionBtn.addEventListener('click', function() {
            // 这里可以添加添加条件的逻辑
            console.log('Add condition clicked');
        });
    }

    // 绑定添加条件组按钮点击事件
    const addConditionGroupBtn = document.querySelectorAll('.actions .btn-sm')[1];
    if (addConditionGroupBtn) {
        addConditionGroupBtn.addEventListener('click', function() {
            // 这里可以添加添加条件组的逻辑
            console.log('Add condition group clicked');
        });
    }

    // 绑定全部移除按钮点击事件
    const removeAllBtn = document.querySelectorAll('.actions .btn-sm')[2];
    if (removeAllBtn) {
        removeAllBtn.addEventListener('click', function() {
            // 这里可以添加全部移除的逻辑
            console.log('Remove all clicked');
        });
    }

    // 绑定另存为模板按钮点击事件
    const saveTemplateBtn = document.querySelector('.template-save .btn-sm');
    if (saveTemplateBtn) {
        saveTemplateBtn.addEventListener('click', function() {
            // 这里可以添加另存为模板的逻辑
            console.log('Save as template clicked');
        });
    }

    // 绑定条件操作按钮点击事件
    const actionBtns = document.querySelectorAll('.action-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.textContent.trim();
            console.log('Action button clicked:', action);
            // 这里可以添加具体的操作逻辑
        });
    });

    // 绑定搜索框输入事件
    const searchBox = document.querySelector('.search-box input');
    if (searchBox) {
        searchBox.addEventListener('input', function() {
            const searchTerm = this.value.trim();
            console.log('Search term:', searchTerm);
            // 这里可以添加搜索条件的逻辑
        });
    }
    
    console.log('Initializing retail detail page');
}

// 初始化日期范围选择器
function initDateRangePicker(container) {
    if (!container) return;
    
    const dateRangePickers = container.querySelectorAll('.date-range-picker');
    dateRangePickers.forEach(picker => {
        const dateRangeInput = picker.querySelector('.date-range-input');
        const datePickerPopup = picker.querySelector('.date-picker-popup');
        const calendarIcon = picker.querySelector('.calendar-icon');
        const clearBtn = picker.querySelector('.clear-btn');
        const confirmBtn = picker.querySelector('.btn-primary');
        const cancelBtn = picker.querySelector('.btn:not(.btn-primary)');
        
        // 点击日历图标显示/隐藏日期选择器
        if (calendarIcon) {
            // 移除旧的事件监听器
            calendarIcon.removeEventListener('click', function() {});
            // 添加新的事件监听器
            calendarIcon.addEventListener('click', function(e) {
                e.stopPropagation();
                datePickerPopup.style.display = datePickerPopup.style.display === 'block' ? 'none' : 'block';
            });
        }
        
        // 点击清除按钮
        if (clearBtn) {
            // 移除旧的事件监听器
            clearBtn.removeEventListener('click', function() {});
            // 添加新的事件监听器
            clearBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const dateRangeValue = picker.querySelector('.date-range-value');
                if (dateRangeValue) {
                    dateRangeValue.value = '';
                    dateRangeValue.parentElement.classList.remove('has-value');
                }
            });
        }
        
        // 点击确定按钮
        if (confirmBtn) {
            // 移除旧的事件监听器
            confirmBtn.removeEventListener('click', function() {});
            // 添加新的事件监听器
            confirmBtn.addEventListener('click', function() {
                const startDate = picker.querySelector('.start-date').value;
                const startTime = picker.querySelector('.start-time').value;
                const endDate = picker.querySelector('.end-date').value;
                const endTime = picker.querySelector('.end-time').value;
                const dateRangeValue = picker.querySelector('.date-range-value');
                
                if (dateRangeValue) {
                    if (startDate && endDate) {
                        dateRangeValue.value = `${startDate} ${startTime || '00:00:00'} - ${endDate} ${endTime || '23:59:59'}`;
                        dateRangeValue.parentElement.classList.add('has-value');
                    }
                }
                
                datePickerPopup.style.display = 'none';
            });
        }
        
        // 点击取消按钮
        if (cancelBtn) {
            // 移除旧的事件监听器
            cancelBtn.removeEventListener('click', function() {});
            // 添加新的事件监听器
            cancelBtn.addEventListener('click', function() {
                datePickerPopup.style.display = 'none';
            });
        }
        
        // 点击日历日期
        const calendarDays = picker.querySelectorAll('.days span:not(.other-month)');
        calendarDays.forEach(day => {
            day.addEventListener('click', function() {
                const monthYear = this.closest('.calendar').querySelector('.month-year').textContent;
                const year = monthYear.split('年')[0];
                const month = monthYear.split('年')[1].replace('月', '');
                const dayValue = this.textContent;
                const date = `${year}-${month.padStart(2, '0')}-${dayValue.padStart(2, '0')}`;
                
                // 检查是第一个日历还是第二个日历
                const calendarIndex = Array.from(this.closest('.calendar-container').children).indexOf(this.closest('.calendar'));
                if (calendarIndex === 0) {
                    // 第一个日历，设置开始日期
                    const startDateInput = picker.querySelector('.start-date');
                    if (startDateInput) {
                        startDateInput.value = date;
                    }
                } else {
                    // 第二个日历，设置结束日期
                    const endDateInput = picker.querySelector('.end-date');
                    if (endDateInput) {
                        endDateInput.value = date;
                    }
                }
            });
        });
    });
}

// 添加更多测试数据
function addMoreTestData(tableBody) {
    if (!tableBody) return;
    
    // 现有的测试数据
    const existingRows = tableBody.querySelectorAll('tr');
    if (existingRows.length > 0) {
        // 移除现有的测试数据
        existingRows.forEach(row => row.remove());
    }
    
    // 新的测试数据
    const testData = [
        {
            id: 1,
            orgCode: '1001',
            orgName: '北京分公司',
            orderNo: 'S20260401001',
            accountDate: '2026-04-01',
            memberCard: 'VIP001',
            memberName: '张三',
            settleTime: '2026-04-01 10:00:00',
            productCode: 'P001',
            productName: '感冒灵颗粒',
            spec: '10g*9袋',
            manufacturer: '太极集团',
            origin: '重庆',
            unit: '盒',
            holder: '太极集团有限公司',
            dosage: '颗粒剂',
            approvalNo: '国药准字Z50020539',
            quantity: 2,
            batchNo: '20260101',
            expiryDate: '2029-01-01',
            location: 'A1-01-01',
            actualPrice: 29.8,
            purchasePrice: 15.0,
            costAmount: 30.0,
            profit: 29.6,
            profitRate: 49.7,
            standardQuantity: 2,
            standardPrice: 29.8,
            splitQuantity: 0,
            groupCount: 1,
            discountRate: 0,
            outputTaxRate: 13,
            inputTaxRate: 13,
            taxFreeSales: 52.57,
            taxFreeCost: 26.55,
            taxFreeProfitRate: 49.7,
            salesperson: '李四',
            supplierCode: 'S001',
            supplierName: '太极医药有限公司',
            stock: 100,
            genericName: '感冒灵颗粒'
        },
        {
            id: 2,
            orgCode: '1001',
            orgName: '北京分公司',
            orderNo: 'S20260401002',
            accountDate: '2026-04-01',
            memberCard: 'VIP002',
            memberName: '李四',
            settleTime: '2026-04-01 11:30:00',
            productCode: 'P002',
            productName: '阿莫西林胶囊',
            spec: '0.25g*24粒',
            manufacturer: '哈药集团',
            origin: '黑龙江',
            unit: '盒',
            holder: '哈药集团制药总厂',
            dosage: '胶囊剂',
            approvalNo: '国药准字H23023294',
            quantity: 1,
            batchNo: '20260201',
            expiryDate: '2029-02-01',
            location: 'A1-02-01',
            actualPrice: 15.5,
            purchasePrice: 8.0,
            costAmount: 8.0,
            profit: 7.5,
            profitRate: 48.4,
            standardQuantity: 1,
            standardPrice: 15.5,
            splitQuantity: 0,
            groupCount: 1,
            discountRate: 0,
            outputTaxRate: 13,
            inputTaxRate: 13,
            taxFreeSales: 13.72,
            taxFreeCost: 7.08,
            taxFreeProfitRate: 48.4,
            salesperson: '王五',
            supplierCode: 'S002',
            supplierName: '哈药医药有限公司',
            stock: 150,
            genericName: '阿莫西林胶囊'
        },
        {
            id: 3,
            orgCode: '1002',
            orgName: '上海分公司',
            orderNo: 'S20260401003',
            accountDate: '2026-04-01',
            memberCard: 'VIP003',
            memberName: '王五',
            settleTime: '2026-04-01 14:20:00',
            productCode: 'P003',
            productName: '布洛芬缓释胶囊',
            spec: '0.3g*10粒',
            manufacturer: '中美天津史克',
            origin: '天津',
            unit: '盒',
            holder: '中美天津史克制药有限公司',
            dosage: '胶囊剂',
            approvalNo: '国药准字H10900089',
            quantity: 2,
            batchNo: '20260301',
            expiryDate: '2029-03-01',
            location: 'A2-01-01',
            actualPrice: 35.8,
            purchasePrice: 20.0,
            costAmount: 40.0,
            profit: 31.6,
            profitRate: 43.9,
            standardQuantity: 2,
            standardPrice: 35.8,
            splitQuantity: 0,
            groupCount: 1,
            discountRate: 0,
            outputTaxRate: 13,
            inputTaxRate: 13,
            taxFreeSales: 63.54,
            taxFreeCost: 35.40,
            taxFreeProfitRate: 43.9,
            salesperson: '赵六',
            supplierCode: 'S003',
            supplierName: '中美史克医药有限公司',
            stock: 80,
            genericName: '布洛芬缓释胶囊'
        },
        {
            id: 4,
            orgCode: '1002',
            orgName: '上海分公司',
            orderNo: 'S20260401004',
            accountDate: '2026-04-02',
            memberCard: 'VIP004',
            memberName: '赵六',
            settleTime: '2026-04-02 09:15:00',
            productCode: 'P004',
            productName: '盐酸伐地那非片',
            spec: '20mg*1片',
            manufacturer: '拜耳医药',
            origin: '德国',
            unit: '盒',
            holder: '拜耳医药保健有限公司',
            dosage: '片剂',
            approvalNo: '国药准字J20190123',
            quantity: 1,
            batchNo: '20260102',
            expiryDate: '2029-01-02',
            location: 'B1-01-01',
            actualPrice: 128.0,
            purchasePrice: 80.0,
            costAmount: 80.0,
            profit: 48.0,
            profitRate: 37.5,
            standardQuantity: 1,
            standardPrice: 128.0,
            splitQuantity: 0,
            groupCount: 1,
            discountRate: 0,
            outputTaxRate: 13,
            inputTaxRate: 13,
            taxFreeSales: 113.27,
            taxFreeCost: 70.80,
            taxFreeProfitRate: 37.5,
            salesperson: '孙七',
            supplierCode: 'S004',
            supplierName: '拜耳医药有限公司',
            stock: 50,
            genericName: '盐酸伐地那非片'
        },
        {
            id: 5,
            orgCode: '1003',
            orgName: '广州分公司',
            orderNo: 'S20260402001',
            accountDate: '2026-04-02',
            memberCard: 'VIP005',
            memberName: '孙七',
            settleTime: '2026-04-02 10:45:00',
            productCode: 'P005',
            productName: '硝苯地平控释片',
            spec: '30mg*7片',
            manufacturer: '拜新同',
            origin: '德国',
            unit: '盒',
            holder: '拜耳医药保健有限公司',
            dosage: '片剂',
            approvalNo: '国药准字J20180091',
            quantity: 3,
            batchNo: '20260202',
            expiryDate: '2029-02-02',
            location: 'B2-01-01',
            actualPrice: 58.5,
            purchasePrice: 35.0,
            costAmount: 105.0,
            profit: 70.5,
            profitRate: 40.3,
            standardQuantity: 3,
            standardPrice: 58.5,
            splitQuantity: 0,
            groupCount: 1,
            discountRate: 0,
            outputTaxRate: 13,
            inputTaxRate: 13,
            taxFreeSales: 156.90,
            taxFreeCost: 92.92,
            taxFreeProfitRate: 40.3,
            salesperson: '周八',
            supplierCode: 'S004',
            supplierName: '拜耳医药有限公司',
            stock: 120,
            genericName: '硝苯地平控释片'
        }
    ];
    
    // 添加测试数据到表格
    testData.forEach(data => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${data.id}</td>
            <td>${data.orgCode}</td>
            <td>${data.orgName}</td>
            <td>${data.orderNo}</td>
            <td>${data.accountDate}</td>
            <td>${data.memberCard}</td>
            <td>${data.memberName}</td>
            <td>${data.settleTime}</td>
            <td>${data.productCode}</td>
            <td>${data.productName}</td>
            <td>${data.spec}</td>
            <td>${data.manufacturer}</td>
            <td>${data.origin}</td>
            <td>${data.unit}</td>
            <td>${data.holder}</td>
            <td>${data.dosage}</td>
            <td>${data.approvalNo}</td>
            <td>${data.quantity}</td>
            <td>${data.batchNo}</td>
            <td>${data.expiryDate}</td>
            <td>${data.location}</td>
            <td>${data.actualPrice}</td>
            <td>${data.purchasePrice}</td>
            <td>${data.costAmount}</td>
            <td>${data.profit}</td>
            <td>${data.profitRate}</td>
            <td>${data.standardQuantity}</td>
            <td>${data.standardPrice}</td>
            <td>${data.splitQuantity}</td>
            <td>${data.groupCount}</td>
            <td>${data.discountRate}</td>
            <td>${data.outputTaxRate}</td>
            <td>${data.inputTaxRate}</td>
            <td>${data.taxFreeSales}</td>
            <td>${data.taxFreeCost}</td>
            <td>${data.taxFreeProfitRate}</td>
            <td>${data.salesperson}</td>
            <td>${data.supplierCode}</td>
            <td>${data.supplierName}</td>
            <td>${data.stock}</td>
            <td>${data.genericName}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // 更新总记录数
    const totalCount = document.getElementById('retail-detail').querySelector('#total-count');
    if (totalCount) {
        totalCount.textContent = testData.length;
    }
}

// 过滤零售明细数据
function filterRetailDetailData(container) {
    if (!container) return;
    
    // 获取查询条件
    // 直接获取业务机构的值
    const businessOrgValues = [];
    const filterItems = container.querySelectorAll('.filter-item');
    let businessOrgMultiSelect = null;
    filterItems.forEach(item => {
        const label = item.querySelector('label');
        if (label && label.textContent.includes('业务机构')) {
            businessOrgMultiSelect = item.querySelector('.multi-select');
        }
    });
    if (businessOrgMultiSelect) {
        const selectedOptions = businessOrgMultiSelect.querySelectorAll('.select-option.selected:not(.select-all)');
        selectedOptions.forEach(option => {
            businessOrgValues.push(option.dataset.value);
        });
    }
    const orderNo = container.querySelector('input[placeholder="请输入销售单号"]').value;
    const productCode = container.querySelector('input[placeholder="请输入商品编码"]').value;
    const productName = container.querySelector('input[placeholder="请输入商品名称"]').value;
    const memberCard = container.querySelector('input[placeholder="请输入会员卡号"]').value;
    const dateRangeValue = container.querySelector('.date-range-value').value;
    
    // 解析日期范围
    let startDate = null;
    let endDate = null;
    if (dateRangeValue) {
        const dateRangeParts = dateRangeValue.split(' - ');
        if (dateRangeParts.length === 2) {
            startDate = dateRangeParts[0].split(' ')[0];
            endDate = dateRangeParts[1].split(' ')[0];
        }
    }
    
    // 获取表格行
    const tableBody = container.querySelector('tbody');
    const rows = tableBody.querySelectorAll('tr');
    let visibleRowCount = 0;
    
    // 过滤数据
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        const rowOrgCode = cells[1].textContent;
        const rowOrgName = cells[2].textContent;
        const rowOrderNo = cells[3].textContent;
        const rowProductCode = cells[8].textContent;
        const rowProductName = cells[9].textContent;
        const rowMemberCard = cells[5].textContent;
        const rowAccountDate = cells[4].textContent;
        
        // 检查是否符合查询条件
        let showRow = true;
        
        // 业务机构过滤
        if (businessOrgValues.length > 0) {
            let orgMatch = false;
            businessOrgValues.forEach(org => {
                if (rowOrgName.includes(org)) {
                    orgMatch = true;
                }
            });
            if (!orgMatch) {
                showRow = false;
            }
        }
        
        if (orderNo && !rowOrderNo.includes(orderNo)) {
            showRow = false;
        }
        
        if (productCode && !rowProductCode.includes(productCode)) {
            showRow = false;
        }
        
        if (productName && !rowProductName.includes(productName)) {
            showRow = false;
        }
        
        if (memberCard && !rowMemberCard.includes(memberCard)) {
            showRow = false;
        }
        
        if (startDate && endDate) {
            if (rowAccountDate < startDate || rowAccountDate > endDate) {
                showRow = false;
            }
        }
        
        // 显示或隐藏行
        row.style.display = showRow ? '' : 'none';
        if (showRow) {
            visibleRowCount++;
        }
    });
    
    // 更新总记录数
    const totalCount = container.querySelector('#total-count');
    if (totalCount) {
        totalCount.textContent = visibleRowCount;
    }
}

// 重置零售明细查询条件
function resetRetailDetailFilters(container) {
    if (!container) return;
    
    // 重置多选下拉组件
    const multiSelects = container.querySelectorAll('.multi-select');
    multiSelects.forEach(ms => {
        const options = ms.querySelectorAll('.select-option');
        options.forEach(option => {
            option.classList.remove('selected');
        });
        updateSelectedValues(ms);
    });
    
    // 重置日期范围选择器
    const dateRangeValue = container.querySelector('.date-range-value');
    if (dateRangeValue) {
        dateRangeValue.value = '';
        dateRangeValue.parentElement.classList.remove('has-value');
    }
    
    // 重置其他输入框
    const inputs = container.querySelectorAll('input:not(.date-range-value):not(.start-date):not(.start-time):not(.end-date):not(.end-time)');
    inputs.forEach(input => {
        input.value = '';
    });
    
    // 显示所有行
    const tableBody = container.querySelector('tbody');
    const rows = tableBody.querySelectorAll('tr');
    rows.forEach(row => {
        row.style.display = '';
    });
    
    // 更新总记录数
    const totalCount = container.querySelector('#total-count');
    if (totalCount) {
        totalCount.textContent = rows.length;
    }
}

// 获取多选下拉组件的值
function getMultiSelectValues(container, labelText) {
    const multiSelects = container.querySelectorAll('.multi-select');
    let targetMultiSelect = null;
    
    // 找到对应的多选下拉组件
    multiSelects.forEach(ms => {
        const label = ms.closest('.filter-item').querySelector('label');
        if (label && label.textContent.includes(labelText)) {
            targetMultiSelect = ms;
        }
    });
    
    if (!targetMultiSelect) return [];
    
    const selectedOptions = targetMultiSelect.querySelectorAll('.select-option.selected:not(.select-all)');
    const values = [];
    selectedOptions.forEach(option => {
        values.push(option.dataset.value);
    });
    
    return values;
}

// 会员销售明细页面初始化
function initMemberSalesDetail() {
    const memberSalesDetailPage = document.getElementById('member-sales-detail');
    if (!memberSalesDetailPage) return;
    
    // 确保表格容器和表格正确显示
    const tableSection = memberSalesDetailPage.querySelector('.table-section');
    const tableContainer = memberSalesDetailPage.querySelector('.table-container');
    const dataTable = memberSalesDetailPage.querySelector('.data-table');
    const tableHead = memberSalesDetailPage.querySelector('thead');
    const tableBody = memberSalesDetailPage.querySelector('tbody');
    
    console.log('Member sales detail page:', memberSalesDetailPage);
    console.log('Table section:', tableSection);
    console.log('Table container:', tableContainer);
    console.log('Data table:', dataTable);
    console.log('Table head:', tableHead);
    console.log('Table body:', tableBody);
    
    if (tableSection) {
        tableSection.style.display = 'block';
        tableSection.style.overflow = 'auto';
        tableSection.style.height = '400px';
        console.log('Set table section display to block and height to 400px');
    }
    
    if (tableContainer) {
        tableContainer.style.display = 'block';
        tableContainer.style.overflow = 'auto';
        tableContainer.style.height = '350px';
        console.log('Set table container display to block and height to 350px');
    }
    
    if (dataTable) {
        dataTable.style.display = 'table';
        dataTable.style.width = '100%';
        console.log('Set data table display to table');
    }
    
    if (tableHead) {
        tableHead.style.display = 'table-header-group';
        console.log('Set table head display to table-header-group');
    }
    
    if (tableBody) {
        tableBody.style.display = 'table-row-group';
        console.log('Set table body display to table-row-group');
    }
    
    console.log('Initializing member sales detail page');
}

// 首页页面初始化
function initHomePage() {
    const homePage = document.getElementById('home-page');
    if (!homePage) return;
    
    // 在这里添加首页页面的初始化逻辑
    console.log('Initializing home page');
}

// 测试页面初始化
function initTestPage() {
    const testPage = document.getElementById('test-page');
    if (!testPage) return;
    
    // 在这里添加测试页面的初始化逻辑
    console.log('Initializing test page');
}

// 更新子菜单内容
function updateSubMenu(menuText) {
    const subMenuHeader = document.querySelector('.sub-menu-header h3');
    const subMenuList = document.querySelector('.sub-menu ul');
    
    // 根据主菜单文本设置子菜单标题
    let subMenuTitle = '';
    let subMenuItems = [];
    
    switch(menuText) {
        case '首页':
            subMenuTitle = '首页';
            subMenuItems = ['主页', '仪表盘', '快速访问', '最近使用'];
            break;
        case '设置':
            subMenuTitle = '系统设置';
            subMenuItems = ['用户管理', '权限设置', '系统配置', '数据备份'];
            break;
        case '报表中心':
            subMenuTitle = '报表中心';
            subMenuItems = ['零售报表', '销售报表', '会员报表'];
            break;
        case '营销':
            subMenuTitle = '营销中心';
            subMenuItems = ['促销活动', '会员营销', '优惠券管理', '营销分析'];
            break;
        case '会员':
            subMenuTitle = '会员中心';
            subMenuItems = ['会员管理', '会员等级', '会员积分', '会员活动'];
            break;
        case '数据':
            subMenuTitle = '数据中心';
            subMenuItems = ['数据报表', '数据分析', '数据导出', '数据导入'];
            break;
        case '采购':
            subMenuTitle = '采购中心';
            subMenuItems = ['采购计划', '采购订单', '采购入库', '供应商管理'];
            break;
        case '库存':
            subMenuTitle = '库存中心';
            subMenuItems = ['库存查询', '库存预警', '库存调拨', '库存盘点'];
            break;
        case '配调':
            subMenuTitle = '配调中心';
            subMenuItems = ['配货计划', '调货单', '配货跟踪', '配货分析'];
            break;
        case '价格':
            subMenuTitle = '价格中心';
            subMenuItems = ['价格管理', '价格策略', '价格调整', '价格分析'];
            break;
        default:
            subMenuTitle = '菜单中心';
            subMenuItems = ['功能1', '功能2', '功能3', '功能4'];
    }
    
    // 更新子菜单标题
    subMenuHeader.textContent = subMenuTitle;
    
    // 清空子菜单列表
    subMenuList.innerHTML = '';
    
    // 添加子菜单项
    subMenuItems.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'sub-menu-item';
        
        // 为首页菜单的第一个子菜单项（主页）添加active状态
        if (menuText === '首页' && index === 0) {
            li.className += ' active';
        }
        
        if (menuText === '报表中心' && index === 0) {
            li.className += ' has-submenu active';
            // 为零售报表添加三级菜单
            const subSubMenu = document.createElement('ul');
            subSubMenu.className = 'sub-submenu';
            
            // 门店收款决策报表
            const subSubLi1 = document.createElement('li');
            subSubLi1.className = 'sub-submenu-item active';
            const subSubA1 = document.createElement('a');
            subSubA1.href = '#';
            subSubA1.textContent = '门店收款决策报表';
            subSubLi1.appendChild(subSubA1);
            subSubMenu.appendChild(subSubLi1);
            
            // 零售明细
            const subSubLi2 = document.createElement('li');
            subSubLi2.className = 'sub-submenu-item';
            const subSubA2 = document.createElement('a');
            subSubA2.href = '#';
            subSubA2.textContent = '零售明细';
            subSubLi2.appendChild(subSubA2);
            subSubMenu.appendChild(subSubLi2);
            
            // 销售同比环比查询
            const subSubLi3 = document.createElement('li');
            subSubLi3.className = 'sub-submenu-item';
            const subSubA3 = document.createElement('a');
            subSubA3.href = '#';
            subSubA3.textContent = '销售同比环比查询';
            subSubLi3.appendChild(subSubA3);
            subSubMenu.appendChild(subSubLi3);
            
            // 创建带箭头的二级菜单链接
            const a = document.createElement('a');
            a.href = '#';
            const spanText = document.createElement('span');
            spanText.textContent = item;
            const spanArrow = document.createElement('span');
            spanArrow.className = 'submenu-arrow';
            spanArrow.textContent = '▼';
            a.appendChild(spanText);
            a.appendChild(spanArrow);
            li.appendChild(a);
            li.appendChild(subSubMenu);
        } else if (menuText === '报表中心' && index === 1) {
            li.className += ' has-submenu';
            // 为销售报表添加三级菜单
            const subSubMenu = document.createElement('ul');
            subSubMenu.className = 'sub-submenu';
            
            // 门店销售任务情况报表
            const subSubLi1 = document.createElement('li');
            subSubLi1.className = 'sub-submenu-item';
            const subSubA1 = document.createElement('a');
            subSubA1.href = '#';
            subSubA1.textContent = '门店销售任务情况报表';
            subSubLi1.appendChild(subSubA1);
            subSubMenu.appendChild(subSubLi1);
            
            // 销售明细
            const subSubLi2 = document.createElement('li');
            subSubLi2.className = 'sub-submenu-item';
            const subSubA2 = document.createElement('a');
            subSubA2.href = '#';
            subSubA2.textContent = '销售明细';
            subSubLi2.appendChild(subSubA2);
            subSubMenu.appendChild(subSubLi2);
            
            // 销售趋势
            const subSubLi3 = document.createElement('li');
            subSubLi3.className = 'sub-submenu-item';
            const subSubA3 = document.createElement('a');
            subSubA3.href = '#';
            subSubA3.textContent = '销售趋势';
            subSubLi3.appendChild(subSubA3);
            subSubMenu.appendChild(subSubLi3);
            
            // 创建带箭头的二级菜单链接
            const a = document.createElement('a');
            a.href = '#';
            const spanText = document.createElement('span');
            spanText.textContent = item;
            const spanArrow = document.createElement('span');
            spanArrow.className = 'submenu-arrow';
            spanArrow.textContent = '▼';
            a.appendChild(spanText);
            a.appendChild(spanArrow);
            li.appendChild(a);
            li.appendChild(subSubMenu);
        } else if (menuText === '报表中心' && index === 2) {
            li.className += ' has-submenu';
            // 为会员报表添加三级菜单
            const subSubMenu = document.createElement('ul');
            subSubMenu.className = 'sub-submenu';
            
            // 会员销售同比环比报表
            const subSubLi1 = document.createElement('li');
            subSubLi1.className = 'sub-submenu-item';
            const subSubA1 = document.createElement('a');
            subSubA1.href = '#';
            subSubA1.textContent = '会员销售同比环比报表';
            subSubLi1.appendChild(subSubA1);
            subSubMenu.appendChild(subSubLi1);
            
            // 创建带箭头的二级菜单链接
            const a = document.createElement('a');
            a.href = '#';
            const spanText = document.createElement('span');
            spanText.textContent = item;
            const spanArrow = document.createElement('span');
            spanArrow.className = 'submenu-arrow';
            spanArrow.textContent = '▼';
            a.appendChild(spanText);
            a.appendChild(spanArrow);
            li.appendChild(a);
            li.appendChild(subSubMenu);
        } else if (menuText === '会员' && index === 0) {
            li.className += ' has-submenu active';
            // 为会员管理添加三级菜单
            const subSubMenu = document.createElement('ul');
            subSubMenu.className = 'sub-submenu';
            
            // 会员销售明细
            const subSubLi1 = document.createElement('li');
            subSubLi1.className = 'sub-submenu-item active';
            const subSubA1 = document.createElement('a');
            subSubA1.href = '#';
            subSubA1.textContent = '会员销售明细';
            subSubLi1.appendChild(subSubA1);
            subSubMenu.appendChild(subSubLi1);
            
            // 创建带箭头的二级菜单链接
            const a = document.createElement('a');
            a.href = '#';
            const spanText = document.createElement('span');
            spanText.textContent = item;
            const spanArrow = document.createElement('span');
            spanArrow.className = 'submenu-arrow';
            spanArrow.textContent = '▼';
            a.appendChild(spanText);
            a.appendChild(spanArrow);
            li.appendChild(a);
            li.appendChild(subSubMenu);
        } else {
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = item;
            li.appendChild(a);
        }
        subMenuList.appendChild(li);
    });
}

// 为子菜单添加事件委托
function initSubMenuEvents() {
    const subMenu = document.querySelector('.sub-menu');
    if (subMenu) {
        // 移除旧的事件监听器
        subMenu.removeEventListener('click', handleSubMenuClick);
        // 添加新的事件监听器
        subMenu.addEventListener('click', handleSubMenuClick);
    }
}

// 子菜单点击事件处理函数
function handleSubMenuClick(e) {
    e.preventDefault();
    
    const target = e.target.closest('a');
    if (!target) return;
    
    const menuItem = target.closest('.sub-menu-item');
    const subSubMenuItem = target.closest('.sub-submenu-item');
    
    if (subSubMenuItem) {
        // 处理三级菜单项点击
        const subSubMenuItems = document.querySelectorAll('.sub-submenu-item');
        subSubMenuItems.forEach(si => si.classList.remove('active'));
        subSubMenuItem.classList.add('active');
        
        // 处理页面切换
        const menuText = target.textContent.trim();
        if (menuText === '门店收款决策报表') {
            switchPage('store-receipt-report');
        } else if (menuText === '零售明细') {
            switchPage('retail-detail');
        } else if (menuText === '会员销售明细') {
            switchPage('member-sales-detail');
        } else if (menuText === '门店销售任务情况报表') {
            switchPage('store-sales-task');
        } else if (menuText === '会员销售同比环比报表') {
            switchPage('member-sales-comparison');
            initMemberSalesComparison();
        } else if (menuText === '销售概览' || menuText === '销售明细' || menuText === '销售趋势') {
            switchPage('test-page');
        } else {
            switchPage('test-page');
        }
    } else if (menuItem) {
        // 处理二级菜单项点击
        const menuItems = document.querySelectorAll('.sub-menu-item');
        menuItems.forEach(smi => smi.classList.remove('active'));
        menuItem.classList.add('active');
        
        // 处理页面切换
        const menuText = target.textContent.trim();
        if (menuText === '零售报表' || menuText === '销售报表') {
            // 展开/折叠三级菜单
            const subSubMenu = menuItem.querySelector('.sub-submenu');
            if (subSubMenu) {
                subSubMenu.style.display = subSubMenu.style.display === 'none' ? 'block' : 'block';
            }
        } else if (menuText === '主页') {
            // 点击主页菜单项时显示主页页面
            switchPage('home-page');
        } else {
            // 其他菜单项切换到测试页面
            switchPage('test-page');
        }
    }
}

// 筛选条件交互
function initFilters() {
    // 获取门店收款决策报表页面的表格数据
    const storeReceiptReport = document.getElementById('store-receipt-report');
    if (!storeReceiptReport) return;
    
    const tableRows = storeReceiptReport.querySelectorAll('table tbody tr');
    const tableHeaders = storeReceiptReport.querySelectorAll('table thead th');
    
    // 标记是否已经执行了主查询
    let hasExecutedQuery = false;
    
    // 初始化多选下拉组件（针对当前页面）
    initMultiSelect(storeReceiptReport);
    
    // 初始化子查询条件事件监听
    initSubQueryConditions();
    
    // 初始化对比分析按钮事件监听
    initComparisonButton();
    
    // 初始过滤数据（针对当前页面）
    filterTableData(storeReceiptReport);
    
    // 查询按钮点击事件
    const queryBtn = storeReceiptReport.querySelector('.btn-primary');
    if (queryBtn) {
        // 移除旧的事件监听器
        queryBtn.removeEventListener('click', filterTableData);
        // 添加新的事件监听器
        queryBtn.addEventListener('click', function() {
            // 检查是否处于对比分析模式（通过检查表格是否包含对比分析的字段列）
            const tableHeaders = storeReceiptReport.querySelectorAll('table th');
            let isComparisonMode = false;
            tableHeaders.forEach(header => {
                const headerText = header.textContent.trim();
                if (headerText === '兑换损失增额' || headerText === '收款金额增额') {
                    isComparisonMode = true;
                }
            });
            
            // 如果处于对比分析模式，先恢复主数据展示页的字段列
            if (isComparisonMode) {
                // 获取表头行
                const table = storeReceiptReport.querySelector('table');
                const headerRow = table.querySelector('thead tr');
                const tableBody = table.querySelector('tbody');
                
                if (headerRow) {
                    // 显示主数据展示页的字段列
                    const mainHeaders = ['序号', '会计日', '会计月', '企业编码', '企业名称', '业务机构编码', '业务机构名称', '收款方式', '收银员', '兑换损失', '收款金额', '占比', '操作'];
                    
                    // 先清空表头行，避免重复创建单元格
                    headerRow.innerHTML = '';
                    
                    // 重新创建所有表头单元格
                    mainHeaders.forEach(headerText => {
                        const newCell = document.createElement('th');
                        newCell.textContent = headerText;
                        headerRow.appendChild(newCell);
                    });
                }
                
                // 清除对比分析模式下的数据行
                if (tableBody) {
                    const comparisonRows = tableBody.querySelectorAll('tr:not(.empty-row)');
                    comparisonRows.forEach(row => row.remove());
                }
            }
            
            // 执行查询操作
            filterTableData(storeReceiptReport);
            hasExecutedQuery = true;
            
            // 重新初始化子查询条件的事件监听器
            initSubQueryConditions();
            
            // 根据子查询条件更新字段列显示
            updateSubQueryColumns();
        });
    }
    
    // 重置按钮点击事件
    const resetBtn = storeReceiptReport.querySelector('.btn-secondary');
    if (resetBtn) {
        // 移除旧的事件监听器
        resetBtn.removeEventListener('click', function() {});
        // 添加新的事件监听器
        resetBtn.addEventListener('click', function() {
            // 重置所有筛选条件
            const multiSelects = storeReceiptReport.querySelectorAll('.multi-select');
            multiSelects.forEach(ms => {
                const options = ms.querySelectorAll('.select-option');
                options.forEach(option => {
                    option.classList.remove('selected');
                });
                updateSelectedValues(ms);
            });
            
            // 重置日期选择
            const dateRangeValue = storeReceiptReport.querySelector('.date-range-value');
            if (dateRangeValue) {
                dateRangeValue.value = '';
                dateRangeValue.parentElement.classList.remove('has-value');
            }
            
            // 重新过滤数据
            filterTableData(storeReceiptReport);
        });
    }
    
    // 初始化子查询条件事件监听
    function initSubQueryConditions() {
        const subQueryCheckboxes = storeReceiptReport.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
        subQueryCheckboxes.forEach(checkbox => {
            // 移除旧的事件监听器
            checkbox.removeEventListener('change', updateSubQueryColumns);
            // 添加新的事件监听器
            checkbox.addEventListener('change', function() {
                // 只更新列显示，不进行分组汇总
                updateSubQueryColumns();
            });
        });
    }
    
    // 初始化对比分析按钮事件监听
    function initComparisonButton() {
        const comparisonBtn = storeReceiptReport.querySelector('.comparison-button');
        if (comparisonBtn) {
            // 移除旧的事件监听器
            comparisonBtn.removeEventListener('click', handleComparisonClick);
            // 添加新的事件监听器
            comparisonBtn.addEventListener('click', handleComparisonClick);
        }
    }
    
    // 对比分析按钮点击事件处理
    function handleComparisonClick() {
        // 检查是否已经执行过查询，或者是否从钻取分析结果页面返回
        if (!hasExecutedQuery && !window.fromDrillDownComparison) {
            // 显示提示弹框
            const alertModal = document.getElementById('alert-modal');
            if (alertModal) {
                alertModal.style.display = 'flex';
            }
            return;
        }
        
        // 重置从钻取分析结果页面返回的标志
        window.fromDrillDownComparison = false;
        
        // 显示对比分析弹框
        const comparisonModal = document.getElementById('comparisonModal');
        if (comparisonModal) {
            // 获取主表会计日选择值
            const mainDateRangeValue = storeReceiptReport.querySelector('.date-range-value').value;
            if (mainDateRangeValue) {
                // 解析日期范围
                const dateParts = mainDateRangeValue.split(' 至 ');
                if (dateParts.length === 2) {
                    // 截取年月日部分
                    const startDate = dateParts[0].split(' ')[0];
                    const endDate = dateParts[1].split(' ')[0];
                    
                    // 设置弹框中的收款日期输入框
                    const dateInputs = comparisonModal.querySelectorAll('input[type="date"]');
                    if (dateInputs.length >= 2) {
                        dateInputs[0].value = startDate;
                        dateInputs[1].value = endDate;
                    }
                }
            }
            
            comparisonModal.classList.add('show');
        }
        
        // 为弹框中的按钮添加事件监听器
        initComparisonModalEvents();
    }
    
    // 初始化对比分析弹框事件
    function initComparisonModalEvents() {
        const comparisonModal = document.getElementById('comparisonModal');
        if (!comparisonModal) return;
        
        // 取消按钮点击事件
        const cancelBtn = comparisonModal.querySelector('.btn-secondary');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                comparisonModal.classList.remove('show');
            });
        }
        
        // 确定按钮点击事件
        const confirmBtn = comparisonModal.querySelector('.btn-primary');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', function() {
                // 执行对比分析的具体逻辑
                console.log('执行对比分析');
                
                // 获取门店收款决策报表的表格
                const table = storeReceiptReport.querySelector('table');
                if (table) {
                    // 获取表头行
                    const headerRow = table.querySelector('thead tr');
                    if (headerRow) {
                        // 检查主页是否勾选了子查询条件
                        const subQueryCheckboxes = storeReceiptReport.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
                        const selectedConditions = [];
                        
                        subQueryCheckboxes.forEach(checkbox => {
                            if (checkbox.checked) {
                                selectedConditions.push(checkbox.nextSibling.textContent.trim());
                            }
                        });
                        
                        // 先清空表头行，避免重复创建单元格
                        headerRow.innerHTML = '';
                        
                        // 根据已勾选的子查询条件，动态显示字段列
                        // 基础字段列（始终显示）
                        const baseHeaders = ['兑换损失', '兑换损失增额', '兑换损失增幅', '收款金额', '收款金额增额', '收款金额增幅', '占比', '占比增额', '占比增幅', '操作'];
                        
                        // 根据勾选的子查询条件，添加对应的字段列
                        if (selectedConditions.includes('分公司')) {
                            baseHeaders.unshift('企业编码', '企业名称');
                        }
                        
                        if (selectedConditions.includes('业务机构')) {
                            baseHeaders.unshift('业务机构编码', '业务机构名称');
                        }
                        
                        if (selectedConditions.includes('收银员')) {
                            baseHeaders.unshift('收银员');
                        }
                        
                        if (selectedConditions.includes('会计日')) {
                            baseHeaders.unshift('会计日', '会计月');
                        }
                        
                        if (selectedConditions.includes('收款方式')) {
                            baseHeaders.unshift('收款方式');
                        }
                        
                        // 创建表头单元格
                        baseHeaders.forEach(headerText => {
                            const newCell = document.createElement('th');
                            newCell.textContent = headerText;
                            headerRow.appendChild(newCell);
                        });
                        
                        // 重新初始化子查询条件的事件监听器
                        initSubQueryConditions();
                    }
                    
                    // 获取表格主体
                    const tableBody = table.querySelector('tbody');
                    if (tableBody) {
                        // 清除现有的数据行
                        const existingRows = tableBody.querySelectorAll('tr:not(.empty-row)');
                        existingRows.forEach(row => {
                            row.remove();
                        });
                        
                        // 检查主页是否勾选了子查询条件
                        const subQueryCheckboxes = storeReceiptReport.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
                        const selectedConditions = [];
                        
                        subQueryCheckboxes.forEach(checkbox => {
                            if (checkbox.checked) {
                                selectedConditions.push(checkbox.nextSibling.textContent.trim());
                            }
                        });
                        
                        // 计算测试数据（基于汇总数据）
                        // 假设总兑换损失为1000，总收款金额为100000
                        const exchangeLoss = 1000;
                        const receiptAmount = 100000;
                        const percentage = 100;
                        
                        // 生成增额和增幅数据
                        const exchangeLossIncrease = exchangeLoss * 0.1; // 10%增长
                        const exchangeLossIncreaseRate = 10;
                        const receiptAmountIncrease = receiptAmount * 0.15; // 15%增长
                        const receiptAmountIncreaseRate = 15;
                        const percentageIncrease = 0;
                        const percentageIncreaseRate = 0;
                        
                        // 创建新的数据行
                        const newRow = document.createElement('tr');
                        
                        // 根据已勾选的子查询条件，动态创建字段列
                        // 基础字段列数据（始终显示）
                        const cellsData = [];
                        
                        // 根据勾选的子查询条件，添加对应的字段列数据
                        if (selectedConditions.includes('分公司')) {
                            cellsData.push('COMP001'); // 企业编码
                            cellsData.push('测试企业'); // 企业名称
                        }
                        
                        if (selectedConditions.includes('业务机构')) {
                            cellsData.push('ORG001'); // 业务机构编码
                            cellsData.push('测试机构'); // 业务机构名称
                        }
                        
                        if (selectedConditions.includes('收银员')) {
                            cellsData.push('张三'); // 收银员
                        }
                        
                        if (selectedConditions.includes('会计日')) {
                            cellsData.push('2023-01-01'); // 会计日
                            cellsData.push('2023-01'); // 会计月
                        }
                        
                        if (selectedConditions.includes('收款方式')) {
                            cellsData.push('现金'); // 收款方式
                        }
                        
                        // 添加基础字段列数据
                        cellsData.push(exchangeLoss.toFixed(2)); // 兑换损失
                        cellsData.push(exchangeLossIncrease.toFixed(2)); // 兑换损失增额
                        cellsData.push(exchangeLossIncreaseRate.toFixed(1) + '%'); // 兑换损失增幅
                        cellsData.push(receiptAmount.toFixed(2)); // 收款金额
                        cellsData.push(receiptAmountIncrease.toFixed(2)); // 收款金额增额
                        cellsData.push(receiptAmountIncreaseRate.toFixed(1) + '%'); // 收款金额增幅
                        cellsData.push(percentage.toFixed(1) + '%'); // 占比
                        cellsData.push(percentageIncrease.toFixed(2)); // 占比增额
                        cellsData.push(percentageIncreaseRate.toFixed(1) + '%'); // 占比增幅
                        
                        // 创建单元格
                        cellsData.forEach(data => {
                            const cell = document.createElement('td');
                            cell.textContent = data;
                            newRow.appendChild(cell);
                        });
                        
                        // 添加操作列
                        const actionCell = document.createElement('td');
                        actionCell.innerHTML = '<a href="#" class="drill-down">钻取分析</a>';
                        newRow.appendChild(actionCell);
                        
                        // 添加新行到表格
                        tableBody.appendChild(newRow);
                        
                        // 隐藏空行提示
                        const emptyRow = tableBody.querySelector('.empty-row');
                        if (emptyRow) {
                            emptyRow.style.display = 'none';
                        }
                    }
                }
                
                // 关闭弹框
                comparisonModal.classList.remove('show');
                
                // 显示对比分析查询条件
                displayComparisonConditions();
            });
        }
        
        // 显示对比分析查询条件
        function displayComparisonConditions() {
            const conditionsContainer = document.querySelector('#comparison-conditions');
            const conditionsContent = document.querySelector('#comparison-conditions .conditions-content');
            if (!conditionsContainer || !conditionsContent) return;
            
            // 显示对比分析条件区域
            conditionsContainer.style.display = 'block';
            
            // 清空现有条件
            conditionsContent.innerHTML = '';
            
            // 获取日期范围（主查询条件）
            const dateInputs = comparisonModal.querySelectorAll('input[type="date"]');
            let startDate = '';
            let endDate = '';
            if (dateInputs.length >= 2) {
                startDate = dateInputs[0].value;
                endDate = dateInputs[1].value;
            }
            
            // 只显示主查询条件（日期范围）
            if (startDate && endDate) {
                const dateCondition = document.createElement('div');
                dateCondition.className = 'condition-item';
                dateCondition.innerHTML = `
                    <span class="condition-label">收款日期：</span>
                    <span class="condition-value">${startDate} 至 ${endDate}</span>
                    <span class="remove-condition" onclick="this.parentElement.remove(); checkConditions();">×</span>
                `;
                conditionsContent.appendChild(dateCondition);
            } else {
                // 显示暂无条件提示
                const noConditions = document.createElement('div');
                noConditions.className = 'no-conditions';
                noConditions.textContent = '暂无对比分析条件';
                conditionsContent.appendChild(noConditions);
            }
        }
        
        // 检查条件是否为空
        window.checkConditions = function() {
            const conditionsContent = document.querySelector('#comparison-conditions .conditions-content');
            if (!conditionsContent) return;
            
            const conditionItems = conditionsContent.querySelectorAll('.condition-item');
            if (conditionItems.length === 0) {
                conditionsContent.innerHTML = '<div class="no-conditions">暂无对比分析条件</div>';
            }
        };
        
        // 绑定清除条件按钮事件
        const clearConditionsBtn = document.querySelector('.clear-conditions');
        if (clearConditionsBtn) {
            clearConditionsBtn.addEventListener('click', function() {
                const conditionsContent = document.querySelector('#comparison-conditions .conditions-content');
                if (conditionsContent) {
                    conditionsContent.innerHTML = '<div class="no-conditions">暂无对比分析条件</div>';
                }
            });
        }
        
        // 快速选择按钮点击事件
        const quickBtns = comparisonModal.querySelectorAll('.quick-btn');
        quickBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const btnText = btn.textContent;
                console.log('快速选择:', btnText);
                
                // 获取当前日期输入框
                const dateInputs = comparisonModal.querySelectorAll('input[type="date"]');
                if (dateInputs.length >= 2) {
                    const startDateInput = dateInputs[0];
                    const endDateInput = dateInputs[1];
                    
                    if (startDateInput.value && endDateInput.value) {
                        const startDate = new Date(startDateInput.value);
                        const endDate = new Date(endDateInput.value);
                        
                        // 根据按钮文本调整日期
                        let daysToAdd = 0;
                        if (btnText === '前移30天') {
                            daysToAdd = -30;
                        } else if (btnText === '前移365天') {
                            daysToAdd = -365;
                        } else if (btnText === '后移30天') {
                            daysToAdd = 30;
                        } else if (btnText === '后移365天') {
                            daysToAdd = 365;
                        }
                        
                        // 调整日期
                        startDate.setDate(startDate.getDate() + daysToAdd);
                        endDate.setDate(endDate.getDate() + daysToAdd);
                        
                        // 格式化日期为YYYY-MM-DD
                        const formatDate = (date) => {
                            const year = date.getFullYear();
                            const month = String(date.getMonth() + 1).padStart(2, '0');
                            const day = String(date.getDate()).padStart(2, '0');
                            return `${year}-${month}-${day}`;
                        };
                        
                        // 设置新的日期值
                        startDateInput.value = formatDate(startDate);
                        endDateInput.value = formatDate(endDate);
                    }
                }
            });
        });
        
        // 自定义天数输入事件
        const customDaysInput = comparisonModal.querySelector('.custom-input input');
        if (customDaysInput) {
            customDaysInput.addEventListener('change', function() {
                const days = parseInt(this.value);
                if (!isNaN(days)) {
                    // 获取当前日期输入框
                    const dateInputs = comparisonModal.querySelectorAll('input[type="date"]');
                    if (dateInputs.length >= 2) {
                        const startDateInput = dateInputs[0];
                        const endDateInput = dateInputs[1];
                        
                        if (startDateInput.value && endDateInput.value) {
                            const startDate = new Date(startDateInput.value);
                            const endDate = new Date(endDateInput.value);
                            
                            // 调整日期（减去输入值的天数）
                            startDate.setDate(startDate.getDate() - days);
                            endDate.setDate(endDate.getDate() - days);
                            
                            // 格式化日期为YYYY-MM-DD
                            const formatDate = (date) => {
                                const year = date.getFullYear();
                                const month = String(date.getMonth() + 1).padStart(2, '0');
                                const day = String(date.getDate()).padStart(2, '0');
                                return `${year}-${month}-${day}`;
                            };
                            
                            // 设置新的日期值
                            startDateInput.value = formatDate(startDate);
                            endDateInput.value = formatDate(endDate);
                        }
                    }
                }
            });
        }
    }
    
    // 根据子查询条件更新表格列显示
    function updateSubQueryColumns() {
        const subQueryCheckboxes = storeReceiptReport.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
        const selectedConditions = [];
        
        // 收集选中的子查询条件
        subQueryCheckboxes.forEach(checkbox => {
            if (checkbox.checked) {
                selectedConditions.push(checkbox.nextSibling.textContent.trim());
            }
        });
        
        // 获取表格表头和行
        const tableHeaders = storeReceiptReport.querySelectorAll('table th');
        const tableRows = storeReceiptReport.querySelectorAll('table tbody tr:not(.empty-row)');
        
        // 检查是否处于对比分析模式（通过检查表格是否包含对比分析的字段列）
        let isComparisonMode = false;
        tableHeaders.forEach(header => {
            const headerText = header.textContent.trim();
            if (headerText === '兑换损失增额' || headerText === '收款金额增额') {
                isComparisonMode = true;
            }
        });
        
        // 获取所有筛选条件的选中值
        const businessOrgValues = getMultiSelectValues(storeReceiptReport, 0);
        const cashierValues = getMultiSelectValues(storeReceiptReport, 1);
        const companyCodeValues = getMultiSelectValues(storeReceiptReport, 2);
        const paymentMethodValues = getMultiSelectValues(storeReceiptReport, 3);
        
        // 获取会计日选择值
        const dateRangeValue = storeReceiptReport.querySelector('.date-range-value').value;
        let startDate = null;
        let endDate = null;
        
        if (dateRangeValue) {
            const dateParts = dateRangeValue.split(' 至 ');
            if (dateParts.length === 2) {
                startDate = new Date(dateParts[0]);
                endDate = new Date(dateParts[1]);
            }
        }
        
        // 根据选中的条件显示或隐藏对应列
        tableHeaders.forEach((header, index) => {
            const headerText = header.textContent.trim();
            
            // 对比分析模式下的字段列显示逻辑
            if (isComparisonMode) {
                // 未勾选子查询条件时，只显示指定的字段列
                if (selectedConditions.length === 0) {
                    header.style.display = ['兑换损失', '兑换损失增额', '兑换损失增幅', '收款金额', '收款金额增额', '收款金额增幅', '占比', '占比增额', '占比增幅', '操作'].includes(headerText) ? '' : 'none';
                } else {
                    // 勾选子查询条件后，显示对应的字段列
                    let shouldShow = ['兑换损失', '兑换损失增额', '兑换损失增幅', '收款金额', '收款金额增额', '收款金额增幅', '占比', '占比增额', '占比增幅', '操作'].includes(headerText);
                    
                    if (selectedConditions.includes('分公司')) {
                        shouldShow = shouldShow || (headerText === '企业编码' || headerText === '企业名称');
                    }
                    
                    if (selectedConditions.includes('业务机构')) {
                        shouldShow = shouldShow || (headerText === '业务机构编码' || headerText === '业务机构名称');
                    }
                    
                    if (selectedConditions.includes('收银员')) {
                        shouldShow = shouldShow || (headerText === '收银员');
                    }
                    
                    if (selectedConditions.includes('会计日')) {
                        shouldShow = shouldShow || (headerText === '会计日' || headerText === '会计月');
                    }
                    
                    if (selectedConditions.includes('收款方式')) {
                        shouldShow = shouldShow || (headerText === '收款方式');
                    }
                    
                    header.style.display = shouldShow ? '' : 'none';
                }
            } else {
                // 普通模式下的字段列显示逻辑
                // 未勾选子查询条件时，只显示基本列
                if (selectedConditions.length === 0) {
                    header.style.display = ['序号', '兑换损失', '收款金额', '占比', '操作'].includes(headerText) ? '' : 'none';
                } else {
                    // 勾选子查询条件后，显示对应的字段列
                    let shouldShow = ['序号', '兑换损失', '收款金额', '占比', '操作'].includes(headerText);
                    
                    if (selectedConditions.includes('分公司')) {
                        shouldShow = shouldShow || (headerText === '企业编码' || headerText === '企业名称');
                    }
                    
                    if (selectedConditions.includes('业务机构')) {
                        shouldShow = shouldShow || (headerText === '业务机构编码' || headerText === '业务机构名称');
                    }
                    
                    if (selectedConditions.includes('收银员')) {
                        shouldShow = shouldShow || (headerText === '收银员');
                    }
                    
                    if (selectedConditions.includes('会计日')) {
                        shouldShow = shouldShow || (headerText === '会计日' || headerText === '会计月');
                    }
                    
                    if (selectedConditions.includes('收款方式')) {
                        shouldShow = shouldShow || (headerText === '收款方式');
                    }
                    
                    header.style.display = shouldShow ? '' : 'none';
                }
            }
        });
        
        // 无论是否有子查询条件，只要有查询条件，就不显示原始明细行数据
        const hasAnyFilter = businessOrgValues.length > 0 || 
                             cashierValues.length > 0 || 
                             companyCodeValues.length > 0 || 
                             paymentMethodValues.length > 0 || 
                             dateRangeValue !== '';
        
        // 始终隐藏原始数据行，只显示分组汇总结果
        tableRows.forEach(row => {
            row.style.display = 'none';
        });
        
        // 清除现有的汇总行
        const existingSummaryRows = document.querySelectorAll('.group-summary-row');
        existingSummaryRows.forEach(row => row.remove());
        
        if (hasAnyFilter || isComparisonMode || selectedConditions.length > 0) {
            if (selectedConditions.length > 0) {
                // 有子查询条件，进行分组汇总
                // 准备分组数据
                const groups = {};
                
                if (isComparisonMode) {
                    // 对比分析模式下，生成测试数据
                    // 模拟不同分组的数据
                    const testGroups = [
                        { company: '公司A', businessOrg: '机构1', cashier: '张三', date: '2023-01-01', payment: '现金' },
                        { company: '公司A', businessOrg: '机构2', cashier: '李四', date: '2023-01-01', payment: '微信' },
                        { company: '公司B', businessOrg: '机构3', cashier: '王五', date: '2023-01-01', payment: '支付宝' }
                    ];
                    
                    // 为每个测试分组生成数据
                    testGroups.forEach((groupInfo, index) => {
                        const groupKey = `${groupInfo.company}|${groupInfo.businessOrg}|${groupInfo.cashier}|${groupInfo.date}|${groupInfo.payment}`;
                        
                        // 生成随机数据，确保数据符合逻辑
                        const exchangeLoss = 1000 + Math.random() * 9000;
                        const exchangeLossIncrease = exchangeLoss * (0.05 + Math.random() * 0.15);
                        const exchangeLossIncreaseRate = (exchangeLossIncrease / exchangeLoss) * 100;
                        
                        const receiptAmount = 100000 + Math.random() * 900000;
                        const receiptAmountIncrease = receiptAmount * (0.1 + Math.random() * 0.2);
                        const receiptAmountIncreaseRate = (receiptAmountIncrease / receiptAmount) * 100;
                        
                        const percentage = 30 + Math.random() * 40;
                        const percentageIncrease = -2 + Math.random() * 4;
                        const percentageIncreaseRate = percentage > 0 ? (percentageIncrease / percentage) * 100 : 0;
                        
                        groups[groupKey] = {
                            exchangeLoss: exchangeLoss,
                            exchangeLossIncrease: exchangeLossIncrease,
                            exchangeLossIncreaseRate: exchangeLossIncreaseRate,
                            receiptAmount: receiptAmount,
                            receiptAmountIncrease: receiptAmountIncrease,
                            receiptAmountIncreaseRate: receiptAmountIncreaseRate,
                            percentage: percentage,
                            percentageIncrease: percentageIncrease,
                            percentageIncreaseRate: percentageIncreaseRate,
                            count: 1,
                            // 保存分组字段值
                            values: {
                                companyCode: `COMP${index + 1}`,
                                companyName: groupInfo.company,
                                businessOrgCode: `ORG${index + 1}`,
                                businessOrgName: groupInfo.businessOrg,
                                cashier: groupInfo.cashier,
                                accountingDate: groupInfo.date,
                                accountingMonth: groupInfo.date.substring(0, 7),
                                paymentMethod: groupInfo.payment
                            }
                        };
                    });
                } else {
                    // 普通模式下，根据实际数据进行分组
                    // 遍历表格行，收集符合条件的数据并分组
                    tableRows.forEach(row => {
                        const cells = row.querySelectorAll('td');
                        
                        // 检查是否符合筛选条件
                        let showRow = true;
                        
                        const companyCode = cells[3].textContent;
                        const companyName = cells[4].textContent;
                        const businessOrgName = cells[6].textContent;
                        const accountingDate = cells[1].textContent;
                        const cashier = cells[8].textContent;
                        const paymentMethod = cells[7].textContent;
                        
                        if (businessOrgValues.length > 0) {
                            // 根据业务机构筛选
                            let match = false;
                            for (const value of businessOrgValues) {
                                if (businessOrgName.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (cashierValues.length > 0) {
                            // 根据收银员筛选
                            let match = false;
                            for (const value of cashierValues) {
                                if (cashier.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (companyCodeValues.length > 0) {
                            // 根据企业编码筛选
                            let match = false;
                            for (const value of companyCodeValues) {
                                if (companyCode.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (paymentMethodValues.length > 0) {
                            // 根据付款方式筛选
                            let match = false;
                            for (const value of paymentMethodValues) {
                                if (paymentMethod.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (startDate && endDate) {
                            // 根据会计日筛选
                            const rowDate = new Date(accountingDate);
                            if (rowDate < startDate || rowDate > endDate) {
                                showRow = false;
                            }
                        }
                        
                        if (showRow) {
                            // 检查是否有与选中的子查询条件相关的字段为空
                            let hasEmptyField = false;
                            
                            if (selectedConditions.includes('分公司')) {
                                if (!cells[3].textContent || !cells[4].textContent) {
                                    hasEmptyField = true;
                                }
                            }
                            
                            if (selectedConditions.includes('业务机构')) {
                                if (!cells[5].textContent || !cells[6].textContent) {
                                    hasEmptyField = true;
                                }
                            }
                            
                            if (selectedConditions.includes('收银员')) {
                                if (!cells[8].textContent) {
                                    hasEmptyField = true;
                                }
                            }
                            
                            if (selectedConditions.includes('会计日')) {
                                if (!cells[1].textContent || !cells[2].textContent) {
                                    hasEmptyField = true;
                                }
                            }
                            
                            if (selectedConditions.includes('收款方式')) {
                                if (!cells[7].textContent) {
                                    hasEmptyField = true;
                                }
                            }
                            
                            // 隐藏业务机构名称等于1210000.00的行
                            if (cells[6].textContent === '1210000.00') {
                                hasEmptyField = true;
                            }
                            
                            // 如果有字段为空，跳过该行
                            if (!hasEmptyField) {
                                // 构建分组键
                                let groupKey = '';
                                
                                if (selectedConditions.includes('分公司')) {
                                    groupKey += cells[3].textContent + '|' + cells[4].textContent + '|'; // 企业编码|企业名称
                                }
                                
                                if (selectedConditions.includes('业务机构')) {
                                    groupKey += cells[5].textContent + '|' + cells[6].textContent + '|'; // 业务机构编码|业务机构名称
                                }
                                
                                if (selectedConditions.includes('收银员')) {
                                    groupKey += cells[8].textContent + '|'; // 收银员
                                }
                                
                                if (selectedConditions.includes('会计日')) {
                                    groupKey += cells[1].textContent + '|' + cells[2].textContent + '|'; // 会计日|会计月
                                }
                                
                                if (selectedConditions.includes('收款方式')) {
                                    groupKey += cells[7].textContent + '|'; // 收款方式
                                }
                                
                                // 初始化分组数据
                                if (!groups[groupKey]) {
                                    groups[groupKey] = {
                                        exchangeLoss: 0,
                                        receiptAmount: 0,
                                        count: 0,
                                        // 保存分组字段值
                                        values: {
                                            companyCode: cells[3].textContent,
                                            companyName: cells[4].textContent,
                                            businessOrgCode: cells[5].textContent,
                                            businessOrgName: cells[6].textContent,
                                            cashier: cells[8].textContent,
                                            accountingDate: cells[1].textContent,
                                            accountingMonth: cells[2].textContent,
                                            paymentMethod: cells[7].textContent
                                        }
                                    };
                                }
                                
                                // 累加数据
                                groups[groupKey].exchangeLoss += parseFloat(cells[9].textContent) || 0;
                                groups[groupKey].receiptAmount += parseFloat(cells[10].textContent) || 0;
                                groups[groupKey].count++;
                            }
                        }
                    });
                    
                    // 如果没有实际数据，生成测试数据
                    if (Object.keys(groups).length === 0) {
                        // 生成测试数据
                        const testGroups = [
                            { companyCode: '10010001', companyName: '北京分公司', businessOrgCode: '2001', businessOrgName: '北京旗舰店', cashier: '张三', accountingDate: '2026-03-28', accountingMonth: '2026-03', paymentMethod: '支付宝' },
                            { companyCode: '10010002', companyName: '上海分公司', businessOrgCode: '2002', businessOrgName: '上海中心店', cashier: '李四', accountingDate: '2026-03-29', accountingMonth: '2026-03', paymentMethod: '微信支付' },
                            { companyCode: '10010001', companyName: '北京分公司', businessOrgCode: '2003', businessOrgName: '广州天河店', cashier: '王五', accountingDate: '2026-03-30', accountingMonth: '2026-03', paymentMethod: '银行卡' }
                        ];
                        
                        // 为每个测试分组生成数据
                        testGroups.forEach((groupInfo, index) => {
                            const groupKey = `${groupInfo.companyCode}|${groupInfo.companyName}|${groupInfo.businessOrgCode}|${groupInfo.businessOrgName}|${groupInfo.cashier}|${groupInfo.accountingDate}|${groupInfo.accountingMonth}|${groupInfo.paymentMethod}`;
                            
                            // 生成随机数据
                            const exchangeLoss = 5 + Math.random() * 15;
                            const receiptAmount = 30000 + Math.random() * 150000;
                            
                            groups[groupKey] = {
                                exchangeLoss: exchangeLoss,
                                receiptAmount: receiptAmount,
                                count: 1,
                                // 保存分组字段值
                                values: {
                                    companyCode: groupInfo.companyCode,
                                    companyName: groupInfo.companyName,
                                    businessOrgCode: groupInfo.businessOrgCode,
                                    businessOrgName: groupInfo.businessOrgName,
                                    cashier: groupInfo.cashier,
                                    accountingDate: groupInfo.accountingDate,
                                    accountingMonth: groupInfo.accountingMonth,
                                    paymentMethod: groupInfo.paymentMethod
                                }
                            };
                        });
                    }
                }
                
                // 计算总收款金额（用于计算占比）
                let totalReceiptAmount = 0;
                Object.values(groups).forEach(group => {
                    totalReceiptAmount += group.receiptAmount;
                });
                
                // 清除现有的汇总行
                const existingSummaryRows = storeReceiptReport.querySelectorAll('.group-summary-row');
                existingSummaryRows.forEach(row => row.remove());
                
                // 创建汇总行
                const tableBody = storeReceiptReport.querySelector('table tbody');
                let rowIndex = 1;
                
                Object.values(groups).forEach((group, index) => {
                    const summaryRow = document.createElement('tr');
                    summaryRow.className = 'group-summary-row';
                    
                    // 为第一行添加高亮样式
                    if (index === 0) {
                        summaryRow.classList.add('highlight-row');
                    }
                    
                    // 创建单元格
                    for (let i = 0; i < tableHeaders.length; i++) {
                        const header = tableHeaders[i];
                        const headerText = header.textContent.trim();
                        
                        // 只创建显示的列的单元格
                        if (header.style.display !== 'none') {
                            const cell = document.createElement('td');
                            
                            switch (headerText) {
                                case '序号':
                                    cell.textContent = rowIndex++;
                                    break;
                                case '企业编码':
                                    cell.textContent = group.values.companyCode;
                                    break;
                                case '企业名称':
                                    cell.textContent = group.values.companyName;
                                    break;
                                case '业务机构编码':
                                    cell.textContent = group.values.businessOrgCode;
                                    break;
                                case '业务机构名称':
                                    cell.textContent = group.values.businessOrgName;
                                    break;
                                case '收款方式':
                                    cell.textContent = group.values.paymentMethod;
                                    break;
                                case '收银员':
                                    cell.textContent = group.values.cashier;
                                    break;
                                case '会计日':
                                    cell.textContent = group.values.accountingDate;
                                    break;
                                case '会计月':
                                    cell.textContent = group.values.accountingMonth;
                                    break;
                                case '兑换损失':
                                    cell.textContent = group.exchangeLoss.toFixed(2);
                                    break;
                                case '兑换损失增额':
                                    cell.textContent = isComparisonMode ? group.exchangeLossIncrease.toFixed(2) : '';
                                    break;
                                case '兑换损失增幅':
                                    cell.textContent = isComparisonMode ? group.exchangeLossIncreaseRate.toFixed(1) + '%' : '';
                                    break;
                                case '收款金额':
                                    cell.textContent = group.receiptAmount.toFixed(2);
                                    break;
                                case '收款金额增额':
                                    cell.textContent = isComparisonMode ? group.receiptAmountIncrease.toFixed(2) : '';
                                    break;
                                case '收款金额增幅':
                                    cell.textContent = isComparisonMode ? group.receiptAmountIncreaseRate.toFixed(1) + '%' : '';
                                    break;
                                case '占比':
                                    const percentage = totalReceiptAmount > 0 ? (group.receiptAmount / totalReceiptAmount) * 100 : (isComparisonMode ? group.percentage : 0);
                                    cell.textContent = percentage.toFixed(1) + (isComparisonMode ? '%' : '');
                                    break;
                                case '占比增额':
                                    cell.textContent = isComparisonMode ? group.percentageIncrease.toFixed(2) : '';
                                    break;
                                case '占比增幅':
                                    cell.textContent = isComparisonMode ? group.percentageIncreaseRate.toFixed(1) + '%' : '';
                                    break;
                                case '操作':
                                    cell.innerHTML = '<a href="#" class="drill-down">钻取分析</a>';
                                    break;
                                default:
                                    cell.textContent = '';
                            }
                            
                            // 设置单元格显示/隐藏
                            cell.style.display = header.style.display;
                            summaryRow.appendChild(cell);
                        }
                    }
                    
                    tableBody.appendChild(summaryRow);
                });
                
                // 为新添加的汇总行添加钻取分析按钮事件
                initDrillDownButtons();
            } else {
                // 没有选中子查询条件但有其他查询条件，创建简单汇总行
                // 计算总数据
                let totalExchangeLoss = 0;
                let totalReceiptAmount = 0;
                
                if (!isComparisonMode) {
                    // 普通模式下，根据实际数据计算
                    tableRows.forEach(row => {
                        const cells = row.querySelectorAll('td');
                        
                        // 检查是否符合筛选条件
                        let showRow = true;
                        
                        const companyCode = cells[3].textContent;
                        const companyName = cells[4].textContent;
                        const businessOrgName = cells[6].textContent;
                        const accountingDate = cells[1].textContent;
                        const cashier = cells[8].textContent;
                        const paymentMethod = cells[7].textContent;
                        
                        if (businessOrgValues.length > 0) {
                            // 根据业务机构筛选
                            let match = false;
                            for (const value of businessOrgValues) {
                                if (businessOrgName.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (cashierValues.length > 0) {
                            // 根据收银员筛选
                            let match = false;
                            for (const value of cashierValues) {
                                if (cashier.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (companyCodeValues.length > 0) {
                            // 根据企业编码筛选
                            let match = false;
                            for (const value of companyCodeValues) {
                                if (companyCode.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (paymentMethodValues.length > 0) {
                            // 根据付款方式筛选
                            let match = false;
                            for (const value of paymentMethodValues) {
                                if (paymentMethod.includes(value)) {
                                    match = true;
                                    break;
                                }
                            }
                            if (!match) {
                                showRow = false;
                            }
                        }
                        
                        if (startDate && endDate) {
                            // 根据会计日筛选
                            const rowDate = new Date(accountingDate);
                            if (rowDate < startDate || rowDate > endDate) {
                                showRow = false;
                            }
                        }
                        
                        if (showRow) {
                            const exchangeLoss = parseFloat(cells[9].textContent) || 0;
                            const receiptAmount = parseFloat(cells[10].textContent) || 0;
                            totalExchangeLoss += exchangeLoss;
                            totalReceiptAmount += receiptAmount;
                        }
                    });
                } else {
                    // 对比分析模式下，生成测试数据
                    totalExchangeLoss = 10000;
                    totalReceiptAmount = 1000000;
                }
                
                // 创建汇总行
                const tableBody = storeReceiptReport.querySelector('table tbody');
                const summaryRow = document.createElement('tr');
                summaryRow.className = 'group-summary-row';
                
                // 为汇总行添加高亮样式
                summaryRow.classList.add('highlight-row');
                
                // 生成对比分析模式下的测试数据
                const exchangeLossIncrease = totalExchangeLoss * 0.1;
                const exchangeLossIncreaseRate = 10;
                const receiptAmountIncrease = totalReceiptAmount * 0.15;
                const receiptAmountIncreaseRate = 15;
                const percentage = 100;
                const percentageIncrease = 0;
                const percentageIncreaseRate = 0;
                
                // 创建单元格
                for (let i = 0; i < tableHeaders.length; i++) {
                    const header = tableHeaders[i];
                    const headerText = header.textContent.trim();
                    
                    // 只创建显示的列的单元格
                    if (header.style.display !== 'none') {
                        const cell = document.createElement('td');
                        
                        switch (headerText) {
                            case '序号':
                                cell.textContent = '1';
                                break;
                            case '兑换损失':
                                cell.textContent = totalExchangeLoss.toFixed(2);
                                break;
                            case '兑换损失增额':
                                cell.textContent = isComparisonMode ? exchangeLossIncrease.toFixed(2) : '';
                                break;
                            case '兑换损失增幅':
                                cell.textContent = isComparisonMode ? exchangeLossIncreaseRate.toFixed(1) + '%' : '';
                                break;
                            case '收款金额':
                                cell.textContent = totalReceiptAmount.toFixed(2);
                                break;
                            case '收款金额增额':
                                cell.textContent = isComparisonMode ? receiptAmountIncrease.toFixed(2) : '';
                                break;
                            case '收款金额增幅':
                                cell.textContent = isComparisonMode ? receiptAmountIncreaseRate.toFixed(1) + '%' : '';
                                break;
                            case '占比':
                                cell.textContent = percentage.toFixed(1) + (isComparisonMode ? '%' : '');
                                break;
                            case '占比增额':
                                cell.textContent = isComparisonMode ? percentageIncrease.toFixed(2) : '';
                                break;
                            case '占比增幅':
                                cell.textContent = isComparisonMode ? percentageIncreaseRate.toFixed(1) + '%' : '';
                                break;
                            case '操作':
                                cell.innerHTML = '<a href="#" class="drill-down">钻取分析</a>';
                                break;
                            default:
                                cell.textContent = '';
                        }
                        
                        // 设置单元格显示/隐藏
                        cell.style.display = header.style.display;
                        summaryRow.appendChild(cell);
                    }
                }
                
                tableBody.appendChild(summaryRow);
                
                // 为简单汇总行的钻取分析按钮添加事件
                initDrillDownButtons();
            }
        }
        
        // 隐藏所有明细行数据，只显示汇总行
        tableRows.forEach(row => {
            row.style.display = 'none';
        });
        
        // 更新汇总行显示
        const summaryRow = document.querySelector('.summary-row');
        if (summaryRow) {
            summaryRow.style.display = 'none';
        }
        
        // 显示所有分组汇总行
        if (selectedConditions.length > 0) {
            const groupSummaryRows = document.querySelectorAll('.group-summary-row');
            groupSummaryRows.forEach(row => {
                row.style.display = '';
            });
        }
    }
    
    // 日历图标点击事件
    const calendarIcon = storeReceiptReport.querySelector('.calendar-icon');
    const datePickerPopup = storeReceiptReport.querySelector('.date-picker-popup');
    const dateRangeValue = storeReceiptReport.querySelector('.date-range-value');
    const startDateInput = storeReceiptReport.querySelector('.start-date');
    const startTimeInput = storeReceiptReport.querySelector('.start-time');
    const endDateInput = storeReceiptReport.querySelector('.end-date');
    const endTimeInput = storeReceiptReport.querySelector('.end-time');
    const confirmBtn = storeReceiptReport.querySelector('.confirm-btn');
    
    // 显示/隐藏日期选择器
    calendarIcon.addEventListener('click', function(e) {
        e.stopPropagation();
        datePickerPopup.classList.toggle('show');
    });
    
    // 点击页面其他地方关闭日期选择器
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.date-range-picker')) {
            datePickerPopup.classList.remove('show');
        }
    });
    
    // 选择日期
    const dayElements = document.querySelectorAll('.days span');
    dayElements.forEach(day => {
        if (!day.classList.contains('other-month')) {
            day.addEventListener('click', function() {
                // 简单实现，实际项目中需要更复杂的日期选择逻辑
                const date = this.textContent;
                const monthYear = this.closest('.calendar').querySelector('.month-year').textContent;
                const year = monthYear.split('年')[0];
                const month = monthYear.split('年')[1].split('月')[0].padStart(2, '0');
                const formattedDate = `${year}-${month}-${date.padStart(2, '0')}`;
                
                // 交替设置开始日期和结束日期
                if (!startDateInput.value) {
                    startDateInput.value = formattedDate;
                    startTimeInput.value = '00:00:00';
                } else {
                    endDateInput.value = formattedDate;
                    endTimeInput.value = '23:59:59';
                }
            });
        }
    });
    
    // 确定按钮点击事件
    confirmBtn.addEventListener('click', function() {
        if (startDateInput.value && endDateInput.value) {
            const startDateTime = `${startDateInput.value} ${startTimeInput.value || '00:00:00'}`;
            const endDateTime = `${endDateInput.value} ${endTimeInput.value || '23:59:59'}`;
            dateRangeValue.value = `${startDateTime} 至 ${endDateTime}`;
            dateRangeValue.parentElement.classList.add('has-value');
            datePickerPopup.classList.remove('show');
        }
    });
    
    // 清除按钮点击事件
    const dateClearBtn = document.querySelector('.date-range-input .clear-btn');
    dateClearBtn.addEventListener('click', function() {
        dateRangeValue.value = '';
        startDateInput.value = '';
        startTimeInput.value = '';
        endDateInput.value = '';
        endTimeInput.value = '';
        dateRangeValue.parentElement.classList.remove('has-value');
    });
    
    // 移除自动筛选，只通过查询按钮触发

}

// 初始化多选下拉组件
function initMultiSelect(container) {
    const multiSelects = container ? container.querySelectorAll('.multi-select') : document.querySelectorAll('.multi-select');
    
    multiSelects.forEach(ms => {
        const input = ms.querySelector('.multi-select-input');
        const dropdown = ms.querySelector('.multi-select-dropdown');
        const options = ms.querySelectorAll('.select-option');
        const selectAll = ms.querySelector('.select-all');
        
        // 点击输入框显示/隐藏下拉
        input.addEventListener('click', function(e) {
            e.stopPropagation();
            dropdown.classList.toggle('show');
        });
        
        // 点击选择全部
        selectAll.addEventListener('click', function() {
            const isAllSelected = this.classList.contains('selected');
            
            options.forEach(option => {
                if (option !== selectAll) {
                    if (!isAllSelected) {
                        option.classList.add('selected');
                    } else {
                        option.classList.remove('selected');
                    }
                }
            });
            
            if (!isAllSelected) {
                selectAll.classList.add('selected');
            } else {
                selectAll.classList.remove('selected');
            }
            
            updateSelectedValues(ms);
        });
        
        // 点击选项
        options.forEach(option => {
            if (option !== selectAll) {
                option.addEventListener('click', function() {
                    this.classList.toggle('selected');
                    updateSelectedValues(ms);
                });
            }
        });
        
        // 点击清除按钮
        const clearBtn = input.querySelector('.clear-btn');
        clearBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            options.forEach(option => {
                option.classList.remove('selected');
            });
            updateSelectedValues(ms);
        });
    });
    
    // 点击页面其他地方关闭下拉
    if (container) {
        container.addEventListener('click', function(e) {
            if (!e.target.closest('.multi-select')) {
                const dropdowns = container.querySelectorAll('.multi-select-dropdown');
                dropdowns.forEach(dropdown => {
                    dropdown.classList.remove('show');
                });
            }
        });
    } else {
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.multi-select')) {
                const dropdowns = document.querySelectorAll('.multi-select-dropdown');
                dropdowns.forEach(dropdown => {
                    dropdown.classList.remove('show');
                });
            }
        });
    }
}

// 更新已选值显示
function updateSelectedValues(multiSelect) {
    const input = multiSelect.querySelector('.multi-select-input');
    const options = multiSelect.querySelectorAll('.select-option');
    const selectAll = multiSelect.querySelector('.select-all');
    
    const selectedValues = [];
    options.forEach(option => {
        if (option.classList.contains('selected') && option !== selectAll) {
            selectedValues.push(option.dataset.value);
        }
    });
    
    if (selectedValues.length === 0) {
        input.innerHTML = '<span class="placeholder">请选择</span><span class="clear-btn">×</span>';
        input.classList.remove('has-value');
    } else {
        let html = '<div class="selected-values">';
        selectedValues.forEach(value => {
            html += `<span class="selected-value">${value}</span>`;
        });
        html += '</div><span class="clear-btn">×</span>';
        input.innerHTML = html;
        input.classList.add('has-value');
        
        // 重新绑定清除按钮事件
        const clearBtn = input.querySelector('.clear-btn');
        clearBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            options.forEach(option => {
                option.classList.remove('selected');
            });
            updateSelectedValues(multiSelect);
        });
    }
    
    // 更新选择全部的状态
    const allSelected = selectedValues.length === options.length - 1;
    if (allSelected) {
        selectAll.classList.add('selected');
    } else {
        selectAll.classList.remove('selected');
    }
}

// 过滤表格数据
function filterTableData(container) {
    const tableRows = container ? container.querySelectorAll('table tbody tr') : document.querySelectorAll('table tbody tr');
    const tableHeaders = container ? container.querySelectorAll('table thead th') : document.querySelectorAll('table thead th');
    
    // 获取所有筛选条件的选中值
    const businessOrgValues = getMultiSelectValues(container, 0);
    const cashierValues = getMultiSelectValues(container, 1);
    const companyCodeValues = getMultiSelectValues(container, 2);
    const paymentMethodValues = getMultiSelectValues(container, 3);
    
    // 获取会计日选择值
    const dateRangeValue = container ? container.querySelector('.date-range-value').value : document.querySelector('.date-range-value').value;
    let startDate = null;
    let endDate = null;
    
    if (dateRangeValue) {
        const dateParts = dateRangeValue.split(' 至 ');
        if (dateParts.length === 2) {
            startDate = new Date(dateParts[0]);
            endDate = new Date(dateParts[1]);
        }
    }
    
    // 检查是否有任何筛选条件被选择
    const hasAnyFilter = businessOrgValues.length > 0 || 
                         cashierValues.length > 0 || 
                         companyCodeValues.length > 0 || 
                         paymentMethodValues.length > 0 || 
                         dateRangeValue !== '';
    
    // 检查是否仅使用了会计日条件
    const onlyDateFilter = dateRangeValue !== '' && 
                           businessOrgValues.length === 0 && 
                           cashierValues.length === 0 && 
                           companyCodeValues.length === 0 && 
                           paymentMethodValues.length === 0;
    
    // 处理表头显示/隐藏
    tableHeaders.forEach((header, index) => {
        const headerText = header.textContent.trim();
        // 只显示序号(0)、兑换损失(9)、收款金额(10)、占比(11)、操作(12)字段
        if (!hasAnyFilter) {
            if (index === 0 || index === 9 || index === 10 || index === 11 || index === 12) {
                header.style.display = '';
            } else {
                header.style.display = 'none';
            }
        } else if (onlyDateFilter) {
            // 仅会计日条件时，只显示序号、兑换损失、收款金额、占比、操作字段
            if (index === 0 || index === 9 || index === 10 || index === 11 || index === 12) {
                header.style.display = '';
            } else {
                header.style.display = 'none';
            }
        } else {
            // 有其他筛选条件时显示所有字段
            header.style.display = '';
        }
    });
    
    // 遍历门店收款决策报表页面的表格行，根据筛选条件显示或隐藏
    let visibleRowCount = 0;
    let totalExchangeLoss = 0;
    let totalReceiptAmount = 0;
    
    tableRows.forEach(row => {
        const cells = row.querySelectorAll('td');
        
        // 检查是否为空白行（最后一个单元格为空）
        const lastCell = cells[cells.length - 1];
        const isEmptyRow = lastCell && lastCell.textContent.trim() === '';
        
        // 如果是空白行，直接隐藏
        if (isEmptyRow) {
            row.style.display = 'none';
            return;
        }
        
        // 确保单元格显示/隐藏与表头保持一致
        cells.forEach((cell, index) => {
            const header = tableHeaders[index];
            if (header) {
                cell.style.display = header.style.display;
            }
        });
        
        if (!hasAnyFilter) {
            // 未选择查询条件时，不显示示例数据
            row.style.display = 'none';
        } else if (onlyDateFilter) {
            // 仅会计日条件时，计算汇总数据
            const accountingDate = cells[1].textContent;
            const exchangeLoss = parseFloat(cells[9].textContent) || 0;
            const receiptAmount = parseFloat(cells[10].textContent) || 0;
            
            // 检查是否符合日期条件
            let showRow = true;
            if (startDate && endDate) {
                const rowDate = new Date(accountingDate);
                if (rowDate < startDate || rowDate > endDate) {
                    showRow = false;
                }
            }
            
            // 计算汇总数据
            if (showRow) {
                totalExchangeLoss += exchangeLoss;
                totalReceiptAmount += receiptAmount;
            }
            
            // 隐藏所有原始行
            row.style.display = 'none';
        } else {
            // 始终隐藏原始数据行，让updateSubQueryColumns函数处理显示
            row.style.display = 'none';
        }
    });
    
    // 处理仅会计日条件的情况
    if (onlyDateFilter) {
        // 检查是否有子查询条件被勾选
        const subQueryCheckboxes = container ? container.querySelectorAll('.sub-query-conditions input[type="checkbox"]') : document.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
        const hasSubQueryConditions = Array.from(subQueryCheckboxes).some(checkbox => checkbox.checked);
        
        if (!hasSubQueryConditions) {
            // 没有子查询条件时，显示汇总行
            // 计算占比（这里简单处理为100%）
            const totalPercentage = 100;
            
            // 显示汇总行
            const tableBody = container ? container.querySelector('table tbody') : document.querySelector('table tbody');
            
            // 检查是否已经存在汇总行
            let summaryRow = container ? container.querySelector('.summary-row') : document.querySelector('.summary-row');
            if (!summaryRow) {
                summaryRow = document.createElement('tr');
                summaryRow.className = 'summary-row';
                summaryRow.style.display = 'none';
                
                // 创建单元格
                for (let i = 0; i < tableHeaders.length; i++) {
                    const cell = document.createElement('td');
                    summaryRow.appendChild(cell);
                }
                tableBody.appendChild(summaryRow);
            }
            
            // 更新汇总数据
            const cells = summaryRow.querySelectorAll('td');
            cells[0].textContent = '1'; // 序号
            cells[9].textContent = totalExchangeLoss.toFixed(2); // 兑换损失
            cells[10].textContent = totalReceiptAmount.toFixed(2); // 收款金额
            cells[11].textContent = totalPercentage.toFixed(1); // 占比
            cells[12].innerHTML = '<a href="#" class="drill-down">钻取分析</a>'; // 操作
            
            // 确保汇总行单元格显示/隐藏与表头保持一致
            cells.forEach((cell, index) => {
                const header = tableHeaders[index];
                if (header) {
                    cell.style.display = header.style.display;
                }
            });
            
            // 显示汇总行
            summaryRow.style.display = '';
            
            // 隐藏空行提示
            const emptyRow = container ? container.querySelector('.empty-row') : document.querySelector('.empty-row');
            if (emptyRow) {
                emptyRow.style.display = 'none';
            }
        } else {
            // 有子查询条件时，隐藏汇总行
            const summaryRow = container ? container.querySelector('.summary-row') : document.querySelector('.summary-row');
            if (summaryRow) {
                summaryRow.style.display = 'none';
            }
        }
    } else {
        // 隐藏汇总行
        const summaryRow = container ? container.querySelector('.summary-row') : document.querySelector('.summary-row');
        if (summaryRow) {
            summaryRow.style.display = 'none';
        }
        
        // 处理无明细数据的情况
        if (hasAnyFilter && visibleRowCount === 0) {
            // 显示一个提示行
            const tableBody = container ? container.querySelector('table tbody') : document.querySelector('table tbody');
            
            // 检查是否已经存在提示行
            let emptyRow = container ? container.querySelector('.empty-row') : document.querySelector('.empty-row');
            if (!emptyRow) {
                emptyRow = document.createElement('tr');
                emptyRow.className = 'empty-row';
                emptyRow.style.display = 'none';
                
                // 创建单元格，只显示序号为0
                const cell = document.createElement('td');
                cell.textContent = '0';
                cell.colSpan = tableHeaders.length;
                emptyRow.appendChild(cell);
                tableBody.appendChild(emptyRow);
            }
            
            // 显示提示行
            emptyRow.style.display = '';
        } else {
            // 隐藏提示行
            const emptyRow = container ? container.querySelector('.empty-row') : document.querySelector('.empty-row');
            if (emptyRow) {
                emptyRow.style.display = 'none';
            }
        }
    }
    
    // 为钻取分析按钮添加点击事件
    initDrillDownButtons();
}

// 获取多选下拉组件的选中值
function getMultiSelectValues(container, index) {
    const multiSelects = container ? container.querySelectorAll('.filter-item .multi-select') : document.querySelectorAll('.filter-item .multi-select');
    const multiSelect = multiSelects[index];
    const options = multiSelect.querySelectorAll('.select-option');
    const selectAll = multiSelect.querySelector('.select-all');
    const values = [];
    
    options.forEach(option => {
        if (option.classList.contains('selected') && option !== selectAll) {
            values.push(option.dataset.value);
        }
    });
    
    return values;
}

// 表格交互
function initTable() {
    // 获取门店收款决策报表页面
    const storeReceiptReport = document.getElementById('store-receipt-report');
    if (!storeReceiptReport) return;
    
    // 钻取分析链接点击事件
    const drillDownLinks = storeReceiptReport.querySelectorAll('.drill-down');
    drillDownLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            alert('钻取分析功能已触发');
        });
    });
    
    // 表头点击排序
    const tableHeaders = storeReceiptReport.querySelectorAll('table th');
    tableHeaders.forEach(header => {
        header.addEventListener('click', function() {
            alert('排序功能已触发');
        });
    });
}

// 显示高级查询弹窗
function showAdvancedQueryModal() {
    console.log('showAdvancedQueryModal function called');
    const modal = document.getElementById('advanced-query-modal');
    console.log('Advanced query modal:', modal);
    if (modal) {
        // 同步主查询条件到高级查询弹框
        const retailDetailPage = document.getElementById('retail-detail');
        if (retailDetailPage) {
            syncMainFiltersToAdvancedQuery(retailDetailPage);
        }
        modal.style.display = 'flex';
        console.log('Advanced query modal display set to flex');
    } else {
        console.log('Advanced query modal not found');
    }
}

// 初始化导航菜单
initNavigation();

// 分页交互
function initPagination() {
    // 获取门店收款决策报表页面
    const storeReceiptReport = document.getElementById('store-receipt-report');
    if (!storeReceiptReport) return;
    
    // 页码点击事件
    const pageLinks = storeReceiptReport.querySelectorAll('.page-numbers a');
    pageLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // 移除所有页码的活动状态
            pageLinks.forEach(pl => pl.classList.remove('active'));
            
            // 添加当前页码的活动状态
            this.classList.add('active');
        });
    });
    
    // 每页显示条数改变事件
    const pageSizeSelect = storeReceiptReport.querySelector('.page-size select');
    if (pageSizeSelect) {
        pageSizeSelect.addEventListener('change', function() {
            alert('每页显示条数已更改为：' + this.value);
        });
    }
    
    // 跳转到指定页
    const goToInput = storeReceiptReport.querySelector('.go-to-page input');
    if (goToInput) {
        goToInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const pageNum = this.value;
                alert('跳转到第 ' + pageNum + ' 页');
            }
        });
    }
}

// 初始化钻取分析弹框
function initDrillDownModal() {
    const modal = document.getElementById('drillDownModal');
    if (!modal) {
        console.error('Drill down modal not found');
        return;
    }
    
    const closeBtn = modal.querySelector('.close-btn');
    const cancelBtn = modal.querySelector('.cancel-btn');
    const confirmBtn = modal.querySelector('.confirm-btn');
    
    if (!closeBtn || !cancelBtn || !confirmBtn) {
        console.error('Some modal buttons not found');
        return;
    }
    
    // 关闭弹框
    function closeModal() {
        modal.classList.remove('show');
    }
    
    // 关闭按钮点击事件
    closeBtn.addEventListener('click', closeModal);
    
    // 取消按钮点击事件
    cancelBtn.addEventListener('click', closeModal);
    
    // 点击弹框外部关闭
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // 确定按钮点击事件
    confirmBtn.addEventListener('click', function() {
        // 获取选中的钻取维度
        const selectedDimensions = [];
        const checkboxes = modal.querySelectorAll('input[type="checkbox"]:checked');
        checkboxes.forEach(checkbox => {
            selectedDimensions.push(checkbox.value);
        });
        
        // 处理钻取分析逻辑
        if (selectedDimensions.length > 0) {
            // 显示结果窗口
            showDrillDownResult(selectedDimensions);
        }
        
        // 关闭弹框
        closeModal();
    });
}

// 当前行数据
let currentRowData = null;

// 显示钻取分析弹框
function showDrillDownModal(rowData) {
    const modal = document.getElementById('drillDownModal');
    
    // 保存当前行数据
    currentRowData = rowData;
    
    // 获取已勾选的子查询条件（包括主页面和结果页面）
    const subQueryCheckboxes = document.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
    const selectedSubQueries = [];
    
    subQueryCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedSubQueries.push(checkbox.nextSibling.textContent.trim());
        }
    });
    
    // 映射子查询条件到钻取维度
    const subQueryToDimensionMap = {
        '分公司': 'company',
        '业务机构': 'businessOrg',
        '收银员': 'cashier',
        '会计日': 'accountingDate',
        '收款方式': 'paymentMethod'
    };
    
    // 获取已选中的维度（用于继承状态）
    const selectedDimensions = [];
    selectedSubQueries.forEach(subQuery => {
        const dimension = subQueryToDimensionMap[subQuery];
        if (dimension) {
            selectedDimensions.push(dimension);
        }
    });
    
    // 隐藏已勾选的子查询条件对应的钻取维度
    const dimensionItems = modal.querySelectorAll('.dimension-item');
    dimensionItems.forEach(item => {
        const checkbox = item.querySelector('input[type="checkbox"]');
        const dimensionValue = checkbox.value;
        
        // 检查该维度是否对应已勾选的子查询条件
        let shouldHide = false;
        for (const [subQuery, dimension] of Object.entries(subQueryToDimensionMap)) {
            if (dimension === dimensionValue && selectedSubQueries.includes(subQuery)) {
                shouldHide = true;
                break;
            }
        }
        
        // 隐藏或显示维度项
        item.style.display = shouldHide ? 'none' : 'block';
    });
    
    // 重置所有维度复选框的选中状态
    const checkboxes = modal.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    modal.classList.add('show');
}

// 钻取层级记录
let drillDownLevel = 0;

// 显示钻取分析结果窗口
function showDrillDownResult(selectedDimensions) {
    const resultWindow = document.getElementById('drillDownResult');
    if (!resultWindow) {
        console.error('Drill down result window not found');
        return;
    }
    
    // 增加钻取层级
    drillDownLevel++;
    
    // 同步主页已勾选的子查询条件到结果页面
    syncSubQueryConditions();
    
    // 同步钻取分析弹框中选中的条件到结果页面的子查询条件
    syncDrillDownConditions(selectedDimensions);
    
    // 只显示主表子查询条件以及钻取分析已勾选的条件
    showOnlySelectedSubQueryConditions(selectedDimensions);
    
    // 生成结果表格，传递当前行数据
    generateResultTable(selectedDimensions, currentRowData);
    
    // 显示结果窗口
    resultWindow.classList.add('show');
    
    // 为结果页面的钻取分析按钮添加事件监听器
    initDrillDownButtons();
}

// 只显示主表子查询条件以及钻取分析已勾选的条件
function showOnlySelectedSubQueryConditions(selectedDimensions) {
    // 获取主页已勾选的子查询条件
    const mainSubQueryCheckboxes = document.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
    const selectedMainSubQueries = [];
    
    mainSubQueryCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedMainSubQueries.push(checkbox.nextSibling.textContent.trim());
        }
    });
    
    // 映射子查询条件到结果页面的复选框
    const subQueryToCheckboxMap = {
        '分公司': 'sub-company',
        '业务机构': 'sub-business-org',
        '收银员': 'sub-cashier',
        '会计日': 'sub-accounting-date',
        '会计月': 'sub-accounting-month',
        '收款方式': 'sub-payment-method'
    };
    
    // 映射维度到结果页面的复选框
    const dimensionToCheckboxMap = {
        'company': 'sub-company',
        'businessOrg': 'sub-business-org',
        'cashier': 'sub-cashier',
        'accountingDate': 'sub-accounting-date',
        'accountingMonth': 'sub-accounting-month',
        'paymentMethod': 'sub-payment-method'
    };
    
    // 收集所有需要显示的复选框ID
    const checkboxesToShow = new Set();
    
    // 添加主表已勾选的子查询条件
    selectedMainSubQueries.forEach(subQuery => {
        const checkboxId = subQueryToCheckboxMap[subQuery];
        if (checkboxId) {
            checkboxesToShow.add(checkboxId);
        }
    });
    
    // 添加钻取分析已勾选的条件
    selectedDimensions.forEach(dimension => {
        const checkboxId = dimensionToCheckboxMap[dimension];
        if (checkboxId) {
            checkboxesToShow.add(checkboxId);
        }
    });
    
    // 显示需要显示的复选框，隐藏其他复选框
    for (const [subQuery, checkboxId] of Object.entries(subQueryToCheckboxMap)) {
        const checkbox = document.getElementById(checkboxId);
        if (checkbox) {
            const checkboxItem = checkbox.closest('.checkbox-item');
            if (checkboxItem) {
                if (checkboxesToShow.has(checkboxId)) {
                    checkboxItem.style.display = 'block';
                } else {
                    checkboxItem.style.display = 'none';
                }
            }
        }
    }
}

// 同步钻取分析弹框中选中的条件到结果页面的子查询条件
function syncDrillDownConditions(selectedDimensions) {
    // 映射维度到子查询条件
    const dimensionToSubQueryMap = {
        'company': 'sub-company',
        'businessOrg': 'sub-business-org',
        'cashier': 'sub-cashier',
        'accountingDate': 'sub-accounting-date',
        'accountingMonth': 'sub-accounting-month',
        'paymentMethod': 'sub-payment-method'
    };
    
    // 勾选对应的子查询条件并设置disabled属性
    selectedDimensions.forEach(dimension => {
        const checkboxId = dimensionToSubQueryMap[dimension];
        if (checkboxId) {
            const checkbox = document.getElementById(checkboxId);
            if (checkbox) {
                checkbox.checked = true;
                checkbox.disabled = true;
            }
        }
    });
}

// 同步主页已勾选的子查询条件到结果页面
function syncSubQueryConditions() {
    // 获取主页已勾选的子查询条件
    const mainSubQueryCheckboxes = document.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
    const selectedSubQueries = [];
    
    mainSubQueryCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedSubQueries.push(checkbox.nextSibling.textContent.trim());
        }
    });
    
    // 映射子查询条件到结果页面的复选框
    const subQueryToCheckboxMap = {
        '分公司': 'sub-company',
        '业务机构': 'sub-business-org',
        '收银员': 'sub-cashier',
        '会计日': 'sub-accounting-date',
        '会计月': 'sub-accounting-month',
        '收款方式': 'sub-payment-method'
    };
    
    // 同步勾选状态并设置disabled属性
    for (const [subQuery, checkboxId] of Object.entries(subQueryToCheckboxMap)) {
        const checkbox = document.getElementById(checkboxId);
        if (checkbox) {
            checkbox.checked = selectedSubQueries.includes(subQuery);
            checkbox.disabled = true;
        }
    }
}

// 生成结果表格
function generateResultTable(selectedDimensions, rowData) {
    const tableHeader = document.getElementById('result-table-header');
    const tableBody = document.getElementById('result-table-body');
    
    if (!tableHeader || !tableBody) {
        console.error('Result table elements not found');
        return;
    }
    
    // 清空表格
    tableHeader.innerHTML = '';
    tableBody.innerHTML = '';
    
    // 映射维度到表头
    const dimensionToHeaderMap = {
        'company': ['分公司编码', '分公司名称'],
        'businessOrg': ['业务机构编码', '业务机构名称'],
        'cashier': '收银员',
        'paymentMethod': '收款方式',
        'accountingMonth': '会计月',
        'accountingDate': '会计日'
    };
    
    // 获取主页当前显示的字段列
    const mainTable = document.querySelector('#store-receipt-report table');
    const mainTableHeaders = mainTable ? mainTable.querySelectorAll('thead th') : [];
    const visibleHeaders = [];
    
    mainTableHeaders.forEach(header => {
        if (header.style.display !== 'none') {
            visibleHeaders.push(header.textContent.trim());
        }
    });
    
    // 根据主页显示的字段列确定需要显示的维度
    const headerToDimensionMap = {
        '企业编码': 'company',
        '企业名称': 'company',
        '业务机构编码': 'businessOrg',
        '业务机构名称': 'businessOrg',
        '收银员': 'cashier',
        '收款方式': 'paymentMethod',
        '会计日': 'accountingDate',
        '会计月': 'accountingMonth'
    };
    
    // 从主页显示的字段列中提取维度
    const dimensionsFromMainTable = [];
    visibleHeaders.forEach(header => {
        const dimension = headerToDimensionMap[header];
        if (dimension && !dimensionsFromMainTable.includes(dimension)) {
            dimensionsFromMainTable.push(dimension);
        }
    });
    
    // 获取主页已勾选的子查询条件
    const mainSubQueryCheckboxes = document.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
    const selectedSubQueries = [];
    
    mainSubQueryCheckboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedSubQueries.push(checkbox.nextSibling.textContent.trim());
        }
    });
    
    // 映射子查询条件到维度
    const subQueryToDimensionMap = {
        '分公司': 'company',
        '业务机构': 'businessOrg',
        '收银员': 'cashier',
        '会计日': 'accountingDate',
        '会计月': 'accountingMonth',
        '收款方式': 'paymentMethod'
    };
    
    // 合并所有需要显示的维度：选中的维度 + 主页显示的维度 + 已勾选的子查询条件对应的维度
    const allDimensions = [...new Set([...selectedDimensions, ...dimensionsFromMainTable, ...selectedSubQueries.map(subQuery => subQueryToDimensionMap[subQuery]).filter(Boolean)])];
    
    // 添加表头
    allDimensions.forEach(dimension => {
        if (Array.isArray(dimensionToHeaderMap[dimension])) {
            // 分公司和业务机构拆分成两个字段
            dimensionToHeaderMap[dimension].forEach(header => {
                const th = document.createElement('th');
                th.textContent = header;
                tableHeader.appendChild(th);
            });
        } else {
            // 其他字段保持不变
            const th = document.createElement('th');
            th.textContent = dimensionToHeaderMap[dimension] || dimension;
            tableHeader.appendChild(th);
        }
    });
    
    // 添加汇总列
    const summaryHeaders = ['兑换损失', '收款金额', '占比', '操作'];
    summaryHeaders.forEach(header => {
        const th = document.createElement('th');
        th.textContent = header;
        tableHeader.appendChild(th);
    });
    
    // 获取表格数据
    const tableRows = document.querySelectorAll('table tbody tr:not(.summary-row)');
    
    // 准备分组数据
    const groups = {};
    
    // 遍历表格行，收集数据并分组
    tableRows.forEach(row => {
        const cells = row.querySelectorAll('td');
        
        // 检查企业编码和业务机构编码是否一致
        if (cells[3] && cells[5]) {
            const companyCode = cells[3].textContent;
            const businessOrgCode = cells[5].textContent;
            
            // 检查业务机构编码是否包含企业编码
            if (!businessOrgCode.includes(companyCode.substring(0, 8))) {
                return; // 跳过企业编码与业务机构编码不一致的行
            }
        }
        
        // 检查当前行是否与点击行数据匹配
        if (rowData) {
            // 检查企业编码和名称
            if (cells[3] && cells[4] && (cells[3].textContent !== rowData.companyCode || cells[4].textContent !== rowData.companyName)) {
                return; // 跳过不匹配的行
            }
            
            // 检查业务机构编码和名称
            if (cells[5] && cells[6] && (cells[5].textContent !== rowData.businessOrgCode || cells[6].textContent !== rowData.businessOrgName)) {
                return; // 跳过不匹配的行
            }
            
            // 检查会计日
            if (cells[1] && cells[1].textContent !== rowData.accountingDate) {
                return; // 跳过不匹配的行
            }
            
            // 检查会计月
            if (cells[2] && cells[2].textContent !== rowData.accountingMonth) {
                return; // 跳过不匹配的行
            }
            
            // 检查收款方式
            if (cells[7] && cells[7].textContent !== rowData.paymentMethod) {
                return; // 跳过不匹配的行
            }
            
            // 检查收银员
            if (cells[8] && cells[8].textContent !== rowData.cashier) {
                return; // 跳过不匹配的行
            }
        }
        
        // 检查是否与主页高亮行数据的企业编码和业务机构编码一致
        const highlightedRow = document.querySelector('.highlight-row');
        if (highlightedRow) {
            const highlightedCells = highlightedRow.querySelectorAll('td');
            if (highlightedCells[3] && highlightedCells[5]) {
                const highlightedCompanyCode = highlightedCells[3].textContent;
                const highlightedBusinessOrgCode = highlightedCells[5].textContent;
                
                if (cells[3] && cells[5]) {
                    const currentCompanyCode = cells[3].textContent;
                    const currentBusinessOrgCode = cells[5].textContent;
                    
                    // 检查企业编码是否一致
                    if (currentCompanyCode !== highlightedCompanyCode) {
                        return; // 跳过企业编码不一致的行
                    }
                    
                    // 检查业务机构编码是否一致
                    if (currentBusinessOrgCode !== highlightedBusinessOrgCode) {
                        return; // 跳过业务机构编码不一致的行
                    }
                }
            }
        }
        
        // 隐藏收银员为王五的明细行数据
        if (cells[8] && cells[8].textContent === '王五') {
            return; // 跳过收银员为王五的行
        }
        
        // 构建分组键
        let groupKey = '';
        allDimensions.forEach(dimension => {
            switch (dimension) {
                case 'company':
                    if (cells[3] && cells[4]) {
                        groupKey += cells[3].textContent + '|' + cells[4].textContent + '|'; // 企业编码|企业名称
                    }
                    break;
                case 'businessOrg':
                    if (cells[5] && cells[6]) {
                        groupKey += cells[5].textContent + '|' + cells[6].textContent + '|'; // 业务机构编码|业务机构名称
                    }
                    break;
                case 'cashier':
                    if (cells[8]) {
                        groupKey += cells[8].textContent + '|'; // 收银员
                    }
                    break;
                case 'paymentMethod':
                    if (cells[7]) {
                        groupKey += cells[7].textContent + '|'; // 收款方式
                    }
                    break;
                case 'accountingMonth':
                    if (cells[2]) {
                        groupKey += cells[2].textContent + '|'; // 会计月
                    }
                    break;
                case 'accountingDate':
                    if (cells[1]) {
                        groupKey += cells[1].textContent + '|'; // 会计日
                    }
                    break;
            }
        });
        
        // 初始化分组数据
        if (!groups[groupKey]) {
            groups[groupKey] = {
                exchangeLoss: 0,
                receiptAmount: 0,
                count: 0,
                // 保存分组字段值
                values: {}
            };
            
            // 保存分组字段值
            allDimensions.forEach(dimension => {
                switch (dimension) {
                    case 'company':
                        if (cells[3] && cells[4]) {
                            groups[groupKey].values.company = {
                                code: cells[3].textContent,
                                name: cells[4].textContent
                            };
                        }
                        break;
                    case 'businessOrg':
                        if (cells[5] && cells[6]) {
                            groups[groupKey].values.businessOrg = {
                                code: cells[5].textContent,
                                name: cells[6].textContent
                            };
                        }
                        break;
                    case 'cashier':
                        if (cells[8]) {
                            groups[groupKey].values.cashier = cells[8].textContent;
                        }
                        break;
                    case 'paymentMethod':
                        if (cells[7]) {
                            groups[groupKey].values.paymentMethod = cells[7].textContent;
                        }
                        break;
                    case 'accountingMonth':
                        if (cells[2]) {
                            groups[groupKey].values.accountingMonth = cells[2].textContent;
                        }
                        break;
                    case 'accountingDate':
                        if (cells[1]) {
                            groups[groupKey].values.accountingDate = cells[1].textContent;
                        }
                        break;
                }
            });
        }
        
        // 累加数据
        if (cells[9] && cells[10]) {
            groups[groupKey].exchangeLoss += parseFloat(cells[9].textContent) || 0;
            groups[groupKey].receiptAmount += parseFloat(cells[10].textContent) || 0;
            groups[groupKey].count++;
        }
    });
    
    // 如果没有实际数据，生成测试数据
    if (Object.keys(groups).length === 0) {
        // 生成测试数据
        const testData = [
            {
                company: { code: '10010001', name: '北京分公司' },
                businessOrg: { code: '2001', name: '北京旗舰店' },
                cashier: '张三',
                paymentMethod: '支付宝',
                accountingDate: '2026-03-28',
                accountingMonth: '2026-03'
            },
            {
                company: { code: '10010001', name: '北京分公司' },
                businessOrg: { code: '2001', name: '北京旗舰店' },
                cashier: '李四',
                paymentMethod: '微信支付',
                accountingDate: '2026-03-28',
                accountingMonth: '2026-03'
            },
            {
                company: { code: '10010002', name: '上海分公司' },
                businessOrg: { code: '2002', name: '上海中心店' },
                cashier: '王五',
                paymentMethod: '银行卡',
                accountingDate: '2026-03-29',
                accountingMonth: '2026-03'
            }
        ];
        
        // 为每个测试数据生成分组
        testData.forEach(item => {
            // 构建分组键
            let groupKey = '';
            allDimensions.forEach(dimension => {
                switch (dimension) {
                    case 'company':
                        groupKey += item.company.code + '|' + item.company.name + '|';
                        break;
                    case 'businessOrg':
                        groupKey += item.businessOrg.code + '|' + item.businessOrg.name + '|';
                        break;
                    case 'cashier':
                        groupKey += item.cashier + '|';
                        break;
                    case 'paymentMethod':
                        groupKey += item.paymentMethod + '|';
                        break;
                    case 'accountingMonth':
                        groupKey += item.accountingMonth + '|';
                        break;
                    case 'accountingDate':
                        groupKey += item.accountingDate + '|';
                        break;
                }
            });
            
            // 生成随机数据
            const exchangeLoss = 5 + Math.random() * 15;
            const receiptAmount = 30000 + Math.random() * 150000;
            
            // 创建分组数据
            groups[groupKey] = {
                exchangeLoss: exchangeLoss,
                receiptAmount: receiptAmount,
                count: 1,
                values: {}
            };
            
            // 保存分组字段值
            allDimensions.forEach(dimension => {
                switch (dimension) {
                    case 'company':
                        groups[groupKey].values.company = item.company;
                        break;
                    case 'businessOrg':
                        groups[groupKey].values.businessOrg = item.businessOrg;
                        break;
                    case 'cashier':
                        groups[groupKey].values.cashier = item.cashier;
                        break;
                    case 'paymentMethod':
                        groups[groupKey].values.paymentMethod = item.paymentMethod;
                        break;
                    case 'accountingMonth':
                        groups[groupKey].values.accountingMonth = item.accountingMonth;
                        break;
                    case 'accountingDate':
                        groups[groupKey].values.accountingDate = item.accountingDate;
                        break;
                }
            });
        });
    }
    
    // 计算总收款金额（用于计算占比）
    let totalReceiptAmount = 0;
    Object.values(groups).forEach(group => {
        totalReceiptAmount += group.receiptAmount;
    });
    
    // 创建数据行
    Object.values(groups).forEach(group => {
        const tr = document.createElement('tr');
        
        // 添加分组字段值
        allDimensions.forEach(dimension => {
            if (dimension === 'company' || dimension === 'businessOrg') {
                // 分公司和业务机构拆分成两个字段
                const codeTd = document.createElement('td');
                codeTd.textContent = group.values[dimension]?.code || '';
                tr.appendChild(codeTd);
                
                const nameTd = document.createElement('td');
                nameTd.textContent = group.values[dimension]?.name || '';
                tr.appendChild(nameTd);
            } else {
                // 其他字段保持不变
                const td = document.createElement('td');
                td.textContent = group.values[dimension] || '';
                tr.appendChild(td);
            }
        });
        
        // 添加汇总数据
        const exchangeLossTd = document.createElement('td');
        exchangeLossTd.textContent = group.exchangeLoss.toFixed(2);
        tr.appendChild(exchangeLossTd);
        
        const receiptAmountTd = document.createElement('td');
        receiptAmountTd.textContent = group.receiptAmount.toFixed(2);
        tr.appendChild(receiptAmountTd);
        
        const percentageTd = document.createElement('td');
        const percentage = totalReceiptAmount > 0 ? (group.receiptAmount / totalReceiptAmount) * 100 : 0;
        percentageTd.textContent = percentage.toFixed(1);
        tr.appendChild(percentageTd);
        
        // 添加操作列
        const operationTd = document.createElement('td');
        operationTd.innerHTML = '<a href="#" class="drill-down">钻取分析</a>';
        tr.appendChild(operationTd);
        
        // 保存当前行数据到行元素上
        tr.dataset.rowData = JSON.stringify({
            accountingDate: group.values.accountingDate || '',
            accountingMonth: group.values.accountingMonth || '',
            companyCode: group.values.company?.code || '',
            companyName: group.values.company?.name || '',
            businessOrgCode: group.values.businessOrg?.code || '',
            businessOrgName: group.values.businessOrg?.name || '',
            paymentMethod: group.values.paymentMethod || '',
            cashier: group.values.cashier || '',
            exchangeLoss: group.exchangeLoss.toFixed(2),
            receiptAmount: group.receiptAmount.toFixed(2),
            percentage: percentage.toFixed(1)
        });
        
        // 添加到表格
        tableBody.appendChild(tr);
    });
    
    // 为新生成的钻取分析按钮添加事件监听器
    initDrillDownButtons();
}

// 为钻取分析按钮添加点击事件
function initDrillDownButtons() {
    // 移除之前的事件监听器，避免重复添加
    if (window.drillDownClickHandler) {
        document.body.removeEventListener('click', window.drillDownClickHandler);
    }
    
    // 定义点击事件处理函数
    window.drillDownClickHandler = function(e) {
        // 检查e和e.target是否存在
        if (!e || !e.target) {
            return;
        }
        
        // 检查点击目标是否是钻取分析按钮或其内部元素
        const drillDownButton = e.target.closest('.drill-down');
        if (drillDownButton) {
            // 阻止默认行为
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Drill down button clicked:', drillDownButton);
            
            // 获取当前行的数据
            const row = drillDownButton.closest('tr');
            if (!row) {
                console.error('No row found for drill down button');
                return;
            }
            
            let rowData;
            
            // 检查是否是结果页面的表格行
            if (row.dataset.rowData) {
                try {
                    // 从data-rowData属性中获取数据
                    rowData = JSON.parse(row.dataset.rowData);
                    console.log('Row data from dataset:', rowData);
                } catch (error) {
                    console.error('Error parsing row data:', error);
                    return;
                }
            } else {
                // 主页面的表格行
                // 尝试根据列名获取数据，而不是固定索引
                rowData = {
                    accountingDate: '',
                    accountingMonth: '',
                    companyCode: '',
                    companyName: '',
                    businessOrgCode: '',
                    businessOrgName: '',
                    paymentMethod: '',
                    cashier: '',
                    exchangeLoss: '',
                    receiptAmount: '',
                    percentage: ''
                };
                
                // 获取表头文本，用于确定列的位置
                const headers = [];
                const headerRow = row.parentElement.querySelector('thead tr');
                if (headerRow) {
                    const headerCells = headerRow.querySelectorAll('th');
                    headerCells.forEach(headerCell => {
                        headers.push(headerCell.textContent.trim());
                    });
                }
                
                // 根据表头文本获取对应列的数据
                const cells = row.querySelectorAll('td');
                cells.forEach((cell, index) => {
                    if (headers[index]) {
                        switch (headers[index]) {
                            case '会计日':
                                rowData.accountingDate = cell.textContent;
                                break;
                            case '会计月':
                                rowData.accountingMonth = cell.textContent;
                                break;
                            case '企业编码':
                                rowData.companyCode = cell.textContent;
                                break;
                            case '企业名称':
                                rowData.companyName = cell.textContent;
                                break;
                            case '业务机构编码':
                                rowData.businessOrgCode = cell.textContent;
                                break;
                            case '业务机构名称':
                                rowData.businessOrgName = cell.textContent;
                                break;
                            case '收款方式':
                                rowData.paymentMethod = cell.textContent;
                                break;
                            case '收银员':
                                rowData.cashier = cell.textContent;
                                break;
                            case '兑换损失':
                                rowData.exchangeLoss = cell.textContent;
                                break;
                            case '收款金额':
                                rowData.receiptAmount = cell.textContent;
                                break;
                            case '占比':
                                rowData.percentage = cell.textContent;
                                break;
                        }
                    }
                });
                
                console.log('Row data from cells:', rowData);
            }
            
            // 保存当前行数据，用于后续钻取
            currentRowData = rowData;
            
            // 显示钻取分析弹框，并传递当前行数据
            console.log('Showing drill down modal');
            showDrillDownModal(rowData);
        }
    };
    
    // 添加事件监听器
    document.body.addEventListener('click', window.drillDownClickHandler);
}

// 初始化钻取分析结果窗口
function initDrillDownResult() {
    const resultWindow = document.getElementById('drillDownResult');
    const backBtn = resultWindow.querySelector('.back-btn');
    
    // 返回按钮点击事件
    backBtn.addEventListener('click', function(e) {
        e.preventDefault();
        
        // 检查钻取层级
        if (drillDownLevel === 1) {
            // 第一层级，直接返回至上一层主页
            resultWindow.classList.remove('show');
            // 重置钻取层级
            drillDownLevel = 0;
        } else if (drillDownLevel > 1) {
            // 非第一层级，正常返回上一层
            resultWindow.classList.remove('show');
            // 减少钻取层级
            drillDownLevel--;
        }
    });
    
    // 对比分析按钮点击事件
    const compareBtn = document.getElementById('drill-down-comparison-btn');
    if (compareBtn) {
        compareBtn.addEventListener('click', function() {
            // 显示对比分析弹框
            const comparisonModal = document.getElementById('comparisonModal');
            if (comparisonModal) {
                // 显示弹框
                comparisonModal.classList.add('show');
                
                // 为弹框中的按钮添加事件监听器（使用钻取分析专用的事件处理）
                initDrillDownComparisonModalEvents();
            }
        });
    }
}

// 初始化钻取分析结果页面的对比分析弹框事件
function initDrillDownComparisonModalEvents() {
    const comparisonModal = document.getElementById('comparisonModal');
    if (!comparisonModal) return;
    
    // 取消按钮点击事件
    const cancelBtn = comparisonModal.querySelector('.btn-secondary');
    if (cancelBtn) {
        // 先移除旧的事件监听器
        const newCancelBtn = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
        
        // 添加新的事件监听器
        newCancelBtn.addEventListener('click', function() {
            comparisonModal.classList.remove('show');
        });
    }
    
    // 确定按钮点击事件
    const confirmBtn = comparisonModal.querySelector('.btn-primary');
    if (confirmBtn) {
        // 先移除旧的事件监听器
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        
        // 添加新的事件监听器
        newConfirmBtn.addEventListener('click', function() {
            // 执行钻取分析结果页面的对比分析逻辑
            console.log('执行钻取分析结果页面的对比分析');
            
            // 获取钻取分析结果页面的子查询条件勾选状态
            const drillDownResult = document.getElementById('drillDownResult');
            const drillDownCheckboxes = drillDownResult.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
            const selectedConditions = [];
            
            drillDownCheckboxes.forEach(checkbox => {
                if (checkbox.checked) {
                    selectedConditions.push(checkbox.nextSibling.textContent.trim());
                }
            });
            
            console.log('钻取分析结果页面选中的子查询条件:', selectedConditions);
            
            // 关闭钻取分析结果窗口
            drillDownResult.classList.remove('show');
            // 重置钻取层级
            drillDownLevel = 0;
            
            // 关闭对比分析弹框
            comparisonModal.classList.remove('show');
            
            // 切换到门店收款决策报表页面
            switchPage('store-receipt-report');
            
            // 延迟执行，确保页面已经切换完成
            setTimeout(function() {
                // 在主页中勾选对应的子查询条件
                const storeReceiptReport = document.getElementById('store-receipt-report');
                const mainCheckboxes = storeReceiptReport.querySelectorAll('.sub-query-conditions input[type="checkbox"]');
                
                mainCheckboxes.forEach(checkbox => {
                    const conditionText = checkbox.nextSibling.textContent.trim();
                    if (selectedConditions.includes(conditionText)) {
                        checkbox.checked = true;
                    }
                });
                
                console.log('已在主页中勾选对应的子查询条件');
                
                // 设置从钻取分析结果页面返回的标志
                window.fromDrillDownComparison = true;
                
                // 触发主页的对比分析按钮点击事件
                const mainComparisonBtn = document.getElementById('store-receipt-comparison-btn');
                if (mainComparisonBtn) {
                    mainComparisonBtn.click();
                }
                
                // 延迟执行，确保对比分析弹框已经显示
                setTimeout(function() {
                    // 触发对比分析弹框的确定按钮点击事件，直接查询出对比分析主页数据
                    const mainComparisonModal = document.getElementById('comparisonModal');
                    const mainConfirmBtn = mainComparisonModal.querySelector('.btn-primary');
                    if (mainConfirmBtn) {
                        mainConfirmBtn.click();
                    }
                }, 500);
            }, 100);
        });
    }
    
    // 快速选择按钮点击事件
    const quickBtns = comparisonModal.querySelectorAll('.quick-btn');
    quickBtns.forEach(btn => {
        // 先移除旧的事件监听器
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        
        // 添加新的事件监听器
        newBtn.addEventListener('click', function() {
            const btnText = newBtn.textContent;
            console.log('快速选择:', btnText);
            
            // 获取当前日期输入框
            const dateInputs = comparisonModal.querySelectorAll('input[type="date"]');
            if (dateInputs.length >= 2) {
                const startDateInput = dateInputs[0];
                const endDateInput = dateInputs[1];
                
                if (startDateInput.value && endDateInput.value) {
                    const startDate = new Date(startDateInput.value);
                    const endDate = new Date(endDateInput.value);
                    
                    // 根据按钮文本调整日期
                    let daysToAdd = 0;
                    if (btnText === '前移30天') {
                        daysToAdd = -30;
                    } else if (btnText === '前移7天') {
                        daysToAdd = -7;
                    } else if (btnText === '后移7天') {
                        daysToAdd = 7;
                    } else if (btnText === '后移30天') {
                        daysToAdd = 30;
                    }
                    
                    // 调整日期
                    startDate.setDate(startDate.getDate() + daysToAdd);
                    endDate.setDate(endDate.getDate() + daysToAdd);
                    
                    // 格式化日期为YYYY-MM-DD
                    const formatDate = function(date) {
                        const year = date.getFullYear();
                        const month = String(date.getMonth() + 1).padStart(2, '0');
                        const day = String(date.getDate()).padStart(2, '0');
                        return `${year}-${month}-${day}`;
                    };
                    
                    // 设置新的日期值
                    startDateInput.value = formatDate(startDate);
                    endDateInput.value = formatDate(endDate);
                }
            }
        });
    });
}

// 初始化所有交互功能
function initApp() {
    initNavigation();
    initFilters();
    initTable();
    initPagination();
    initDrillDownModal();
    initDrillDownResult();
    initDrillDownButtons();
}

// 全局点击事件监听器，用于关闭下拉菜单
document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('export-dropdown');
    const exportBtn = document.getElementById('export-btn');
    if (dropdown && !dropdown.contains(e.target) && !exportBtn.contains(e.target)) {
        dropdown.classList.remove('show');
    }
});

// 页面加载完成后初始化
// 初始化会员销售同比环比报表
function initMemberSalesComparison() {
    // 初始化业务机构多选框
    const businessOrgSelect = document.querySelector('#member-sales-comparison .multi-select');
    if (businessOrgSelect) {
        const input = businessOrgSelect.querySelector('.multi-select-input');
        const dropdown = businessOrgSelect.querySelector('.multi-select-dropdown');
        const options = businessOrgSelect.querySelectorAll('.select-option');
        const placeholder = input.querySelector('.placeholder');
        const clearBtn = input.querySelector('.clear-btn');
        
        let selectedOptions = [];
        
        // 点击输入框显示/隐藏下拉菜单
        input.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        // 点击选项
        options.forEach(option => {
            if (option.classList.contains('select-all')) {
                option.addEventListener('click', () => {
                    const allOptions = businessOrgSelect.querySelectorAll('.select-option:not(.select-all)');
                    if (option.classList.contains('selected')) {
                        // 取消全选
                        option.classList.remove('selected');
                        allOptions.forEach(opt => opt.classList.remove('selected'));
                        selectedOptions = [];
                    } else {
                        // 全选
                        option.classList.add('selected');
                        allOptions.forEach(opt => opt.classList.add('selected'));
                        selectedOptions = Array.from(allOptions).map(opt => opt.dataset.value);
                    }
                    updateMultiSelectInput();
                });
            } else {
                option.addEventListener('click', () => {
                    const value = option.dataset.value;
                    if (option.classList.contains('selected')) {
                        option.classList.remove('selected');
                        selectedOptions = selectedOptions.filter(v => v !== value);
                        // 取消全选状态
                        const selectAllOption = businessOrgSelect.querySelector('.select-option.select-all');
                        selectAllOption.classList.remove('selected');
                    } else {
                        option.classList.add('selected');
                        selectedOptions.push(value);
                        // 检查是否全选
                        const allOptions = businessOrgSelect.querySelectorAll('.select-option:not(.select-all)');
                        const allSelected = Array.from(allOptions).every(opt => opt.classList.contains('selected'));
                        if (allSelected) {
                            const selectAllOption = businessOrgSelect.querySelector('.select-option.select-all');
                            selectAllOption.classList.add('selected');
                        }
                    }
                    updateMultiSelectInput();
                });
            }
        });
        
        // 点击清除按钮
        clearBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedOptions = [];
            options.forEach(option => option.classList.remove('selected'));
            updateMultiSelectInput();
        });
        
        // 更新输入框显示
        function updateMultiSelectInput() {
            if (selectedOptions.length > 0) {
                placeholder.textContent = selectedOptions.join(', ');
                clearBtn.style.display = 'inline';
            } else {
                placeholder.textContent = '请选择';
                clearBtn.style.display = 'none';
            }
        }
        
        // 点击页面其他地方关闭下拉菜单
        document.addEventListener('click', () => {
            dropdown.style.display = 'none';
        });
        
        // 阻止事件冒泡
        dropdown.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
    
    // 初始化查询按钮
    const queryBtn = document.querySelector('#member-sales-comparison .btn-primary');
    if (queryBtn) {
        queryBtn.addEventListener('click', () => {
            // 获取查询条件
            const startDate = document.querySelector('#member-sales-comparison input[type="date"]:nth-child(1)').value;
            const endDate = document.querySelector('#member-sales-comparison input[type="date"]:nth-child(2)').value;
            const selectedOrgs = Array.from(document.querySelectorAll('#member-sales-comparison .select-option.selected:not(.select-all)')).map(opt => opt.dataset.value);
            
            // 模拟数据筛选和更新
            console.log('查询条件:', {
                startDate,
                endDate,
                businessOrgs: selectedOrgs
            });
            
            // 模拟数据更新，实际项目中这里会根据查询条件从服务器获取数据
            // 这里只是简单地显示一个提示
            alert('查询条件已应用，数据已更新');
            
            // 模拟更新卡片数据（实际项目中会根据查询结果更新）
            updateMemberSalesComparisonCards();
            
            // 筛选详细数据列表
            filterMemberSalesComparisonTable(selectedOrgs, startDate, endDate);
        });
    }
    
    // 初始化重置按钮
    const resetBtn = document.querySelector('#member-sales-comparison .btn:not(.btn-primary)');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            // 重置日期
            document.querySelector('#member-sales-comparison input[type="date"]:nth-child(1)').value = '';
            document.querySelector('#member-sales-comparison input[type="date"]:nth-child(2)').value = '';
            
            // 重置业务机构选择
            const options = document.querySelectorAll('#member-sales-comparison .select-option');
            options.forEach(option => option.classList.remove('selected'));
            
            // 更新输入框显示
            const input = document.querySelector('#member-sales-comparison .multi-select-input');
            const placeholder = input.querySelector('.placeholder');
            const clearBtn = input.querySelector('.clear-btn');
            placeholder.textContent = '请选择';
            clearBtn.style.display = 'none';
            
            // 模拟重置数据
            alert('查询条件已重置');
            
            // 模拟更新卡片数据（实际项目中会显示默认数据）
            updateMemberSalesComparisonCards();
            
            // 重置详细数据列表
            filterMemberSalesComparisonTable([], '', '');
        });
    }
    
    // 初始化表格行点击事件
    const tableRows = document.querySelectorAll('#member-sales-comparison .data-table tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('click', () => {
            // 移除其他行的选中状态
            tableRows.forEach(r => r.classList.remove('selected'));
            // 添加当前行的选中状态
            row.classList.add('selected');
            // 更新卡片数据
            updateCardsFromSelectedRow(row);
        });
    });
    
    // 绑定导出按钮点击事件
    const exportBtn = document.querySelector('#member-sales-comparison #export-btn');
    if (exportBtn) {
        exportBtn.onclick = function(e) {
            e.preventDefault();
            const dropdown = document.querySelector('#member-sales-comparison #export-dropdown');
            if (dropdown) {
                dropdown.classList.toggle('show');
            }
        };
    }
    
    // 绑定导出下拉菜单事件
    const exportDataBtn = document.querySelector('#member-sales-comparison #export-data');
    if (exportDataBtn) {
        exportDataBtn.onclick = function(e) {
            e.preventDefault();
            // 模拟导出数据操作
            alert('导出数据成功！');
            // 关闭下拉菜单
            const dropdown = document.querySelector('#member-sales-comparison #export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }
    
    const viewExportRecordsBtn = document.querySelector('#member-sales-comparison #view-export-records');
    if (viewExportRecordsBtn) {
        viewExportRecordsBtn.onclick = function(e) {
            e.preventDefault();
            // 模拟查看导出记录操作
            alert('暂无导出记录');
            // 关闭下拉菜单
            const dropdown = document.querySelector('#member-sales-comparison #export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }
    
    const exportFieldSettingsBtn = document.querySelector('#member-sales-comparison #export-field-settings');
    if (exportFieldSettingsBtn) {
        exportFieldSettingsBtn.onclick = function(e) {
            e.preventDefault();
            const modal = document.getElementById('export-modal');
            if (modal) {
                modal.style.display = 'flex';
            }
            // 关闭下拉菜单
            const dropdown = document.querySelector('#member-sales-comparison #export-dropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        };
    }
}

// 根据选中的表格行更新卡片数据
function updateCardsFromSelectedRow(row) {
    // 获取表格单元格数据
    const cells = row.querySelectorAll('td');
    
    // 提取数据
    const businessOrg = cells[0].textContent.trim();
    const currentAmount = cells[1].textContent.trim();
    const monthOnMonthAmount = cells[2].textContent.trim();
    const yearOnYearAmount = cells[3].textContent.trim();
    const monthOnMonthGrowthAmount = cells[4].textContent.trim();
    const monthOnMonthGrowthRate = cells[5].textContent.trim();
    const currentCost = cells[6].textContent.trim();
    const monthOnMonthCost = cells[7].textContent.trim();
    const yearOnYearCost = cells[8].textContent.trim();
    const currentSalesCount = cells[9].textContent.trim();
    const monthOnMonthSalesCount = cells[10].textContent.trim();
    const yearOnYearSalesCount = cells[11].textContent.trim();
    const monthOnMonthCountGrowth = cells[12].textContent.trim();
    const monthOnMonthCountGrowthRate = cells[13].textContent.trim();
    const yearOnYearCountGrowth = cells[14].textContent.trim();
    const yearOnYearCountGrowthRate = cells[15].textContent.trim();
    const currentCustomerItems = cells[16].textContent.trim();
    const monthOnMonthCustomerItems = cells[17].textContent.trim();
    const yearOnYearCustomerItems = cells[18].textContent.trim();
    const monthOnMonthCustomerItemsGrowth = cells[19].textContent.trim();
    const monthOnMonthCustomerItemsGrowthRate = cells[20].textContent.trim();
    const yearOnYearCustomerItemsGrowth = cells[21].textContent.trim();
    const yearOnYearCustomerItemsGrowthRate = cells[22].textContent.trim();
    const currentCustomerPrice = cells[23].textContent.trim();
    const monthOnMonthCustomerPrice = cells[24].textContent.trim();
    const yearOnYearCustomerPrice = cells[25].textContent.trim();
    const monthOnMonthCustomerPriceGrowth = cells[26].textContent.trim();
    const monthOnMonthCustomerPriceGrowthRate = cells[27].textContent.trim();
    const yearOnYearCustomerPriceGrowth = cells[28].textContent.trim();
    const yearOnYearCustomerPriceGrowthRate = cells[29].textContent.trim();
    const currentCustomerFlow = cells[30].textContent.trim();
    const monthOnMonthCustomerFlow = cells[31].textContent.trim();
    const yearOnYearCustomerFlow = cells[32].textContent.trim();
    const monthOnMonthCustomerFlowGrowth = cells[33].textContent.trim();
    const monthOnMonthCustomerFlowGrowthRate = cells[34].textContent.trim();
    const yearOnYearCustomerFlowGrowth = cells[35].textContent.trim();
    const yearOnYearCustomerFlowGrowthRate = cells[36].textContent.trim();
    const currentGrossProfit = cells[37].textContent.trim();
    const monthOnMonthGrossProfit = cells[38].textContent.trim();
    const yearOnYearGrossProfit = cells[39].textContent.trim();
    const monthOnMonthGrossProfitGrowth = cells[40].textContent.trim();
    const monthOnMonthGrossProfitGrowthRate = cells[41].textContent.trim();
    const yearOnYearGrossProfitGrowth = cells[42].textContent.trim();
    const yearOnYearGrossProfitGrowthRate = cells[43].textContent.trim();
    const currentGrossProfitRate = cells[44].textContent.trim();
    const monthOnMonthGrossProfitRate = cells[45].textContent.trim();
    const yearOnYearGrossProfitRate = cells[46].textContent.trim();
    const monthOnMonthGrossProfitRateGrowth = cells[47].textContent.trim();
    const monthOnMonthGrossProfitRateGrowthRate = cells[48].textContent.trim();
    const yearOnYearGrossProfitRateGrowth = cells[49].textContent.trim();
    const yearOnYearGrossProfitRateGrowthRate = cells[50].textContent.trim();
    
    // 更新卡片数据
    
    // 销售金额卡片
    const salesAmountCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(1)');
    if (salesAmountCard) {
        salesAmountCard.querySelector('.metric-value').textContent = currentAmount;
        const comparisonItems = salesAmountCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthAmount;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearAmount;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearGrossProfitGrowthRate;
        }
    }
    
    // 成本卡片
    const costCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(2)');
    if (costCard) {
        costCard.querySelector('.metric-value').textContent = currentCost;
        const comparisonItems = costCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 2) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthCost;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearCost;
        }
    }
    
    // 销售次数卡片
    const salesCountCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(3)');
    if (salesCountCard) {
        salesCountCard.querySelector('.metric-value').textContent = currentSalesCount;
        const comparisonItems = salesCountCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthSalesCount;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearSalesCount;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthCountGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearCountGrowthRate;
        }
    }
    
    // 客品次卡片
    const customerItemsCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(4)');
    if (customerItemsCard) {
        customerItemsCard.querySelector('.metric-value').textContent = currentCustomerItems;
        const comparisonItems = customerItemsCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthCustomerItems;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearCustomerItems;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthCustomerItemsGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearCustomerItemsGrowthRate;
        }
    }
    
    // 客单价卡片
    const customerPriceCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(5)');
    if (customerPriceCard) {
        customerPriceCard.querySelector('.metric-value').textContent = currentCustomerPrice;
        const comparisonItems = customerPriceCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthCustomerPrice;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearCustomerPrice;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthCustomerPriceGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearCustomerPriceGrowthRate;
        }
    }
    
    // 客流量卡片
    const customerFlowCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(6)');
    if (customerFlowCard) {
        customerFlowCard.querySelector('.metric-value').textContent = currentCustomerFlow;
        const comparisonItems = customerFlowCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthCustomerFlow;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearCustomerFlow;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthCustomerFlowGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearCustomerFlowGrowthRate;
        }
    }
    
    // 毛利卡片
    const grossProfitCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(7)');
    if (grossProfitCard) {
        grossProfitCard.querySelector('.metric-value').textContent = currentGrossProfit;
        const comparisonItems = grossProfitCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthGrossProfit;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearGrossProfit;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthGrossProfitGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearGrossProfitGrowthRate;
        }
    }
    
    // 毛利率卡片
    const grossProfitRateCard = document.querySelector('#member-sales-comparison .cards-container .card:nth-child(8)');
    if (grossProfitRateCard) {
        grossProfitRateCard.querySelector('.metric-value').textContent = currentGrossProfitRate;
        const comparisonItems = grossProfitRateCard.querySelectorAll('.comparison-item');
        if (comparisonItems.length >= 4) {
            comparisonItems[0].querySelector('.comparison-value').textContent = monthOnMonthGrossProfitRate;
            comparisonItems[1].querySelector('.comparison-value').textContent = yearOnYearGrossProfitRate;
            comparisonItems[2].querySelector('.comparison-value').textContent = monthOnMonthGrossProfitRateGrowthRate;
            comparisonItems[3].querySelector('.comparison-value').textContent = yearOnYearGrossProfitRateGrowthRate;
        }
    }
    
    console.log('卡片数据已更新为选中行的数据');
}

// 更新会员销售同比环比报表卡片数据
function updateMemberSalesComparisonCards() {
    // 实际项目中，这里会根据查询条件从服务器获取数据并更新卡片
    // 这里只是简单地模拟数据更新
    console.log('更新会员销售同比环比报表卡片数据');
    
    // 可以在这里添加实际的数据更新逻辑
}

// 筛选会员销售同比环比报表详细数据列表
function filterMemberSalesComparisonTable(selectedOrgs, startDate, endDate) {
    // 获取表格行
    const rows = document.querySelectorAll('#member-sales-comparison .data-table tbody tr');
    
    // 遍历所有行
    rows.forEach(row => {
        // 获取业务机构单元格
        const orgCell = row.querySelector('td:first-child');
        const orgName = orgCell.textContent.trim();
        
        // 检查是否匹配筛选条件
        let match = true;
        
        // 业务机构筛选
        if (selectedOrgs.length > 0 && !selectedOrgs.includes(orgName)) {
            match = false;
        }
        
        // 日期筛选（实际项目中需要根据数据中的日期字段进行筛选）
        // 这里由于是模拟数据，暂不实现日期筛选
        
        // 显示或隐藏行
        if (match) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
    
    // 更新分页信息（实际项目中需要根据筛选结果更新分页）
    const visibleRows = document.querySelectorAll('#member-sales-comparison .data-table tbody tr:not([style*="display: none"]');
    const pageInfo = document.querySelector('#member-sales-comparison .page-info');
    if (pageInfo) {
        pageInfo.textContent = `共 ${visibleRows.length} 条记录`;
    }
    
    console.log('筛选详细数据列表，显示 ' + visibleRows.length + ' 条记录');
}

// 初始化提示弹框事件
function initAlertModalEvents() {
    const alertModal = document.getElementById('alert-modal');
    if (alertModal) {
        // 关闭按钮点击事件
        const closeBtn = document.getElementById('close-alert');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                alertModal.style.display = 'none';
            });
        }
        
        // 确定按钮点击事件
        const confirmBtn = document.getElementById('confirm-alert');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                alertModal.style.display = 'none';
            });
        }
        
        // 点击弹框外部关闭
        alertModal.addEventListener('click', (e) => {
            if (e.target === alertModal) {
                alertModal.style.display = 'none';
            }
        });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    initApp();
    initAlertModalEvents();
});