# Симулятор Constant-Product AMM (Uniswap v2)

Цей файл показує, як працює swap у пулі на постійний продукт (x \* y = k), як у Uniswap v2.  
Включає формули, приклади трьох сценаріїв і висновки про сліпедж.

---

## Формули

**Коригування комісії:**

amountInWithFee = amountIn \* (1 - fee)

**Розрахунок кількості токенів, що отримаєте:**

amountOut = (amountInWithFee \* reserveOut) / (reserveIn + amountInWithFee)

**Нові резерви після swap:**

newReserveIn = reserveIn + amountInWithFee
newReserveOut = reserveOut - amountOut

**Ефективна ціна та сліпедж:**

initialPrice = reserveOut / reserveIn
effectivePrice = amountOut / amountIn
slippage (%) = (initialPrice - effectivePrice) / initialPrice \* 100

---

## Приклад сценаріїв

Для пулу:

reserveA = 100
reserveB = 200000
fee = 0.003
direction = A_TO_B

| Сценарій      | amountIn | amountOut | newReserveA | newReserveB | effectivePrice | slippage |
| ------------- | -------- | --------- | ----------- | ----------- | -------------- | -------- |
| Small (~1%)   | 1        | 1974      | 101         | 198026      | 1974           | 1.3%     |
| Medium (~10%) | 10       | 18132     | 110         | 181868      | 1813           | 9.3%     |
| Large (~35%)  | 35       | 51786     | 135         | 148214      | 1479           | 26%      |

---

## Висновки про сліпедж

- Малий swap (~1%) має майже лінійний сліпедж (~1%), ціна майже не змінюється.
- Середній swap (~10%) показує суттєве відхилення (~9%), бо продукт резервів змінюється нелінійно.
- Великий swap (~35%) сильно впливає на pool, сліпедж росте значно (~26%), ефективна ціна сильно відхиляється від початкової.

---

## Як запускати

В терміналі:

```bash
node index.js

Програма запитає:

reserveA – початковий резерв токена A

reserveB – початковий резерв токена B

fee – комісія у вигляді десяткового числа (0.003 = 0.3%)

direction – "A_TO_B" або "B_TO_A"

amountIn – кількість токенів, яку віддаєте в пул

Після цього виводяться amountOut, newReserveA, newReserveB, effectivePrice, slippage.
```
