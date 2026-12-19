# The planted bugs

Fixed before any proof passed and before any bug was run. `—` means the mistake can't be made in that version.

| Id | Mistake | JS | Rust | Rattle |
|---|---|---|---|---|
| M1 | Printing drops the zero in "12.05" | yes | yes | yes |
| M2 | Parsing accepts one decimal, "12.5" | yes | yes | yes |
| M3 | Parsing has no upper limit | yes | yes | yes |
| M4 | Printing digits is off by one at exactly 10 | — | yes | yes |
| M5 | Converting cuts off instead of rounding | yes | — | — |
| L1 | Failed refunds still count | yes | yes | yes |
| L2 | A refund is compared with the payment, not with what is left | yes | yes | yes |
| L3 | A refund of 0 is accepted | yes | yes | yes |
| L4 | The last remaining amount can't be refunded | yes | yes | yes |
| L5 | A refused refund is still recorded | yes | yes | yes |
| L6 | Only the latest refund counts | yes | yes | yes |
| L7 | A failure is marked on the first refund, whichever failed | yes | yes | yes |
| L8 | A second failure notice turns the refund back on | yes | yes | yes |

L7 is there on purpose: the contract only says that marking a failure never raises the refunded total, so the proof is expected to miss it.
