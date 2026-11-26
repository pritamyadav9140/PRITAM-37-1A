"use strict";

document.documentElement.style.colorScheme = "light";
document.documentElement.style.fontFamily = '"Segoe UI", Arial, sans-serif';
document.body.style.cssText =
  "margin:0;min-width:320px;min-height:100vh;background:#f2f4f1;color:#24312c;";

function createElement(tagName, text, styles, attributes) {
  const element = document.createElement(tagName);

  if (text) {
    element.textContent = text;
  }

  if (styles) {
    Object.assign(element.style, styles);
  }

  if (attributes) {
    Object.entries(attributes).forEach(([name, value]) => {
      element.setAttribute(name, value);
    });
  }

  return element;
}

const page = createElement("main", null, {
  width: "min(100% - 32px, 1040px)",
  margin: "0 auto",
  padding: "clamp(28px, 6vw, 64px) 0",
});

const header = createElement("header", null, {
  marginBottom: "28px",
});

header.append(
  createElement(
    "p",
    "A classic game, simply presented",
    {
      margin: "0 0 8px",
      color: "#66816e",
      fontSize: "0.75rem",
      fontWeight: "700",
      letterSpacing: "0.12em",
      textTransform: "uppercase",
    },
  ),
  createElement(
    "h1",
    "Chessboard",
    {
      margin: "0",
      color: "#263c32",
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: "clamp(2rem, 6vw, 3.1rem)",
      fontWeight: "500",
      letterSpacing: "-0.04em",
    },
  ),
  createElement(
    "p",
    "A clear view of the standard starting position.",
    {
      margin: "10px 0 0",
      color: "#68786e",
      fontSize: "1rem",
      lineHeight: "1.6",
    },
  ),
);

const layout = createElement("div", null, {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 250px",
  alignItems: "start",
  gap: "22px",
});

const boardPanel = createElement("section", null, {
  minWidth: "0",
  padding: "clamp(14px, 3vw, 26px)",
  background: "#fff",
  border: "1px solid #e1e7e1",
  borderRadius: "18px",
  boxShadow: "0 16px 42px rgb(34 54 42 / 9%)",
}, {
  "aria-label": "Chessboard",
});

const boardHeader = createElement("div", null, {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  marginBottom: "16px",
});

boardHeader.append(
  createElement(
    "h2",
    "Starting position",
    {
      margin: "0",
      color: "#31443a",
      fontSize: "1rem",
      fontWeight: "650",
    },
  ),
  createElement(
    "span",
    "WHITE AT BOTTOM",
    {
      flex: "0 0 auto",
      padding: "6px 9px",
      color: "#5e7665",
      background: "#eff4ef",
      borderRadius: "999px",
      fontSize: "0.63rem",
      fontWeight: "700",
      letterSpacing: "0.06em",
    },
  ),
);

const board = createElement("div", null, {
  display: "grid",
  gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
  width: "100%",
  overflow: "hidden",
  border: "5px solid #33483a",
  borderRadius: "5px",
  boxShadow: "0 5px 14px rgb(26 44 31 / 14%)",
}, {
  role: "grid",
  "aria-label": "Chessboard in the standard starting position, with white at the bottom",
  "aria-rowcount": "8",
  "aria-colcount": "8",
});

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
const ranks = [8, 7, 6, 5, 4, 3, 2, 1];
const backRankPieces = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"];
const whiteSymbols = {
  king: "♔",
  queen: "♕",
  rook: "♖",
  bishop: "♗",
  knight: "♘",
  pawn: "♙",
};
const blackSymbols = {
  king: "♚",
  queen: "♛",
  rook: "♜",
  bishop: "♝",
  knight: "♞",
  pawn: "♟",
};

function getPiece(rank, fileIndex) {
  if (rank === 8) {
    return { color: "black", name: backRankPieces[fileIndex] };
  }
  if (rank === 7) {
    return { color: "black", name: "pawn" };
  }
  if (rank === 2) {
    return { color: "white", name: "pawn" };
  }
  if (rank === 1) {
    return { color: "white", name: backRankPieces[fileIndex] };
  }

  return null;
}

function formatPieceName(piece) {
  return `${piece.color} ${piece.name}`;
}

