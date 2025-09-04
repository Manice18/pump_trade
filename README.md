## Pump Trade

Program to buy/sell tokens from Pump.fun with proper slippage tolerance and custom protocol fee account and fee% based basis points.

Devnet program ID: (3j5WZSW6ZGbdNE9FBvn5fjJUt4HZzqTCKbuvLugps6cM)[https://explorer.solana.com/address/3j5WZSW6ZGbdNE9FBvn5fjJUt4HZzqTCKbuvLugps6cM?cluster=devnet]

(Buy Token Signature: 4xTZSRXUt5shoFhRUzGadXRvu17JiupU78VHbUdFpm3f2Gtu7tQtnRcejT4UuEYt1iBytct2oWEqxJRJserX5BFP)[https://explorer.solana.com/tx/2cCWKpXwXsy2brW4gzjNGgEfnuKj16cyW6dYJKpPgMTeUvjWP6emaLiXcvoY7abKRLsm1jvarJsboAztoeHwMwWb?cluster=devnet] : If you add the 86805(total sol spend) with 5000(normal transaction fee), you get -◎0.000091805 which was the balance of the user after this transaction. You can see the deductions in the explorer logs.

(Sell Token Signature: 5GWUzCL85CFUTMpWV8x7g28gttBKWA8m7yDaGySBagTkNREpojBtwPgH4F2mKGkZ6xwF9L4NWxdws9wgBVhi8yst)[https://explorer.solana.com/tx/5GWUzCL85CFUTMpWV8x7g28gttBKWA8m7yDaGySBagTkNREpojBtwPgH4F2mKGkZ6xwF9L4NWxdws9wgBVhi8yst?cluster=devnet]: If you deduct the 55325(total sol spend) by 5000(normal transaction fee), you get +◎0.000050325 which was the balance of the user after this transaction. You can see the deductions in the explorer logs.

### Testing:

- `anchor build --skip-lint`
- `anchor run create-global-config` -> creates global config
- `anchor run update-global-config` -> updates global config
- `anchor run buy` -> buys token
- `anchor run sell` -> sells token

### Build and testing:

- `anchor keys sync`
- `anchor build --skip-lint`
- `anchor deploy --provider.cluster https://api.devnet.solana.com`
- Then run the tests in the above order.
