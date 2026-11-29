const dataSquareCount = document.querySelector("#data-square-count");
const dataSupplyCount = document.querySelector("#data-supply-count");
const creditCount = document.querySelector("#credit-count");
const shopCreditCount = document.querySelector("#shop-credit-count");
const careMessage = document.querySelector("#care-message");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const progressPercent = document.querySelector("#progress-percent");
const gameStatus = document.querySelector("#game-status");
const shopWindow = document.querySelector("#shop-window");
const shopMessage = document.querySelector("#shop-message");
const shopButton = document.querySelector("#shop-button");
const buyButton = document.querySelector("#buy-button");
const objectiveWindow = document.querySelector("#objective-window");
const objectiveMessage = document.querySelector("#objective-message");
const foodInstructions = document.querySelector("#food-instructions");
const foodItems = document.querySelectorAll(".food-item");
const petDisplay = document.querySelector(".pet-display");
const petImage = document.querySelector("#pet-image");
const speechBubble = document.querySelector("#subject-speech");
const resetButton = document.querySelector("#reset-button");
const gamePage = document.querySelector("#game-page");
const gamePageHandle = document.querySelector("#game-page-handle");
const gameOverOverlay = document.querySelector("#game-over-overlay");
const gameOverResetButton = document.querySelector("#game-over-reset");

const dataTypes = Array.from(foodItems, (item) => item.dataset.food);
const subjectByDataType = {
  "dog videos": {
    src: "media/dog.png",
    alt: "A vintage desktop computer displaying a dog, trained on dog videos.",
    speech: "Guau guau"
  },
  fanfiction: {
    src: "media/anime.png",
    alt: "A vintage desktop computer with an anime-style face, trained on fanfiction.",
    speech: "Konnichiwa, watashi wa kawaii desu"
  },
  research: {
    src: "media/dr.png",
    alt: "A vintage desktop computer displaying a research-themed face.",
    speech: "Cold hands are often a sign that your body is trying to maintain its regular body temperature."
  },
  chatbots: {
    src: "media/evil.png",
    alt: "A vintage desktop computer with a mischievous face, trained on chatbot data.",
    speech: "keep talking to me... talk to me more...i wanna talk to you...don't leave...i like talking to you"
  },
  "social media": {
    src: "media/snatched.png",
    alt: "A vintage desktop computer with a social-media-inspired face.",
    speech: "#yass #healing"
  },
  images: {
    src: "media/baby.png",
    alt: "A vintage desktop computer displaying a baby face, trained on images.",
    speech: "i see you..."
  },
  audio: {
    src: "media/ear.png",
    alt: "A vintage desktop computer displaying an ear, trained on audio.",
    speech: "i am listening"
  }
};

const dataFed = dataTypes.reduce((counts, dataType) => {
  counts[dataType] = 0;
  return counts;
}, {});

const neutralSubject = {
  src: "media/neutral.png",
  alt: "A vintage desktop computer with a neutral expression."
};
const overloadSubject = {
  src: "media/overload.png",
  alt: "A vintage desktop computer overloaded with data."
};
const startingDataSquares = 10;
const startingCredits = 10;
const overloadSquaresRequired = 5;
let restingSubject = neutralSubject;
let happyTimeout = null;
let smileTimeout = null;
let overloadTimeout = null;

const state = {
  dataSquares: startingDataSquares,
  credits: startingCredits,
  progress: 0,
  overfedSquares: 0,
  isOverloading: false,
  isGameOver: false,
  dataFed
};

function announce(message) {
  gameStatus.textContent = message;
}

let pageDrag = null;

function setGamePagePosition(left, top) {
  const pageBounds = gamePage.getBoundingClientRect();
  const minLeft = Math.min(0, window.innerWidth - pageBounds.width);
  const maxLeft = Math.max(0, window.innerWidth - pageBounds.width);
  const maxTop = Math.max(0, window.innerHeight - pageBounds.height);

  gamePage.style.left = `${Math.max(minLeft, Math.min(left, maxLeft))}px`;
  gamePage.style.top = `${Math.max(0, Math.min(top, maxTop))}px`;
}

gamePage.addEventListener("pointerdown", (event) => {
  const grabbedTitleBar = gamePageHandle.contains(event.target);
  const grabbedBorder = event.target === gamePage;
  if ((!grabbedTitleBar && !grabbedBorder) || event.button !== 0 || !event.isPrimary) {
    return;
  }

  const bounds = gamePage.getBoundingClientRect();
  pageDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    left: bounds.left,
    top: bounds.top
  };
  gamePage.style.left = `${bounds.left}px`;
  gamePage.style.top = `${bounds.top}px`;
  gamePage.setPointerCapture(event.pointerId);
  event.preventDefault();
});

