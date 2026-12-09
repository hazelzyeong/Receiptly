const STORAGE_KEY = "receiptly-budget-data";
const TUTORIAL_STORAGE_KEY = "receiptly-tutorial-completed-v2";
const BACKGROUND_DESIGNS = ["soft-blue", "sunset", "lavender", "mint"];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const REPEAT_FREQUENCIES = ["daily", "weekdays", "weekends"];

const profileButton = document.querySelector("#profile-button");
const profilePicture = document.querySelector("#profile-picture");
const profileInitial = document.querySelector("#profile-initial");
const sidebarProfilePicture = document.querySelector("#sidebar-profile-picture");
const sidebarAvatarInitial = document.querySelector("#sidebar-avatar-initial");
const profileDialog = document.querySelector("#profile-dialog");
const profileForm = document.querySelector("#profile-form");
const profileNameInput = document.querySelector("#profile-name");
const profilePictureInput = document.querySelector("#profile-picture-input");
const profileMessage = document.querySelector("#profile-message");
const removePictureButton = document.querySelector("#remove-picture");

const budgetForm = document.querySelector("#budget-form");
const budgetInput = document.querySelector("#budget-input");
const editBudgetButton = document.querySelector("#edit-budget");
const budgetLeft = document.querySelector("#budget-left");
const budgetTotal = document.querySelector("#budget-total");
const budgetFill = document.querySelector("#budget-fill");
const budgetProgress = budgetFill.parentElement;
const plannedSavings = document.querySelector("#planned-savings");
const plannedSavingsForm = document.querySelector("#planned-savings-form");
const plannedSavingsInput = document.querySelector("#planned-savings-input");
const editPlannedSavingsButton = document.querySelector("#edit-planned-savings");
const budgetChart = document.querySelector("#budget-chart");
const spentValue = document.querySelector("#spent-value");
const spentPercent = document.querySelector("#spent-percent");
const remainingValue = document.querySelector("#remaining-value");
const remainingPercent = document.querySelector("#remaining-percent");
const savingsValue = document.querySelector("#savings-value");
const savingsPercent = document.querySelector("#savings-percent");
const chartMessage = document.querySelector("#chart-message");

const dailyLimitForm = document.querySelector("#daily-limit-form");
const dailyLimitInput = document.querySelector("#daily-limit-input");
const editDailyLimitButton = document.querySelector("#edit-daily-limit");
const editDailyLimitOverviewButton = document.querySelector("#edit-daily-limit-overview");
const dailyLimitLabel = document.querySelector("#daily-limit-label");
const weeklyLimitForm = document.querySelector("#weekly-limit-form");
const weeklyLimitInput = document.querySelector("#weekly-limit-input");
const editWeeklyLimitButton = document.querySelector("#edit-weekly-limit");
const weeklyLimitLabel = document.querySelector("#weekly-limit-label");

const spendingForm = document.querySelector("#spending-form");
const itemInput = document.querySelector("#item-input");
const amountInput = document.querySelector("#amount-input");
const typeInput = document.querySelector("#type-input");
const dateInput = document.querySelector("#date-input");
const repeatInput = document.querySelector("#repeat-input");
const repeatLabel = document.querySelector("#repeat-label");
const transactionSubmitButton = spendingForm.querySelector(".add-button");
const transactionEditStatus = document.querySelector("#transaction-edit-status");
const cancelTransactionEditButton = document.querySelector("#cancel-transaction-edit");
const recurringSection = document.querySelector("#recurring-section");
const recurringList = document.querySelector("#recurring-list");
const currentDate = document.querySelector("#current-date");
const backgroundSelect = document.querySelector("#background-select");
const spendingList = document.querySelector("#spending-list");

const profileNameDisplay = document.querySelector("#profile-name-display");

let data = loadData();
let editingTransactionIndex = null;
let activeWarnings = new Set();
const warningDialog = document.querySelector("#warning-dialog");
const warningSidebarButton = document.querySelector("#warning-sidebar-button");
const warningSidebarSummary = document.querySelector("#warning-sidebar-summary");
const warningPopupMessage = document.querySelector("#warning-popup-message");
const tutorialDialog = document.querySelector("#tutorial-dialog");
const tutorialStepCount = document.querySelector("#tutorial-step-count");
const tutorialTitle = document.querySelector("#tutorial-title");
const tutorialInstructions = document.querySelector("#tutorial-instructions");
const openTutorialButton = document.querySelector("#open-tutorial");
const tutorialBackButton = document.querySelector("#tutorial-back");
const tutorialNextButton = document.querySelector("#tutorial-next");

