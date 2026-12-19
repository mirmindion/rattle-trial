# rattle-trial

An experiment: two small money tasks, each written in JavaScript, Rust and [Rattle](https://github.com/anthropics/rattle), with the same planted bugs. All code here is sample code, written for this trial.

It uses [an unofficial build](https://github.com/CS21B043/setup-rattle) of the Rattle compiler, only on GitHub's runners.

## Results, 19 December 2026

Both tasks are proved, and the compiler reported no axioms. The money crate passed on the first run. The ledger passed on the second, after one added lemma ([run 1](https://github.com/mirmindion/rattle-trial/actions/runs/50479852439), [run 2](https://github.com/mirmindion/rattle-trial/actions/runs/50481200193)).

- **Money:** for every amount up to 9,007,199,254,740,991 cents, printing it and reading it back gives the same amount.
- **Ledger:** no payment can exist whose refunds add up to more than was paid, and a refund is taken exactly when it fits.

### Planted bugs ([run](https://github.com/mirmindion/rattle-trial/actions/runs/50483656500))

| Check | Caught | Missed |
|---|---|---|
| Usual tests, JavaScript | 7 of 12 | M2 M3 L2 L7 L8 |
| Usual tests, Rust | 6 of 12 | M2 M3 M4 L2 L7 L8 |
| Rattle's proofs | 11 of 12 | L7 |
| Random tests of the same rules, JavaScript | 11 of 12 | L7 |

Each of the 11 proof refusals names a claim that failed; none is a syntax error. L7 was expected to pass, because no rule mentions which refund failed. The last row was written after the bugs were known and ran on another computer, in 0.2 s.

### Speed, median of 21 runs, three rounds on one GitHub runner (AMD EPYC 9V45)

| Task | JavaScript (Node 22) | Rust | Rattle, proved |
|---|---|---|---|
| 200,000 amounts there and back | 34.4 to 34.8 ms | 10.8 to 11.2 ms | 4.9 to 5.0 ms |
| 100,000 payments, up to 9 refunds each | 28.3 to 29.4 ms | 8.7 to 9.1 ms | 5.8 to 6.1 ms |

All three gave the same checksums. Rust and Rattle share an algorithm; JavaScript's money code uses its built-in number formatting. Why Rattle beats Rust here wasn't isolated, and memory allocation is a likely part of it.

### Effort

| | JavaScript | Rust | Rattle code | Contracts and specs | Proofs, without imports |
|---|---|---|---|---|---|
| Money, lines | 7 | 38 | 48 | 16 | 7 |
| Ledger, lines | 15 | 36 | 42 | 14 | 13 |

The first run took about 12 minutes, mostly proving the standard library. The second took 11, so the cache didn't help it. With a warm cache, changing a crate and proving it again took about 4 s. The unproved build time in the log isn't a fair figure, because only a comment had changed.

### Limits

One author wrote the code, the rules, the tests and the bugs. The tasks are small and have no database, network or simultaneous requests. The proof covers only what the contracts say, and it trusts an early compiler in an unofficial build.
