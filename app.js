// ==========================================
// APP STATE
// ==========================================
let state = {
  budget: 10000.00,
  expenses: [],
  theme: 'dark'
};

// Chart instances
let categoryChartInstance = null;
let trendChartInstance = null;

// Category colors matching CSS
const CATEGORY_COLORS = {
  'Comida': { bg: 'rgba(245, 158, 11, 0.75)', border: '#f59e0b' },
  'Transporte': { bg: 'rgba(59, 130, 246, 0.75)', border: '#3b82f6' },
  'Servicios': { bg: 'rgba(16, 185, 129, 0.75)', border: '#10b981' },
  'Entretenimiento': { bg: 'rgba(139, 92, 246, 0.75)', border: '#8b5cf6' },
  'Salud': { bg: 'rgba(239, 68, 68, 0.75)', border: '#ef4444' },
  'Compras': { bg: 'rgba(236, 72, 153, 0.75)', border: '#ec4899' },
  'Otros': { bg: 'rgba(107, 114, 128, 0.75)', border: '#6b7280' }
};

const CATEGORY_ICONS = {
  'Comida': 'fa-hamburger',
  'Transporte': 'fa-car',
  'Servicios': 'fa-lightbulb',
  'Entretenimiento': 'fa-film',
  'Salud': 'fa-user-md',
  'Compras': 'fa-shopping-bag',
  'Otros': 'fa-box'
};

// ==========================================
// SAMPLE DATA
// ==========================================
const SAMPLE_EXPENSES = [
  {
    id: 'sample-1',
    title: 'Supermercado Mensual',
    amount: 1850.50,
    category: 'Comida',
    date: getPastDateString(0),
    notes: 'Compra de despensa básica y víveres para el mes.'
  },
  {
    id: 'sample-2',
    title: 'Gasolina',
    amount: 450.00,
    category: 'Transporte',
    date: getPastDateString(1),
    notes: 'Tanque lleno.'
  },
  {
    id: 'sample-3',
    title: 'Suscripción Netflix & Spotify',
    amount: 329.00,
    category: 'Entretenimiento',
    date: getPastDateString(3),
    notes: 'Cargos recurrentes mensuales.'
  },
  {
    id: 'sample-4',
    title: 'Recibo de Internet Fibra',
    amount: 549.00,
    category: 'Servicios',
    date: getPastDateString(5),
    notes: 'Pago puntual Telmex.'
  },
  {
    id: 'sample-5',
    title: 'Consulta Dental de rutina',
    amount: 800.00,
    category: 'Salud',
    date: getPastDateString(8),
    notes: 'Limpieza dental semestral.'
  }
];