const tutorialSteps = [
  {
    title: "Set your monthly budget",
    page: "overview",
    target: "#edit-budget",
    instructions: "Press the highlighted Edit budget button. Enter how much you can spend this month, then save it."
  },
  {
    title: "Add something you bought",
    page: "transactions",
    target: "#add-transaction-secondary",
    instructions: "Press the highlighted Add Transaction button, then fill in the item, amount, type, and date. Press + to add it."
  },
  {
    title: "Set daily and weekly spending limits",
    page: "overview",
    target: "#edit-weekly-limit",
    additionalTargets: ["#edit-daily-limit-overview"],
    dialogPlacement: "center",
    instructions: "Use the highlighted buttons to set daily and weekly spending limits. receiptly suggests a weekly amount based on your budget, savings, and spending."
  },
  {
    title: "Choose a repeat schedule",
    page: "transactions",
    target: "#repeat-input",
    instructions: "When adding a transaction, choose how often it should repeat. Leave this as Does not repeat for a one-time purchase."
  },
  {
    title: "Review repeating payments",
    page: "recurring",
    target: "#recurring-nav-link",
    dialogPlacement: "center",
    instructions: "Repeats you set from Transactions appear here. You can press Stop beside one to prevent future entries."
  },
  {
    title: "Save something to your wishlist",
    page: "wishlist",
    target: "#wishlist-add-button",
    instructions: "Enter an item and optional cost in the form, then press Add to wishlist to save it for later."
  },
  {
    title: "Edit your profile (optional)",
    page: "settings",
    target: "#edit-profile",
    instructions: "Press the highlighted Edit profile button if you want to change the name or picture shown in receiptly."
  }
];
let currentTutorialStep = 0;
let currentTutorialTargets = [];
let currentTutorialPlacement = null;

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return {
      budget: 0,
      plannedSavings: 0,
      dailyLimit: 0,
      weeklyLimit: 0,
      background: "soft-blue",
      spending: [],
      recurringItems: [],
      wishlist: [],
      savingsGoal: { target: 0 },
      totalSavings: 0,
      savingsInitialized: false,
      monthlyBudgets: {},
      monthlyTransfers: {},
      profile: { name: "You", picture: "", nameCustomized: false }
    };
  }

  try {
    const parsed = JSON.parse(saved);
    const savedGoalTarget = Number(parsed.savingsGoal?.target ?? parsed.weeklyGoal?.target);
    const savedTotal = Number(parsed.totalSavings);
    const previousWeeklySavings = Number(parsed.weeklyGoal?.saved);
    const monthlyBudgets = {};
    const monthlyTransfers = {};
    if (parsed.monthlyBudgets && typeof parsed.monthlyBudgets === "object") {
      Object.entries(parsed.monthlyBudgets).forEach(([month, amount]) => {
        const value = Number(amount);
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month) && Number.isFinite(value) && value >= 0) {
          monthlyBudgets[month] = value;
        }
      });
    }
    if (parsed.monthlyTransfers && typeof parsed.monthlyTransfers === "object") {
      Object.entries(parsed.monthlyTransfers).forEach(([month, amount]) => {
        const value = Number(amount);
        if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month) && Number.isFinite(value) && value > 0) {
          monthlyTransfers[month] = value;
        }
      });
    }
    return {
      budget: Number(parsed.budget) || 0,
      plannedSavings: Math.max(0, Number(parsed.plannedSavings) || 0),
      dailyLimit: Number(parsed.dailyLimit) || 0,
      weeklyLimit: Number(parsed.weeklyLimit) || 0,
      background: BACKGROUND_DESIGNS.includes(parsed.background) ? parsed.background : "soft-blue",
      spending: Array.isArray(parsed.spending) ? parsed.spending : [],
      recurringItems: Array.isArray(parsed.recurringItems)
        ? parsed.recurringItems
          .filter((item) => {
            const hasWeeklyDay = Number.isInteger(item?.dayOfWeek)
              && item.dayOfWeek >= 0
              && item.dayOfWeek < WEEKDAY_NAMES.length;
            return item
              && typeof item.name === "string"
              && item.name.trim()
              && Number.isFinite(Number(item.amount))
              && Number(item.amount) > 0
              && (item.type === "Want" || item.type === "Need")
              && (REPEAT_FREQUENCIES.includes(item.frequency) || hasWeeklyDay)
              && isValidDateInputValue(item.lastAddedDate);
          })
          .map((item) => ({
            name: item.name,
            amount: Number(item.amount),
            type: item.type,
            frequency: REPEAT_FREQUENCIES.includes(item.frequency) ? item.frequency : "weekly",
            ...(Number.isInteger(item.dayOfWeek) ? { dayOfWeek: item.dayOfWeek } : {}),
            lastAddedDate: item.lastAddedDate
          }))
        : [],
      wishlist: Array.isArray(parsed.wishlist)
        ? parsed.wishlist.filter((item) =>
          item
          && typeof item.name === "string"
          && item.name.trim()
          && Number.isFinite(Number(item.amount))
          && Number(item.amount) >= 0)
        : [],
      savingsGoal: {
        target: Number.isFinite(savedGoalTarget) && savedGoalTarget > 0 ? savedGoalTarget : 0
      },
      totalSavings: Math.max(
        Number.isFinite(savedTotal) && savedTotal > 0 ? savedTotal : 0,
        Number.isFinite(previousWeeklySavings) && previousWeeklySavings > 0 ? previousWeeklySavings : 0
      ),
      savingsInitialized: typeof parsed.savingsInitialized === "boolean"
        ? parsed.savingsInitialized
        : (Number.isFinite(savedTotal) && savedTotal > 0)
          || (Number.isFinite(previousWeeklySavings) && previousWeeklySavings > 0),
      monthlyBudgets,
      monthlyTransfers,
      profile: {
        name: typeof parsed.profile?.name === "string" && parsed.profile.name.trim()
          && (parsed.profile.name !== "Alex" || parsed.profile.nameCustomized === true)
          ? parsed.profile.name
          : "You",
        picture: typeof parsed.profile?.picture === "string" ? parsed.profile.picture : "",
        nameCustomized: parsed.profile?.nameCustomized === true
      }
    };
  } catch (error) {
    return {
      budget: 0,
      plannedSavings: 0,
      dailyLimit: 0,
      weeklyLimit: 0,
      background: "soft-blue",
      spending: [],
      recurringItems: [],
      wishlist: [],
      savingsGoal: { target: 0 },
      totalSavings: 0,
      savingsInitialized: false,
      monthlyBudgets: {},
      monthlyTransfers: {},
      profile: { name: "You", picture: "", nameCustomized: false }
    };
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function money(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function clampPercent(value) {
  return Math.max(0, Math.min(100, value));
}

function formatChartPercent(value) {
  if (value > 0 && value < 0.01) {
    return "<0.01%";
  }

  if (value > 0 && value < 1) {
    return `${value.toFixed(2)}%`;
  }

  return `${Math.round(value)}%`;
}

function todayAsDateInputValue() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function isValidDateInputValue(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function dateInputValueFromDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysToDateInputValue(value, days) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return dateInputValueFromDate(date);
}

function daysUntilNextRepeat(item, dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const dayOfWeek = new Date(year, month - 1, day).getDay();

  if (item.frequency === "daily") {
    return 1;
  }
  if (item.frequency === "weekdays") {
    return dayOfWeek === 5 ? 3 : dayOfWeek === 6 ? 2 : 1;
  }
  if (item.frequency === "weekends") {
    return dayOfWeek === 6 ? 1 : dayOfWeek === 0 ? 6 : 6 - dayOfWeek;
  }

  return (item.dayOfWeek - dayOfWeek + 7) % 7 || 7;
}

function daysUntilUpcomingRepeat(item, dateValue) {
  if (item.frequency !== "weekly") {
    return daysUntilNextRepeat(item, dateValue);
  }

  const [year, month, day] = dateValue.split("-").map(Number);
  const dayOfWeek = new Date(year, month - 1, day).getDay();
  return (item.dayOfWeek - dayOfWeek + 7) % 7;
}

function repeatDescription(item) {
  if (item.frequency === "daily") {
    return "Every day";
  }
  if (item.frequency === "weekdays") {
    return "Every weekday";
  }
  if (item.frequency === "weekends") {
    return "Every weekend";
  }
  return `Every ${WEEKDAY_NAMES[item.dayOfWeek]}`;
}

function formatSpendingDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function spendingForCurrentMonth() {
  const currentMonth = todayAsDateInputValue().slice(0, 7);
  return spendingForMonth(currentMonth);
}

function spendingForMonth(month) {
  return data.spending.reduce((total, item) => {
    if (typeof item.date !== "string" || !item.date.startsWith(month)) {
      return total;
    }

    return total + Number(item.amount);
  }, 0);
}

function getWeekStart(dateValue = todayAsDateInputValue()) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - date.getDay());
  return dateInputValueFromDate(date);
}

