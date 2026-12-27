$(function () {
  "use strict";

  var MISS_DELAY = 1000; // how long a mismatched pair stays visible
  var WIN_DELAY = 1100; // lets the last pair leave the table before the hand is shown

  var $board = $(".board");
  var $win = $(".win");
  var $status = $(".status");
  var game;
  var timer;

  function start() {
    clearTimeout(timer);
    game = CardMatch.createGame();
    $win.prop("hidden", true);
    $board.prop("inert", false);
    render();
  }

  // Prints a card face: the number, with that many stars spaced around it.
  function printFace($face, value) {
    $face.find(".numeral").text(value);
    var $stars = $face.find(".stars").empty();
    for (var i = 0; i < value; i++) {
      $("<span>").css("--angle", (i * 360) / value + "deg").appendTo($stars);
    }
  }

  function render() {
    var missed = game.cards.filter(function (card) { return card.state === "up"; }).length === 2;

    $board.find(".card").each(function (index) {
      var card = game.cards[index];
      var $card = $(this);

      // The value is only written once the card is turned, so it cannot be
      // read from the page beforehand.
      if (card.state !== "down") {
        printFace($card, card.value);
      }

      $card
        .toggleClass("is-up", card.state !== "down")
        .toggleClass("is-matched", card.state === "matched")
        .toggleClass("is-missed", missed && card.state === "up")
        .attr("aria-disabled", card.state === "down" ? null : "true")
        .attr("aria-label", "Card " + (index + 1) + ", " + describe(card));
    });

    $(".moves").text(game.moves());
    $(".pairs").text(game.found() + " of " + game.pairs);
  }

  function describe(card) {
    if (card.state === "down") {
      return "face down";
    }
    return card.value + (card.state === "matched" ? ", matched" : ", face up");
  }

  // Points every card at the score scroll, where matched pairs are collected.
  function aimAtScore() {
    var score = $(".score")[0].getBoundingClientRect();
    $board.find(".card").each(function () {
      var card = this.getBoundingClientRect();
      $(this).css({
        "--to-score-x": score.left + score.width / 2 - card.left - card.width / 2 + "px",
        "--to-score-y": score.top + score.height / 2 - card.top - card.height / 2 + "px"
      });
    });
  }

  function play(index) {
    var result = game.flip(index);
    if (result === "ignored") {
      return;
    }

    clearTimeout(timer);
    aimAtScore();
    render();

    var value = game.cards[index].value;
    if (result === "first") {
      $status.text(value + ".");
    } else if (result === "miss") {
      $status.text(value + ". No match.");
      timer = setTimeout(function () {
        game.settle();
        render();
      }, MISS_DELAY);
    } else {
      $status.text(value + ". Match, " + game.found() + " of " + game.pairs + " pairs found.");
      if (result === "won") {
        timer = setTimeout(showWin, WIN_DELAY);
      }
    }
  }

  // Lays out one card from each pair as the winning hand.
  function layHand() {
    var $hand = $(".hand").empty();
    for (var value = 1; value <= game.pairs; value++) {
      var $face = $board.find(".front").first().clone();
      printFace($face, value);
      $face.css("--turn", (value - (game.pairs + 1) / 2) * 8 + "deg").appendTo($hand);
    }
  }

  function showWin() {
    layHand();
    $(".win-moves").text(game.moves());
    $board.prop("inert", true);
    $win.prop("hidden", false);
    $win.find("h2").trigger("focus");
  }

  $board.on("click", ".card", function () {
    play($(this).parent().index());
  });

  $(".new-game").on("click", function () {
    start();
    $status.text("New game. The cards are shuffled.");
  });

  $(".play-again").on("click", function () {
    start();
    $status.text("New game. The cards are shuffled.");
    $board.find(".card").first().trigger("focus");
  });

  start();
});