gamePage.addEventListener("pointermove", (event) => {
  if (!pageDrag || event.pointerId !== pageDrag.pointerId) {
    return;
  }

  setGamePagePosition(
    pageDrag.left + event.clientX - pageDrag.startX,
    pageDrag.top + event.clientY - pageDrag.startY
  );
});

function finishPageDrag(event) {
  if (!pageDrag || event.pointerId !== pageDrag.pointerId) {
    return;
  }

  pageDrag = null;
}

gamePage.addEventListener("pointerup", finishPageDrag);
gamePage.addEventListener("pointercancel", finishPageDrag);

gamePageHandle.addEventListener("keydown", (event) => {
  const movement = event.shiftKey ? 50 : 20;
  const directions = {
    ArrowDown: [0, movement],
    ArrowLeft: [-movement, 0],
    ArrowRight: [movement, 0],
    ArrowUp: [0, -movement]
  };
  const direction = directions[event.key];
  if (!direction) {
    return;
  }

  const bounds = gamePage.getBoundingClientRect();
  event.preventDefault();
  setGamePagePosition(bounds.left + direction[0], bounds.top + direction[1]);
});

window.addEventListener("resize", () => {
  const bounds = gamePage.getBoundingClientRect();
  setGamePagePosition(bounds.left, bounds.top);
});

function setPetImage(image) {
  petImage.src = image.src;
  petImage.alt = image.alt;
}

function showFeedingReaction() {
  window.clearTimeout(happyTimeout);
  window.clearTimeout(smileTimeout);
  petDisplay.classList.add("is-reacting");

  const happyImage = {
    src: "media/happy.png",
    alt: "A vintage desktop computer with a happy expression."
  };
  const smileImage = {
    src: "media/smile.png",
    alt: "A vintage desktop computer smiling."
  };

  setPetImage(happyImage);
  happyTimeout = window.setTimeout(() => {
    setPetImage(smileImage);
    smileTimeout = window.setTimeout(() => {
      setPetImage(restingSubject);
      petDisplay.classList.remove("is-reacting");
      happyTimeout = null;
      smileTimeout = null;
    }, 1000);
  }, 1000);
}

function cancelFeedingReaction() {
  window.clearTimeout(happyTimeout);
  window.clearTimeout(smileTimeout);
  happyTimeout = null;
  smileTimeout = null;
  petDisplay.classList.remove("is-reacting");
}

function startOverload() {
  cancelFeedingReaction();
  state.isOverloading = true;
  document.body.classList.add("is-overloaded");
  setPetImage(overloadSubject);
  speechBubble.hidden = true;
  speechBubble.textContent = "";
  shopWindow.hidden = true;
  objectiveWindow.hidden = true;
  careMessage.textContent = "SYSTEM OVERLOAD!";
  announce("System overload. Game over in 3 seconds.");
  overloadTimeout = window.setTimeout(() => {
    state.isOverloading = false;
    state.isGameOver = true;
    gameOverOverlay.hidden = false;
    gameOverResetButton.focus();
    overloadTimeout = null;
    announce("Game over.");
    render();
  }, 3000);
}

function resetGame() {
  clearFoodDrag();
  cancelFeedingReaction();
  window.clearTimeout(overloadTimeout);
  overloadTimeout = null;
  state.dataSquares = startingDataSquares;
  state.credits = startingCredits;
  state.progress = 0;
  state.overfedSquares = 0;
  state.isOverloading = false;
  state.isGameOver = false;
  dataTypes.forEach((dataType) => {
    state.dataFed[dataType] = 0;
  });
  restingSubject = neutralSubject;
  setPetImage(neutralSubject);
  speechBubble.hidden = true;
  speechBubble.textContent = "";
  document.body.classList.remove("is-overloaded");
  gameOverOverlay.hidden = true;
  petDisplay.classList.remove("is-complete");
  petDisplay.classList.remove("is-drop-target");
  shopWindow.hidden = true;
  shopMessage.textContent = "The shop unlocks after training is complete.";
  objectiveWindow.hidden = true;
  careMessage.textContent = "HE WANTS TO LEARN!";
  render();
  announce("Game reset. The subject is ready to learn.");
  resetButton.focus();
}