function spendingBetween(startDate, endDate) {
  return data.spending.reduce((total, item) => {
    if (typeof item.date !== "string" || item.date < startDate || item.date > endDate) {
      return total;
    }

    return total + Number(item.amount);
  }, 0);
}

function render() {
  processRecurringItems();
  document.body.dataset.background = data.background;
  backgroundSelect.value = data.background;
  const monthlySpent = spendingForCurrentMonth();
  const reservedSavings = Math.min(data.plannedSavings, data.budget);
  const left = Math.max(0, data.budget - reservedSavings - monthlySpent);
  const budgetPercent = data.budget > 0
    ? clampPercent(((monthlySpent + reservedSavings) / data.budget) * 100)
    : 0;

  budgetLeft.textContent = `${money(left)} left`;
  budgetTotal.textContent = money(data.budget);
  plannedSavings.textContent = money(reservedSavings);
  editPlannedSavingsButton.textContent = reservedSavings > 0 ? "Edit amount" : "Set amount";
  budgetFill.style.width = `${budgetPercent}%`;
  budgetProgress.setAttribute("aria-valuenow", String(Math.round(budgetPercent)));
  budgetFill.style.background = monthlySpent + reservedSavings >= data.budget && data.budget > 0 ? "#d75a5a" : "var(--yellow)";
  renderBudgetChart(monthlySpent, reservedSavings, left);

  renderDailyLimit();
  renderSpending();
  renderRecurringItems();
  renderOverview(monthlySpent, left);
  renderWishlist();
  updateWarningPopup(monthlySpent);
  renderProfile();
  saveData();
}

function renderOverview(monthlySpent, left) {
  const today = todayAsDateInputValue();
  const weekStart = getWeekStart(today);
  const weekSpent = spendingBetween(weekStart, today);
  const todaySpent = spendingBetween(today, today);
  const daysLeftInMonth = new Date(
    Number(today.slice(0, 4)),
    Number(today.slice(5, 7)),
    0
  ).getDate() - Number(today.slice(8, 10)) + 1;
  const dailyAllowance = data.budget > 0 ? left / Math.max(1, daysLeftInMonth) : 0;
  const greetingName = data.profile.name.trim() || "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  document.querySelector("#greeting").textContent = `${greeting}, ${greetingName}!`;
  document.querySelector("#month-label").textContent = new Date().toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
  });
  document.querySelector("#monthly-spent").textContent = money(monthlySpent);
  document.querySelector("#daily-allowance").textContent = money(dailyAllowance);
  document.querySelector("#weekly-allowance").textContent = money(dailyAllowance * 7);
  document.querySelector("#today-spent").textContent = money(todaySpent);
  document.querySelector("#week-spent").textContent = money(weekSpent);
  renderWeeklyLimit(weekSpent, left, daysLeftInMonth);

  const progress = document.querySelector("#budget-fill").parentElement;
  const reservedSavings = Math.min(data.plannedSavings, data.budget);
  progress.setAttribute("aria-valuenow", String(Math.round(data.budget > 0 ? clampPercent(((monthlySpent + reservedSavings) / data.budget) * 100) : 0)));
  progress.setAttribute("aria-label", `Monthly budget spent and planned to save: ${money(monthlySpent + reservedSavings)} of ${money(data.budget)}. Available to spend: ${money(left)}.`);

  renderRecentTransactions();
  renderUpcomingPayments();
}

function renderWeeklyLimit(weekSpent, leftForMonth = 0, daysLeftInMonth = 1) {
  const isSet = data.weeklyLimit > 0;
  const overBy = (Math.round(weekSpent * 100) - Math.round(data.weeklyLimit * 100)) / 100;
  const suggestedWeeklyLimit = data.budget > 0
    ? Math.max(0, (leftForMonth / Math.max(1, daysLeftInMonth)) * 7)
    : 0;
  editWeeklyLimitButton.textContent = isSet ? "Edit limit" : "Set weekly limit";
  weeklyLimitInput.placeholder = suggestedWeeklyLimit > 0 ? suggestedWeeklyLimit.toFixed(2) : "50";

  let statusText = !isSet
    ? "No weekly limit set."
    : overBy > 0
      ? `Over limit by ${money(overBy)}`
      : `${money(data.weeklyLimit - weekSpent)} left of ${money(data.weeklyLimit)}`;

  if (data.budget === 0) {
    statusText += " Set a monthly budget to get a suggestion.";
  }

  weeklyLimitLabel.textContent = statusText;
}

function renderRecentTransactions() {
  const list = document.querySelector("#recent-transactions");
  list.replaceChildren();
  const recent = [...data.spending]
    .sort((first, second) => (second.date || "").localeCompare(first.date || ""))
    .slice(0, 5);

  if (recent.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-message";
    empty.textContent = "Your recent transactions will appear here.";
    list.append(empty);
    return;
  }

  recent.forEach((item) => {
    const row = document.createElement("li");
    row.className = "recent-transaction";
    const icon = document.createElement("span");
    icon.className = `recent-type-icon ${item.type === "Need" ? "need-icon" : "want-icon"}`;
    icon.textContent = item.type === "Need" ? "N" : "W";
    icon.setAttribute("aria-hidden", "true");
    const details = document.createElement("span");
    details.className = "recent-details";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const date = document.createElement("span");
    date.textContent = item.date ? formatSpendingDate(item.date) : "Date not set";
    const amount = document.createElement("strong");
    amount.className = "recent-amount";
    amount.textContent = `−${money(item.amount)}`;
    details.append(name, date);
    row.append(icon, details, amount);
    list.append(row);
  });
}

