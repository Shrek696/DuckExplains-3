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
  4. Card 1          turn the square green
  5. Card 2          make three commits
  6. Card 3          show the name of each thing
  7. Card 4          light or dark
  8. Card 5          right or wrong answer
  9. Card 6          play again
  10. Start          show the first card

  Try it: change "Nope. You did something!" to "Quack!" and reload the page.
==============================================================
*/

const feed = document.querySelector("#feed");
const cards = [...document.querySelectorAll("section")];
const dots = [...document.querySelectorAll("#dots i")];
const nextButton = document.querySelector("#next-button");
const greySquare = document.querySelector("#grey-square");
const commitButton = document.querySelector("#commit-button");
const things = [...document.querySelectorAll(".thing")];
const choiceButtons = [...document.querySelectorAll(".switch button")];
const wrongAnswer = document.querySelector("#wrong-answer");
const rightAnswer = document.querySelector("#right-answer");
const playAgainButton = document.querySelector("#play-again");
const [squareCard, commitCard, thingsCard, choiceCard, questionCard] = cards;
const wantsLessMotion = matchMedia("(prefers-reduced-motion: reduce)");
const firstTexts = cards.map((card) => card.querySelector("p")?.textContent);
const commitTexts = ["Tap three times", "1 commit", "2 commits", "3 commits!"];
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
  cards[number].classList.add("seen");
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

function tapSquare() {
  greySquare.classList.add("green");
  replayMovement(greySquare, "pop");
  writeText(squareCard, "Nope. You did something!");
  finishCard(squareCard);
}

greySquare.addEventListener("click", tapSquare);

function makeCommit() {
  const commits = Math.min(3, Number(commitCard.dataset.commits) + 1);
  commitCard.dataset.commits = commits;
  replayMovement(commitCard, "jump");
  writeText(commitCard, commitTexts[commits]);
  if (commits === 3) finishCard(commitCard);
}

commitButton.addEventListener("click", makeCommit);

function openThing(thing) {
  thing.classList.add("open");
  replayMovement(thing, "bounce");
  if (things.every((oneThing) => oneThing.classList.contains("open"))) {
    writeText(thingsCard, "They all count.");
    finishCard(thingsCard);
  }
}

things.forEach((thing) => thing.addEventListener("click", () => openThing(thing)));

function showChoice(choice) {
  choiceCard.dataset.choice = choice;
  choiceButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.choice === choice));
  replayMovement(choiceCard, "jump");
  writeText(choiceCard, choice === "light" ? "Did a little" : "Did a lot");
  finishCard(choiceCard);
}

choiceButtons.forEach((button) => button.addEventListener("click", () => showChoice(button.dataset.choice)));

function answerQuestion(isRight) {
  if (!isRight) replayMovement(wrongAnswer, "wrong");
  rightAnswer.classList.add("right");
  questionCard.classList.remove("box-closed");
  writeText(questionCard, isRight ? "Right! It only counts activity." : "Nope. It only counts activity.");
  finishCard(questionCard);
}

wrongAnswer.addEventListener("click", () => answerQuestion(false));
rightAnswer.addEventListener("click", () => answerQuestion(true));

function playAgain() {
  cards.forEach((card, index) => {
    card.classList.remove("done", "seen");
    if (firstTexts[index] !== undefined) writeText(card, firstTexts[index]);
  });
  greySquare.classList.remove("green", "pop");
  commitCard.classList.remove("jump");
  commitCard.dataset.commits = 0;
  things.forEach((thing) => thing.classList.remove("open", "bounce"));
  choiceCard.classList.remove("jump");
  delete choiceCard.dataset.choice;
  choiceButtons.forEach((button) => button.setAttribute("aria-pressed", false));
  questionCard.classList.add("box-closed");
  wrongAnswer.classList.remove("wrong");
  rightAnswer.classList.remove("right");
  goToCard(0);
}

playAgainButton.addEventListener("click", playAgain);

showCard(0);
