const STORAGE_KEY = "receiptly-budget-data";
const TUTORIAL_STORAGE_KEY = "receiptly-tutorial-completed-v2";
const MAX_PROFILE_PICTURE_SIZE = 1024 * 1024;
const BACKGROUND_DESIGNS = ["soft-blue", "sunset", "lavender", "mint"];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const profileButton = document.querySelector("#profile-button");
const profilePicture = document.querySelector("#profile-picture");
const profileInitial = document.querySelector("#profile-initial");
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
const budgetChart = document.querySelector("#budget-chart");
const spentValue = document.querySelector("#spent-value");
const spentPercent = document.querySelector("#spent-percent");
const remainingValue = document.querySelector("#remaining-value");
const remainingPercent = document.querySelector("#remaining-percent");
const chartMessage = document.querySelector("#chart-message");

const dailyLimitForm = document.querySelector("#daily-limit-form");
const dailyLimitInput = document.querySelector("#daily-limit-input");
const editDailyLimitButton = document.querySelector("#edit-daily-limit");
const dailyLimitLabel = document.querySelector("#daily-limit-label");

const spendingForm = document.querySelector("#spending-form");
const itemInput = document.querySelector("#item-input");
const amountInput = document.querySelector("#amount-input");
const typeInput = document.querySelector("#type-input");
const dateInput = document.querySelector("#date-input");
const repeatInput = document.querySelector("#repeat-input");
const recurringSection = document.querySelector("#recurring-section");
const recurringList = document.querySelector("#recurring-list");
const currentDate = document.querySelector("#current-date");
const backgroundSelect = document.querySelector("#background-select");
const spendingList = document.querySelector("#spending-list");

const profileNameDisplay = document.querySelector("#profile-name-display");
const savedAmount = document.querySelector("#saved-amount");
const savedDescription = document.querySelector("#saved-description");
const savedFill = document.querySelector("#saved-fill");
const savedProgress = document.querySelector("#saved-progress");