function renderUpcomingPayments() {
  const list = document.querySelector("#upcoming-payments");
  list.replaceChildren();
  const today = todayAsDateInputValue();
  const upcoming = [...data.recurringItems]
    .sort((first, second) => daysUntilUpcomingRepeat(first, today) - daysUntilUpcomingRepeat(second, today))
    .slice(0, 3);

  if (upcoming.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-message";
    empty.textContent = "No upcoming repeating payments. Add a repeat from Transactions.";
    list.append(empty);
    return;
  }

  upcoming.forEach((item) => {
    const row = document.createElement("li");
    row.className = "upcoming-payment";
    const day = document.createElement("span");
    day.className = "upcoming-day";
    day.textContent = item.frequency === "daily"
      ? "Daily"
      : item.frequency === "weekdays"
        ? "Weekdays"
        : item.frequency === "weekends"
          ? "Weekends"
          : WEEKDAY_NAMES[item.dayOfWeek].slice(0, 3);
    const name = document.createElement("strong");
    name.textContent = item.name;
    const amount = document.createElement("span");
    amount.textContent = money(item.amount);
    row.append(day, name, amount);
    list.append(row);
  });
}

function renderWishlist() {
  const list = document.querySelector("#wishlist-list");
  list.replaceChildren();
  if (data.wishlist.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-message";
    empty.textContent = "Your wishlist is empty. Add something you are saving up for.";
    list.append(empty);
    return;
  }

  data.wishlist.forEach((item, index) => {
    const row = document.createElement("li");
    row.className = "wishlist-item";
    const name = document.createElement("strong");
    name.textContent = item.name;
    const amount = document.createElement("span");
    amount.textContent = item.amount > 0 ? money(item.amount) : "Price not set";
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "text-button";
    removeButton.dataset.wishlistIndex = String(index);
    removeButton.setAttribute("aria-label", `Remove ${item.name} from wishlist`);
    removeButton.textContent = "Remove";
    row.append(name, amount, removeButton);
    list.append(row);
  });
}

const PAGE_TITLES = {
  overview: "Overview",
  transactions: "Transactions",
  wishlist: "Wishlist",
  recurring: "Recurring Payments",
  settings: "Settings"
};

function showPage(pageName) {
  if (!Object.hasOwn(PAGE_TITLES, pageName)) {
    return;
  }

  document.querySelectorAll(".page-view").forEach((page) => {
    const isActive = page.dataset.page === pageName;
    page.hidden = !isActive;
    page.classList.toggle("active", isActive);
  });
  document.querySelectorAll(".nav-link").forEach((link) => {
    const isActive = link.dataset.pageTarget === pageName;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  const pageTitle = document.querySelector("#page-title");
  pageTitle.textContent = PAGE_TITLES[pageName];
  pageTitle.hidden = pageName !== "overview";
}

document.querySelectorAll("[data-page-target]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.pageTarget));
});

document.querySelector("#sidebar-toggle").addEventListener("click", (event) => {
  const sidebar = document.querySelector("#app-sidebar");
  const collapsed = sidebar.classList.toggle("collapsed");
  event.currentTarget.setAttribute("aria-expanded", String(!collapsed));
  event.currentTarget.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
  event.currentTarget.textContent = collapsed ? "›" : "‹";
});

function openTransactionForm() {
  if (editingTransactionIndex !== null) {
    cancelTransactionEdit();
  }
  showPage("transactions");
  itemInput.focus();
}

document.querySelector("#add-transaction").addEventListener("click", openTransactionForm);
document.querySelector("#add-transaction-secondary").addEventListener("click", openTransactionForm);
document.querySelector("#edit-profile").addEventListener("click", () => profileButton.click());
document.querySelector("#settings-tutorial").addEventListener("click", () => openTutorialButton.click());

document.querySelector("#wishlist-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const nameInput = document.querySelector("#wishlist-item-input");
  const amountInput = document.querySelector("#wishlist-cost-input");
  const name = nameInput.value.trim();
  const amount = amountInput.value === "" ? 0 : Number(amountInput.value);
  if (!name || !Number.isFinite(amount) || amount < 0) {
    return;
  }

  data.wishlist.push({ name, amount });
  nameInput.value = "";
  amountInput.value = "";
  render();
  nameInput.focus();
});

document.querySelector("#wishlist-list").addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-wishlist-index]");
  if (!removeButton) {
    return;
  }

  const index = Number(removeButton.dataset.wishlistIndex);
  if (!Number.isInteger(index) || index < 0 || index >= data.wishlist.length) {
    return;
  }

  data.wishlist.splice(index, 1);
  render();
});

function processRecurringItems() {
  const today = todayAsDateInputValue();

  data.recurringItems.forEach((recurringItem) => {
    while (recurringItem.lastAddedDate < today) {
      const daysUntilRepeat = daysUntilNextRepeat(recurringItem, recurringItem.lastAddedDate);
      const nextDate = addDaysToDateInputValue(recurringItem.lastAddedDate, daysUntilRepeat);

      if (nextDate > today) {
        recurringItem.lastAddedDate = today;
        break;
      }

      data.spending.push({
        name: recurringItem.name,
        amount: recurringItem.amount,
        type: recurringItem.type,
        date: nextDate
      });
      recurringItem.lastAddedDate = nextDate;
    }
  });
}

backgroundSelect.addEventListener("change", () => {
  if (!BACKGROUND_DESIGNS.includes(backgroundSelect.value)) {
    return;
  }

  data.background = backgroundSelect.value;
  render();
});