for (const rank of ranks) {
  for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
    const piece = getPiece(rank, fileIndex);
    const isLightSquare = (rank + fileIndex) % 2 === 0;
    const coordinate = `${files[fileIndex]}${rank}`;
    const square = createElement("div", null, {
      position: "relative",
      display: "grid",
      placeItems: "center",
      aspectRatio: "1",
      backgroundColor: isLightSquare ? "#eeeed2" : "#769656",
      color: piece && piece.color === "white" ? "#fff" : "#263238",
      fontFamily: '"Segoe UI Symbol", "Noto Sans Symbols 2", serif',
      fontSize: "clamp(1.35rem, 6vw, 3.35rem)",
      lineHeight: "1",
      textShadow: piece && piece.color === "white" ? "0 1px 2px rgb(0 0 0 / 40%)" : "none",
      userSelect: "none",
    }, {
      role: "gridcell",
      "aria-label": piece ? `${coordinate}, ${formatPieceName(piece)}` : `${coordinate}, empty`,
      "aria-rowindex": String(9 - rank),
      "aria-colindex": String(fileIndex + 1),
    });

    if (rank === 1 || fileIndex === 0) {
      const coordinateLabel = createElement("span", coordinate, {
        position: "absolute",
        top: "3px",
        left: "4px",
        color: isLightSquare ? "#66804f" : "#f1f3df",
        fontFamily: '"Segoe UI", Arial, sans-serif',
        fontSize: "clamp(0.48rem, 1.3vw, 0.68rem)",
        fontWeight: "700",
        lineHeight: "1",
        opacity: "0.85",
      }, {
        "aria-hidden": "true",
      });
      square.append(coordinateLabel);
    }

    if (piece) {
      square.append(
        createElement(
          "span",
          (piece.color === "white" ? whiteSymbols : blackSymbols)[piece.name],
          {
            transform: "translateY(-1px)",
          },
          {
            "aria-hidden": "true",
          },
        ),
      );
    }

    board.append(square);
  }
}

boardPanel.append(boardHeader, board);

const guide = createElement("aside", null, {
  padding: "22px",
  background: "#fff",
  border: "1px solid #e1e7e1",
  borderRadius: "18px",
  boxShadow: "0 16px 42px rgb(34 54 42 / 6%)",
}, {
  "aria-label": "Board information",
});

guide.append(
  createElement(
    "h2",
    "Board guide",
    {
      margin: "0 0 8px",
      color: "#31443a",
      fontSize: "1.05rem",
    },
  ),
  createElement(
    "p",
    "Each side begins with 16 pieces. The board is shown from White’s perspective.",
    {
      margin: "0 0 18px",
      color: "#718077",
      fontSize: "0.9rem",
      lineHeight: "1.6",
    },
  ),
);

const pieceLegend = [
  ["♔", "King", "white"],
  ["♕", "Queen", "white"],
  ["♖", "Rook", "white"],
  ["♗", "Bishop", "white"],
  ["♘", "Knight", "white"],
  ["♙", "Pawn", "white"],
];
const legendList = createElement("ul", null, {
  display: "grid",
  gap: "11px",
  margin: "0",
  padding: "15px 0 0",
  borderTop: "1px solid #edf0ed",
  listStyle: "none",
});

for (const [symbol, name, color] of pieceLegend) {
  const legendItem = createElement("li", null, {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    color: "#506157",
    fontSize: "0.9rem",
  });
  legendItem.append(
    createElement("span", symbol, {
      display: "inline-grid",
      width: "24px",
      placeItems: "center",
      color: color === "white" ? "#596857" : "#263238",
      fontFamily: '"Segoe UI Symbol", "Noto Sans Symbols 2", serif',
      fontSize: "1.35rem",
      lineHeight: "1",
    }, {
      "aria-hidden": "true",
    }),
    createElement("span", name),
  );
  legendList.append(legendItem);
}

guide.append(legendList);
layout.append(boardPanel, guide);
page.append(header, layout);
document.body.append(page);

const responsiveQuery = window.matchMedia("(max-width: 760px)");
function updateLayout(event) {
  layout.style.gridTemplateColumns = event.matches ? "minmax(0, 1fr)" : "minmax(0, 1fr) 250px";
}

updateLayout(responsiveQuery);
responsiveQuery.addEventListener("change", updateLayout);
