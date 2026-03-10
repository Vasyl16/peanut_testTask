const readline = require('readline');
const { simulateSwap } = require('./amm');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}

function parsePositiveNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error(`${fieldName} must be a positive number.`);
  }
  return num;
}

async function main() {
  try {
    console.log(
      '=== Constant-Product AMM Swap Simulator (Uniswap v2 style) ===\n',
    );

    const reserveAInput = await ask(
      'Enter reserveA (initial reserve of token A): ',
    );
    const reserveBInput = await ask(
      'Enter reserveB (initial reserve of token B): ',
    );
    const feeInput = await ask('Enter fee (e.g. 0.003 for 0.3%): ');
    const directionInput = await ask(
      'Enter trade direction ("A_TO_B" or "B_TO_A"): ',
    );
    const amountInInput = await ask(
      'Enter amountIn (amount of input tokens sent to the pool): ',
    );

    const reserveA = parsePositiveNumber(reserveAInput, 'reserveA');
    const reserveB = parsePositiveNumber(reserveBInput, 'reserveB');

    const fee = Number(feeInput);
    if (!Number.isFinite(fee) || fee < 0 || fee >= 1) {
      throw new Error(
        'fee must be a number between 0 (inclusive) and 1 (exclusive).',
      );
    }

    const direction = directionInput;
    if (direction !== 'A_TO_B' && direction !== 'B_TO_A') {
      throw new Error('direction must be either "A_TO_B" or "B_TO_A".');
    }

    const amountIn = parsePositiveNumber(amountInInput, 'amountIn');

    // Perform the swap simulation using the constant-product AMM formula.
    const result = simulateSwap({
      reserveA,
      reserveB,
      fee,
      direction,
      amountIn,
    });

    console.log('\n--- Swap Result ---');
    console.log(`Direction:          ${result.direction}`);
    console.log(`Amount In:         ${result.amountIn}`);
    console.log(`Amount Out:        ${result.amountOut}`);
    console.log(`New Reserve A:     ${result.newReserveA}`);
    console.log(`New Reserve B:     ${result.newReserveB}`);
    console.log(`Initial Price:     ${result.initialPrice}`);
    console.log(`Effective Price:   ${result.effectivePrice}`);
    console.log(`Slippage (%):      ${result.slippage}`);
    console.log('--------------------\n');
  } catch (err) {
    console.error(`Error: ${err.message}`);
  } finally {
    rl.close();
  }
}

main();