function renderBudgetChart(spent, savings, left) {
  const hasBudget = data.budget > 0;
  const spentSlicePercent = hasBudget ? clampPercent((spent / data.budget) * 100) : 0;
  const savingsSlicePercent = hasBudget ? clampPercent((savings / data.budget) * 100) : 0;
  const remainingSlicePercent = hasBudget ? clampPercent((left / data.budget) * 100) : 0;
  const savingsEndPercent = clampPercent(spentSlicePercent + savingsSlicePercent);

  budgetChart.style.background = hasBudget
    ? `conic-gradient(var(--spent-red) 0% ${spentSlicePercent}%, var(--yellow) ${spentSlicePercent}% ${savingsEndPercent}%, var(--remaining-green) ${savingsEndPercent}% 100%)`
    : "var(--line)";
  budgetChart.setAttribute(
    "aria-label",
    hasBudget
      ? `Monthly budget breakdown: spent ${money(spent)}, ${formatChartPercent(spentSlicePercent)}; planned to save ${money(savings)}, ${formatChartPercent(savingsSlicePercent)}; remaining ${money(left)}, ${formatChartPercent(remainingSlicePercent)}.`
      : "Set a monthly budget to see the breakdown."
  );
  spentValue.textContent = money(spent);
  savingsValue.textContent = money(savings);
  remainingValue.textContent = money(left);
  spentPercent.textContent = hasBudget ? formatChartPercent(spentSlicePercent) : "—";
  savingsPercent.textContent = hasBudget ? formatChartPercent(savingsSlicePercent) : "—";
  remainingPercent.textContent = hasBudget ? formatChartPercent(remainingSlicePercent) : "—";
  chartMessage.textContent = hasBudget ? "" : "Set a monthly budget to see percentages.";
}

function renderDailyLimit() {
  const isSet = data.dailyLimit > 0;
  editDailyLimitButton.textContent = isSet ? "Edit daily limit" : "Set daily limit";
  editDailyLimitOverviewButton.textContent = isSet ? "Edit daily limit" : "Set daily limit";
  const suggestedDailyLimit = getRecommendedDailyLimit();
  dailyLimitInput.placeholder = suggestedDailyLimit > 0 ? suggestedDailyLimit.toFixed(2) : "0";
  dailyLimitLabel.textContent = isSet
    ? `Daily spending limit: ${money(data.dailyLimit)}`
    : "No daily spending limit set.";
}

function getRecommendedDailyLimit() {
  if (data.budget <= 0) {
    return 0;
  }

  const today = todayAsDateInputValue();
  const daysLeftInMonth = new Date(
    Number(today.slice(0, 4)),
    Number(today.slice(5, 7)),
    0
  ).getDate() - Number(today.slice(8, 10)) + 1;
  const reservedSavings = Math.min(data.plannedSavings, data.budget);
  const leftForMonth = Math.max(
    0,
    data.budget - reservedSavings - spendingForCurrentMonth()
  );
  return leftForMonth / Math.max(1, daysLeftInMonth);
}

function updateWarningPopup(monthlySpent) {
  const warnings = new Map();
  const dailyTotals = new Map();
  const weeklyTotals = new Map();

  data.spending.forEach((item) => {
    if (!item.date) {
      return;
    }

    dailyTotals.set(item.date, (dailyTotals.get(item.date) || 0) + Number(item.amount));
    const weekStart = getWeekStart(item.date);
    weeklyTotals.set(weekStart, (weeklyTotals.get(weekStart) || 0) + Number(item.amount));
  });

  if (data.dailyLimit > 0) {
    dailyTotals.forEach((total, date) => {
      const overBy = (Math.round(total * 100) - Math.round(data.dailyLimit * 100)) / 100;
      if (overBy > 0) {
        warnings.set(
          `daily:${date}`,
          {
            message: `${formatSpendingDate(date)} is over its daily limit by ${money(overBy)}.`,
            summary: `Daily limit exceeded ${new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })} by ${money(overBy)}.`
          }
        );
      }
    });
  }

  if (data.weeklyLimit > 0) {
    weeklyTotals.forEach((total, weekStart) => {
      const overBy = (Math.round(total * 100) - Math.round(data.weeklyLimit * 100)) / 100;
      if (overBy > 0) {
        warnings.set(`weekly:${weekStart}`, {
          message: `Spending for the week of ${formatSpendingDate(weekStart)} is over your weekly limit by ${money(overBy)}.`,
          summary: `Weekly limit exceeded by ${money(overBy)}.`
        });
      }
    });
  }

  if (data.budget > 0) {
    const reservedSavings = Math.min(data.plannedSavings, data.budget);
    const overBy = (
      Math.round((monthlySpent + reservedSavings) * 100)
      - Math.round(data.budget * 100)
    ) / 100;
    if (overBy > 0) {
      warnings.set("monthly-budget", {
        message: `Monthly spending plus your planned savings is ${money(overBy)} over your budget.`,
        summary: `Monthly budget and savings plan exceeded by ${money(overBy)}.`
      });
    }
  }

  const hasNewWarnings = [...warnings.keys()].some((key) => !activeWarnings.has(key));
  const tutorialNeedsCompletion = localStorage.getItem(TUTORIAL_STORAGE_KEY) !== "true";

  if (!tutorialNeedsCompletion || warnings.size === 0) {
    activeWarnings = new Set(warnings.keys());
  }

  if (warnings.size === 0) {
    warningSidebarButton.hidden = true;
    warningSidebarButton.setAttribute("aria-label", "Open active budget warnings");
    if (warningDialog.open) {
      warningDialog.close();
    }
    warningPopupMessage.replaceChildren();
    warningSidebarSummary.replaceChildren();
    return;
  }

  warningSidebarButton.hidden = false;
  warningPopupMessage.replaceChildren();
  warningSidebarSummary.replaceChildren();

  warnings.forEach((warning) => {
    const popupItem = document.createElement("li");
    popupItem.textContent = warning.message;
    warningPopupMessage.append(popupItem);

    const sidebarItem = document.createElement("span");
    sidebarItem.textContent = warning.summary;
    warningSidebarSummary.append(sidebarItem);
  });
  warningSidebarButton.setAttribute(
    "aria-label",
    `Open active budget warnings: ${[...warnings.values()].map((warning) => warning.summary).join("; ")}`
  );

  if (hasNewWarnings && !tutorialNeedsCompletion && !warningDialog.open) {
    warningDialog.showModal();
  }
}

function renderProfile() {
  const name = data.profile.name.trim() || "You";
  const initial = name.charAt(0).toUpperCase();
  profileButton.setAttribute("aria-label", "Edit your profile");
  profileNameDisplay.textContent = name;
  profileInitial.textContent = initial;
  document.querySelector("#sidebar-profile-name").textContent = name;
  sidebarAvatarInitial.textContent = initial;
  profilePicture.hidden = !data.profile.picture;
  sidebarProfilePicture.hidden = !data.profile.picture;
  sidebarAvatarInitial.hidden = Boolean(data.profile.picture);

  if (data.profile.picture) {
    profilePicture.src = data.profile.picture;
    sidebarProfilePicture.src = data.profile.picture;
  } else {
    profilePicture.removeAttribute("src");
    sidebarProfilePicture.removeAttribute("src");
  }
}

