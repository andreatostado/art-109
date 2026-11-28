const feedButton = document.querySelector("#feed-button");
const foodCount = document.querySelector("#food-count");
const supplyCount = document.querySelector("#supply-count");
const creditCount = document.querySelector("#credit-count");
const shopCreditCount = document.querySelector("#shop-credit-count");
const careMessage = document.querySelector("#care-message");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const progressPercent = document.querySelector("#progress-percent");
const gameStatus = document.querySelector("#game-status");
const shopWindow = document.querySelector("#shop-window");
const shopMessage = document.querySelector("#shop-message");
const objectiveWindow = document.querySelector("#objective-window");
const objectiveMessage = document.querySelector("#objective-message");

const state = {
  food: 2,
  credits: 10,
  progress: 0
};

function announce(message) {
  gameStatus.textContent = message;
}

function render() {
  foodCount.textContent = state.food;
  supplyCount.textContent = state.food;
  creditCount.textContent = state.credits;
  shopCreditCount.textContent = state.credits;
  progressFill.style.width = `${state.progress}%`;
  progressTrack.setAttribute("aria-valuenow", state.progress);
  progressPercent.textContent = `${state.progress}%`;
}

feedButton.addEventListener("click", () => {
  if (state.food === 0) {
    careMessage.textContent = "You're out of food. Open the shop to get more.";
    announce("No food left. Open the shop to buy more.");
    shopWindow.hidden = false;
    return;
  }

  state.food -= 1;
  state.progress = Math.min(state.progress + 20, 100);
  careMessage.textContent = state.progress === 100
    ? "Your pet is full and happy. Great job!"
    : "Yum! Your pet enjoyed that.";
  render();
  announce(state.progress === 100
    ? "Care goal complete. Your pet is full and happy."
    : `Pet fed. Care progress is ${state.progress} percent.`);
});

document.querySelector("#shop-button").addEventListener("click", () => {
  shopWindow.hidden = false;
  shopMessage.textContent = "A little food goes a long way.";
  document.querySelector("#buy-button").focus();
});

document.querySelector("#buy-button").addEventListener("click", () => {
  if (state.credits < 5) {
    shopMessage.textContent = "Not enough credits for a food pack.";
    announce("Not enough credits to buy food.");
    return;
  }

  state.credits -= 5;
  state.food += 3;
  render();
  shopMessage.textContent = "Food pack added to your computer!";
  announce("Food pack purchased. Three servings added.");
});

function closeObjective() {
  objectiveWindow.hidden = true;
  document.querySelector("#objective-shortcut").focus();
}

document.querySelector("#objective-ok").addEventListener("click", closeObjective);
document.querySelector("#objective-close").addEventListener("click", closeObjective);
document.querySelector("#objective-shortcut").addEventListener("click", () => {
  objectiveMessage.textContent = state.progress === 100
    ? "Care goal complete! Your pet is full and happy."
    : "Feed your pet! Visit the shop if you run out of food.";
  objectiveWindow.hidden = false;
  document.querySelector("#objective-ok").focus();
});

document.querySelector("#shop-close").addEventListener("click", () => {
  shopWindow.hidden = true;
  document.querySelector("#shop-button").focus();
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    const windowElement = document.querySelector(`#${button.dataset.close}`);
    windowElement.hidden = true;
    announce(`${windowElement.querySelector("h1, h2").textContent} window closed.`);
  });
});

render();
