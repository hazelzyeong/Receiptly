const STORAGE_KEY = "receiptly-budget-data";
const MAX_PROFILE_PICTURE_SIZE = 1024 * 1024;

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

const spendingForm = document.querySelector("#spending-form");
const itemInput = document.querySelector("#item-input");
const amountInput = document.querySelector("#amount-input");
const typeInput = document.querySelector("#type-input");
const dateInput = document.querySelector("#date-input");
const currentDate = document.querySelector("#current-date");
const spendingList = document.querySelector("#spending-list");

const goalForm = document.querySelector("#goal-form");
const goalInput = document.querySelector("#goal-input");
const editGoalButton = document.querySelector("#edit-goal");
const goalSaved = document.querySelector("#goal-saved");
const goalStatus = document.querySelector("#goal-status");
const goalFill = document.querySelector("#goal-fill");
const goalProgress = goalFill.parentElement;
const goalCard = document.querySelector("#goal-card");

let data = loadData();

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return { budget: 0, goal: 0, spending: [], profile: { name: "Alex", picture: "" } };
  }

  try {
    const parsed = JSON.parse(saved);
    return {
      budget: Number(parsed.budget) || 0,
      goal: Number(parsed.goal) || 0,
      spending: Array.isArray(parsed.spending) ? parsed.spending : [],
      profile: {
        name: typeof parsed.profile?.name === "string" && parsed.profile.name.trim()
          ? parsed.profile.name
          : "Alex",
        picture: typeof parsed.profile?.picture === "string" ? parsed.profile.picture : ""
      }
    };
  } catch (error) {
    return { budget: 0, goal: 0, spending: [], profile: { name: "Alex", picture: "" } };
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

function formatSpendingDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function render() {
  const spent = data.spending.reduce((total, item) => total + Number(item.amount), 0);
  const left = Math.max(0, data.budget - spent);
  const budgetPercent = data.budget > 0 ? clampPercent((left / data.budget) * 100) : 0;

  budgetLeft.textContent = `${money(left)} left`;
  budgetTotal.textContent = `of ${money(data.budget)}`;
  budgetFill.style.width = `${budgetPercent}%`;
  budgetProgress.setAttribute("aria-valuenow", String(Math.round(budgetPercent)));
  budgetFill.style.background = left === 0 && data.budget > 0 ? "#d75a5a" : "var(--yellow)";
  renderBudgetChart(spent, left);

  renderSpending();
  renderGoal(left);
  renderProfile();
  saveData();
}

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
      ? `Budget breakdown: spent ${money(spent)}, ${Math.round(spentSlicePercent)}%; remaining ${money(left)}, ${Math.round(remainingSlicePercent)}%.`
      : "Set a budget to see the breakdown."
  );
  spentValue.textContent = money(spent);
  remainingValue.textContent = money(left);
  spentPercent.textContent = hasBudget ? `${Math.round(spentSlicePercent)}%` : "—";
  remainingPercent.textContent = hasBudget ? `${Math.round(remainingSlicePercent)}%` : "—";
  chartMessage.textContent = hasBudget ? "" : "Set a budget to see percentages.";
}

function renderProfile() {
  const name = data.profile.name.trim() || "Alex";
  profileButton.setAttribute("aria-label", `Edit profile for ${name}`);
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
    dateLabel.textContent = date ? formatSpendingDate(date) : "Date not set";
    const totalLabel = document.createElement("strong");
    totalLabel.textContent = `Daily total: ${money(dailyTotal)}`;
    summaryCell.append(dateLabel, totalLabel);
    summaryRow.append(summaryCell);
    spendingList.append(summaryRow);

    entries.forEach(({ item, index }) => {
      const row = document.createElement("tr");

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

function renderGoal(left) {
  if (data.goal <= 0) {
    goalSaved.textContent = `${money(left)} available`;
    goalStatus.textContent = "Set a goal to begin";
    goalFill.style.width = "0%";
    goalProgress.setAttribute("aria-valuenow", "0");
    goalCard.classList.remove("fulfilled");
    return;
  }

  const goalPercent = clampPercent((left / data.goal) * 100);
  const fulfilled = left >= data.goal;

  goalSaved.textContent = `${money(left)} saved`;
  goalStatus.textContent = fulfilled
    ? `Goal: ${money(data.goal)} · fulfilled!`
    : `Goal: ${money(data.goal)} · ${money(data.goal - left)} left to goal`;
  goalFill.style.width = `${goalPercent}%`;
  goalProgress.setAttribute("aria-valuenow", String(Math.round(goalPercent)));
  goalCard.classList.toggle("fulfilled", fulfilled);
}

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

  spendingForm.reset();
  typeInput.value = "Want";
  dateInput.value = todayAsDateInputValue();
  itemInput.focus();
  render();
});

editGoalButton.addEventListener("click", () => {
  goalForm.hidden = !goalForm.hidden;
  if (!goalForm.hidden) {
    goalInput.value = data.goal || "";
    goalInput.focus();
  }
});

goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const goal = Number(goalInput.value);

  if (!Number.isFinite(goal) || goal < 0) {
    return;
  }

  data.goal = goal;
  goalForm.hidden = true;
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
  data.profile = { name, picture };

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