function readPicture(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("The selected picture could not be read."));
      }
    });
    reader.addEventListener("error", () => reject(new Error("The selected picture could not be read.")));
    reader.readAsDataURL(file);
  });
}

function renderSpending() {
  spendingList.replaceChildren();

  if (data.spending.length === 0) {
    const emptyRow = document.createElement("tr");
    emptyRow.className = "empty-row";
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 2;
    emptyCell.textContent = "No spending added yet.";
    emptyRow.append(emptyCell);
    spendingList.append(emptyRow);
    return;
  }

  const groups = new Map();
  data.spending.forEach((item, index) => {
    const date = typeof item.date === "string" ? item.date : "";
    if (!groups.has(date)) {
      groups.set(date, []);
    }
    groups.get(date).push({ item, index });
  });

  const sortedDates = [...groups.keys()].sort((first, second) => {
    if (!first) return 1;
    if (!second) return -1;
    return second.localeCompare(first);
  });

  sortedDates.forEach((date) => {
    const entries = groups.get(date);
    const dailyTotal = entries.reduce((total, entry) => total + Number(entry.item.amount), 0);
    const summaryRow = document.createElement("tr");
    summaryRow.className = "daily-summary";
    const summaryCell = document.createElement("th");
    summaryCell.scope = "row";
    summaryCell.colSpan = 2;
    const dateLabel = document.createElement("span");
    dateLabel.className = "spending-date";
    dateLabel.textContent = date ? formatSpendingDate(date) : "Date not set";
    const totalLabel = document.createElement("strong");
    totalLabel.textContent = `Daily total: ${money(dailyTotal)}`;
    const dailyWarning = document.createElement("span");
    dailyWarning.className = "daily-warning";
    dailyWarning.setAttribute("role", "status");
    const overDailyLimit = (Math.round(dailyTotal * 100) - Math.round(data.dailyLimit * 100)) / 100;
    if (date && data.dailyLimit > 0 && overDailyLimit > 0) {
      dailyWarning.textContent = `Warning: over the daily limit by ${money(overDailyLimit)}.`;
    }
    summaryCell.append(dateLabel, totalLabel, dailyWarning);
    summaryRow.append(summaryCell);
    spendingList.append(summaryRow);

    entries.forEach(({ item, index }) => {
      const row = document.createElement("tr");
      row.className = "spending-entry";

      const itemCell = document.createElement("td");
      const itemContent = document.createElement("div");
      itemContent.className = "spending-row-content";
      const itemDetails = document.createElement("div");
      itemDetails.className = "spending-details";
      const itemName = document.createElement("span");
      itemName.className = "spending-name";
      itemName.textContent = item.name;
      const itemCost = document.createElement("span");
      itemCost.className = "spending-cost";
      itemCost.textContent = money(item.amount);
      itemDetails.append(itemName, itemCost);
      const actions = document.createElement("div");
      actions.className = "spending-actions";
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "text-button edit-entry";
      editButton.dataset.entryIndex = String(index);
      editButton.setAttribute("aria-label", `Edit ${item.name}`);
      editButton.textContent = "Edit";
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-entry";
      deleteButton.dataset.entryIndex = String(index);
      deleteButton.setAttribute("aria-label", `Delete ${item.name}`);
      deleteButton.textContent = "×";
      actions.append(editButton, deleteButton);
      itemContent.append(itemDetails, actions);
      itemCell.append(itemContent);

      const typeCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = `type-badge ${item.type.toLowerCase()}`;
      badge.textContent = item.type;
      typeCell.append(badge);

      row.append(itemCell, typeCell);
      spendingList.append(row);
    });
  });
}

function renderRecurringItems() {
  recurringList.replaceChildren();
  recurringSection.hidden = data.recurringItems.length === 0;
  document.querySelector("#recurring-empty").hidden = data.recurringItems.length > 0;

  data.recurringItems.forEach((item, index) => {
    const row = document.createElement("li");
    const description = document.createElement("span");
    description.textContent = `${item.name} - ${money(item.amount)} - ${repeatDescription(item)}`;
    const stopButton = document.createElement("button");
    stopButton.type = "button";
    stopButton.className = "text-button stop-repeat-button";
    stopButton.dataset.recurringIndex = String(index);
    stopButton.setAttribute("aria-label", `Stop repeating ${item.name}`);
    stopButton.textContent = "Stop";
    row.append(description, stopButton);
    recurringList.append(row);
  });
}

function startTransactionEdit(index) {
  const item = data.spending[index];
  if (!item) {
    return;
  }

  editingTransactionIndex = index;
  showPage("transactions");
  itemInput.value = item.name;
  amountInput.value = String(item.amount);
  typeInput.value = item.type;
  dateInput.value = isValidDateInputValue(item.date) ? item.date : todayAsDateInputValue();
  repeatInput.value = "";
  repeatInput.disabled = true;
  repeatLabel.textContent = "Repeat (not changed)";
  transactionEditStatus.textContent = "Editing this transaction only. Future repeats will stay the same.";
  transactionEditStatus.hidden = false;
  cancelTransactionEditButton.hidden = false;
  transactionSubmitButton.textContent = "✓";
  transactionSubmitButton.setAttribute("aria-label", "Save transaction changes");
  itemInput.focus();
}

function cancelTransactionEdit() {
  editingTransactionIndex = null;
  spendingForm.reset();
  typeInput.value = "Want";
  repeatInput.value = "";
  repeatInput.disabled = false;
  repeatLabel.textContent = "Repeat";
  transactionEditStatus.textContent = "";
  transactionEditStatus.hidden = true;
  cancelTransactionEditButton.hidden = true;
  transactionSubmitButton.textContent = "+";
  transactionSubmitButton.setAttribute("aria-label", "Add transaction");
  dateInput.value = todayAsDateInputValue();
}

