$(function () {
  "use strict";

  var MISS_DELAY = 1000; // how long a mismatched pair stays visible
  var WIN_DELAY = 1100; // lets the last pair fade before the scroll appears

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

  function render() {
    $board.find(".card").each(function (index) {
      var card = game.cards[index];
      var $card = $(this);

      // The value is only written once the card is turned, so it cannot be
      // read from the page beforehand.
      if (card.state !== "down") {
        $card.find(".numeral").text(card.value);
        $card.find(".stars").text("\u2605".repeat(card.value));
      }

      $card
        .toggleClass("is-up", card.state !== "down")
        .toggleClass("is-matched", card.state === "matched")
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

  function play(index) {
    var result = game.flip(index);
    if (result === "ignored") {
      return;
    }

    clearTimeout(timer);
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

  function showWin() {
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