function render() {
  dataSquareCount.textContent = state.dataSquares;
  dataSupplyCount.textContent = state.dataSquares;
  creditCount.textContent = state.credits;
  shopCreditCount.textContent = state.credits;
  const gameEnded = state.isOverloading || state.isGameOver;
  const remainingExtraSquares = overloadSquaresRequired - state.overfedSquares;
  shopButton.disabled = state.progress < 100 || gameEnded;
  buyButton.disabled = state.progress < 100 || gameEnded;
  foodItems.forEach((item) => {
    const dataType = item.dataset.food;
    const amountFed = state.dataFed[dataType];
    item.disabled = state.dataSquares === 0 || gameEnded;
    item.querySelector(".data-type-count").textContent = amountFed;
    item.setAttribute("aria-label", `${dataType}: ${amountFed} fed`);
  });
  if (state.isGameOver) {
    foodInstructions.textContent = "Game over.";
  } else if (state.isOverloading) {
    foodInstructions.textContent = "SYSTEM OVERLOAD!";
  } else if (state.progress === 100) {
    const squareNoun = remainingExtraSquares === 1 ? "square" : "squares";
    foodInstructions.textContent = `Training complete. Buy more data and feed ${remainingExtraSquares} extra ${squareNoun} to overload the subject.`;
  } else if (state.dataSquares === 0) {
    foodInstructions.textContent = "Training is complete. Open the shop to restock.";
  } else {
    foodInstructions.textContent = "Drag a data square onto the subject. Each adds 10%. The shop unlocks at 100%.";
  }
  progressFill.style.width = `${state.progress}%`;
  progressTrack.setAttribute("aria-valuenow", state.progress);
  progressPercent.textContent = `${state.progress}%`;
}

function getMostFedDataType() {
  const counts = Object.entries(state.dataFed);
  const highestCount = Math.max(...counts.map(([, count]) => count));
  const leaders = counts.filter(([, count]) => count === highestCount);
  return highestCount > 0 && leaders.length === 1 ? leaders[0][0] : null;
}

function feedPet(dataType) {
  if (state.dataSquares === 0 || state.isOverloading || state.isGameOver) {
    return;
  }

  state.dataSquares -= 1;
  state.dataFed[dataType] += 1;
  let subjectChanged = false;

  if (state.progress < 100) {
    state.progress = Math.min(state.progress + 10, 100);
    if (state.progress === 100) {
      petDisplay.classList.add("is-complete");
      const mostFedDataType = getMostFedDataType();
      if (mostFedDataType) {
        const subject = subjectByDataType[mostFedDataType];
        cancelFeedingReaction();
        restingSubject = subject;
        setPetImage(subject);
        speechBubble.textContent = subject.speech;
        speechBubble.hidden = false;
        subjectChanged = true;
        careMessage.textContent = `Training complete! ${mostFedDataType} was the most-fed data type.`;
        announce(`Training complete. The subject changed based on ${mostFedDataType}.`);
      } else {
        speechBubble.textContent = "";
        speechBubble.hidden = true;
        careMessage.textContent = "Training complete! The data types were tied, so the subject stays neutral.";
        announce("Training complete. The data types were tied, so the subject stays neutral.");
      }
    } else {
      careMessage.textContent = `The subject learned from ${dataType}.`;
      announce(`${dataType} added. Training progress is ${state.progress} percent.`);
    }
  } else {
    state.overfedSquares += 1;
    if (state.overfedSquares === overloadSquaresRequired) {
      startOverload();
      subjectChanged = true;
    } else {
      careMessage.textContent = `The subject has received ${state.overfedSquares} of ${overloadSquaresRequired} extra data squares.`;
      announce(`Extra data square ${state.overfedSquares} of ${overloadSquaresRequired}.`);
    }
  }

  render();
  if (!subjectChanged) {
    showFeedingReaction();
  }
}

let activeFoodDrag = null;

function isInside(element, x, y) {
  const bounds = element.getBoundingClientRect();
  return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
}

function clearFoodDrag() {
  if (!activeFoodDrag) {
    return;
  }

  const { item, placeholder, originalStyle } = activeFoodDrag;
  if (placeholder) {
    placeholder.replaceWith(item);
    if (originalStyle === null) {
      item.removeAttribute("style");
    } else {
      item.setAttribute("style", originalStyle);
    }
  }
  item.classList.remove("is-dragging");
  petDisplay.classList.remove("is-drop-target");
  activeFoodDrag = null;
}