spendingList.addEventListener("click", (event) => {
  const editButton = event.target.closest(".edit-entry");
  if (editButton) {
    const index = Number(editButton.dataset.entryIndex);
    if (Number.isInteger(index) && index >= 0 && index < data.spending.length) {
      startTransactionEdit(index);
    }
    return;
  }

  const deleteButton = event.target.closest(".delete-entry");
  if (!deleteButton) {
    return;
  }

  const index = Number(deleteButton.dataset.entryIndex);
  if (!Number.isInteger(index) || index < 0 || index >= data.spending.length) {
    return;
  }

  if (editingTransactionIndex === index) {
    cancelTransactionEdit();
  } else if (editingTransactionIndex !== null && index < editingTransactionIndex) {
    editingTransactionIndex -= 1;
  }
  data.spending.splice(index, 1);
  render();
});

cancelTransactionEditButton.addEventListener("click", () => {
  cancelTransactionEdit();
  itemInput.focus();
});

recurringList.addEventListener("click", (event) => {
  const stopButton = event.target.closest(".stop-repeat-button");
  if (!stopButton) {
    return;
  }

  const index = Number(stopButton.dataset.recurringIndex);
  if (!Number.isInteger(index) || index < 0 || index >= data.recurringItems.length) {
    return;
  }

  data.recurringItems.splice(index, 1);
  render();
});

function showTutorialStep() {
  const step = tutorialSteps[currentTutorialStep];
  document.querySelectorAll(".tutorial-highlight").forEach((target) => {
    target.classList.remove("tutorial-highlight");
  });
  showPage(step.page);
  const targets = [step.target, ...(step.additionalTargets || [])].map((selector) => {
    const target = document.querySelector(selector);
    if (!target) {
      throw new Error(`Tutorial target not found: ${selector}`);
    }
    return target;
  });
  const target = targets[0];
  currentTutorialTargets = targets;
  currentTutorialPlacement = step.dialogPlacement || "target";

  tutorialStepCount.textContent = `Step ${currentTutorialStep + 1} of ${tutorialSteps.length}`;
  tutorialTitle.textContent = step.title;
  tutorialInstructions.textContent = step.instructions;
  tutorialBackButton.disabled = currentTutorialStep === 0;
  tutorialNextButton.textContent = currentTutorialStep === tutorialSteps.length - 1 ? "Finish" : "Next";
  targets.forEach((highlightedTarget) => {
    highlightedTarget.classList.add("tutorial-highlight");
  });
  target.scrollIntoView({ block: "center", behavior: "auto" });
  if (!tutorialDialog.open) {
    tutorialDialog.show();
  }
  requestAnimationFrame(() => positionTutorialDialog(targets, currentTutorialPlacement));
  tutorialNextButton.focus({ preventScroll: true });
}

function positionTutorialDialog(targets, placement) {
  const margin = 16;
  const gap = 12;
  const target = targets[0];
  const targetBounds = target.getBoundingClientRect();
  tutorialDialog.style.maxHeight = "";
  const dialogBounds = tutorialDialog.getBoundingClientRect();
  const centeredLeft = Math.max(margin, (window.innerWidth - dialogBounds.width) / 2);
  const left = placement === "center"
    ? centeredLeft
    : Math.max(margin, Math.min(targetBounds.left, window.innerWidth - dialogBounds.width - margin));
  let top;

  if (placement === "center") {
    const protectedCards = [...new Set(
      targets.map((highlightedTarget) => highlightedTarget.closest(".compact-stat")).filter(Boolean)
    )];
    const cardBounds = protectedCards.map((card) => card.getBoundingClientRect());
    const protectedTop = Math.min(...cardBounds.map((bounds) => bounds.top));
    const protectedBottom = Math.max(...cardBounds.map((bounds) => bounds.bottom));
    const centeredTop = (window.innerHeight - dialogBounds.height) / 2;
    const overlapsCards = cardBounds.length > 0
      && centeredTop < protectedBottom
      && centeredTop + dialogBounds.height > protectedTop;

    if (!overlapsCards) {
      top = centeredTop;
    } else {
      const availableAbove = Math.max(0, protectedTop - margin - gap);
      const availableBelow = Math.max(0, window.innerHeight - margin - gap - protectedBottom);
      if (availableBelow >= availableAbove) {
        tutorialDialog.style.maxHeight = `${availableBelow}px`;
        top = protectedBottom + gap + Math.max(0, (availableBelow - dialogBounds.height) / 2);
      } else {
        tutorialDialog.style.maxHeight = `${availableAbove}px`;
        top = margin + Math.max(0, (availableAbove - dialogBounds.height) / 2);
      }
    }
  } else {
    const fitsBelow = targetBounds.bottom + gap + dialogBounds.height <= window.innerHeight - margin;
    top = fitsBelow
      ? targetBounds.bottom + gap
      : Math.max(margin, targetBounds.top - dialogBounds.height - gap);
  }

  tutorialDialog.style.left = `${left}px`;
  tutorialDialog.style.top = `${top}px`;
}

function completeTutorial() {
  localStorage.setItem(TUTORIAL_STORAGE_KEY, "true");
  document.querySelectorAll(".tutorial-highlight").forEach((target) => {
    target.classList.remove("tutorial-highlight");
  });
  currentTutorialTargets = [];
  currentTutorialPlacement = null;
  tutorialDialog.close();
  updateWarningPopup(spendingForCurrentMonth());
}

function startTutorialIfNeeded() {
  if (localStorage.getItem(TUTORIAL_STORAGE_KEY) === "true") {
    return;
  }

  currentTutorialStep = 0;
  showTutorialStep();
}

openTutorialButton.addEventListener("click", () => {
  currentTutorialStep = 0;
  showTutorialStep();
});

function repositionTutorialDialog() {
  if (tutorialDialog.open && currentTutorialTargets.length > 0) {
    positionTutorialDialog(currentTutorialTargets, currentTutorialPlacement);
  }
}

window.addEventListener("resize", repositionTutorialDialog);
window.addEventListener("scroll", repositionTutorialDialog, true);

tutorialBackButton.addEventListener("click", () => {
  if (currentTutorialStep > 0) {
    currentTutorialStep -= 1;
    showTutorialStep();
  }
});

tutorialNextButton.addEventListener("click", () => {
  if (currentTutorialStep === tutorialSteps.length - 1) {
    completeTutorial();
    return;
  }

  currentTutorialStep += 1;
  showTutorialStep();
});

document.querySelector("#tutorial-skip").addEventListener("click", completeTutorial);
tutorialDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  completeTutorial();
});

document.querySelector("#close-warning-popup").addEventListener("click", () => {
  warningDialog.close();
});

