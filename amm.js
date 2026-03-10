function validateParams({ reserveA, reserveB, fee, direction, amountIn }) {
  if (!Number.isFinite(reserveA) || reserveA <= 0) {
    throw new Error('reserveA must be a positive number.');
  }
  if (!Number.isFinite(reserveB) || reserveB <= 0) {
    throw new Error('reserveB must be a positive number.');
  }
  if (!Number.isFinite(fee) || fee < 0 || fee >= 1) {
    throw new Error(
      'fee must be a number between 0 (inclusive) and 1 (exclusive).',
    );
  }
  if (!Number.isFinite(amountIn) || amountIn <= 0) {
    throw new Error('amountIn must be a positive number.');
  }
  if (direction !== 'A_TO_B' && direction !== 'B_TO_A') {
    throw new Error('direction must be either "A_TO_B" or "B_TO_A".');
  }
}

function simulateSwap({ reserveA, reserveB, fee, direction, amountIn }) {
  // Basic input validation to avoid nonsensical trades.
  validateParams({ reserveA, reserveB, fee, direction, amountIn });

  // Initial spot price before the trade.
  // If direction is A_TO_B, this is price of 1 A in terms of B.
  // If direction is B_TO_A, this is price of 1 B in terms of A (we flip later).
  const initialPriceAinB = reserveB / reserveA;

  // Apply the fee to the input amount. The fee stays in the pool.
  const amountInWithFee = amountIn * (1 - fee);

  let reserveIn;
  let reserveOut;

  if (direction === 'A_TO_B') {
    reserveIn = reserveA;
    reserveOut = reserveB;
  } else {
    reserveIn = reserveB;
    reserveOut = reserveA;
  }

  // Uniswap v2 output formula.
  const amountOut =
    (amountInWithFee * reserveOut) / (reserveIn + amountInWithFee);

  // Update reserves after the swap.
  const newReserveIn = reserveIn + amountInWithFee;
  const newReserveOut = reserveOut - amountOut;

  let newReserveA;
  let newReserveB;

  if (direction === 'A_TO_B') {
    newReserveA = newReserveIn;
    newReserveB = newReserveOut;
  } else {
    newReserveA = newReserveOut;
    newReserveB = newReserveIn;
  }

  // Effective trade price: how many output tokens we get per 1 input token.
  const effectivePrice = amountOut / amountIn;

  // For reporting, initialPrice should always be "out per in":
  // - If A_TO_B: initialPrice = B per A = reserveB / reserveA.
  // - If B_TO_A: initialPrice = A per B = reserveA / reserveB (inverse).
  const initialPrice =
    direction === 'A_TO_B' ? initialPriceAinB : 1 / initialPriceAinB;

  // Slippage: percentage difference between trade price and initial spot price.
  const slippage = ((effectivePrice - initialPrice) / initialPrice) * 100;

  return {
    amountIn,
    amountOut,
    reserveA,
    reserveB,
    newReserveA,
    newReserveB,
    fee,
    direction,
    initialPrice,
    effectivePrice,
    slippage,
  };
}

module.exports = {
  simulateSwap,
};