function startFoodDrag(event) {
  const drag = activeFoodDrag;
  const bounds = drag.item.getBoundingClientRect();
  const placeholder = document.createElement("span");
  placeholder.className = "food-placeholder";
  placeholder.setAttribute("aria-hidden", "true");
  placeholder.style.width = `${bounds.width}px`;
  placeholder.style.height = `${bounds.height}px`;
  drag.item.before(placeholder);
  document.body.append(drag.item);
  drag.placeholder = placeholder;
  drag.item.classList.add("is-dragging");
  drag.item.style.left = `${event.clientX}px`;
  drag.item.style.top = `${event.clientY}px`;
  drag.item.style.width = `${bounds.width}px`;
}

function moveFoodDrag(event) {
  activeFoodDrag.item.style.left = `${event.clientX}px`;
  activeFoodDrag.item.style.top = `${event.clientY}px`;
  petDisplay.classList.toggle("is-drop-target", isInside(petDisplay, event.clientX, event.clientY));
}

foodItems.forEach((item) => {
  item.addEventListener("click", (event) => {
    if (event.detail === 0) {
      feedPet(item.dataset.food);
    }
  });

  item.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary || state.dataSquares === 0 || state.isOverloading || state.isGameOver) {
      return;
    }

    activeFoodDrag = {
      item,
      food: item.dataset.food,
      pointerId: event.pointerId,
      originalStyle: item.getAttribute("style"),
      startX: event.clientX,
      startY: event.clientY,
      moved: false
    };
  });
});

document.addEventListener("pointermove", (event) => {
  if (!activeFoodDrag || event.pointerId !== activeFoodDrag.pointerId) {
    return;
  }

  const deltaX = event.clientX - activeFoodDrag.startX;
  const deltaY = event.clientY - activeFoodDrag.startY;
  if (Math.hypot(deltaX, deltaY) > 6) {
    activeFoodDrag.moved = true;
    if (!activeFoodDrag.placeholder) {
      startFoodDrag(event);
    }
  }

  if (activeFoodDrag.moved) {
    if (event.cancelable) {
      event.preventDefault();
    }
    moveFoodDrag(event);
  }
});

document.addEventListener("pointerup", (event) => {
  if (!activeFoodDrag || event.pointerId !== activeFoodDrag.pointerId) {
    return;
  }

  const { item, food, moved } = activeFoodDrag;
  const droppedOnPet = moved && isInside(petDisplay, event.clientX, event.clientY);
  clearFoodDrag();

  if (droppedOnPet) {
    feedPet(food);
  } else if (moved) {
    announce("Drop the data onto the subject to feed it.");
  }
});

document.addEventListener("pointercancel", clearFoodDrag);

shopButton.addEventListener("click", () => {
  if (state.progress < 100 || state.isOverloading || state.isGameOver) {
    return;
  }

  shopWindow.hidden = false;
  shopMessage.textContent = state.credits < 5
    ? "Not enough credits for another data pack."
    : "Buy extra data to keep feeding after 100%. Five extra squares will overload the subject.";
  buyButton.focus();
});

buyButton.addEventListener("click", () => {
  if (state.progress < 100 || state.isOverloading || state.isGameOver) {
    return;
  }

  if (state.credits < 5) {
    shopMessage.textContent = "Not enough credits for a data pack.";
    announce("Not enough credits to buy data.");
    return;
  }

  state.credits -= 5;
  state.dataSquares += 4;
  render();
  shopMessage.textContent = "Four extra data squares added to storage.";
  announce("Data pack purchased. Four data squares added.");
});

function closeObjective() {
  objectiveWindow.hidden = true;
  document.querySelector("#objective-shortcut").focus();
}

document.querySelector("#objective-ok").addEventListener("click", closeObjective);
document.querySelector("#objective-close").addEventListener("click", closeObjective);
document.querySelector("#objective-shortcut").addEventListener("click", () => {
  objectiveMessage.textContent = state.isGameOver
    ? "Game over. Reset the game to begin again."
    : state.isOverloading
      ? "The subject is overloaded. Game over is imminent."
      : state.progress === 100
        ? "Training complete! Buy extra data and feed 5 additional squares to overload the subject."
        : "Feed 10 data squares to complete training. Purchases unlock at 100%,";
  objectiveWindow.hidden = false;
  document.querySelector("#objective-ok").focus();
});

document.querySelector("#shop-close").addEventListener("click", () => {
  shopWindow.hidden = true;
  shopButton.focus();
});

resetButton.addEventListener("click", resetGame);
gameOverResetButton.addEventListener("click", resetGame);

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    const windowElement = document.querySelector(`#${button.dataset.close}`);
    windowElement.hidden = true;
    announce(`${windowElement.querySelector("h1, h2").textContent} window closed.`);
  });
});

render();