function getPastDateString(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

// ==========================================
// DOM ELEMENTS
// ==========================================
const budgetAmountEl = document.getElementById('budget-amount');
const editBudgetBtn = document.getElementById('edit-budget-btn');
const budgetFormEl = document.getElementById('budget-form');
const budgetInputEl = document.getElementById('budget-input');
const cancelBudgetBtn = document.getElementById('cancel-budget-btn');

const totalSpentEl = document.getElementById('total-spent');
const remainingBalanceEl = document.getElementById('remaining-balance');
const balanceCardEl = document.getElementById('balance-card-el');

const progressBarEl = document.getElementById('progress-bar');
const progressPercentageEl = document.getElementById('progress-percentage');

const expenseFormEl = document.getElementById('expense-form');
const editExpenseIdEl = document.getElementById('edit-expense-id');
const expenseTitleEl = document.getElementById('expense-title');
const expenseAmountEl = document.getElementById('expense-amount');
const expenseDateEl = document.getElementById('expense-date');
const expenseCategoryEl = document.getElementById('expense-category');
const expenseNotesEl = document.getElementById('expense-notes');
const submitExpenseBtn = document.getElementById('submit-expense-btn');
const submitBtnTextEl = document.getElementById('submit-btn-text');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

const searchInputEl = document.getElementById('search-input');
const filterCategoryEl = document.getElementById('filter-category');
const sortByEl = document.getElementById('sort-by');
const expensesListEl = document.getElementById('expenses-list');
const noExpensesEl = document.getElementById('no-expenses');
const expensesCountEl = document.getElementById('expenses-count');

const exportCsvBtn = document.getElementById('export-csv-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const notificationToastEl = document.getElementById('notification-toast');
const toastMessageEl = document.getElementById('toast-message');

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(message, isError = false) {
  toastMessageEl.textContent = message;
  
  if (isError) {
    notificationToastEl.classList.add('toast-error');
    notificationToastEl.querySelector('.toast-icon').className = 'fa-solid fa-circle-exclamation toast-icon';
  } else {
    notificationToastEl.classList.remove('toast-error');
    notificationToastEl.querySelector('.toast-icon').className = 'fa-solid fa-circle-check toast-icon';
  }

  notificationToastEl.classList.remove('hidden');
  
  // Clear any existing timeout
  if (window.toastTimeout) {
    clearTimeout(window.toastTimeout);
  }

  window.toastTimeout = setTimeout(() => {
    notificationToastEl.classList.add('hidden');
  }, 3000);
}

// ==========================================
// LOCAL STORAGE LOGIC
// ==========================================
function loadState() {
  const savedBudget = localStorage.getItem('gastoFlujo_budget');
  const savedExpenses = localStorage.getItem('gastoFlujo_expenses');
  const savedTheme = localStorage.getItem('gastoFlujo_theme');

  if (savedBudget !== null) {
    state.budget = parseFloat(savedBudget);
  } else {
    localStorage.setItem('gastoFlujo_budget', state.budget);
  }

  if (savedExpenses !== null) {
    state.expenses = JSON.parse(savedExpenses);
  } else {
    // Inject sample data for new user to make it look premium
    state.expenses = [...SAMPLE_EXPENSES];
    localStorage.setItem('gastoFlujo_expenses', JSON.stringify(state.expenses));
  }

  if (savedTheme !== null) {
    state.theme = savedTheme;
  }
}

function saveBudget(value) {
  state.budget = value;
  localStorage.setItem('gastoFlujo_budget', value);
}

function saveExpenses() {
  localStorage.setItem('gastoFlujo_expenses', JSON.stringify(state.expenses));
}

// ==========================================
// FORMATTERS
// ==========================================
function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(amount);
}

function formatDate(dateStr) {
  const options = { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' };
  return new Date(dateStr).toLocaleDateString('es-MX', options);
}

// ==========================================
// THEME SWITCHER
// ==========================================
function applyTheme() {
  if (state.theme === 'light') {
    document.body.classList.add('light-theme');
    themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
  } else {
    document.body.classList.remove('light-theme');
    themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
  }
  
  // Re-render charts to adjust text colors
  updateCharts();
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('gastoFlujo_theme', state.theme);
  applyTheme();
}

// ==========================================
// CALCULATIONS & METRICS UPDATE
// ==========================================
function updateSummaryMetrics() {
  // Update Budget Label
  budgetAmountEl.textContent = formatCurrency(state.budget);

  // Calculate Spent
  const totalSpent = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  totalSpentEl.textContent = formatCurrency(totalSpent);

  // Calculate Balance
  const remaining = state.budget - totalSpent;
  remainingBalanceEl.textContent = formatCurrency(remaining);

  // Progress Percentage
  let progressPercent = state.budget > 0 ? (totalSpent / state.budget) * 100 : 0;
  progressPercent = Math.min(100, Math.max(0, progressPercent)); // Clamp between 0 and 100
  progressPercentageEl.textContent = `${Math.round(progressPercent)}%`;
  
  // Update Progress Bar color & width
  progressBarEl.style.width = `${progressPercent}%`;

  // Visual classes for balance card and progress bar based on utilization
  balanceCardEl.className = 'summary-card balance-card';
  progressBarEl.className = 'progress-bar';

  if (progressPercent < 75) {
    balanceCardEl.classList.add('status-safe');
    progressBarEl.classList.add('bar-safe');
  } else if (progressPercent >= 75 && progressPercent < 100) {
    balanceCardEl.classList.add('status-warning');
    progressBarEl.classList.add('bar-warning');
  } else {
    balanceCardEl.classList.add('status-danger');
    progressBarEl.classList.add('bar-danger');
  }
}

// ==========================================
// BUDGET FORMS HANDLERS
// ==========================================
function toggleBudgetForm(show) {
  if (show) {
    budgetDisplay = budgetAmountEl.parentElement;
    budgetDisplay.classList.add('hidden');
    budgetFormEl.classList.remove('hidden');
    budgetInputEl.value = state.budget;
    budgetInputEl.focus();
  } else {
    budgetDisplay = budgetAmountEl.parentElement;
    budgetDisplay.classList.remove('hidden');
    budgetFormEl.classList.add('hidden');
  }
}

// ==========================================
// CHARTS RENDERING (Chart.js)
// ==========================================
function updateCharts() {
  const isLightTheme = document.body.classList.contains('light-theme');
  const fontColor = isLightTheme ? '#64748b' : '#94a3b8';
  const gridColor = isLightTheme ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)';

  // 1. DOUGHNUT CHART: Category Distribution
  const categoryTotals = {};
  
  // Initialize categories
  Object.keys(CATEGORY_COLORS).forEach(cat => {
    categoryTotals[cat] = 0;
  });

  // Calculate totals
  state.expenses.forEach(exp => {
    if (categoryTotals[exp.category] !== undefined) {
      categoryTotals[exp.category] += exp.amount;
    } else {
      categoryTotals[exp.category] = exp.amount;
    }
  });

  // Filter out categories with 0 sum, unless there are no expenses at all
  let activeCategories = Object.keys(categoryTotals).filter(cat => categoryTotals[cat] > 0);
  if (activeCategories.length === 0) {
    activeCategories = Object.keys(CATEGORY_COLORS);
  }

  const doughnutData = activeCategories.map(cat => categoryTotals[cat]);
  const doughnutBgs = activeCategories.map(cat => CATEGORY_COLORS[cat]?.bg || '#777');
  const doughnutBorders = activeCategories.map(cat => CATEGORY_COLORS[cat]?.border || '#777');

  if (categoryChartInstance) {
    categoryChartInstance.destroy();
  }

  const ctxCategory = document.getElementById('categoryChart').getContext('2d');
  categoryChartInstance = new Chart(ctxCategory, {
    type: 'doughnut',
    data: {
      labels: activeCategories,
      datasets: [{
        data: doughnutData,
        backgroundColor: doughnutBgs,
        borderColor: doughnutBorders,
        borderWidth: 1,
        hoverOffset: 12
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            font: { family: 'Outfit', size: 11 },
            color: fontColor
          }
        },
        tooltip: {
          titleFont: { family: 'Outfit', size: 13 },
          bodyFont: { family: 'Outfit', size: 12 },
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.parsed || 0;
              return ` ${label}: ${formatCurrency(value)}`;
            }
          }
        }
      },
      cutout: '65%'
    }
  });

  // 2. BAR CHART: Daily Expenses Trend (last 10 days with transactions or last 10 calendar days)
  // Let's gather the daily expenses of the last 10 unique days that have expenses
  const dailyTotals = {};
  state.expenses.forEach(exp => {
    dailyTotals[exp.date] = (dailyTotals[exp.date] || 0) + exp.amount;
  });

  // Sort dates
  const sortedDates = Object.keys(dailyTotals).sort();
  // Take last 10 dates
  const recentDates = sortedDates.slice(-10);
  const trendData = recentDates.map(d => dailyTotals[d]);
  const trendLabels = recentDates.map(d => {
    // Short date format e.g. "02 Jun"
    const parts = d.split('-');
    if (parts.length === 3) {
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      return `${parseInt(parts[2])} ${months[parseInt(parts[1]) - 1]}`;
    }
    return d;
  });

  if (trendChartInstance) {
    trendChartInstance.destroy();
  }

  const ctxTrend = document.getElementById('trendChart').getContext('2d');
  trendChartInstance = new Chart(ctxTrend, {
    type: 'bar',
    data: {
      labels: trendLabels.length > 0 ? trendLabels : ['Sin datos'],
      datasets: [{
        label: 'Gastos Diarios',
        data: trendData.length > 0 ? trendData : [0],
        backgroundColor: 'rgba(99, 102, 241, 0.4)',
        borderColor: '#6366f1',
        borderWidth: 2,
        borderRadius: 6,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          titleFont: { family: 'Outfit', size: 13 },
          bodyFont: { family: 'Outfit', size: 12 },
          callbacks: {
            label: function(context) {
              const value = context.parsed.y || 0;
              return ` Total: ${formatCurrency(value)}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { family: 'Outfit', size: 10 },
            color: fontColor
          }
        },
        y: {
          grid: { color: gridColor },
          ticks: {
            font: { family: 'Outfit', size: 10 },
            color: fontColor,
            callback: function(value) {
              return '$' + value;
            }
          }
        }
      }
    }
  });
}

// ==========================================
// RENDER EXPENSES LIST
// ==========================================
function renderExpenses() {
  const searchTerm = searchInputEl.value.toLowerCase().trim();
  const categoryFilter = filterCategoryEl.value;
  const sortOption = sortByEl.value;

  // Filter
  let filteredExpenses = state.expenses.filter(exp => {
    const matchesSearch = exp.title.toLowerCase().includes(searchTerm) || 
                          (exp.notes && exp.notes.toLowerCase().includes(searchTerm));
    const matchesCategory = categoryFilter === 'all' || exp.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Sort
  filteredExpenses.sort((a, b) => {
    switch (sortOption) {
      case 'date-asc':
        return new Date(a.date) - new Date(b.date);
      case 'amount-desc':
        return b.amount - a.amount;
      case 'amount-asc':
        return a.amount - b.amount;
      case 'date-desc':
      default:
        return new Date(b.date) - new Date(a.date);
    }
  });

  // Update total badge
  expensesCountEl.textContent = `${filteredExpenses.length} ${filteredExpenses.length === 1 ? 'gasto' : 'gastos'}`;

  // Reset HTML
  expensesListEl.innerHTML = '';

  if (filteredExpenses.length === 0) {
    noExpensesEl.classList.remove('hidden');
    expensesListEl.classList.add('hidden');
    return;
  }

  noExpensesEl.classList.add('hidden');
  expensesListEl.classList.remove('hidden');

  filteredExpenses.forEach(exp => {
    const expenseItem = document.createElement('div');
    expenseItem.className = 'expense-item';
    expenseItem.setAttribute('data-id', exp.id);

    const catClass = `cat-${exp.category.toLowerCase()}`;
    const iconClass = CATEGORY_ICONS[exp.category] || 'fa-receipt';

    expenseItem.innerHTML = `
      <div class="expense-item-left">
        <div class="expense-icon-box ${catClass}">
          <i class="fa-solid ${iconClass}"></i>
        </div>
        <div class="expense-details">
          <span class="expense-title-text" title="${exp.title}">${exp.title}</span>
          <div class="expense-meta-info">
            <span class="expense-category-badge">${exp.category}</span>
            <span>•</span>
            <span class="expense-date">${formatDate(exp.date)}</span>
          </div>
          ${exp.notes ? `<p class="expense-notes-preview" title="${exp.notes}">${exp.notes}</p>` : ''}
        </div>
      </div>
      <div class="expense-item-right">
        <span class="expense-amount-display">- ${formatCurrency(exp.amount)}</span>
        <div class="expense-actions">
          <button class="action-btn action-btn-edit" onclick="startEditExpense('${exp.id}')" title="Editar Gasto">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="action-btn action-btn-delete" onclick="deleteExpense('${exp.id}')" title="Eliminar Gasto">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;

    expensesListEl.appendChild(expenseItem);
  });
}

// ==========================================
// ADD & EDIT LOGIC
// ==========================================
expenseFormEl.addEventListener('submit', function(e) {
  e.preventDefault();

  const id = editExpenseIdEl.value;
  const title = expenseTitleEl.value.trim();
  const amount = parseFloat(expenseAmountEl.value);
  const date = expenseDateEl.value;
  const category = expenseCategoryEl.value;
  const notes = expenseNotesEl.value.trim();

  if (!title || isNaN(amount) || amount <= 0 || !date || !category) {
    showToast('Por favor completa todos los campos requeridos correctamente.', true);
    return;
  }

  if (id) {
    // Edit mode
    const index = state.expenses.findIndex(exp => exp.id === id);
    if (index !== -1) {
      state.expenses[index] = { ...state.expenses[index], title, amount, date, category, notes };
      showToast('Gasto actualizado correctamente.');
    }
  } else {
    // Add mode
    const newExpense = {
      id: 'exp-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      title,
      amount,
      date,
      category,
      notes
    };
    state.expenses.push(newExpense);
    showToast('Gasto agregado correctamente.');
  }

  saveExpenses();
  resetExpenseForm();
  updateSummaryMetrics();
  renderExpenses();
  updateCharts();
});

function startEditExpense(id) {
  const expense = state.expenses.find(exp => exp.id === id);
  if (!expense) return;

  editExpenseIdEl.value = expense.id;
  expenseTitleEl.value = expense.title;
  expenseAmountEl.value = expense.amount;
  expenseDateEl.value = expense.date;
  expenseCategoryEl.value = expense.category;
  expenseNotesEl.value = expense.notes || '';

  // Update button text and show cancel edit button
  submitBtnTextEl.textContent = 'Guardar Cambios';
  submitExpenseBtn.classList.remove('btn-primary');
  submitExpenseBtn.classList.add('btn-secondary');
  cancelEditBtn.classList.remove('hidden');

  // Scroll to form smoothly in mobile
  expenseFormEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelEdit() {
  resetExpenseForm();
}

function resetExpenseForm() {
  editExpenseIdEl.value = '';
  expenseFormEl.reset();
  
  // Restore current date by default
  setDefaultDate();

  // Reset buttons
  submitBtnTextEl.textContent = 'Agregar Gasto';
  submitExpenseBtn.classList.add('btn-primary');
  submitExpenseBtn.classList.remove('btn-secondary');
  cancelEditBtn.classList.add('hidden');
}

function deleteExpense(id) {
  // Confirm deletion beautifully
  if (confirm('¿Estás seguro de que deseas eliminar este gasto?')) {
    state.expenses = state.expenses.filter(exp => exp.id !== id);
    saveExpenses();
    
    // If deleted item was being edited, cancel edit
    if (editExpenseIdEl.value === id) {
      resetExpenseForm();
    }

    showToast('Gasto eliminado correctamente.');
    updateSummaryMetrics();
    renderExpenses();
    updateCharts();
  }
}

// Make globally accessible from template inline events
window.startEditExpense = startEditExpense;
window.deleteExpense = deleteExpense;

// Set default date picker to today in timezone local
function setDefaultDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  expenseDateEl.value = `${year}-${month}-${day}`;
}

// ==========================================
// EXPORT TO CSV
// ==========================================
function exportToCSV() {
  if (state.expenses.length === 0) {
    showToast('No hay gastos para exportar.', true);
    return;
  }

  // Define headers
  let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // \uFEFF for excel UTF-8 compatibility
  csvContent += "ID,Concepto,Monto (MXN),Categoría,Fecha,Notas\r\n";

  // Map elements
  state.expenses.forEach(exp => {
    // Sanitize quotes in csv fields
    const title = exp.title.replace(/"/g, '""');
    const notes = (exp.notes || '').replace(/"/g, '""');
    
    csvContent += `"${exp.id}","${title}",${exp.amount},"${exp.category}","${exp.date}","${notes}"\r\n`;
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `gastos_flujoflujo_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link); // Required for FF
  
  link.click();
  document.body.removeChild(link);
  showToast('Archivo CSV descargado.');
}

// ==========================================
// EVENT LISTENERS INITIALIZATION
// ==========================================
function initApp() {
  loadState();
  applyTheme();
  setDefaultDate();
  updateSummaryMetrics();
  renderExpenses();
  updateCharts();

  // Budget editing events
  editBudgetBtn.addEventListener('click', () => toggleBudgetForm(true));
  cancelBudgetBtn.addEventListener('click', () => toggleBudgetForm(false));
  
  budgetFormEl.addEventListener('submit', function(e) {
    e.preventDefault();
    const newBudget = parseFloat(budgetInputEl.value);
    
    if (isNaN(newBudget) || newBudget < 0) {
      showToast('Por favor ingresa un presupuesto válido.', true);
      return;
    }

    saveBudget(newBudget);
    updateSummaryMetrics();
    toggleBudgetForm(false);
    showToast('Presupuesto actualizado correctamente.');
  });

  // Filter events
  searchInputEl.addEventListener('input', renderExpenses);
  filterCategoryEl.addEventListener('change', renderExpenses);
  sortByEl.addEventListener('change', renderExpenses);

  // General controls
  cancelEditBtn.addEventListener('click', cancelEdit);
  exportCsvBtn.addEventListener('click', exportToCSV);
  themeToggleBtn.addEventListener('click', toggleTheme);

  // Resize charts on window resize
  window.addEventListener('resize', () => {
    if (categoryChartInstance) categoryChartInstance.resize();
    if (trendChartInstance) trendChartInstance.resize();
  });
}

// Start application
document.addEventListener('DOMContentLoaded', initApp);