warningSidebarButton.addEventListener("click", () => {
  if (activeWarnings.size > 0 && !warningDialog.open) {
    warningDialog.showModal();
  }
});

function openDailyLimitForm() {
  dailyLimitForm.hidden = false;
  if (data.dailyLimit > 0) {
    dailyLimitInput.value = data.dailyLimit;
  } else {
    const suggestedDailyLimit = getRecommendedDailyLimit();
    dailyLimitInput.value = suggestedDailyLimit > 0 ? suggestedDailyLimit.toFixed(2) : "";
  }
  dailyLimitInput.focus();
}

editDailyLimitOverviewButton.addEventListener("click", () => {
  if (dailyLimitForm.hidden) {
    openDailyLimitForm();
  } else {
    dailyLimitForm.hidden = true;
  }
});

editDailyLimitButton.addEventListener("click", () => {
  showPage("overview");
  openDailyLimitForm();
});

dailyLimitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const dailyLimit = Number(dailyLimitInput.value);

  if (!Number.isFinite(dailyLimit) || dailyLimit < 0) {
    return;
  }

  data.dailyLimit = dailyLimit;
  dailyLimitForm.hidden = true;
  render();
});

editWeeklyLimitButton.addEventListener("click", () => {
  weeklyLimitForm.hidden = !weeklyLimitForm.hidden;
  if (!weeklyLimitForm.hidden) {
    if (data.weeklyLimit > 0) {
      weeklyLimitInput.value = data.weeklyLimit;
    } else if (data.budget > 0) {
      const today = todayAsDateInputValue();
      const daysLeftInMonth = new Date(
        Number(today.slice(0, 4)),
        Number(today.slice(5, 7)),
        0
      ).getDate() - Number(today.slice(8, 10)) + 1;
      const reservedSavings = Math.min(data.plannedSavings, data.budget);
      const leftForMonth = Math.max(
        0,
        data.budget - reservedSavings - spendingForCurrentMonth()
      );
      weeklyLimitInput.value = ((leftForMonth / Math.max(1, daysLeftInMonth)) * 7).toFixed(2);
    } else {
      weeklyLimitInput.value = "";
    }
    weeklyLimitInput.focus();
  }
});

weeklyLimitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const weeklyLimit = Number(weeklyLimitInput.value);
  if (!Number.isFinite(weeklyLimit) || weeklyLimit < 0) {
    return;
  }

  data.weeklyLimit = weeklyLimit;
  weeklyLimitForm.hidden = true;
  render();
});

editBudgetButton.addEventListener("click", () => {
  budgetForm.hidden = !budgetForm.hidden;
  if (!budgetForm.hidden) {
    budgetInput.value = data.budget || "";
    budgetInput.focus();
  }
});

budgetForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const budget = Number(budgetInput.value);

  if (!Number.isFinite(budget) || budget < 0) {
    return;
  }

  data.budget = budget;
  data.plannedSavings = Math.min(data.plannedSavings, budget);
  budgetForm.hidden = true;
  render();
});

editPlannedSavingsButton.addEventListener("click", () => {
  plannedSavingsForm.hidden = !plannedSavingsForm.hidden;
  if (!plannedSavingsForm.hidden) {
    plannedSavingsInput.max = String(data.budget);
    plannedSavingsInput.value = data.plannedSavings || "";
    plannedSavingsInput.focus();
  }
});

plannedSavingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const savings = Number(plannedSavingsInput.value);

  if (!Number.isFinite(savings) || savings < 0) {
    return;
  }

  data.plannedSavings = Math.min(savings, data.budget);
  plannedSavingsForm.hidden = true;
  render();
});

spendingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = itemInput.value.trim();
  const amount = Number(amountInput.value);

  if (!name || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    return;
  }

  if (editingTransactionIndex !== null) {
    const existingItem = data.spending[editingTransactionIndex];
    if (!existingItem) {
      cancelTransactionEdit();
      return;
    }

    data.spending[editingTransactionIndex] = {
      ...existingItem,
      name,
      amount,
      type: typeInput.value,
      date: dateInput.value
    };
  } else {
    data.spending.push({
      name,
      amount,
      type: typeInput.value,
      date: dateInput.value
    });

    if (repeatInput.value !== "") {
      const frequency = REPEAT_FREQUENCIES.includes(repeatInput.value)
        ? repeatInput.value
        : "weekly";
      data.recurringItems.push({
        name,
        amount,
        type: typeInput.value,
        frequency,
        ...(frequency === "weekly" ? { dayOfWeek: Number(repeatInput.value) } : {}),
        lastAddedDate: dateInput.value
      });
    }
  }

  cancelTransactionEdit();
  itemInput.focus();
  render();
});

profileButton.addEventListener("click", () => {
  profileNameInput.value = data.profile.name;
  profilePictureInput.value = "";
  profileMessage.textContent = "";
  profileDialog.showModal();
  profileNameInput.focus();
});

document.querySelector("#close-profile").addEventListener("click", () => {
  profileDialog.close();
});

removePictureButton.addEventListener("click", () => {
  profilePictureInput.value = "";
  profilePictureInput.dataset.removeCurrent = "true";
  profileMessage.textContent = "The current picture will be removed when you save.";
});

profilePictureInput.addEventListener("change", () => {
  profilePictureInput.dataset.removeCurrent = "false";
  profileMessage.textContent = "";
});

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = profileNameInput.value.trim();
  const file = profilePictureInput.files[0];
  if (!name) {
    profileMessage.textContent = "Please enter a name.";
    return;
  }

  if (file && !file.type.startsWith("image/")) {
    profileMessage.textContent = "Please choose an image file.";
    return;
  }

  let picture = profilePictureInput.dataset.removeCurrent === "true"
    ? ""
    : data.profile.picture;

  if (file) {
    try {
      picture = await readPicture(file);
    } catch (error) {
      profileMessage.textContent = error.message;
      return;
    }
  }

  const previousProfile = data.profile;
  data.profile = { name, picture, nameCustomized: true };

  try {
    saveData();
  } catch (error) {
    data.profile = previousProfile;
    profileMessage.textContent = "Couldn't save your profile. Check that this browser has space available.";
    return;
  }

  renderProfile();
  profileDialog.close();
});

render();
dateInput.value = todayAsDateInputValue();
currentDate.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric"
});
startTutorialIfNeeded();
