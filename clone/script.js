/*
==============================================================
      _   ___     ___    ____   ____ ____  ___ ____ _____
     | | / \ \   / / \  / ___| / ___|  _ \|_ _|  _ \_   _|
  _  | |/ _ \ \ / / _ \ \___ \| |   | |_) || || |_) || |
 | |_| / ___ \ V / ___ \ ___) | |___|  _ < | ||  __/ | |
  \___/_/   \_\_/_/   \_\____/ \____|_| \_\___|_|    |_|

  WHAT HAPPENS WHEN YOU TAP
==============================================================

  In this file, from top to bottom:
  1. Find things     get the parts we need from index.html
  2. Move            swipe, arrow button and arrow keys
  3. Helpers         write text and replay a movement
  4. Card 1          bring the duck home
  5. Card 2          make a copy
  6. Card 3          paint your duck and give it a hat
  7. Card 4          clone or fork
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "That’s a clone." to "Quack!" and reload the page.
==============================================================
*/

const page = document.documentElement;
const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const onlineDuck = document.querySelector("#online-duck");
const cloneButton = document.querySelector("#clone-button");
const colorButtons = [...document.querySelectorAll(".color-button")];
const hatButton = document.querySelector("#hat-button");
const choiceButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [homeCard, cloneCard, paintCard, choiceCard, questionCard] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
let currentCard = 0;

function goToCard(number) {
  const safeNumber = Math.max(0, Math.min(cards.length - 1, number));
  if (feed.contains(document.activeElement)) feed.focus({ preventScroll: true });
  setTimeout(() => {
    cards[safeNumber].scrollIntoView({ behavior: wantsLessMotion.matches ? "auto" : "smooth" });
  }, 50);
}

function showCard(number) {
  currentCard = number;
  dots.forEach((dot, index) => dot.classList.toggle("on", index === number));
  nextButton.hidden = number === cards.length - 1;
  nextButton.classList.toggle("ready", cards[number].classList.contains("done"));
}

function finishCard(card) {
  card.classList.add("done");
  showCard(cards.indexOf(card));
}

const cardWatcher = new IntersectionObserver((changes) => {
  changes.forEach((change) => {
    if (change.isIntersecting) showCard(cards.indexOf(change.target));
  });
}, { root: feed, threshold: 0.51 });

cards.forEach((card) => cardWatcher.observe(card));

nextButton.addEventListener("click", () => goToCard(currentCard + 1));

addEventListener("keydown", (event) => {
  const steps = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
  if (!steps[event.key]) return;
  event.preventDefault();
  goToCard(currentCard + steps[event.key]);
});

function writeText(card, text) {
  card.querySelector("p").textContent = text;
}

function replayMovement(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function bringHome() {
  if (!homeCard.classList.contains("duck-online")) {
    replayMovement(onlineDuck, "hop");
    return;
  }
  homeCard.classList.remove("duck-online");
  onlineDuck.setAttribute("aria-label", "Make the duck hop");
  writeText(homeCard, "That’s a clone.");
  finishCard(homeCard);
}

onlineDuck.addEventListener("click", bringHome);

function makeClone() {
  writeText(cloneCard, "Now you have one too.");
  finishCard(cloneCard);
}

cloneButton.addEventListener("click", makeClone);

function finishPainting() {
  writeText(paintCard, "The online duck stays the same.");
  finishCard(paintCard);
}

function paintDuck(chosenButton) {
  page.dataset.paint = chosenButton.dataset.paint;
  colorButtons.forEach((button) => button.setAttribute("aria-pressed", button === chosenButton));
  finishPainting();
}

function switchHat() {
  const hatIsOn = page.dataset.hat === "on";
  page.dataset.hat = hatIsOn ? "off" : "on";
  hatButton.setAttribute("aria-pressed", !hatIsOn);
  finishPainting();
}

colorButtons.forEach((button) => button.addEventListener("click", () => paintDuck(button)));
hatButton.addEventListener("click", switchHat);

function showChoice(choice) {
  choiceCard.dataset.choice = choice;
  choiceButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.choice === choice));
  writeText(choiceCard, choice === "clone" ? "On your computer" : "On your GitHub");
  finishCard(choiceCard);
}

choiceButtons.forEach((button) => button.addEventListener("click", () => showChoice(button.dataset.choice)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("cloud-hidden");
  writeText(questionCard, isRight ? "Right! You must push first." : "Nope. You must push first.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  homeCard.classList.add("duck-online");
  onlineDuck.classList.remove("hop");
  onlineDuck.setAttribute("aria-label", "Bring the duck home");
  [...colorButtons, hatButton].forEach((button) => button.setAttribute("aria-pressed", false));
  delete page.dataset.paint;
  delete page.dataset.hat;
  delete choiceCard.dataset.choice;
  choiceButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  questionCard.classList.add("cloud-hidden");
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
