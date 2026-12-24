// Game rules only: no DOM and no timers, so they can be tested in Node.
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CardMatch = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Fisher-Yates: every ordering is equally likely.
  function shuffle(items, random) {
    var result = items.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var temp = result[i];
      result[i] = result[j];
      result[j] = temp;
    }
    return result;
  }

  function createGame(options) {
    options = options || {};
    var pairs = options.pairs || 6;
    var values = [];
    for (var value = 1; value <= pairs; value++) {
      values.push(value, value);
    }

    var cards = shuffle(values, options.random || Math.random).map(function (value) {
      return { value: value, state: "down" }; // "down", "up" or "matched"
    });
    var open = []; // indexes of the face-up, unmatched cards
    var moves = 0;
    var found = 0;

    // Turns a mismatched pair face down again.
    function settle() {
      if (open.length === 2) {
        open.forEach(function (index) {
          cards[index].state = "down";
        });
        open = [];
      }
    }

    // Returns "ignored", "first", "match", "miss" or "won".
    function flip(index) {
      var card = cards[index];
      if (!card || card.state !== "down") {
        return "ignored";
      }

      settle(); // a third card closes the mismatched pair before it opens
      card.state = "up";
      open.push(index);
      if (open.length === 1) {
        return "first";
      }

      moves++;
      if (cards[open[0]].value !== card.value) {
        return "miss";
      }

      open.forEach(function (i) {
        cards[i].state = "matched";
      });
      open = [];
      found++;
      return found === pairs ? "won" : "match";
    }

    return {
      cards: cards,
      flip: flip,
      settle: settle,
      moves: function () { return moves; },
      found: function () { return found; },
      pairs: pairs
    };
  }

  return { createGame: createGame, shuffle: shuffle };
});