let data = loadData();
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
    instructions: "Press Edit next to Monthly budget. Enter how much you can spend this month, then press Set monthly budget."
  },
  {
    title: "Add something you bought",
    instructions: "Fill in Item and Amount, choose Want or Need, and check the Date. Press the + button to add it to your spending list."
  },
  {
    title: "Check how much you've saved",
    instructions: "Saved so far updates automatically using your monthly budget and spending this month."
  },
  {
    title: "Edit your profile (optional)",
    instructions: "Press your profile picture in the sidebar to change your name or choose a profile picture."
  }
];
let currentTutorialStep = 0;

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return { budget: 0, dailyLimit: 0, background: "soft-blue", spending: [], recurringItems: [], profile: { name: "You", picture: "", nameCustomized: false } };
  }

  try {
    const parsed = JSON.parse(saved);
    return {
      budget: Number(parsed.budget) || 0,
      dailyLimit: Number(parsed.dailyLimit) || 0,
      background: BACKGROUND_DESIGNS.includes(parsed.background) ? parsed.background : "soft-blue",
      spending: Array.isArray(parsed.spending) ? parsed.spending : [],
      recurringItems: Array.isArray(parsed.recurringItems)
        ? parsed.recurringItems.filter((item) =>
          item
          && typeof item.name === "string"
          && item.name.trim()
          && Number.isFinite(Number(item.amount))
          && Number(item.amount) > 0
          && (item.type === "Want" || item.type === "Need")
          && Number.isInteger(item.dayOfWeek)
          && item.dayOfWeek >= 0
          && item.dayOfWeek < WEEKDAY_NAMES.length
          && isValidDateInputValue(item.lastAddedDate))
        : [],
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
    return { budget: 0, dailyLimit: 0, background: "soft-blue", spending: [], recurringItems: [], profile: { name: "You", picture: "", nameCustomized: false } };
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
  return data.spending.reduce((total, item) => {
    if (typeof item.date !== "string" || !item.date.startsWith(currentMonth)) {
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
  const left = Math.max(0, data.budget - monthlySpent);
  const budgetPercent = data.budget > 0 ? clampPercent((left / data.budget) * 100) : 0;

  budgetLeft.textContent = `${money(left)} left`;
  budgetTotal.textContent = `of ${money(data.budget)}`;
  budgetFill.style.width = `${budgetPercent}%`;
  budgetProgress.setAttribute("aria-valuenow", String(Math.round(budgetPercent)));
  budgetFill.style.background = left === 0 && data.budget > 0 ? "#d75a5a" : "var(--yellow)";
  renderBudgetChart(monthlySpent, left);

  renderDailyLimit();
  renderSpending();
  renderRecurringItems();
  renderSavings(left);
  updateWarningPopup(monthlySpent);
  renderProfile();
  saveData();
}

function processRecurringItems() {
  const today = todayAsDateInputValue();

  data.recurringItems.forEach((recurringItem) => {
    while (recurringItem.lastAddedDate < today) {
      const [year, month, day] = recurringItem.lastAddedDate.split("-").map(Number);
      const lastDate = new Date(year, month - 1, day);
      const daysUntilRepeat = (recurringItem.dayOfWeek - lastDate.getDay() + 7) % 7 || 7;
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

function renderBudgetChart(spent, left) {
  const hasBudget = data.budget > 0;
  const spentSlicePercent = hasBudget ? clampPercent((spent / data.budget) * 100) : 0;
  const remainingSlicePercent = hasBudget ? clampPercent((left / data.budget) * 100) : 0;

  budgetChart.style.background = hasBudget
    ? `conic-gradient(var(--spent-red) 0% ${spentSlicePercent}%, var(--remaining-green) ${spentSlicePercent}% 100%)`
    : "var(--line)";
  budgetChart.setAttribute(
    "aria-label",
    hasBudget
      ? `Monthly budget breakdown: spent ${money(spent)}, ${Math.round(spentSlicePercent)}%; remaining ${money(left)}, ${Math.round(remainingSlicePercent)}%.`
      : "Set a monthly budget to see the breakdown."
  );
  spentValue.textContent = money(spent);
  remainingValue.textContent = money(left);
  spentPercent.textContent = hasBudget ? `${Math.round(spentSlicePercent)}%` : "—";
  remainingPercent.textContent = hasBudget ? `${Math.round(remainingSlicePercent)}%` : "—";
  chartMessage.textContent = hasBudget ? "" : "Set a monthly budget to see percentages.";
}

function renderDailyLimit() {
  const isSet = data.dailyLimit > 0;
  editDailyLimitButton.textContent = isSet ? "Edit daily limit" : "Set daily limit";
  dailyLimitLabel.textContent = isSet
    ? `Daily spending limit: ${money(data.dailyLimit)}`
    : "No daily spending limit set.";
}

function updateWarningPopup(monthlySpent) {
  const warnings = new Map();
  const dailyTotals = new Map();

  data.spending.forEach((item) => {
    if (!item.date) {
      return;
    }

    dailyTotals.set(item.date, (dailyTotals.get(item.date) || 0) + Number(item.amount));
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

  if (data.budget > 0) {
    const overBy = (Math.round(monthlySpent * 100) - Math.round(data.budget * 100)) / 100;
    if (overBy > 0) {
      warnings.set("monthly-budget", {
        message: `Monthly spending is ${money(overBy)} over your budget.`,
        summary: `Monthly budget exceeded by ${money(overBy)}.`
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
  profileButton.setAttribute("aria-label", "Edit your profile");
  profileNameDisplay.textContent = name;
  profileInitial.textContent = name.charAt(0).toUpperCase();
  profilePicture.hidden = !data.profile.picture;

  if (data.profile.picture) {
    profilePicture.src = data.profile.picture;
  } else {
    profilePicture.removeAttribute("src");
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
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-entry";
      deleteButton.dataset.entryIndex = String(index);
      deleteButton.setAttribute("aria-label", `Delete ${item.name}`);
      deleteButton.textContent = "×";
      itemContent.append(itemDetails, deleteButton);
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

  data.recurringItems.forEach((item, index) => {
    const row = document.createElement("li");
    const description = document.createElement("span");
    description.textContent = `${item.name} - ${money(item.amount)} - Every ${WEEKDAY_NAMES[item.dayOfWeek]}`;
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

spendingList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-entry");
  if (!deleteButton) {
    return;
  }

  const index = Number(deleteButton.dataset.entryIndex);
  if (!Number.isInteger(index) || index < 0 || index >= data.spending.length) {
    return;
  }

  data.spending.splice(index, 1);
  render();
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

function renderSavings(amount) {
  const savedPercent = data.budget > 0 ? clampPercent((amount / data.budget) * 100) : 0;
  savedAmount.textContent = money(amount);
  savedDescription.textContent = data.budget > 0
    ? "Based on this month's budget and spending."
    : "Set a monthly budget to track savings.";
  savedFill.style.width = `${savedPercent}%`;
  savedProgress.setAttribute("aria-valuenow", String(Math.round(savedPercent)));
}

function showTutorialStep() {
  const step = tutorialSteps[currentTutorialStep];
  tutorialStepCount.textContent = `Step ${currentTutorialStep + 1} of ${tutorialSteps.length}`;
  tutorialTitle.textContent = step.title;
  tutorialInstructions.textContent = step.instructions;
  tutorialBackButton.disabled = currentTutorialStep === 0;
  tutorialNextButton.textContent = currentTutorialStep === tutorialSteps.length - 1 ? "Finish" : "Next";
}

function completeTutorial() {
  localStorage.setItem(TUTORIAL_STORAGE_KEY, "true");
  tutorialDialog.close();
  updateWarningPopup(spendingForCurrentMonth());
}

function startTutorialIfNeeded() {
  if (localStorage.getItem(TUTORIAL_STORAGE_KEY) === "true") {
    return;
  }

  currentTutorialStep = 0;
  showTutorialStep();
  tutorialDialog.showModal();
}

openTutorialButton.addEventListener("click", () => {
  currentTutorialStep = 0;
  showTutorialStep();
  tutorialDialog.showModal();
});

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

editDailyLimitButton.addEventListener("click", () => {
  dailyLimitForm.hidden = !dailyLimitForm.hidden;
  if (!dailyLimitForm.hidden) {
    dailyLimitInput.value = data.dailyLimit || "";
    dailyLimitInput.focus();
  }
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
  budgetForm.hidden = true;
  render();
});

spendingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = itemInput.value.trim();
  const amount = Number(amountInput.value);

  if (!name || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    return;
  }

  data.spending.push({
    name,
    amount,
    type: typeInput.value,
    date: dateInput.value
  });

  if (repeatInput.value !== "") {
    data.recurringItems.push({
      name,
      amount,
      type: typeInput.value,
      dayOfWeek: Number(repeatInput.value),
      lastAddedDate: dateInput.value
    });
  }

  spendingForm.reset();
  typeInput.value = "Want";
  repeatInput.value = "";
  dateInput.value = todayAsDateInputValue();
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

  if (file && file.size > MAX_PROFILE_PICTURE_SIZE) {
    profileMessage.textContent = "That image is too large. Choose one smaller than 1 MB.";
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
